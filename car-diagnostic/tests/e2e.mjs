// Browser end-to-end test. Needs the server running in replay mode:
//   DIAG_AI_PROVIDER=replay .venv/bin/python server.py --port 8765
//   node tests/e2e.mjs [http://127.0.0.1:8765] [screenshot-dir]
// The replay provider answers from tests/fixtures/replay.json (labelled TEST FIXTURE), so this
// tests the UI, uploads and the deterministic safeguards, not the live model.
import { createRequire } from 'node:module';
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:8765';
const SHOTS = process.argv[3] || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

function png(r, g, b, w = 320, h = 200) {
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3).map((_, i) => [r, g, b][i % 3])]);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function pdf(text) {
  const stream = `BT /F1 12 Tf 40 760 Td (${text}) Tj ET`;
  const objs = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', `<</Length ${stream.length}>>stream\n${stream}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
  let out = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return Buffer.from(out, 'latin1');
}

const results = [];
async function step(name, fn) {
  try { await fn(); results.push(['PASS', name]); console.log('PASS', name); }
  catch (e) { results.push(['FAIL', name, e.message]); console.log('FAIL', name, '\n   ', process.env.VERBOSE ? e.message : e.message.split('\n')[0]); }
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const shot = async (n) => SHOTS && page.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: true });
const resultText = () => page.locator('#resultBody').innerText();
async function runAndWait() {
  await page.click('#runBtn');
  await page.waitForFunction(() => document.querySelector('#runBtn').textContent === 'RUN DIAGNOSIS' && !document.querySelector('#runBtn').disabled, null, { timeout: 60000 });
}
async function fresh() {
  await page.goto(BASE); await page.evaluate(() => localStorage.clear()); await page.goto(BASE);
  await page.waitForFunction(() => !/Starting|Checking/i.test(document.querySelector('#engineChip span').textContent));
}

await step('page loads, engine and data chips populate, no errors', async () => {
  await fresh();
  assert.match(await page.locator('h1').innerText(), /AI CAR DIAGNOSTIC/);
  assert.match(await page.locator('#engineChip').innerText(), /Replay/);
  await page.waitForFunction(() => /DTCs/.test(document.querySelector('#dataChip').textContent));
  for (const id of ['#addPhoto', '#addFile', '#addDtc', '#runBtn']) assert.ok(await page.locator(id).isVisible(), id);
  assert.ok(await page.locator('#obdPanel').isVisible(), 'OBD panel in local mode');
  await shot('01-empty');
});

await step('ambiguous fault ("its broken") asks for evidence, no diagnosis invented', async () => {
  await fresh();
  await page.fill('#symptoms', "it's broken");
  await runAndWait();
  const t = await resultText();
  assert.match(t, /More evidence needed/i);
  assert.doesNotMatch(t, /Possible causes/i);
  assert.match(await page.locator('#stages').innerText(), /Preparing diagnosis/);
  await shot('02-ambiguous');
});

await step('Honda Civic UK profile shows generation and opendbc context', async () => {
  await fresh();
  const f = { make: 'Honda', model: 'Civic', year: '2018', engine: '1.0 VTEC Turbo', fuel: 'Petrol', transmission: 'Manual', mileage: '74000', market: 'UK' };
  for (const [k, v] of Object.entries(f)) await page.locator(`#profileForm [name=${k}]`).fill(v).catch(async () => page.locator(`#profileForm [name=${k}]`).selectOption(v));
  await page.waitForSelector('#hondaPanel:not([hidden])');
  await page.waitForFunction(() => /generation/i.test(document.querySelector('#hondaOut').textContent));
  const h = await page.locator('#hondaOut').innerText();
  assert.match(h, /10/); assert.match(h, /opendbc/i);
  assert.match(await page.locator('#profileSummary').innerText(), /2018 Honda Civic/);
});

await step('VIN is decoded and only a masked VIN is kept', async () => {
  await page.fill('#vinInput', 'SHHFK7H40JU000000');
  await page.click('#vinBtn');
  await page.waitForFunction(() => /VIN decode/.test(document.querySelector('#vinOut').textContent));
  const v = await page.inputValue('#vinInput');
  assert.equal(v.slice(11), '******');
  const stored = await page.evaluate(() => localStorage.getItem('cardiag.profile.v1'));
  assert.doesNotMatch(stored, /JU000000/);
  assert.match(await page.locator('#vinOut').innerText(), /Honda/i);
});

await step('DTC input shows database meaning', async () => {
  await page.click('#addDtc');
  await page.fill('#dtcInput', 'C0035 p0301');
  await page.press('#dtcInput', 'Enter');
  await page.waitForSelector('#dtcChips .dtc');
  const t = await page.locator('#dtcChips').innerText();
  assert.match(t, /C0035/); assert.match(t, /P0301/); assert.match(t, /misfire/i);
});

await step('multiple image upload + PDF upload create attachment cards', async () => {
  await page.setInputFiles('#photoInput', [
    { name: 'dashboard-abs.png', mimeType: 'image/png', buffer: png(200, 120, 20) },
    { name: 'scanner-screen.png', mimeType: 'image/png', buffer: png(20, 80, 160) },
  ]);
  await page.setInputFiles('#fileInput', [{ name: 'invoice.pdf', mimeType: 'application/pdf', buffer: pdf('Honda Civic invoice. ABS light on. Code C0035. Mileage 74000.') }]);
  await page.waitForFunction(() => document.querySelectorAll('#attachments .att').length === 3 && !/Reading|reading/.test(document.querySelector('#attachments').textContent), null, { timeout: 30000 });
  assert.equal(await page.locator('#attachments .att img').count(), 2, 'image thumbnails');
  assert.match(await page.locator('#attachments').innerText(), /PDF/);
});

await step('HEIC and unsupported files are handled with a clear status', async () => {
  await page.setInputFiles('#fileInput', [{ name: 'photo.heic', mimeType: 'image/heic', buffer: Buffer.from('xx') }]);
  await page.waitForFunction(() => /photo\.heic/.test(document.querySelector('#attachments').textContent) && !/Reading/.test(document.querySelector('#attachments').textContent));
  assert.match(await page.locator('#attachments').innerText(), /rejected|HEIC|JPEG/i);
  await page.locator('#attachments .att', { hasText: 'photo.heic' }).locator('.rm').click();
  assert.equal(await page.locator('#attachments .att').count(), 3);
});

await step('Civic ABS scenario: full workflow with safeguards', async () => {
  await page.fill('#symptoms', 'ABS and VSA lights came on together after hitting a pothole. Brakes feel normal. Speedometer works.');
  await runAndWait();
  const t = await resultText();
  for (const s of ['Safety', 'Diagnosis', 'Confidence', 'Evidence', 'Possible causes', 'Tests', 'Repair', 'Parts', 'Cost', 'Sources']) assert.match(t, new RegExp(s, 'i'), s);
  assert.match(t, /Price requires local parts\/labour verification/);
  assert.match(t, /Most likely fix/); assert.match(t, /Choose this when/);
  assert.equal(await page.locator('#resultBody .sol').count(), 3, 'three ranked solutions');
  assert.match(t, /Manufacturer information/); assert.doesNotMatch(t, /invented bulletin/, 'unsourced bulletin removed');
  assert.match(t, /CAUTION|DO NOT DRIVE/, 'safety raised above the fixture SAFE for ABS');
  assert.match(t, /Capped from 92%/, "confidence governor");
  assert.doesNotMatch(t, /\bS99\b/, 'fabricated source removed');
  assert.match(t, /torque/i, 'torque figure flagged');
  assert.match(t, /57450-TGG-A01/i, 'part number flagged');
  assert.match(t, /C0035/);
  assert.equal(await page.locator('#attachments .pill.analysed').count(), 3, 'images and PDF analysed');
  assert.ok(await page.locator('#reportBtn').isVisible());
  assert.ok(await page.locator('#chatPanel').isVisible());
  await shot('03-civic-abs');
});

await step('follow-up keeps the case', async () => {
  await page.fill('#askInput', 'I replaced the sensor yesterday and the light came back');
  await page.press('#askInput', 'Enter');
  await page.waitForFunction(() => !document.querySelector('#pending'), null, { timeout: 30000 });
  assert.match(await page.locator('#thread').innerText(), /changes the diagnostic path/i);
  assert.equal(await page.locator('#attachments .att').count(), 3);
});

await step('report dialog, PDF download and text copy', async () => {
  await page.click('#reportBtn');
  await page.waitForSelector('#reportDlg[open]');
  const r = await page.locator('#reportBody').innerText();
  assert.match(r, /DIAGNOSTIC REPORT/i); assert.match(r, /Honda/); assert.doesNotMatch(r, /JU000000/);
  await shot('04-report');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#pdfBtn')]);
  assert.match(dl.suggestedFilename(), /\.pdf$/);
  const buf = await (await dl.createReadStream()).toArray().then((c) => Buffer.concat(c));
  assert.equal(buf.subarray(0, 5).toString(), '%PDF-');
  await page.click('#closeDlg');
});

await step('wrong vehicle in photo is reported as a conflict', async () => {
  await page.setInputFiles('#photoInput', [{ name: 'ford-badge.png', mimeType: 'image/png', buffer: png(10, 10, 120) }]);
  await page.waitForFunction(() => /ford-badge/.test(document.querySelector('#attachments').textContent) && !/Reading/.test(document.querySelector('#attachments').textContent));
  await runAndWait();
  const t = await resultText();
  assert.match(t, /Conflicting evidence/i); assert.match(t, /Ford/i);
});

await step('OBD simulator read (read-only, VIN masked)', async () => {
  const opts = await page.locator('#obdSource option').allInnerTexts();
  assert.ok(opts.length > 1, 'scenarios listed');
  await page.selectOption('#obdSource', { index: 1 });
  await page.click('#obdBtn');
  await page.waitForFunction(() => /MIL/.test(document.querySelector('#obdOut').textContent) || document.querySelector('#obdOut .error'), null, { timeout: 90000 });
  const t = await page.locator('#obdOut').innerText();
  assert.match(t, /SIMULATED/); assert.doesNotMatch(t, /[A-HJ-NPR-Z0-9]{17}/);
});

await step('mobile layout stacks the columns', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(w <= 392, `no horizontal scroll (scrollWidth ${w})`);
  await shot('05-mobile');
});

await step('no uncaught page errors', async () => { assert.deepEqual(errors.filter((e) => !/favicon|status of 502/.test(e)), [], errors.join(' / ')); });

await browser.close();
const failed = results.filter((r) => r[0] === 'FAIL');
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
