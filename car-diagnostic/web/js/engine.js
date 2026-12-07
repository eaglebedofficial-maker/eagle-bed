// Diagnostic engine. DOM-free so it runs in the browser and in Node tests.
//
// symptoms -> vehicle identification -> image analysis -> document analysis ->
// DTC analysis -> vehicle-specific research -> known faults -> decision tree ->
// causes -> ranked hypotheses -> tests -> confirmation -> repair -> safety
//
// The AI does the reasoning; this module supplies verified data around it and
// enforces the rules it must not break (safety floor, confidence limits, real
// sources only, database DTC meanings, evidence gate).
import * as DTC from './dtc.js';
import * as Safety from './safety.js';
import * as Honda from './honda.js';
import * as Knowledge from './knowledge.js';
import { IMAGE_SCHEMA, DOC_SCHEMA, DIAGNOSIS_SCHEMA } from './schema.js';
import { imagePrompt, docPrompt, diagnosisPrompt } from './prompts.js';
import { maskVINs, words, clamp } from './util.js';

export const STAGES = [
  ['images', 'Analysing images'],
  ['vehicle', 'Reading vehicle information'],
  ['dtcs', 'Checking DTCs'],
  ['research', 'Researching known faults'],
  ['tree', 'Building diagnostic tree'],
  ['compare', 'Comparing possible causes'],
  ['prepare', 'Preparing diagnosis'],
];

const SYSTEM_WORD_RE = /start|crank|stall|idle|misfir|shak|vibrat|noise|knock|click|squeal|rattle|grind|whine|clunk|brake|abs|steer|gear|clutch|cvt|transmission|battery|flat|drain|charg|electric|fuse|light|warning|overheat|coolant|temperature|smell|smoke|leak|power|accelerat|a\/c|air ?con|heater|fuel|exhaust|tyre|tire|wheel|suspension|airbag|srs|dashboard|code|p0|engine/i;

export function newCase() {
  return { profile: {}, symptoms: '', manualDtcs: [], attachments: [], obd: null, analyses: {}, vin: null, research: {}, history: [], result: null };
}

const PROFILE_FIELDS = ['make', 'model', 'year', 'trim', 'engine', 'displacement', 'engineCode', 'fuel', 'transmission', 'drive', 'mileage', 'market', 'vinMasked', 'registration', 'modifications', 'previousRepairs', 'serviceHistory'];

function profileSummary(p) {
  const out = {};
  for (const k of PROFILE_FIELDS) if (p[k] && String(p[k]).trim()) out[k] = maskVINs(String(p[k]).trim());
  delete out.registration; // never needed for diagnosis, never sent
  return out;
}

// ---------------------------------------------------------------- attachments
async function analyseAttachments(c, ai, emit) {
  const todo = c.attachments.filter((a) => ['image', 'pdf', 'text'].includes(a.kind) && a.status !== 'rejected' && !c.analyses[a.hash]);
  if (!todo.length) return { note: c.attachments.length ? 'No new attachments: earlier analysis reused' : 'No attachments' };
  if (!ai.available) {
    for (const a of todo) { a.status = 'not analysed'; a.note = 'No AI engine: attachment kept but not analysed'; }
    return { skipped: true, note: 'No AI engine available: attachments not analysed' };
  }
  const prof = profileSummary(c.profile);
  const profText = Object.keys(prof).length ? `Owner-supplied vehicle details (may be wrong): ${JSON.stringify(prof)}.` : 'No vehicle details were supplied.';
  const images = c.attachments.filter((a) => a.kind === 'image');
  let done = 0;
  const work = todo.map((a) => async () => {
    a.status = 'analysing'; emit();
    try {
      if (a.kind === 'image') {
        const n = images.indexOf(a) + 1;
        const r = await ai.json(imagePrompt(n, images.length, profText, a.name), { images: [a.aiBlob], schema: IMAGE_SCHEMA, tier: 'default', effort: 'medium' });
        c.analyses[a.hash] = { kind: 'image', result: r };
      } else {
        const r = await ai.json(docPrompt(a.name, a.text || ''), { schema: DOC_SCHEMA, tier: 'default', effort: 'medium' });
        const entry = { kind: 'document', result: r };
        if (a.pageImages?.length) {
          entry.pages = [];
          for (let i = 0; i < a.pageImages.length; i++) {
            entry.pages.push(await ai.json(imagePrompt(i + 1, a.pageImages.length, `${profText} This is page ${i + 1} of the scanned document.`, a.name), { images: [a.pageImages[i]], schema: IMAGE_SCHEMA, tier: 'default', effort: 'medium' }));
          }
        }
        c.analyses[a.hash] = entry;
      }
      a.status = 'analysed';
    } catch (e) {
      a.status = 'failed'; a.note = e.message;
    }
    done++; emit();
  });
  // Two at a time: fast, without flooding the AI rate limits.
  const queue = [...work];
  await Promise.all([0, 1].map(async () => { while (queue.length) await queue.shift()(); }));
  const failed = todo.filter((a) => a.status === 'failed').length;
  return { note: `${done - failed} analysed${failed ? `, ${failed} failed` : ''}` };
}

function imageResults(c) {
  return c.attachments.filter((a) => a.kind === 'image' && c.analyses[a.hash]?.result).map((a, i) => ({ n: i + 1, name: a.name, ...c.analyses[a.hash].result }));
}
function docResults(c) {
  return c.attachments.filter((a) => ['pdf', 'text'].includes(a.kind) && c.analyses[a.hash]?.result)
    .map((a, i) => ({ n: i + 1, name: a.name, ...c.analyses[a.hash].result, scanned_pages: c.analyses[a.hash].pages || [] }));
}

// ---------------------------------------------------------------- vehicle
function yearRange(s) {
  const m = String(s || '').match(/(\d{4})\s*(?:-|to|–)\s*(\d{4})/);
  if (m) return [Number(m[1]), Number(m[2])];
  const one = String(s || '').match(/\b(19|20)\d{2}\b/);
  return one ? [Number(one[0]), Number(one[0])] : null;
}

export function detectConflicts(c, imgs) {
  const out = [];
  const p = c.profile;
  for (const im of imgs) {
    const id = im.vehicle_identification;
    if (!id || !['CONFIRMED', 'LIKELY'].includes(id.status)) continue;
    if (p.make && id.make && !new RegExp(`^${id.make.trim().split(/\s+/)[0]}`, 'i').test(p.make.trim()) && !new RegExp(`^${p.make.trim().split(/\s+/)[0]}`, 'i').test(id.make.trim())) {
      out.push(`Image ${im.n} looks like a ${id.make} ${id.model || ''} (${id.status}) but the profile says ${p.make} ${p.model || ''}.`.replace(/\s+/g, ' '));
    } else if (p.model && id.model && !id.model.toLowerCase().includes(p.model.toLowerCase().split(/\s+/)[0]) && !p.model.toLowerCase().includes(id.model.toLowerCase().split(/\s+/)[0])) {
      out.push(`Image ${im.n} looks like a ${id.model} (${id.status}) but the profile says ${p.model}.`);
    }
    const yr = yearRange(id.year_range);
    if (p.year && yr && (Number(p.year) < yr[0] - 1 || Number(p.year) > yr[1] + 1)) out.push(`Image ${im.n} suggests model years ${id.year_range} but the profile says ${p.year}.`);
  }
  const lightsSeen = imgs.flatMap((im) => (im.warning_lights || []).map((w) => w.name)).filter(Boolean);
  if (lightsSeen.length && /\bno (?:warning )?lights?\b|\bno lights? (?:are )?on\b/i.test(c.symptoms)) out.push(`The description says no warning lights, but image analysis shows: ${lightsSeen.join(', ')}.`);
  const obdCodes = c.obd?.dtcs ? [...(c.obd.dtcs.stored || []), ...(c.obd.dtcs.pending || [])] : null;
  if (obdCodes && !obdCodes.length && /check engine|engine (?:warning )?light|\bmil\b/i.test(c.symptoms)) out.push('The OBD scan found no stored or pending codes while the description mentions the engine warning light (it may be a different lamp, or codes may have been cleared).');
  if (c.vin?.local?.make && p.make && !new RegExp(c.vin.local.make.name.split(/\W/)[0], 'i').test(p.make)) out.push(`The VIN manufacturer code points to ${c.vin.local.make.name}, but the profile says ${p.make}.`);
  const decoded = c.vin?.nhtsa?.fields;
  if (decoded?.Make && p.make && decoded.Make.toLowerCase() !== p.make.toLowerCase()) out.push(`NHTSA decodes the VIN as ${decoded.Make} ${decoded.Model || ''}, but the profile says ${p.make}.`);
  return out;
}

function identifyVehicle(c, imgs) {
  const p = c.profile;
  if (p.make && p.model) return { make: p.make, model: p.model, year: p.year || '', status: p.year ? 'CONFIRMED' : 'LIKELY', basis: 'Vehicle profile entered by the user' + (p.year ? '' : ' (year missing)') };
  const ranked = imgs.map((im) => im.vehicle_identification).filter((v) => v && v.make && v.status !== 'UNKNOWN')
    .sort((a, b) => ['CONFIRMED', 'LIKELY', 'POSSIBLE'].indexOf(a.status) - ['CONFIRMED', 'LIKELY', 'POSSIBLE'].indexOf(b.status));
  if (ranked.length) { const v = ranked[0]; return { make: v.make, model: v.model, year: v.year_range, generation: v.generation, body: v.body_style, status: v.status, basis: `From photo: ${v.basis}` }; }
  if (p.make) return { make: p.make, model: '', year: p.year || '', status: 'POSSIBLE', basis: 'Only the make was given' };
  return { status: 'UNKNOWN', basis: 'No vehicle details and no identifiable vehicle in the photos' };
}

// ---------------------------------------------------------------- DTCs
async function collectDTCs(c, imgs, docs, make) {
  const origins = new Map();
  const add = (code, from) => { const k = code.toUpperCase(); if (!/^[PBCU][0-3][0-9A-F]{3}$/.test(k)) return; (origins.get(k) || origins.set(k, new Set()).get(k)).add(from); };
  c.manualDtcs.forEach((d) => add(d, 'entered by user'));
  DTC.extract(c.symptoms).forEach((d) => add(d, 'description'));
  imgs.forEach((im) => (im.dtcs || []).forEach((d) => add(d, `image ${im.n}`)));
  docs.forEach((d) => { (d.dtcs || []).forEach((x) => add(x, `document ${d.n}`)); DTC.extract(c.attachments.find((a) => a.name === d.name)?.text).forEach((x) => add(x, `document ${d.n}`)); });
  if (c.obd?.dtcs) {
    for (const k of ['stored', 'pending', 'permanent']) (c.obd.dtcs[k] || []).forEach((d) => add(d, `OBD scan (${k})`));
  }
  const out = [];
  for (const [code, from] of origins) {
    const l = await DTC.lookup(code, make);
    const fam = await DTC.family(code, 6);
    const ev = /^P0[ABC]/.test(code) ? await DTC.evFamily(code, make) : [];
    out.push({ ...l, origins: [...from], family: fam, evFamilies: ev });
  }
  return out;
}

export function dtcMeaning(l) {
  if (l.makeSpecific.length) return { text: l.makeSpecific.map((r) => r.text).join(' / '), basis: `${l.makeSpecific[0].make} definition`, verified: true };
  if (l.scope === 'SAE generic' && l.generic.length) return { text: l.generic[0].text, basis: 'SAE generic definition', verified: true };
  if (l.sister.length) return { text: l.sister.map((r) => `${r.make}: ${r.text}`).join(' / '), basis: 'sister-brand definition (unconfirmed for this make)', verified: false };
  return { text: 'Meaning cannot be verified from the installed databases.', basis: 'not found', verified: false };
}

// ---------------------------------------------------------------- research
function classify(url) {
  const h = (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  if (/(^|\.)nhtsa\.gov$|(^|\.)gov\.uk$|dvsa|europa\.eu/.test(h)) return 'official';
  if (/honda\.(co\.uk|com|de|fr|eu)|hondanews|global\.honda|toyota|ford\.|vw\.|volkswagen|bmw|mercedes|hyundai|kia\.|nissan|mazda|subaru|lexus/.test(h)) return 'manufacturer';
  if (/reddit|forum|forums|civicx|10thcivic|civicforums|clubs|mumsnet|pistonheads|facebook|youtube|quora/.test(h)) return 'community';
  return 'web';
}

async function research(c, ai, veh, dtcs, reg) {
  const notes = [];
  const out = { text: '', webSources: [], nhtsa: null };
  const hasVehicle = veh.make && veh.model;
  if (ai.nhtsa && hasVehicle && /^\d{4}$/.test(String(c.profile.year || ''))) {
    const key = `nhtsa|${veh.make}|${veh.model}|${c.profile.year}`.toLowerCase();
    try {
      out.nhtsa = c.research[key] || (c.research[key] = await ai.recalls(veh.make, veh.model, c.profile.year));
      if (out.nhtsa.recalls) reg.add({ title: `NHTSA recalls: ${c.profile.year} ${veh.make} ${veh.model} (${out.nhtsa.recalls.count})`, url: out.nhtsa.recalls.url, kind: 'official', note: 'US-market campaigns; UK cars may differ' });
      if (out.nhtsa.complaints) reg.add({ title: `NHTSA owner complaints: ${c.profile.year} ${veh.make} ${veh.model} (${out.nhtsa.complaints.count})`, url: out.nhtsa.complaints.url, kind: 'community', note: 'Owner reports, not verified by NHTSA' });
      if (out.nhtsa.errors?.length) notes.push([...new Set(out.nhtsa.errors)].join('; '));
    } catch (e) { notes.push('NHTSA: ' + e.message); }
  }
  if (ai.research && (hasVehicle || dtcs.length)) {
    const sym = words(c.symptoms).slice(0, 40).join(' ');
    const q = `Automotive fault research. Vehicle: ${[c.profile.year, veh.make, veh.model, c.profile.engine, c.profile.engineCode, c.profile.transmission].filter(Boolean).join(' ') || 'unknown'}; market: ${c.profile.market || 'unknown'}. ` +
      `Symptoms: ${sym || 'none given'}. Codes: ${dtcs.map((d) => d.code).join(', ') || 'none'}. ` +
      'Find known faults, technical service bulletins, recalls and common causes for this exact vehicle and symptom. Prefer manufacturer and official sources; label forum reports as community. Summarise in under 250 words with facts only.';
    try {
      const r = c.research[q] || (c.research[q] = await ai.research(q));
      out.text = r.text;
      out.webSources = r.sources.map((s) => reg.add({ title: s.title, url: s.url, kind: classify(s.url) }));
    } catch (e) { notes.push('Web research failed: ' + e.message); }
  } else if (!ai.research) {
    notes.push(ai.mode === 'artifact' ? 'Live web research is not available inside the artifact; installed databases used' : 'No research engine available');
  } else notes.push('Skipped: no vehicle or codes to research');
  return { ...out, note: notes.join('. ') };
}

// ---------------------------------------------------------------- sources
function sourceRegistry() {
  const list = [];
  return {
    list,
    add(src) {
      const { id: _old, cited: _c, ...s } = src;
      const found = list.find((x) => (s.url && x.url === s.url) || x.title === s.title);
      if (found) return found.id;
      const id = `S${list.length + 1}`;
      list.push({ ...s, id });
      return id;
    },
  };
}

// ---------------------------------------------------------------- evidence gate
export function evidenceGate(c, { imgs, docs, dtcs, veh }) {
  const w = words(c.symptoms).length;
  const objective = dtcs.length + imgs.length + docs.length + (c.obd ? 1 : 0);
  const hasSystem = SYSTEM_WORD_RE.test(c.symptoms);
  const known = veh.status !== 'UNKNOWN';
  if (!objective && (!w || (w < 6 && !hasSystem) || (!hasSystem && !known))) {
    return {
      pass: false,
      missing: [
        !w || !hasSystem ? { item: 'What the car is doing', why: 'The description does not yet name a symptom or system.', how_to_get: 'Say what happens, when it happens (cold/hot, speed, turning, braking), and since when.' } : null,
        !known ? { item: 'Make, model and year', why: 'Diagnosis and parts depend on the exact vehicle.', how_to_get: 'Fill in the Vehicle Profile, or upload a photo of the car and of the V5C model line.' } : null,
        { item: 'Warning lights or codes', why: 'Lamps and stored codes narrow the system quickly.', how_to_get: 'Photograph the dashboard with the ignition on, or read codes with an OBD-II reader.' },
      ].filter(Boolean),
    };
  }
  return { pass: true };
}

// ---------------------------------------------------------------- confidence
const MEASURE_RE = /\b\d+(?:\.\d+)?\s?(?:v|volts?|mv|ohms?|\u03a9|k\u03a9|kpa|psi|bar|hz|amps?|ma)\b/i;
export function hasMeasurement(c, docs = []) {
  if (c.obd && Object.values(c.obd.live || {}).some((v) => v && v.value !== null && v.value !== undefined)) return true;
  const text = [c.symptoms, ...(c.history || []).filter((h) => h.role === 'user').map((h) => h.content), ...docs.map((d) => JSON.stringify(d))].join(' ');
  return MEASURE_RE.test(text);
}

export function governConfidence(ai, ctx) {
  const caps = [];
  const cap = (limit, reason) => caps.push({ limit, reason });
  if (ctx.veh.status === 'UNKNOWN') cap(45, 'Vehicle not identified');
  else if (!['CONFIRMED', 'LIKELY'].includes(ctx.veh.status)) cap(60, `Vehicle identification only ${ctx.veh.status}`);
  if (!ctx.objective) cap(55, 'Based on the description only: no codes, scan data, photos or documents');
  if (ctx.conflicts.length) cap(50, 'Conflicting evidence must be resolved');
  if (ctx.dtcs.length && !ctx.dtcs.some((d) => dtcMeaning(d).verified)) cap(60, 'No DTC meaning could be verified for this make');
  if (ai.status === 'needs_more_evidence') cap(35, 'The engine asked for more evidence');
  if (ctx.attachmentFailures) cap(70, 'Some attachments could not be analysed');
  if (!ctx.measured) cap(80, 'No test or measurement has confirmed the cause yet (codes and lamps point to a circuit, not a proven part)');
  const raw = clamp(Number(ai.confidence?.percent) || 0, 0, 100);
  const limit = Math.min(100, ...caps.map((c) => c.limit));
  const percent = Math.min(raw, limit);
  const level = percent >= 75 ? 'HIGH' : percent >= 50 ? 'MEDIUM' : 'LOW';
  return { percent, level, aiPercent: raw, capped: percent < raw, caps: caps.filter((c) => c.limit < raw), reasons: ai.confidence?.reasons || [], limiting: ai.confidence?.limiting_factors || [] };
}

const TORQUE_RE = /\b\d{1,3}(?:\.\d)?\s?(?:N[·.]?m|Nm|ft[- ]?lbs?|lb[- ]?ft)\b/i;
const HONDA_PN_RE = /\b\d{5}-[A-Z0-9]{3}-[A-Z0-9]{3,4}\b/g;

function auditText(ai, inputText) {
  const flags = [];
  const text = JSON.stringify({ ...ai, sources_used: [] });
  if (TORQUE_RE.test(text)) flags.push('The answer contains a torque figure. Torque values must come from the manufacturer\'s service data for this exact vehicle; treat it as unverified.');
  const pns = [...new Set(text.match(HONDA_PN_RE) || [])].filter((pn) => !inputText.includes(pn));
  if (pns.length) flags.push(`Part number(s) ${pns.join(', ')} were not in your photos or documents: unverified, check with a parts supplier using the VIN.`);
  return flags;
}

// ---------------------------------------------------------------- main run
export async function run(c, { ai, onStage = () => {}, onUpdate = () => {}, followUp = null } = {}) {
  const stage = (id, state, note = '') => onStage(id, state, note);
  const reg = sourceRegistry();

  stage('images', 'active');
  const att = await analyseAttachments(c, ai, onUpdate);
  stage('images', att.skipped ? 'skipped' : 'done', att.note);
  const imgs = imageResults(c), docs = docResults(c);
  imgs.forEach((im) => { im.source_id = reg.add({ title: `Image ${im.n}: ${im.name}`, kind: 'user-evidence' }); });
  docs.forEach((d) => { d.source_id = reg.add({ title: `Document ${d.n}: ${d.name}`, kind: 'user-evidence' }); });

  stage('vehicle', 'active');
  const veh = identifyVehicle(c, imgs);
  const conflicts = detectConflicts(c, imgs);
  const make = c.profile.make || (['CONFIRMED', 'LIKELY'].includes(veh.status) ? veh.make : '');
  let honda = null;
  if (Honda.isHonda(make)) {
    honda = await Honda.hondaContext({ ...c.profile, make, model: c.profile.model || veh.model }, c.symptoms);
    if (honda?.opendbc?.platforms) reg.add({ title: 'commaai/opendbc Honda platforms, ECUs and DBC messages', kind: 'database' });
    if (honda?.facts?.length) reg.add({ title: 'car-use Honda maker pack (tagged facts)', kind: 'database' });
  }
  if (c.vin?.nhtsa) reg.add({ title: 'NHTSA vPIC VIN decode (first 11 characters)', url: c.vin.nhtsa.url, kind: 'official' });
  if (c.obd) reg.add({ title: `car-use OBD-II read-only scan${c.obd.vehicle?.simulated ? ` (SIMULATED: ${c.obd.vehicle.simulated})` : ''}`, kind: 'obd' });
  stage('vehicle', 'done', `${veh.status}: ${[veh.year, veh.make, veh.model].filter(Boolean).join(' ') || 'unknown vehicle'}${conflicts.length ? ` - ${conflicts.length} conflict(s)` : ''}`);

  stage('dtcs', 'active');
  const dtcs = await collectDTCs(c, imgs, docs, make);
  const dbSources = new Set(dtcs.flatMap((d) => d.sources.map((s) => s.split(' ')[0])));
  if (dbSources.has('dtc-database')) reg.add({ title: 'Wal33D/dtc-database (generic + manufacturer DTCs)', url: 'https://github.com/Wal33D/dtc-database', kind: 'database' });
  if (dbSources.has('vehicle-db')) reg.add({ title: 'driveforgelabs/vehicle-db (DTCs with provenance)', url: 'https://github.com/driveforgelabs/vehicle-db', kind: 'database' });
  if (dtcs.some((d) => d.evFamilies.length)) reg.add({ title: 'vehicle-diagnostics EV fault families', kind: 'database' });
  stage('dtcs', 'done', dtcs.length ? `${dtcs.length} code(s): ${dtcs.map((d) => d.code + (dtcMeaning(d).verified ? '' : ' (unverified)')).join(', ')}` : 'No codes found');

  stage('research', 'active');
  const res = followUp && c.lastResearch ? c.lastResearch : await research(c, ai, veh, dtcs, reg);
  if (followUp && c.lastResearch) { for (const s of c.lastResearch.registry || []) reg.add(s); }
  c.lastResearch = { ...res, registry: reg.list.filter((s) => ['official', 'manufacturer', 'community', 'web'].includes(s.kind)) };
  stage('research', res.webSources?.length || res.nhtsa ? 'done' : 'skipped', res.note || `${res.webSources?.length || 0} web source(s)`);

  stage('tree', 'active');
  const caseText = [c.symptoms, ...imgs.map((i) => i.summary), ...docs.map((d) => d.summary), followUp || ''].join(' ');
  const k = await Knowledge.route(caseText + ' ' + dtcs.map((d) => d.code).join(' '), { hasDTC: dtcs.length > 0, hasDocs: docs.length > 0 });
  for (const u of k.used) reg.add({ title: `${u.name} (${u.detail})`, kind: 'skill' });
  const floor = Safety.assess({ text: c.symptoms + ' ' + (followUp || ''), dtcs: dtcs.map((d) => d.code), imageFindings: imgs.flatMap((i) => [...(i.warning_lights || []).map((w) => `${w.name} ${w.state}`), ...(i.leaks || []), ...(i.damage || [])]) });
  const objective = dtcs.length + imgs.length + docs.length + (c.obd ? 1 : 0);
  const gate = followUp ? { pass: true } : evidenceGate(c, { imgs, docs, dtcs, veh });
  stage('tree', 'done', `${k.trees.map((t) => t.title).join(', ') || 'general'} - ${k.skills.map((s) => s.name).join(', ')}`);

  const base = { createdAt: new Date().toISOString(), engine: ai.label, vehicle: veh, conflicts, honda, dtcs, knowledgeUsed: k.used, research: res, objective };

  if (!gate.pass) {
    stage('compare', 'skipped', 'Not enough evidence to compare causes');
    stage('prepare', 'done', 'Asking for more evidence');
    const safety = Safety.combine({ level: floor.level === 'SAFE' ? 'CAUTION' : floor.level, reason: 'Not enough information yet to judge safety: if anything feels unsafe, do not drive.', precautions: [] }, floor);
    return (c.result = { ...base, gated: true, status: 'needs_more_evidence', reply: 'I need more information before I can diagnose this responsibly. I have not guessed at a cause.', missing_information: gate.missing, photo_requests: ['A photo of the dashboard with the ignition on, showing any warning lights.'], causes: [], tests: [], evidence: [], safety, confidence: { percent: 0, level: 'LOW', aiPercent: 0, capped: false, caps: [{ limit: 0, reason: 'Evidence gate: no diagnosis attempted' }], reasons: [], limiting: ['Insufficient evidence'] }, sources: reg.list, showPercents: false, flags: [] });
  }
  if (!ai.available) {
    stage('compare', 'skipped', 'No AI engine: database results only');
    stage('prepare', 'done');
    const safety = Safety.combine({ level: floor.level === 'SAFE' ? 'CAUTION' : floor.level, reason: 'No AI analysis ran; safety judged from your description and codes only.', precautions: [] }, floor);
    return (c.result = { ...base, offline: true, status: 'needs_more_evidence', reply: 'The AI engine is not available, so only database lookups were done. Start the local server with Claude credentials or open the published artifact to run a full diagnosis.', causes: [], tests: [], evidence: [], safety, confidence: { percent: 0, level: 'LOW', aiPercent: 0, capped: false, caps: [], reasons: [], limiting: ['No AI analysis'] }, sources: reg.list, showPercents: false, flags: [] });
  }

  stage('compare', 'active');
  const caseData = {
    vehicle_profile: profileSummary(c.profile),
    vehicle_identification: veh,
    vin_decode: c.vin ? { local: c.vin.local, nhtsa: c.vin.nhtsa?.fields || null } : null,
    honda: honda ? { civic_generation: honda.civic || null, opendbc: honda.opendbc ? { status: honda.opendbc.status, platforms: honda.opendbc.platforms, ecus_seen: honda.opendbc.ecusSeen } : null, relevant_systems: honda.systems, maker_pack_facts: honda.facts, market_note: honda.marketNote } : null,
    symptoms: maskVINs(c.symptoms),
    images: imgs.map(({ n, name, image_type, warning_lights, visible_text, dtcs: d, part_numbers, damage, corrosion, connectors, wiring, leaks, wear, dashboard_messages, observations, quality_issues, follow_up_photos, summary, vehicle_identification, source_id }) =>
      ({ n, name, source_id, image_type, summary, warning_lights, dashboard_messages, dtcs: d, part_numbers, visible_text: (visible_text || []).slice(0, 15), damage, corrosion, connectors, wiring, leaks, wear, observations, quality_issues, follow_up_photos, vehicle_identification })),
    documents: docs.map(({ n, name, source_id, doc_type, summary, findings, work_done, parts, costs, measurements, concerns, scanned_pages }) => ({ n, name, source_id, doc_type, summary, findings, work_done, parts, costs, measurements, concerns, scanned_pages: scanned_pages.map((p) => p.summary) })),
    dtcs: dtcs.map((d) => { const m = dtcMeaning(d); return { code: d.code, found_in: d.origins, system: d.system, scope: d.scope, subsystem: d.subsystem, database_meaning: m.text, meaning_basis: m.basis, verified: m.verified, warnings: d.warnings, same_family_codes: d.family.map((f) => f.code), ev_fault_family: d.evFamilies.map((f) => ({ oem: f.oem, family: f.family, meaning: f.meaning, likely_causes: f.likely_causes, low_risk_checks: f.low_risk_checks })) }; }),
    obd_scan: c.obd ? { simulated: c.obd.vehicle?.simulated || false, vehicle: c.obd.vehicle, dtcs: c.obd.dtcs, freeze_frame: c.obd.freeze_frame, readiness: c.obd.readiness, live: c.obd.live } : null,
    research: { summary: res.text || null, nhtsa_recalls: res.nhtsa?.recalls ? res.nhtsa.recalls.items.slice(0, 10).map((r) => ({ component: r.component, summary: r.summary.slice(0, 300), date: r.date })) : null, nhtsa_complaints_by_component: res.nhtsa?.complaints?.by_component || null, note: res.note || null },
    deterministic_checks: { safety_floor: floor.level, safety_triggers: floor.triggers.map((t) => `${t.matched} -> ${t.level}`), conflicts, objective_evidence_items: objective },
    SOURCES: reg.list.map(({ id, title, kind }) => ({ id, title, kind })),
    conversation: followUp ? c.history.slice(-8) : [],
    previous_diagnosis: followUp && c.result ? { likely_issue: c.result.likely_issue, causes: (c.result.causes || []).map((x) => `${x.cause} (${x.likelihood})`), confidence: c.result.confidence?.percent } : null,
    follow_up_question: followUp || null,
  };
  const prompt = diagnosisPrompt(caseData, Knowledge.knowledgeText(k), !!followUp);
  let ai1;
  try {
    ai1 = await ai.json(prompt, { schema: DIAGNOSIS_SCHEMA, tier: 'complex', effort: 'high' });
  } catch (e) {
    stage('compare', 'failed', e.message);
    throw e;
  }
  stage('compare', 'done', `${(ai1.causes || []).length} causes ranked`);

  stage('prepare', 'active');
  const safety = Safety.combine(ai1.safety, floor);
  const conf = governConfidence(ai1, { veh, objective, conflicts, dtcs, attachmentFailures: c.attachments.some((a) => a.status === 'failed'), measured: hasMeasurement(c, docs) });
  const validIds = new Set(reg.list.map((s) => s.id));
  const cited = (ai1.sources_used || []).filter((id) => validIds.has(id));
  const dropped = (ai1.sources_used || []).filter((id) => !validIds.has(id));
  const inputText = JSON.stringify({ imgs, docs });
  const flags = auditText(ai1, inputText);
  if (dropped.length) flags.push(`Removed ${dropped.length} citation(s) that did not match a consulted source.`);
  const showPercents = objective > 0 && (ai1.causes || []).some((x) => Number.isFinite(x.percent));
  // Manufacturer information must trace to a consulted source that could hold it (not a skill or the DTC lists).
  const mfrOK = new Set(reg.list.filter((s) => !['skill', 'database'].includes(s.kind)).map((s) => s.id));
  const mfr = (ai1.manufacturer_info || []).filter((m) => mfrOK.has(m.source_id));
  const mfrDropped = (ai1.manufacturer_info || []).length - mfr.length;
  if (mfrDropped) flags.push(`Removed ${mfrDropped} manufacturer item(s) (recall, bulletin or update) that did not come from a consulted source.`);
  const solutions = [...(ai1.solutions || [])].sort((a, b) => (a.rank || 99) - (b.rank || 99));
  const result = {
    ...base, ...ai1, solutions, manufacturer_info: mfr,
    status: ai1.status,
    conflicts: [...new Set([...conflicts, ...(ai1.conflicts || [])])],
    safety, confidence: conf, showPercents, flags,
    sources: reg.list.map((s) => ({ ...s, cited: cited.includes(s.id) })),
  };
  stage('prepare', 'done', `${safety.level}${safety.raisedBySafetyEngine ? ' (raised by safety rules)' : ''}, confidence ${conf.percent}%${conf.capped ? ' (limited)' : ''}`);
  c.result = result;
  return result;
}

export async function followUp(c, message, deps) {
  c.history.push({ role: 'user', content: maskVINs(message) });
  DTC.extract(message).forEach((d) => { if (!c.manualDtcs.includes(d)) c.manualDtcs.push(d); });
  const r = await run(c, { ...deps, followUp: maskVINs(message) });
  c.history.push({ role: 'assistant', content: r.reply || r.likely_issue || '' });
  return r;
}

// Compact, token-cheap case summary (what a follow-up or report needs).
export function caseSummary(c) {
  const r = c.result;
  return {
    vehicle: profileSummary(c.profile), symptoms: maskVINs(c.symptoms).slice(0, 1200),
    attachments: c.attachments.map((a) => ({ name: a.name, kind: a.kind, status: a.status })),
    dtcs: r?.dtcs?.map((d) => d.code) || [], likely_issue: r?.likely_issue, confidence: r?.confidence?.percent, safety: r?.safety?.level,
  };
}
