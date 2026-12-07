// Honda / Honda Civic module.
// Data sources: opendbc (platforms, ECUs that answered firmware queries, DBC
// messages), car-use's Honda maker pack (tagged facts), and a generation
// table for orientation only, always marked "confirm from VIN/V5C".
import { loadData } from './util.js';

export const isHonda = (make) => /^(honda|acura)$/i.test(String(make || '').trim());
export const isCivic = (make, model) => isHonda(make) && /civic/i.test(String(model || ''));

const ukMarket = (m) => /^(uk|gb|united kingdom|england|scotland|wales|northern ireland|ireland|eu|europe|.*\b(germany|france|spain|italy|netherlands|belgium|poland)\b.*)$/i.test(String(m || '').trim());

// Orientation only. Year ranges overlap by market; the VIN/V5C decides.
const CIVIC_GENERATIONS = [
  { gen: 7, na: [2001, 2005], eu: [2001, 2005], chassis: 'EU/EP/ES (body-dependent)' },
  { gen: 8, na: [2006, 2011], eu: [2006, 2011], chassis: 'NA: FA/FG/FD; UK/EU hatch: FK/FN (built in Swindon), saloon: FD' },
  { gen: 9, na: [2012, 2015], eu: [2012, 2017], chassis: 'NA: FB/FG; UK/EU hatch and Tourer: FK' },
  { gen: 10, na: [2016, 2021], eu: [2017, 2022], chassis: 'Saloon FC, hatchback FK (UK hatchbacks built in Swindon), Type R FK8' },
  { gen: 11, na: [2022, 2026], eu: [2022, 2026], chassis: 'FE/FL; UK range is e:HEV hybrid, plus Type R FL5' },
];

export function civicGeneration(year, market) {
  const y = Number(year);
  if (!y) return { status: 'UNKNOWN', note: 'Model year needed to place the generation.' };
  const eu = ukMarket(market);
  const key = eu ? 'eu' : 'na';
  const hits = CIVIC_GENERATIONS.filter((g) => y >= g[key][0] && y <= g[key][1]);
  if (!hits.length) return { status: 'UNKNOWN', note: `No Civic generation in the reference table for ${y}.` };
  const g = hits[hits.length - 1]; // newest generation on sale that year
  const changeover = hits.length > 1;
  const other = CIVIC_GENERATIONS.find((x) => x !== g && y >= x[eu ? 'na' : 'eu'][0] && y <= x[eu ? 'na' : 'eu'][1]);
  return {
    status: market && !changeover ? 'LIKELY' : 'POSSIBLE',
    changeover,
    generation: g.gen,
    years: g[key],
    marketBasis: eu ? 'UK/EU' : (market ? 'North America' : 'North America (market not given)'),
    chassis: g.chassis,
    note: (changeover ? `${y} is a changeover year in this market: the car may be generation ${hits[0].gen} or ${g.gen}. ` : '') + (other && other.gen !== g.gen ? `A ${y} car would be generation ${other.gen} in the ${eu ? 'North-American' : 'UK/EU'} market. ` : '') +
      'Orientation only: confirm generation, engine code and trim from the VIN or V5C.',
    source: 'Generation reference table (orientation only)',
  };
}

const ECU_NAMES = {
  eps: 'Electric power steering (EPS)', vsa: 'VSA: ABS / stability control', srs: 'SRS airbag', fwdRadar: 'Forward radar (Honda Sensing)',
  fwdCamera: 'Forward camera (Honda Sensing)', gateway: 'CAN gateway', transmission: 'Transmission / CVT control', engine: 'Engine control (PGM-FI)',
  combinationMeter: 'Instrument cluster', shiftByWire: 'Shift-by-wire', electricBrakeBooster: 'Electric brake booster', hybrid: 'Hybrid control',
  body: 'Body control', hud: 'Head-up display', adas: 'ADAS', parkingAdas: 'Parking ADAS', epb: 'Electric parking brake',
};

function parseYears(label) {
  const m = label.match(/(\d{4})(?:-(\d{2,4}))?/);
  if (!m) return null;
  const a = Number(m[1]);
  let b = m[2] ? Number(m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2]) : a;
  return [a, b];
}

export async function opendbcMatch(make, model, year) {
  let data;
  try { data = await loadData('data/honda.json'); } catch { return null; }
  const want = `${make} ${model}`.toLowerCase().replace(/\s+/g, ' ').trim();
  const y = Number(year);
  const matches = [];
  for (const p of data.platforms) {
    for (const label of p.models) {
      const name = label.replace(/\s*\d{4}(?:-\d{2,4})?.*$/, '').toLowerCase();
      if (!want || !(name.startsWith(want) || want.startsWith(name))) continue;
      const yr = parseYears(label);
      const yearOK = !y || (yr && y >= yr[0] && y <= yr[1]);
      matches.push({ platform: p.platform, family: p.family, label, yearOK, ecus: p.ecus, dbc: p.dbc });
    }
  }
  const exact = matches.filter((m) => m.yearOK);
  const pick = exact.length ? exact : matches;
  if (!pick.length) return { status: 'UNKNOWN', note: 'No matching opendbc platform for this Honda/Acura model.', source: data.source };
  const platforms = [...new Map(pick.map((m) => [m.platform, m])).values()];
  const ecus = {};
  for (const p of platforms) for (const k of Object.keys(p.ecus)) ecus[k] = ECU_NAMES[k] || k;
  const dbcName = platforms[0].dbc?.pt || platforms[0].dbc?.['0'] || Object.values(platforms[0].dbc || {})[0];
  const msgs = (data.dbc_messages[dbcName] || []).map((m) => ({ id: m.id, name: m.name, signals: m.signals.slice(0, 8) }));
  return {
    status: exact.length ? 'LIKELY' : 'POSSIBLE',
    platforms: platforms.map((p) => ({ platform: p.platform, family: p.family, label: p.label })),
    ecusSeen: ecus,
    dbc: dbcName,
    canMessages: msgs,
    note: data.note,
    source: data.source,
  };
}

const SYSTEM_WORDS = [
  ['Starting system', /start|crank|click|immobil|key/i], ['Charging system', /battery|charg|alternator|flat|drain|\bdim|click/i],
  ['Immobiliser', /immobil|key|green key light/i], ['Engine / PGM-FI', /engine|misfire|idle|power|stall|knock|check engine|p0|p1/i],
  ['CVT / transmission', /cvt|gear|transmission|slip|judder/i], ['ABS / VSA', /abs|vsa|brake|stability|traction|wheel speed|c0/i],
  ['EPS (electric power steering)', /steer|eps/i], ['SRS / airbag', /airbag|srs|b00/i], ['Honda Sensing / ADAS', /sensing|adas|radar|camera|lane|acc|collision/i],
  ['TPMS / deflation warning', /tpms|tyre pressure|tire pressure|deflation/i], ['A/C and HVAC', /a\/c|aircon|air con|air conditioning|heater|hvac|blower/i],
  ['Cooling system', /overheat|coolant|temperature|radiator|fan/i], ['Fuel and emissions', /fuel|evap|emission|catalyst|o2|lambda/i],
  ['CAN communication', /u0|communication|can bus|network|multiple warning/i], ['Body electronics (BCM)', /window|lock|central locking|light|wiper|bcm/i],
  ['Infotainment / cameras / parking sensors', /radio|infotainment|screen|camera|parking sensor/i],
];

export function relevantSystems(text) {
  return SYSTEM_WORDS.filter(([, re]) => re.test(text)).map(([n]) => n);
}

export async function hondaContext(profile, caseText) {
  if (!isHonda(profile.make)) return null;
  const out = { make: profile.make, systems: relevantSystems(caseText), facts: [], sources: [] };
  if (isCivic(profile.make, profile.model)) out.civic = civicGeneration(profile.year, profile.market);
  out.opendbc = await opendbcMatch(profile.make, profile.model, profile.year);
  if (out.opendbc?.source) out.sources.push(out.opendbc.source);
  try {
    const { makers, source } = await loadData('data/makers.json');
    const h = makers.find((m) => /honda/i.test(m.make));
    if (h) { out.facts = h.facts; out.sources.push(source); }
  } catch { /* optional */ }
  out.marketNote = ukMarket(profile.market)
    ? 'UK/EU-market car: specifications, engines and equipment can differ from US-market Civics; US recall campaigns do not automatically apply.'
    : (profile.market ? '' : 'Market not given: a US-market Civic is not identical to a UK/EU Civic. Add the country/market.');
  return out;
}

export const _test = { CIVIC_GENERATIONS, parseYears, ukMarket };
