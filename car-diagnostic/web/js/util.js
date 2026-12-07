// Shared helpers. No DOM access at import time so Node tests can load it.

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const uid = () => Math.random().toString(36).slice(2, 10);

export function fmtBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1048576).toFixed(1)} MB`;
}

export function todayISO(d = new Date()) {
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export async function sha256(data) {
  const buf = data instanceof Blob ? await data.arrayBuffer() : new TextEncoder().encode(String(data));
  const h = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Data loading works in the browser (fetch) and in Node tests (a loader is injected).
let loader = async (path) => {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`Could not load ${path} (${r.status})`);
  return r.json();
};
const cache = new Map();
export function setLoader(fn) { loader = fn; cache.clear(); }
export function loadData(path) {
  if (!cache.has(path)) cache.set(path, loader(path).catch((e) => { cache.delete(path); throw e; }));
  return cache.get(path);
}

// Mask the serial (last 6 characters) of any full VIN inside free text.
export function maskVINs(text) {
  return String(text ?? '').replace(/\b([A-HJ-NPR-Z0-9]{11})[A-HJ-NPR-Z0-9]{6}\b/gi, (m, p) => (/\d/.test(m) && /[A-Z]/i.test(m) ? `${p}******` : m));
}

export const words = (t) => String(t || '').trim().split(/\s+/).filter(Boolean);

export function blobToBase64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1]);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}

export function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
