// UI controller. All values from the AI, files, databases and the server are
// treated as text: rendered with esc() or textContent, never as markup.
import * as E from './engine.js';
import * as VIN from './vin.js';
import * as DTC from './dtc.js';
import * as Honda from './honda.js';
import { initAI } from './ai.js';
import { initVoice } from './voice.js';
import { makeAttachment } from './uploads.js';
import { buildReport, reportHTML, reportText, reportPDF } from './report.js';
import { esc, fmtBytes, loadData, todayISO } from './util.js';

{
  const $ = (s) => document.querySelector(s);
  const c = E.newCase();
  let ai = null, voice = null, downloads = null, busy = false, ctl = null;
  const stageState = {};
  const LS = { profile: 'cardiag.profile.v1', symptoms: 'cardiag.symptoms.v1' };

  // ------------------------------------------------------------ storage (VIN never stored in full)
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  };

  // ------------------------------------------------------------ profile
  const form = $('#profileForm');
  const PROFILE_KEYS = ['make', 'model', 'year', 'trim', 'engine', 'displacement', 'engineCode', 'fuel', 'transmission', 'drive', 'mileage', 'market', 'registration', 'modifications', 'previousRepairs', 'serviceHistory'];

  function readProfile() {
    const fd = new FormData(form);
    for (const k of PROFILE_KEYS) c.profile[k] = String(fd.get(k) || '').trim();
    const vinField = String(fd.get('vin') || '').trim();
    if (!vinField) { c.profile.vinMasked = ''; c.vin = null; }
    else if (vinField.includes('*')) c.profile.vinMasked = vinField;
  }
  function saveProfile() {
    const { registration, ...keep } = c.profile; // registration is not persisted
    store.set(LS.profile, keep);
  }
  function profileLine() {
    const p = c.profile;
    const t = [p.year, p.make, p.model, p.engine].filter(Boolean).join(' ');
    $('#profileSummary').textContent = t || 'Not set';
  }
  let hondaTimer = 0;
  form.addEventListener('input', (e) => {
    if (e.target.name === 'vin') return;
    readProfile(); saveProfile(); profileLine();
    clearTimeout(hondaTimer); hondaTimer = setTimeout(renderHonda, 350);
  });
  $('#clearProfile').addEventListener('click', () => {
    form.reset(); c.profile = {}; c.vin = null; $('#vinOut').hidden = true; store.set(LS.profile, {}); profileLine(); renderHonda();
  });

  // VIN: decode, then keep only the first 11 characters.
  $('#vinBtn').addEventListener('click', async () => {
    const input = $('#vinInput');
    const raw = input.value.trim();
    if (!raw) return;
    const out = $('#vinOut');
    out.hidden = false; out.textContent = 'Decoding…';
    const local = await VIN.decodeLocal(raw);
    c.vin = { local };
    let nhtsaErr = '';
    if (ai?.nhtsa && VIN.clean(raw).length >= 11) {
      try { c.vin.nhtsa = await ai.decodeVIN(VIN.clean(raw).slice(0, 11)); } catch (e) { nhtsaErr = e.message; }
    }
    input.value = local.masked; c.profile.vinMasked = local.masked; saveProfile();
    renderVIN(nhtsaErr);
  });

  function renderVIN(nhtsaErr = '') {
    const out = $('#vinOut');
    const v = c.vin; if (!v) { out.hidden = true; return; }
    const l = v.local, f = v.nhtsa?.fields || {};
    const rows = [
      ['Kept', l.masked], ['Format', l.validFormat ? 'Valid 17-character VIN' : 'Not a valid 17-character VIN'],
      ['Check digit', l.checkDigit === null ? 'n/a' : l.checkDigit ? 'Matches' : 'Does not match'],
      ['Manufacturer code', `${l.wmi} - ${l.make ? l.make.name : 'not in installed WMI list'} (${l.region})`],
      ['Model year', l.modelYears.length ? l.modelYears.join(' or ') : 'not encoded'],
      ...Object.entries(f).map(([k, val]) => [k.replace(/([a-z])([A-Z])/g, '$1 $2'), val]),
    ];
    out.innerHTML = `<strong>VIN decode</strong>${v.nhtsa ? ' <span class="kind official">NHTSA vPIC</span>' : ''}<dl>${rows.map(([k, val]) => `<dt>${esc(k)}</dt><dd>${esc(val)}</dd>`).join('')}</dl>
      ${l.notes.map((n) => `<p class="warn-line">${esc(n)}</p>`).join('')}
      ${nhtsaErr ? `<p class="warn-line">NHTSA: ${esc(nhtsaErr)}</p>` : ''}
      ${!ai?.nhtsa ? '<p class="muted small">Official NHTSA decoding runs when the app is served by the local server.</p>' : ''}
      ${f.Make ? '<button type="button" class="btn sm" id="useVin">Fill empty fields from VIN</button>' : ''}
      <p class="muted small">The full VIN is not stored; only the first 11 characters are kept.</p>`;
    $('#useVin')?.addEventListener('click', () => {
      const map = { make: f.Make && f.Make[0] + f.Make.slice(1).toLowerCase(), model: f.Model, year: f.ModelYear, displacement: f.DisplacementL && `${f.DisplacementL} L`, fuel: f.FuelTypePrimary === 'Gasoline' ? 'Petrol' : f.FuelTypePrimary, drive: f.DriveType, engineCode: f.EngineModel };
      for (const [k, val] of Object.entries(map)) { const el = form.elements[k]; if (el && !el.value && val) { if (el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === val)) continue; el.value = val; } }
      readProfile(); saveProfile(); profileLine(); renderHonda();
    });
  }

  // ------------------------------------------------------------ Honda panel
  async function renderHonda() {
    const panel = $('#hondaPanel');
    if (!Honda.isHonda(c.profile.make)) { panel.hidden = true; return; }
    const h = await Honda.hondaContext(c.profile, $('#symptoms').value);
    panel.hidden = false;
    const parts = [];
    if (h.civic) {
      const g = h.civic;
      parts.push(g.generation ? `<p><span class="tag-s s-${g.status}">${esc(g.status)}</span> Civic generation ${esc(g.generation)} (${esc(g.marketBasis)}, ${esc(g.years.join('-'))})</p><p class="muted small">${esc(g.chassis)}. ${esc(g.note)}</p>` : `<p class="muted small">${esc(g.note)}</p>`);
    }
    if (h.marketNote) parts.push(`<p class="warn-line">${esc(h.marketNote)}</p>`);
    const o = h.opendbc;
    if (o?.platforms) {
      parts.push(`<p><strong>opendbc platform</strong> <span class="tag-s s-${esc(o.status)}">${esc(o.status)}</span><br>${o.platforms.map((p) => `${esc(p.label)} <span class="muted small">(${esc(p.platform)}, ${esc(p.family)})</span>`).join('<br>')}</p>`);
      const ecus = Object.values(o.ecusSeen);
      if (ecus.length) parts.push(`<p class="small"><strong>Modules seen on real cars</strong>: ${ecus.map(esc).join(', ')}</p>`);
      if (o.canMessages?.length) parts.push(`<details class="small"><summary>${o.canMessages.length} CAN messages in ${esc(o.dbc)}</summary><ul class="facts">${o.canMessages.slice(0, 40).map((m) => `<li><code>${esc(m.id)}</code> ${esc(m.name)}: ${esc(m.signals.join(', '))}</li>`).join('')}</ul></details>`);
    } else if (o) parts.push(`<p class="muted small">${esc(o.note)}</p>`);
    if (h.systems.length) parts.push(`<p class="small"><strong>Systems in play</strong>: ${h.systems.map(esc).join(', ')}</p>`);
    if (h.facts.length) parts.push(`<details class="small"><summary>car-use Honda facts (${h.facts.length})</summary><ul class="facts">${h.facts.map((f) => `<li>${esc(f.text)} <span class="kind">${esc(f.tag)}</span></li>`).join('')}</ul></details>`);
    parts.push(`<p class="muted small">Sources: ${h.sources.map(esc).join('; ')}</p>`);
    $('#hondaOut').innerHTML = parts.join('');
  }

  // ------------------------------------------------------------ symptoms + voice
  const sym = $('#symptoms');
  sym.addEventListener('input', () => { c.symptoms = sym.value; store.set(LS.symptoms, sym.value); });

  function setupVoice() {
    const btn = $('#voiceBtn');
    if (!voice) return;
    btn.hidden = false;
    let on = false;
    const live = $('#voiceLive');
    voice.on({
      partial: (t) => { live.hidden = false; live.textContent = `Listening: ${t}`; },
      final: (t) => {
        const add = t.trim(); if (!add) return;
        sym.value = (sym.value.trim() ? sym.value.trim() + ' ' : '') + add;
        c.symptoms = sym.value; store.set(LS.symptoms, sym.value); live.textContent = 'Listening…';
      },
      state: (listening, reason) => {
        on = listening; btn.setAttribute('aria-pressed', String(listening));
        btn.querySelector('span').textContent = listening ? 'Stop' : 'Voice';
        live.hidden = !listening && !reason;
        if (!listening) live.textContent = reason && !['stopped', 'viewer_stopped'].includes(reason) ? `Voice stopped (${reason}).` : '';
        if (!listening && (!reason || ['stopped', 'viewer_stopped'].includes(reason))) live.hidden = true;
      },
    });
    btn.addEventListener('click', () => { if (on) voice.stop(); else voice.start(); });
  }

  // ------------------------------------------------------------ DTC input
  $('#addDtc').addEventListener('click', () => {
    const f = $('#dtcForm'); f.hidden = !f.hidden; $('#addDtc').setAttribute('aria-expanded', String(!f.hidden));
    if (!f.hidden) $('#dtcInput').focus();
  });
  $('#dtcForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const codes = DTC.extract($('#dtcInput').value);
    if (!codes.length) { $('#dtcHint').textContent = 'Use the format P0301, C0035, B0001 or U0100.'; return; }
    for (const code of codes) if (!c.manualDtcs.includes(code)) c.manualDtcs.push(code);
    $('#dtcInput').value = ''; $('#dtcHint').textContent = 'Codes from photos, documents and OBD are added automatically.';
    renderDtcChips();
  });
  async function renderDtcChips() {
    const box = $('#dtcChips');
    const items = await Promise.all(c.manualDtcs.map(async (code) => ({ code, m: E.dtcMeaning(await DTC.lookup(code, c.profile.make)) })));
    box.innerHTML = items.map(({ code, m }) => `<span class="dtc" title="${esc(m.basis)}"><b>${esc(code)}</b><span>${esc(m.text)}</span><button type="button" data-rm="${esc(code)}" aria-label="Remove ${esc(code)}"><svg><use href="#i-x"/></svg></button></span>`).join('');
  }
  $('#dtcChips').addEventListener('click', (e) => {
    const code = e.target.closest('[data-rm]')?.dataset.rm; if (!code) return;
    c.manualDtcs = c.manualDtcs.filter((x) => x !== code); renderDtcChips();
  });

  // ------------------------------------------------------------ uploads
  $('#addPhoto').addEventListener('click', () => $('#photoInput').click());
  $('#addFile').addEventListener('click', () => $('#fileInput').click());
  for (const id of ['#photoInput', '#fileInput']) $(id).addEventListener('change', (e) => { addFiles([...e.target.files]); e.target.value = ''; });
  const dz = $('#dropzone');
  let dragDepth = 0;
  document.addEventListener('dragenter', (e) => { if (e.dataTransfer?.types?.includes('Files')) { dragDepth++; dz.classList.add('dragging'); } });
  document.addEventListener('dragleave', () => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) dz.classList.remove('dragging'); });
  document.addEventListener('dragover', (e) => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); });
  document.addEventListener('drop', (e) => {
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault(); dragDepth = 0; dz.classList.remove('dragging'); addFiles([...e.dataTransfer.files]);
  });
  document.addEventListener('paste', (e) => {
    const files = [...(e.clipboardData?.files || [])];
    if (files.length) { e.preventDefault(); addFiles(files); }
  });

  async function addFiles(files) {
    for (const f of files) {
      const placeholder = { id: 'p' + Math.random(), name: f.name || 'pasted image', size: f.size, kind: 'loading', status: 'reading' };
      c.attachments.push(placeholder); renderAttachments();
      const a = await makeAttachment(f);
      const i = c.attachments.indexOf(placeholder);
      if (c.attachments.some((x) => x.hash && x.hash === a.hash)) { c.attachments.splice(i, 1); }
      else c.attachments.splice(i, 1, a);
      renderAttachments();
    }
  }

  const fileIcon = (kind) => `<svg><use href="#${kind === 'image' ? 'i-photo' : 'i-file'}"/></svg>`;
  function renderAttachments() {
    const box = $('#attachments');
    box.innerHTML = c.attachments.map((a, i) => {
      const an = a.hash && c.analyses[a.hash];
      const r = an?.result;
      let detail = '';
      if (r) {
        const li = [];
        if (r.summary) li.push(r.summary);
        (r.warning_lights || []).forEach((w) => li.push(`Lamp: ${w.name} (${w.colour}, ${w.certainty})`));
        (r.dtcs || []).forEach((d) => li.push(`Code: ${d}`));
        (r.vehicle_identification?.status && r.vehicle_identification.status !== 'UNKNOWN') && li.push(`Vehicle: ${r.vehicle_identification.make} ${r.vehicle_identification.model} - ${r.vehicle_identification.status}`);
        (r.quality_issues || []).forEach((q) => li.push(`Quality: ${q}`));
        (r.follow_up_photos || []).forEach((q) => li.push(`Needed: ${q}`));
        detail = `<details><summary>What was found</summary><ul>${li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
      }
      const label = { image: 'Photo', pdf: `PDF${a.pages ? ` · ${a.pages} p` : ''}`, text: 'Document', other: 'File', heic: 'HEIC', loading: 'Reading' }[a.kind] || a.kind;
      const st = String(a.status || '').replace(/\s/g, '');
      return `<div class="att" data-i="${i}">
        <div class="thumb">${a.thumbUrl ? `<img src="${esc(a.thumbUrl)}" alt="${esc(a.name)}" loading="lazy" decoding="async">` : fileIcon(a.kind)}</div>
        <div class="meta"><span class="name" title="${esc(a.name)}">${esc(a.name)}</span>
          <span class="muted">${esc(label)} · ${esc(fmtBytes(a.size || 0))}</span>
          <span class="pill ${esc(st)}">${esc(a.status)}</span>${a.note ? `<span class="muted small">${esc(a.note)}</span>` : ''}</div>
        ${detail}
        ${a.kind !== 'loading' ? `<button type="button" class="rm" data-rmatt="${i}" aria-label="Remove ${esc(a.name)}"><svg><use href="#i-x"/></svg></button>` : ''}
      </div>`;
    }).join('');
    $('#dropHint').hidden = c.attachments.length > 0 && window.matchMedia('(max-width:600px)').matches;
  }
  $('#attachments').addEventListener('click', (e) => {
    const i = e.target.closest('[data-rmatt]')?.dataset.rmatt; if (i === undefined) return;
    const [a] = c.attachments.splice(Number(i), 1);
    if (a?.thumbUrl) URL.revokeObjectURL(a.thumbUrl);
    renderAttachments();
  });

  // ------------------------------------------------------------ OBD (local server only)
  async function setupOBD() {
    if (!ai?.obd) return;
    $('#obdPanel').hidden = false;
    try {
      const { scenarios } = await ai.obdScenarios();
      $('#obdSource').insertAdjacentHTML('beforeend', `<optgroup label="Virtual cars (simulator)">${scenarios.map((s) => `<option value="${esc(s.id)}">${esc(s.label)}</option>`).join('')}</optgroup>`);
    } catch { /* simulator list optional */ }
    $('#obdBtn').addEventListener('click', async () => {
      const out = $('#obdOut'); const btn = $('#obdBtn');
      btn.disabled = true; out.textContent = 'Reading (this can take up to a minute)…';
      try {
        c.obd = await ai.obdRead($('#obdSource').value || null);
        renderOBD();
      } catch (e) { out.innerHTML = `<p class="error">${esc(e.message)}</p>`; c.obd = null; }
      btn.disabled = false;
    });
  }
  function renderOBD() {
    const o = c.obd, out = $('#obdOut');
    if (!o) { out.textContent = ''; return; }
    const d = o.dtcs || {};
    const live = Object.entries(o.live || {}).filter(([, v]) => v && v.value !== null && v.value !== undefined).slice(0, 10);
    out.innerHTML = `${o.vehicle?.simulated ? `<p><span class="kind community">SIMULATED</span> ${esc(o.vehicle.simulated)}</p>` : `<p><span class="kind official">LIVE</span> ${esc(o.vehicle?.adapter || '')}</p>`}
      <dl><dt>MIL</dt><dd>${d.mil_on ? 'ON' : 'off'}</dd><dt>Stored</dt><dd>${esc((d.stored || []).join(', ') || 'none')}</dd><dt>Pending</dt><dd>${esc((d.pending || []).join(', ') || 'none')}</dd><dt>Permanent</dt><dd>${esc((d.permanent || []).join(', ') || 'none')}</dd>
      <dt>Incomplete monitors</dt><dd>${esc((o.readiness?.incomplete || []).join(', ') || 'none')}</dd>
      ${live.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v.value)} ${esc(v.unit || '')}</dd>`).join('')}</dl>
      <p class="muted small">Added to the case. Codes are included automatically when you run the diagnosis.</p>`;
  }

  // ------------------------------------------------------------ progress
  function renderStages() {
    $('#stages').innerHTML = E.STAGES.map(([id, label]) => {
      const s = stageState[id] || { state: 'pending', note: '' };
      return `<li class="${esc(s.state)}"><i class="dot"></i><span>${esc(label)}${s.note ? `<span class="note">${esc(s.note)}</span>` : ''}</span></li>`;
    }).join('');
  }

  // ------------------------------------------------------------ run
  $('#runBtn').addEventListener('click', runDiagnosis);
  async function runDiagnosis() {
    if (busy) { ctl?.abort?.(); return; }
    readProfile(); c.symptoms = sym.value;
    if (!c.symptoms.trim() && !c.attachments.length && !c.manualDtcs.length && !c.obd) {
      sym.focus(); sym.placeholder = 'Start here: describe what is happening with your vehicle…'; return;
    }
    busy = true; $('#runBtn').disabled = true; $('#runBtn').textContent = 'DIAGNOSING…';
    for (const [id] of E.STAGES) stageState[id] = { state: 'pending', note: '' };
    $('#progressPanel').hidden = false; $('#runError').hidden = true; renderStages();
    try {
      const r = await E.run(c, { ai, onStage: (id, state, note) => { stageState[id] = { state, note }; renderStages(); }, onUpdate: renderAttachments });
      renderAttachments(); renderResult(r);
      $('#chatPanel').hidden = false;
      $('#thread').innerHTML = r.reply ? `<div class="msg ai">${esc(r.reply)}</div>` : '';
      c.history = r.reply ? [{ role: 'assistant', content: r.reply }] : [];
    } catch (e) {
      $('#runError').hidden = false; $('#runError').textContent = `Diagnosis stopped: ${e.message}`;
    } finally {
      busy = false; $('#runBtn').disabled = false; $('#runBtn').textContent = 'RUN DIAGNOSIS';
    }
  }

  // ------------------------------------------------------------ follow-up
  $('#askForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = $('#askInput').value.trim(); if (!q || busy) return;
    readProfile(); c.symptoms = sym.value;
    $('#thread').insertAdjacentHTML('beforeend', `<div class="msg user">${esc(q)}</div><div class="msg ai" id="pending">Thinking…</div>`);
    $('#askInput').value = ''; busy = true;
    for (const [id] of E.STAGES) stageState[id] = { state: 'pending', note: '' };
    renderStages();
    try {
      const r = await E.followUp(c, q, { ai, onStage: (id, state, note) => { stageState[id] = { state, note }; renderStages(); }, onUpdate: renderAttachments });
      $('#pending').textContent = r.reply || r.likely_issue || 'Updated.';
      renderResult(r); renderDtcChips();
    } catch (err) { $('#pending').textContent = `Could not answer: ${err.message}`; }
    $('#pending')?.removeAttribute('id'); busy = false;
  });

  // ------------------------------------------------------------ result
  const lvlClass = (l) => 'lvl-' + String(l).replace(/\s/g, '');
  const sClass = (s) => 's-' + String(s || 'UNKNOWN').replace(/\s/g, '');
  function gauge(pct, level) {
    const p = Math.max(0, Math.min(100, pct)), cx = 75, cy = 80, r = 62, t = Math.PI * (1 - p / 100);
    const x = cx + r * Math.cos(t), y = cy - r * Math.sin(t);
    const col = level === 'HIGH' ? 'var(--green)' : level === 'MEDIUM' ? 'var(--amber)' : 'var(--red)';
    return `<svg viewBox="0 0 150 92" role="img" aria-label="Confidence ${p}%"><path d="M13 80A62 62 0 0 1 137 80" fill="none" stroke="var(--line2)" stroke-width="11" stroke-linecap="round"/>${p > 0 ? `<path d="M13 80A62 62 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round"/>` : ''}<text x="75" y="76" text-anchor="middle" fill="var(--ink)" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="30">${p}%</text></svg>`;
  }
  const sec = (title, lamp, body) => `<section class="rsec"><h3><i class="lamp ${lamp}"></i>${esc(title)}</h3>${body}</section>`;

  function hero(r) {
    const s = r.safety, cf = r.confidence, top = (r.solutions || [])[0];
    const gated = r.status === 'needs_more_evidence' && !r.likely_issue;
    return `<div class="hero ${lvlClass(s.level)}">
      <div class="hero-top"><span class="sbadge">${esc(s.level)}</span>${r.urgency ? `<span class="muted small">${esc(r.urgency)}</span>` : ''}</div>
      <p class="hero-issue">${esc(gated ? 'More evidence needed before a diagnosis' : r.likely_issue || 'No diagnosis yet')}</p>
      <div class="hero-row">
        <div class="hero-g">${gated ? '<span class="nr">Not rated</span>' : gauge(cf.percent, cf.level)}<span class="muted small">Confidence</span></div>
        ${top ? `<div class="hero-fix"><span class="muted small">Best first fix</span><strong>${esc(top.title)}</strong><span class="small">${esc(top.who)} · ${esc(top.uk_cost_range || 'cost not estimated')}</span></div>`
          : `<div class="hero-fix"><span class="muted small">Next step</span><strong>${esc(gated ? 'Add the evidence listed below' : 'Run the tests below')}</strong></div>`}
      </div></div>`;
  }

  function renderResult(r) {
    const h = [hero(r)];
    const s = r.safety;
    h.push(sec('Safety', s.level === 'SAFE' ? 'ok' : s.level === 'CAUTION' ? 'warn' : 'bad', `<div class="safety ${lvlClass(s.level)}"><span class="big">${esc(s.level)}</span><span class="muted small">${s.raisedBySafetyEngine ? `Raised from ${esc(s.aiLevel)} by the safety rules` : ''}</span><p>${esc(s.reason)}</p>${s.precautions?.length ? `<ul>${s.precautions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${r.urgency ? `<p><strong>Urgency:</strong> ${esc(r.urgency)}</p>` : ''}</div>`));

    if (r.status === 'needs_more_evidence' || r.missing_information?.length || r.photo_requests?.length) {
      const items = [...(r.missing_information || []).map((m) => `<li><strong>${esc(m.item)}</strong>: ${esc(m.why)} <span class="muted">${esc(m.how_to_get)}</span></li>`), ...(r.photo_requests || []).map((p) => `<li>${esc(p)}</li>`)];
      h.push(sec(r.status === 'needs_more_evidence' ? 'More evidence needed' : 'Would improve this diagnosis', 'warn', `<div class="ask-more">${r.status === 'needs_more_evidence' ? `<p>${esc(r.reply || 'I need more information before diagnosing this.')}</p>` : ''}<ul>${items.join('')}</ul></div>`));
    }

    if (r.likely_issue) {
      const v = r.vehicle || {};
      h.push(sec('Diagnosis', 'ok', `${r.likely_issue ? `<p class="issue">${esc(r.likely_issue)}</p>` : ''}${r.why ? `<p>${esc(r.why)}</p>` : ''}
        <p class="small"><span class="tag-s ${sClass(v.status)}">${esc(v.status || 'UNKNOWN')}</span> Vehicle: ${esc([v.year, v.make, v.model].filter(Boolean).join(' ') || 'not identified')} <span class="muted">(${esc(v.basis || '')})</span></p>
        ${r.honda?.civic?.generation ? `<p class="small muted">Honda Civic generation ${esc(r.honda.civic.generation)} (${esc(r.honda.civic.status)}): ${esc(r.honda.civic.note)}</p>` : ''}`));
    }

    const cf = r.confidence;
    if (r.status === 'needs_more_evidence' && !r.likely_issue) {
      const v = r.vehicle || {};
      h.push(sec('Confidence', 'bad', `<p><strong>Not rated.</strong> A confidence figure would be invented until there is evidence to weigh.</p><p class="small"><span class="tag-s ${sClass(v.status)}">${esc(v.status || 'UNKNOWN')}</span> Vehicle: ${esc([v.year, v.make, v.model].filter(Boolean).join(' ') || 'not identified')}</p>`));
    } else h.push(sec('Confidence', cf.level === 'HIGH' ? 'ok' : cf.level === 'MEDIUM' ? 'warn' : 'bad', `<div class="gauge"><span class="pct c-${esc(cf.level)}">${esc(cf.percent)}%</span><div><strong>Level: ${esc(cf.level)}</strong>
      ${cf.reasons.length ? `<ul>${cf.reasons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${cf.limiting.length ? `<p class="small muted">Limited by: ${cf.limiting.map(esc).join('; ')}</p>` : ''}
      ${cf.capped ? `<p class="cap">Capped from ${esc(cf.aiPercent)}%: ${cf.caps.map((x) => esc(x.reason)).join('; ')}.</p>` : ''}</div></div>`));

    if (r.conflicts?.length) h.push(sec('Conflicting evidence', 'bad', r.conflicts.map((x) => `<p class="flag">${esc(x)}</p>`).join('')));

    if (r.evidence?.length) h.push(sec('Evidence', 'ok', `<div class="scroll"><table class="tbl"><thead><tr><th>Finding</th><th>Source</th><th>Strength</th></tr></thead><tbody>${r.evidence.map((e) => `<tr><td>${esc(e.finding)}</td><td>${esc(e.source)}</td><td><span class="tag-s ${sClass(e.strength)}">${esc(e.strength)}</span></td></tr>`).join('')}</tbody></table></div>`));

    if (r.causes?.length) {
      const w = { HIGH: 90, MEDIUM: 55, LOW: 22 };
      h.push(sec('Possible causes', 'warn', `${r.causes.map((x, i) => { const pc = r.showPercents && Number.isFinite(x.percent) ? x.percent : null; return `<div class="cause"><span class="n">${i + 1}</span><div><strong>${esc(x.cause)}</strong><small><span class="tag-s ${sClass(x.status)}">${esc(x.status)}</span> ${esc(x.supporting)}${x.against ? ` · Against: ${esc(x.against)}` : ''}</small><div class="bar"><i class="${esc(x.likelihood)}" style="width:${pc ?? w[x.likelihood] ?? 20}%"></i></div></div><span class="L-${esc(x.likelihood)}"><strong>${esc(x.likelihood)}</strong>${pc !== null ? ` ${esc(pc)}%` : ''}</span></div>`; }).join('')}
        ${!r.showPercents ? '<p class="muted small">Percentages are withheld: there is not enough objective evidence (codes, scan data, photos) to justify them.</p>' : ''}`));
    }

    if (r.dtcs?.length) {
      const aiNotes = Object.fromEntries((r.dtc_analysis || []).map((d) => [d.code, d]));
      h.push(sec('Trouble codes', 'warn', r.dtcs.map((d) => {
        const m = E.dtcMeaning(d), n = aiNotes[d.code];
        return `<div class="dtc-card"><div class="head"><b>${esc(d.code)}</b><span class="tag-s ${m.verified ? 's-CONFIRMED' : 's-UNKNOWN'}">${m.verified ? 'DATABASE' : 'UNVERIFIED'}</span><span class="muted small">${esc(d.system)} · ${esc(d.scope)}${d.subsystem ? ` · ${esc(d.subsystem)}` : ''}</span></div>
          <p>${esc(m.text)} <span class="muted small">(${esc(m.basis)}; ${esc(d.sources.join(', ') || 'no source')})</span></p>
          ${d.warnings.map((w2) => `<p class="warn-line">${esc(w2)}</p>`).join('')}
          <p class="muted small">Found in: ${esc(d.origins.join(', '))}${d.family.length ? ` · Related codes: ${esc(d.family.map((f) => f.code).join(', '))}` : ''}</p>
          ${n ? `<details class="small"><summary>Analysis</summary>${n.vehicle_specific_note ? `<p>${esc(n.vehicle_specific_note)}</p>` : ''}${n.common_causes?.length ? `<p><strong>Common:</strong> ${n.common_causes.map(esc).join(', ')}</p>` : ''}${n.rare_causes?.length ? `<p><strong>Less common:</strong> ${n.rare_causes.map(esc).join(', ')}</p>` : ''}${n.freeze_frame_relevance ? `<p><strong>Freeze frame:</strong> ${esc(n.freeze_frame_relevance)}</p>` : ''}${n.misleading_notes ? `<p class="warn-line">${esc(n.misleading_notes)}</p>` : ''}</details>` : ''}</div>`;
      }).join('')));
    }

    if (r.tests?.length || r.decision_tree?.length) {
      h.push(sec('Tests', 'ok', `${r.decision_tree?.length ? `<details class="small" open><summary>Diagnostic decision tree</summary><ol class="steps">${r.decision_tree.map((t) => `<li>${esc(t.check)}<span class="exp">Yes: ${esc(t.if_yes)} · No: ${esc(t.if_no)}</span></li>`).join('')}</ol></details>` : ''}
        <ol class="steps">${(r.tests || []).map((t) => `<li><strong>${esc(t.name)}</strong> ${esc(t.how)}<span class="exp">Expected: ${esc(t.expected)}. ${esc(t.interpretation)}${t.tools ? ` · Tools: ${esc(t.tools)}` : ''}${t.safety_note ? ` · Safety: ${esc(t.safety_note)}` : ''}</span></li>`).join('')}</ol>
        ${r.confirmation_criteria?.length ? `<p class="small"><strong>Confirmed when:</strong> ${r.confirmation_criteria.map(esc).join('; ')}</p>` : ''}`));
    }

    if (r.solutions?.length) {
      h.push(sec('Solutions', 'ok', `<p class="muted small">Ranked from the fix most likely to cure it. Only do a fix once its "choose this when" test is met: that is how you avoid paying for parts that were not needed.</p>
        ${r.solutions.map((x, i) => `<article class="sol${i === 0 ? ' first' : ''}">
          <header><span class="n">${i + 1}</span><div><strong>${esc(x.title)}</strong>${i === 0 ? '<span class="best">Most likely fix</span>' : ''}<span class="muted small">Fixes: ${esc(x.fixes_cause)}</span></div></header>
          <div class="sol-meta"><span>${esc(x.who)}</span><span>${esc(x.uk_cost_range || 'cost not estimated')}</span>${x.time ? `<span>${esc(x.time)}</span>` : ''}</div>
          <p class="when"><b>Choose this when</b> ${esc(x.choose_when)}</p>
          ${x.steps?.length ? `<ol>${x.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
          ${x.parts?.length ? `<p class="small"><b>Parts:</b> ${x.parts.map(esc).join(', ')}</p>` : ''}
          ${x.prevents_return ? `<p class="small muted"><b>Stops it coming back:</b> ${esc(x.prevents_return)}</p>` : ''}
        </article>`).join('')}`));
    } else if (r.repair?.recommended) {
      h.push(sec('Repair', 'ok', `<p>${esc(r.repair.recommended)}</p><dl class="kvs"><dt>Difficulty</dt><dd>${esc(r.repair.difficulty)}</dd><dt>Labour time</dt><dd>${esc(r.repair.labour_time || 'not estimated')}</dd></dl>`));
    }
    if (r.likely_issue) {
      const mi = r.manufacturer_info || [];
      const srcTitle = (id) => (r.sources || []).find((x) => x.id === id)?.title || id;
      h.push(sec('Manufacturer information', mi.length ? 'warn' : 'ok', `${mi.length ? mi.map((m) => `<div class="mfr"><span class="kind official">${esc(m.type)}</span><strong>${esc(m.title)}</strong><p class="small">${esc(m.applies)}${m.action ? ` · Action: ${esc(m.action)}` : ''}</p><p class="muted small">Source ${esc(m.source_id)}: ${esc(srcTitle(m.source_id))}</p></div>`).join('')
        : '<p>No recall, technical bulletin or software update for this fault was found in the sources consulted. That does not prove none exists.</p>'}
        <div class="official"><strong class="small">Check the official manufacturer records</strong><ul class="small">
          <li>UK recalls: <a href="https://www.gov.uk/check-vehicle-recall" target="_blank" rel="noopener">GOV.UK vehicle recall check</a></li>
          <li>US recalls: <a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener">NHTSA recall lookup</a> by VIN</li>
          <li>Technical bulletins and software updates: ask a ${esc(r.vehicle?.make || 'main')} dealer to check against your VIN (free for open recalls).</li>
          <li>Manufacturer repair procedures and specifications: independent garages can buy access to each maker's official repair information (RMI) portal.</li>
        </ul></div>`));
    }
    if (r.repair?.parts?.length) h.push(sec('Parts', 'warn', `<ul class="facts">${r.repair.parts.map((p) => `<li>${esc(p.part)}${p.note ? ` <span class="muted">${esc(p.note)}</span>` : ''}</li>`).join('')}</ul><p class="muted small">Order parts by VIN and confirm part numbers with the dealer or a parts supplier.</p>`));
    if (r.repair?.recommended || r.solutions?.length) h.push(sec('Cost (UK)', 'warn', `<p><strong>${esc(r.repair?.uk_cost_range || r.solutions?.[0]?.uk_cost_range || 'No estimate')}</strong>${r.repair?.labour_time ? ` <span class="muted small">· labour ${esc(r.repair.labour_time)}</span>` : ''}</p><p class="muted small">Price requires local parts/labour verification. ${esc(r.repair?.cost_note && !/requires local/i.test(r.repair.cost_note) ? r.repair.cost_note : '')}</p>`));

    if (r.flags?.length || r.cannot_verify?.length) h.push(sec('Verification notes', 'warn', [...(r.flags || []), ...(r.cannot_verify || []).map((x) => `Cannot verify: ${x}`)].map((x) => `<p class="flag">${esc(x)}</p>`).join('')));

    if (r.sources?.length) {
      h.push(sec('Sources', 'ok', r.sources.map((s) => `<div class="src"><span class="id">${esc(s.id)}</span><span class="kind ${esc(s.kind)}">${esc(s.kind)}</span><span>${s.url && /^https:\/\//.test(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}${s.note ? ` <span class="muted small">${esc(s.note)}</span>` : ''}${s.cited ? ' <span class="muted small">· cited</span>' : ''}</span></div>`).join('') +
        `<p class="muted small">Only sources the engine actually consulted are listed. ${r.research?.note ? esc(r.research.note) + '.' : ''}</p>`));
    }
    $('#resultBody').innerHTML = h.join('');
    $('#reportBtn').hidden = false;
    if (window.matchMedia('(max-width:1100px)').matches) $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ------------------------------------------------------------ report
  let lastReport = null;
  $('#reportBtn').addEventListener('click', () => {
    if (!c.result) return;
    lastReport = buildReport(c, c.result);
    $('#reportBody').innerHTML = reportHTML(lastReport);
    $('#dlgMsg').hidden = true;
    $('#reportDlg').showModal();
  });
  $('#closeDlg').addEventListener('click', () => $('#reportDlg').close());
  const dlgMsg = (t) => { $('#dlgMsg').hidden = false; $('#dlgMsg').textContent = t; };
  $('#pdfBtn').addEventListener('click', async () => {
    if (!lastReport) return;
    dlgMsg('Building PDF…');
    try {
      const blob = await reportPDF(lastReport);
      const filename = `diagnostic-report-${todayISO()}.pdf`;
      if (downloads) { await downloads.save({ filename, data: blob }); dlgMsg('PDF saved.'); return; }
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: filename });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      dlgMsg('PDF downloaded.');
    } catch (e) { dlgMsg(`PDF could not be saved: ${e?.message || e?.code || e}`); }
  });
  $('#printBtn').addEventListener('click', () => window.print());
  $('#copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(reportText(lastReport)); dlgMsg('Report copied as text.'); } catch { dlgMsg('Copy was blocked by the browser.'); }
  });

  // ------------------------------------------------------------ init
  async function init() {
    const saved = store.get(LS.profile) || {};
    for (const [k, v] of Object.entries(saved)) { if (form.elements[k] && k !== 'vin') form.elements[k].value = v; }
    if (saved.vinMasked) form.elements.vin.value = saved.vinMasked;
    readProfile(); Object.assign(c.profile, { vinMasked: saved.vinMasked || '' }); profileLine();
    sym.value = store.get(LS.symptoms) || ''; c.symptoms = sym.value;
    renderHonda();
    loadData('data/dtc-meta.json').then((m) => {
      $('#dataChip span').textContent = `${m.codes.toLocaleString('en-GB')} DTCs · opendbc Honda · car-use · skills`;
    }).catch(() => { $('#dataChip span').textContent = 'Databases unavailable'; $('#dataChip .lamp').className = 'lamp bad'; });

    ai = await initAI();
    if (ai.ready) await ai.ready;
    const chip = $('#engineChip');
    chip.querySelector('span').textContent = ai.label;
    chip.querySelector('.lamp').className = `lamp ${ai.available ? 'ok' : 'warn'}`;
    chip.title = ai.mode === 'artifact' ? 'Runs on your claude.ai account. Live web research, NHTSA and OBD need the local server.' : ai.mode === 'local' ? 'Local server: AI, web research, NHTSA and car-use OBD' : 'Databases only';
    if (ai.mode !== 'local') $('#printBtn').hidden = true;
    if (window.claude?.use) downloads = await window.claude.use('downloads').catch(() => null);
    if (ai.mode === 'artifact' && !ai.images) $('#addPhoto').title = 'Photos are kept with the case; this view cannot send images to Claude.';
    voice = await initVoice(); setupVoice();
    setupOBD();
  }
  init();
}
