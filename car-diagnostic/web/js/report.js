// Diagnostic report: one model, rendered as HTML (on screen / print) and PDF (jsPDF).
import { esc, todayISO } from './util.js';
import { dtcMeaning } from './engine.js';

export function buildReport(c, r) {
  const p = c.profile;
  const kv = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '');
  const vehicle = kv({
    Make: p.make, Model: p.model, Year: p.year, Trim: p.trim, Engine: [p.engine, p.displacement, p.engineCode].filter(Boolean).join(' / '),
    Fuel: p.fuel, Transmission: p.transmission, Drive: p.drive, Mileage: p.mileage, Market: p.market, 'VIN (masked)': p.vinMasked,
    Identification: r.vehicle ? `${r.vehicle.status} - ${r.vehicle.basis}` : '',
  });
  const S = [];
  S.push({ title: 'Vehicle', kv: vehicle });
  S.push({ title: 'Symptoms', text: c.symptoms || '(none entered)' });
  if (c.attachments.length) S.push({ title: 'Attachments', list: c.attachments.map((a) => `${a.name} (${a.kind}) - ${a.status}${a.note ? `: ${a.note}` : ''}`) });
  if (r.dtcs?.length) S.push({ title: 'Diagnostic trouble codes', table: { head: ['Code', 'System', 'Meaning (database)', 'Basis', 'Found in'], rows: r.dtcs.map((d) => { const m = dtcMeaning(d); return [d.code, `${d.system} - ${d.scope}`, m.text, m.verified ? m.basis : `UNVERIFIED (${m.basis})`, d.origins.join(', ')]; }) } });
  const obs = c.attachments.filter((a) => c.analyses[a.hash]?.result?.summary).map((a) => `${a.name}: ${c.analyses[a.hash].result.summary}`);
  if (obs.length) S.push({ title: 'Visual and document observations', list: obs });
  if (r.conflicts?.length) S.push({ title: 'Conflicting evidence', list: r.conflicts });
  if (r.research?.text || r.research?.nhtsa) S.push({ title: 'Research', text: [r.research.text, r.research.nhtsa?.recalls ? `NHTSA: ${r.research.nhtsa.recalls.count} US-market recall campaign(s) for this model year.` : '', r.research.note].filter(Boolean).join('\n\n') });
  S.push({ title: 'Diagnosis', kv: kv({ Status: r.status === 'needs_more_evidence' ? 'More evidence needed' : 'Diagnosis', 'Likely issue': r.likely_issue, Why: r.why, Summary: r.reply }) });
  S.push({ title: 'Confidence', kv: kv({ Overall: `${r.confidence.percent}% (${r.confidence.level})`, Reasons: (r.confidence.reasons || []).join('; '), Limits: [...(r.confidence.caps || []).map((x) => x.reason), ...(r.confidence.limiting || [])].join('; ') }) });
  if (r.evidence?.length) S.push({ title: 'Evidence', table: { head: ['Finding', 'Source', 'Strength'], rows: r.evidence.map((e) => [e.finding, e.source, e.strength]) } });
  if (r.causes?.length) S.push({ title: 'Possible causes (ranked)', table: { head: ['#', 'Cause', 'Likelihood', 'Evidence status'], rows: r.causes.map((x, i) => [String(i + 1), x.cause, `${x.likelihood}${r.showPercents && Number.isFinite(x.percent) ? ` (${x.percent}%)` : ''}`, x.status]) } });
  if (r.tests?.length) S.push({ title: 'Recommended tests', list: r.tests.map((t, i) => `${i + 1}. ${t.name}: ${t.how} Expected: ${t.expected}. ${t.interpretation}${t.safety_note ? ` Safety: ${t.safety_note}` : ''}`) });
  if (r.confirmation_criteria?.length) S.push({ title: 'Confirmation criteria', list: r.confirmation_criteria });
  if (r.solutions?.length) S.push({ title: 'Solutions (ranked, most likely first)', list: r.solutions.map((x, i) => `${i + 1}. ${x.title} [${x.who}; ${x.uk_cost_range || 'cost not estimated'}${x.time ? `; ${x.time}` : ''}]. Fixes: ${x.fixes_cause}. Choose this when: ${x.choose_when}. Steps: ${(x.steps || []).join(' / ')}${x.prevents_return ? `. Stops it coming back: ${x.prevents_return}` : ''}`) });
  if (r.likely_issue) S.push({ title: 'Manufacturer information', list: r.manufacturer_info?.length ? r.manufacturer_info.map((m) => `${m.type}: ${m.title}. ${m.applies}${m.action ? `. Action: ${m.action}` : ''} [${m.source_id}]`) : ['No recall, technical bulletin or software update for this fault was found in the consulted sources. Ask a dealer to check bulletins and updates against the VIN; UK recalls: gov.uk/check-vehicle-recall; US: nhtsa.gov/recalls.'] });
  if (r.repair) S.push({ title: 'Repair recommendation', kv: kv({ Recommended: r.repair.recommended, Difficulty: r.repair.difficulty, 'Labour time': r.repair.labour_time }) });
  if (r.repair?.parts?.length) S.push({ title: 'Parts potentially required', list: r.repair.parts.map((x) => `${x.part}${x.note ? ` - ${x.note}` : ''}`) });
  S.push({ title: 'Safety', kv: kv({ Level: r.safety.level, Why: r.safety.reason, Urgency: r.urgency, Precautions: (r.safety.precautions || []).join(' ') }) });
  S.push({ title: 'UK cost estimate', text: `${r.repair?.uk_cost_range || 'No estimate given.'} Price requires local parts/labour verification.` });
  if (r.missing_information?.length || r.photo_requests?.length) S.push({ title: 'Information still needed', list: [...(r.missing_information || []).map((m) => `${m.item}: ${m.how_to_get}`), ...(r.photo_requests || [])] });
  if (r.flags?.length || r.cannot_verify?.length) S.push({ title: 'Verification notes', list: [...(r.flags || []), ...(r.cannot_verify || []).map((x) => `Cannot verify: ${x}`)] });
  S.push({ title: 'Sources', list: (r.sources || []).map((s) => `[${s.id}] ${s.title}${s.url ? ` - ${s.url}` : ''} (${s.kind}${s.cited ? ', cited' : ''})`) });
  return { title: 'Diagnostic report', date: todayISO(), engine: r.engine, sections: S };
}

export function reportHTML(rep) {
  const sec = (s) => {
    let body = '';
    if (s.text) body += `<p>${esc(s.text).replace(/\n/g, '<br>')}</p>`;
    if (s.kv) body += `<dl>${s.kv.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
    if (s.list) body += `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if (s.table) body += `<div class="scroll"><table><thead><tr>${s.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    return `<section><h3>${esc(s.title)}</h3>${body}</section>`;
  };
  return `<header class="rep-head"><h2>${esc(rep.title)}</h2><p>${esc(rep.date)} · ${esc(rep.engine || '')}</p></header>${rep.sections.map(sec).join('')}
<p class="rep-foot">Generated by AI Car Diagnostic. AI-assisted guidance, not a substitute for inspection by a qualified technician. Verify specifications, torque values and part numbers against manufacturer service data.</p>`;
}

export function reportText(rep) {
  const out = [`${rep.title} - ${rep.date}`, ''];
  for (const s of rep.sections) {
    out.push(s.title.toUpperCase());
    if (s.text) out.push(s.text);
    if (s.kv) s.kv.forEach(([k, v]) => out.push(`${k}: ${v}`));
    if (s.list) s.list.forEach((x) => out.push(`- ${x}`));
    if (s.table) { out.push(s.table.head.join(' | ')); s.table.rows.forEach((r) => out.push(r.join(' | '))); }
    out.push('');
  }
  return out.join('\n');
}

let jspdfP = null;
function loadJsPDF() {
  if (!jspdfP) jspdfP = new Promise((res, rej) => {
    if (window.jspdf) return res(window.jspdf);
    const s = document.createElement('script');
    s.src = 'vendor/jspdf.umd.min.js';
    s.onload = () => res(window.jspdf);
    s.onerror = () => rej(new Error('PDF writer could not load'));
    document.head.appendChild(s);
  });
  return jspdfP;
}

// jsPDF's built-in fonts are Latin-1: replace characters they cannot draw.
const pdfSafe = (t) => String(t ?? '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/·/g, '-').replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF£]/g, '');

export async function reportPDF(rep) {
  const { jsPDF } = await loadJsPDF();
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 46;
  let y = M;
  const ensure = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };
  const para = (t, size = 10, style = 'normal', color = [30, 30, 30]) => {
    doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...color);
    for (const line of doc.splitTextToSize(pdfSafe(t), W - 2 * M)) { ensure(size * 1.35); doc.text(line, M, y); y += size * 1.35; }
  };
  doc.setFillColor(20, 22, 25); doc.rect(0, 0, W, 70, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('AI CAR DIAGNOSTIC - Diagnostic report', M, 42);
  doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.text(pdfSafe(`${rep.date}  |  ${rep.engine || ''}`), M, 58);
  y = 96;
  for (const s of rep.sections) {
    ensure(30); y += 6;
    doc.setDrawColor(220, 60, 50); doc.setLineWidth(1.2); doc.line(M, y - 9, M + 18, y - 9);
    para(s.title, 12, 'bold', [15, 15, 15]);
    if (s.text) para(s.text);
    if (s.kv) s.kv.forEach(([k, v]) => para(`${k}: ${v}`));
    if (s.list) s.list.forEach((x) => para(`- ${x}`));
    if (s.table) { para(s.table.head.join('  |  '), 9, 'bold', [80, 80, 80]); s.table.rows.forEach((r) => para(r.join('  |  '), 9)); }
    y += 4;
  }
  para('AI-assisted guidance, not a substitute for inspection by a qualified technician. Verify specifications, torque values and part numbers against manufacturer service data.', 8, 'italic', [110, 110, 110]);
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(140); doc.text(`Page ${i} of ${pages}`, W - M, H - 20, { align: 'right' }); }
  return doc.output('blob');
}
