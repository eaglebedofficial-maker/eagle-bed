// Upload manager: images are compressed once (preview + an AI-sized copy),
// PDFs are read as text (scanned pages become images), text files are read
// as text. Each attachment is hashed so its analysis is never repeated.
import { sha256, uid, maskVINs } from './util.js';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const TEXT_EXT = /\.(txt|csv|tsv|json|log|md|xml|msl|ini|htm|html)$/i;
const MAX_FILE = 25 * 1024 * 1024;
const MAX_TEXT = 40000;

export function kindOf(file) {
  const t = (file.type || '').toLowerCase();
  if (IMAGE_TYPES.includes(t) || /\.(jpe?g|png|webp|gif)$/i.test(file.name)) return 'image';
  if (/\.(heic|heif)$/i.test(file.name) || /heic|heif/.test(t)) return 'heic';
  if (t === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf';
  if (t.startsWith('text/') || t === 'application/json' || TEXT_EXT.test(file.name)) return 'text';
  return 'other';
}

async function drawScaled(source, max, type, quality) {
  const w0 = source.width, h0 = source.height;
  const s = Math.min(1, max / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * s)), h = Math.max(1, Math.round(h0 * s));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.drawImage(source, 0, 0, w, h);
  return new Promise((res) => c.toBlob((b) => res(b), type, quality));
}

export async function compressImage(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (!bmp) throw new Error('This image could not be decoded');
  const ai = await drawScaled(bmp, 1568, 'image/jpeg', 0.86);   // what the model sees
  const thumb = await drawScaled(bmp, 360, 'image/webp', 0.7);  // what the page shows
  const dims = { w: bmp.width, h: bmp.height };
  bmp.close?.();
  return { ai, thumb, dims };
}

let pdfjsPromise = null;
function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = new Promise((res, rej) => {
      if (window.pdfjsLib) return res(window.pdfjsLib);
      const s = document.createElement('script');
      s.src = 'vendor/pdf.min.js';
      s.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
        res(window.pdfjsLib);
      };
      s.onerror = () => rej(new Error('PDF reader could not load'));
      document.head.appendChild(s);
    });
  }
  return pdfjsPromise;
}

export async function readPdf(file) {
  const pdfjs = await loadPdfJs();
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  let text = '';
  const n = Math.min(doc.numPages, 30);
  for (let i = 1; i <= n && text.length < MAX_TEXT; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    text += `\n[page ${i}]\n` + tc.items.map((it) => it.str).join(' ');
  }
  const pageImages = [];
  if (text.replace(/\[page \d+\]|\s/g, '').length < 80) {
    // Scanned PDF: render the first pages so vision can read them.
    for (let i = 1; i <= Math.min(doc.numPages, 3); i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale: 1.6 });
      const c = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      pageImages.push(await drawScaled(c, 1568, 'image/jpeg', 0.85));
    }
  }
  return { text: text.slice(0, MAX_TEXT), pages: doc.numPages, pageImages, truncated: text.length > MAX_TEXT || doc.numPages > n };
}

export async function makeAttachment(file) {
  const a = { id: uid(), name: file.name || 'pasted image', size: file.size, mime: file.type, kind: kindOf(file), status: 'queued', note: '' };
  if (file.size > MAX_FILE) { a.status = 'rejected'; a.note = 'Larger than 25 MB'; return a; }
  a.hash = await sha256(file);
  try {
    if (a.kind === 'image') {
      const { ai, thumb, dims } = await compressImage(file);
      Object.assign(a, { aiBlob: ai, thumbUrl: URL.createObjectURL(thumb), dims });
    } else if (a.kind === 'pdf') {
      const p = await readPdf(file);
      Object.assign(a, { text: maskVINs(p.text), pages: p.pages, pageImages: p.pageImages, truncated: p.truncated });
      if (p.pageImages.length) a.note = `Scanned PDF: ${p.pageImages.length} page(s) sent as images`;
    } else if (a.kind === 'text') {
      const t = await file.text();
      Object.assign(a, { text: maskVINs(t.slice(0, MAX_TEXT)), truncated: t.length > MAX_TEXT });
    } else if (a.kind === 'heic') {
      a.status = 'rejected'; a.note = 'HEIC photos cannot be read in the browser. Export as JPEG (iPhone: Settings > Camera > Formats > Most Compatible).';
    } else {
      a.status = 'stored'; a.note = 'Kept with the case but not analysed (unsupported type).';
    }
  } catch (e) {
    a.status = 'rejected'; a.note = e.message;
  }
  return a;
}
