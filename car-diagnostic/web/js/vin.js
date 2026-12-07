// VIN handling (ISO 3779 / FMVSS 565). Local, offline, and privacy-first:
// the app keeps only the masked VIN (first 11 characters) after decoding.
import { loadData } from './util.js';

const TRANSLIT = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
const WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const YEAR_CODES = 'ABCDEFGHJKLMNPRSTVWXY123456789'; // 30-year cycle, 1980/2010 start

export const clean = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const validFormat = (v) => /^[A-HJ-NPR-Z0-9]{17}$/.test(clean(v));
export const mask = (v) => { const c = clean(v); return c.length >= 11 ? `${c.slice(0, 11)}${'*'.repeat(Math.max(0, c.length - 11))}` : c; };

export function checkDigitOK(v) {
  const c = clean(v);
  if (c.length !== 17) return null;
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const ch = c[i];
    const val = /\d/.test(ch) ? Number(ch) : TRANSLIT[ch];
    if (val === undefined) return false;
    sum += val * WEIGHTS[i];
  }
  const r = sum % 11;
  return c[8] === (r === 10 ? 'X' : String(r));
}

// Model year from position 10. Ambiguous across 30-year cycles; position 7
// being a letter indicates 2010+ for North-American VINs. EU/UK VINs are not
// required to encode the year at all.
export function modelYears(v) {
  const c = clean(v);
  if (c.length < 10) return [];
  const idx = YEAR_CODES.indexOf(c[9]);
  if (idx < 0) return [];
  const a = 1980 + idx, b = 2010 + idx;
  if (/[A-Z]/.test(c[6])) return [b];
  if (/\d/.test(c[6])) return [a];
  return [a, b];
}

function region(c) {
  const f = c[0];
  if ('ABCDEFGH'.includes(f)) return 'Africa';
  if ('JKLMNPR'.includes(f)) return 'Asia';
  if ('STUVWXYZ'.includes(f)) return 'Europe';
  if ('12345'.includes(f)) return 'North America';
  if ('67'.includes(f)) return 'Oceania';
  if ('89'.includes(f)) return 'South America';
  return 'Unknown';
}

export async function decodeLocal(v) {
  const c = clean(v);
  const out = { masked: mask(c), length: c.length, validFormat: validFormat(c), checkDigit: checkDigitOK(c), wmi: c.slice(0, 3), region: c ? region(c) : 'Unknown', modelYears: modelYears(c), make: null, notes: [] };
  if (c.length && c.length !== 17) out.notes.push('A full VIN has 17 characters; this one has ' + c.length + '.');
  if (/[IOQ]/.test(String(v).toUpperCase())) out.notes.push('VINs never contain I, O or Q; check for a misread 1 or 0.');
  if (out.checkDigit === false) out.notes.push('Check digit does not match. Mandatory for North-American VINs only; many UK/EU VINs legitimately fail it.');
  if (out.region === 'Europe' || out.wmi === 'SHH') out.notes.push('UK/EU VINs need not encode the model year in position 10; confirm the year from the V5C.');
  try {
    const { makers } = await loadData('data/makers.json');
    const hit = makers.find((m) => (m.wmi || []).includes(out.wmi));
    if (hit) out.make = { name: hit.make, source: 'car-use maker pack WMI list' };
  } catch { /* data optional */ }
  return out;
}
