// DTC engine: structure (SAE J2012), database lookup with provenance,
// and honesty about what cannot be verified.
import { loadData } from './util.js';

const LETTER = { P: 'Powertrain', B: 'Body', C: 'Chassis', U: 'Network / communication' };
const P_SUB = {
  '0': 'Fuel/air metering and auxiliary emission controls', '1': 'Fuel and air metering', '2': 'Fuel and air metering (injector circuit)',
  '3': 'Ignition system or misfire', '4': 'Auxiliary emission controls', '5': 'Vehicle speed, idle control and auxiliary inputs',
  '6': 'Computer and output circuits', '7': 'Transmission', '8': 'Transmission', '9': 'Transmission',
  A: 'Hybrid / electric propulsion', B: 'Hybrid / electric propulsion', C: 'Hybrid / electric propulsion',
};

export const DTC_RE = /\b([PBCU])([0-3])([0-9A-F])([0-9A-F]{2})\b/gi;

export function extract(text) {
  const out = new Set();
  for (const m of String(text || '').matchAll(DTC_RE)) out.add(m[0].toUpperCase());
  return [...out];
}

export function isManufacturerRange(code) {
  const c = code.toUpperCase();
  const d = c[1];
  if (d === '1') return true;
  if (c[0] === 'P' && d === '3') return 'P30P31P32P33'.includes(c.slice(0, 3));
  if (c[0] !== 'P' && d === '2') return true; // B2/C2/U2 are manufacturer-controlled
  return false;
}

export function structure(code) {
  const c = code.toUpperCase();
  const mfr = isManufacturerRange(c);
  return {
    code: c,
    system: LETTER[c[0]] || 'Unknown',
    scope: mfr ? 'Manufacturer-specific' : 'SAE generic',
    subsystem: c[0] === 'P' ? (P_SUB[c[2]] || 'Powertrain') : null,
  };
}

export function canonMake(make) {
  const m = String(make || '').trim().toUpperCase();
  return ({ CHEVY: 'CHEVROLET', VW: 'VOLKSWAGEN', MERCEDES: 'MERCEDES-BENZ', 'MERCEDES BENZ': 'MERCEDES-BENZ' })[m] || m;
}

export async function lookup(code, make) {
  const s = structure(code);
  const out = { ...s, generic: [], makeSpecific: [], sister: [], otherMakes: [], verified: false, warnings: [], sources: [] };
  let rec;
  try { rec = (await loadData(`data/dtc/${s.code[0]}.json`))[s.code]; } catch (e) { out.warnings.push('DTC database could not be loaded: ' + e.message); return out; }
  const meta = await loadData('data/dtc-meta.json').catch(() => ({ sister_brands: {} }));
  if (!rec) {
    out.warnings.push(`${s.code} is not in the installed databases (${meta.codes || 'n/a'} codes). Its meaning cannot be verified here.`);
    return out;
  }
  const mk = canonMake(make);
  const sisters = (meta.sister_brands || {})[mk] || [];
  for (const [text, src] of rec.g) out.generic.push({ text, sources: src });
  for (const [m, list] of Object.entries(rec.m)) {
    for (const [text, src] of list) {
      const row = { make: m, text, sources: src };
      if (m === mk) out.makeSpecific.push(row);
      else if (sisters.includes(m)) out.sister.push(row);
      else out.otherMakes.push(row);
    }
  }
  if (s.scope === 'SAE generic') {
    out.verified = out.generic.length > 0;
    if (out.makeSpecific.length) out.warnings.push(`The database also holds a ${mk} wording; compare both.`);
  } else {
    // Manufacturer range: a 'generic' row is unattributed and must not be applied to this car.
    if (out.generic.length) out.warnings.push('This is a manufacturer-specific code. Rows without a make are unattributed and are not applied.');
    if (!mk) out.warnings.push('Manufacturer-specific code and no make given: the meaning depends on the make.');
    else if (out.makeSpecific.length) out.verified = true;
    else if (out.sister.length) out.warnings.push(`No ${mk} entry; a sister brand (${out.sister.map((x) => x.make).join(', ')}) defines it. Treat as unconfirmed for ${mk}.`);
    else out.warnings.push(`No ${mk} definition in the installed databases. Meaning cannot be verified from the available evidence.`);
  }
  out.sources = [...new Set([...out.generic, ...out.makeSpecific, ...out.sister].flatMap((r) => r.sources))];
  return out;
}

// Codes in the same family that exist in the database (e.g. P030x around P0301).
export async function family(code, limit = 8) {
  const c = code.toUpperCase();
  try {
    const all = await loadData(`data/dtc/${c[0]}.json`);
    return Object.keys(all).filter((k) => k !== c && k.slice(0, 4) === c.slice(0, 4)).slice(0, limit)
      .map((k) => ({ code: k, text: all[k].g[0]?.[0] || Object.values(all[k].m)[0]?.[0]?.[0] || '' }));
  } catch { return []; }
}

export async function evFamily(code, make) {
  try {
    const { families, source } = await loadData('data/ev_faults.json');
    const mk = String(make || '').toLowerCase();
    const hits = families.filter((f) => (f.family_prefixes || [f.family]).some((p) => code.toUpperCase().startsWith(p.toUpperCase())));
    const ranked = hits.sort((a, b) => (b.oem === mk) - (a.oem === mk));
    return ranked.slice(0, 3).map((f) => ({ ...f, source, makeMatch: f.oem === mk }));
  } catch { return []; }
}
