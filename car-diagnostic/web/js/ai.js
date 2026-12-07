// One AI interface, two transports:
//   local    -> this app's Python server (/api/ai, /api/research): Claude (or Gemini fallback),
//               web research with real sources, NHTSA, car-use OBD.
//   artifact -> Claude through the claude.ai artifact runtime (sample), on the viewer's account.
//   none     -> deterministic tools only (DTC databases, VIN, safety floor, Honda data).
import { blobToBase64 } from './util.js';
import { withSchema } from './prompts.js';

async function fetchJSON(url, body, signal) {
  const r = await fetch(url, body === undefined ? { signal } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Request failed (${r.status})`);
  return data;
}

export async function initAI() {
  // 1) Local server? (not probed inside the claude.ai artifact viewer)
  const inArtifact = typeof window !== 'undefined' && !!window.claude?.use;
  if (!inArtifact) try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 2500);
    const h = await fetchJSON('/api/health', undefined, ctl.signal);
    clearTimeout(t);
    if (h.mode === 'local') return localAI(h);
  } catch { /* not served by the local server */ }
  // 2) Claude artifact runtime?
  if (typeof window !== 'undefined' && window.claude?.use) {
    const sample = await window.claude.use('sample').catch(() => null);
    if (sample) return artifactAI(sample);
  }
  return noneAI();
}

function localAI(health) {
  const has = !!health.ai?.provider;
  return {
    mode: 'local',
    label: has ? `Local engine - ${({ claude: 'Claude', gemini: 'Gemini', replay: 'Replay' })[health.ai.provider] || health.ai.provider} (${health.ai.model})` : 'Local engine - no AI key',
    available: has,
    research: has && health.ai.research,
    nhtsa: !!health.nhtsa,
    obd: !!health.obd?.available,
    images: has,
    async json(prompt, { images = [], schema, effort = 'high', signal } = {}) {
      const imgs = await Promise.all(images.map(async (b) => ({ mime: b.type || 'image/jpeg', data: await blobToBase64(b) })));
      const d = await fetchJSON('/api/ai', { prompt, images: imgs, schema, effort }, signal);
      return d.result;
    },
    research: has && health.ai.research ? (query, signal) => fetchJSON('/api/research', { query }, signal) : null,
    decodeVIN: (vin) => fetchJSON('/api/vin', { vin }),
    recalls: (make, model, year) => fetchJSON('/api/recalls', { make, model, year }),
    obdScenarios: () => fetchJSON('/api/obd/scenarios'),
    obdRead: (scenario) => fetchJSON('/api/obd', { scenario }),
  };
}

function artifactAI(sample) {
  let imageLimits = null;
  const ready = sample.limits().then((l) => { imageLimits = l.images || null; }).catch(() => {});
  return {
    mode: 'artifact',
    label: 'Claude (your claude.ai account)',
    available: true,
    research: null, // the artifact runtime cannot browse: no live web research here
    nhtsa: false,
    obd: false,
    get images() { return !!imageLimits; },
    ready,
    async json(prompt, { images = [], schema, tier = 'complex', signal } = {}) {
      const opts = { modelTier: tier, signal };
      if (images.length) opts.images = images;
      try {
        return await sample.json(schema ? withSchema(prompt, schema) : prompt, opts);
      } catch (e) {
        const map = {
          not_granted: 'Claude access was not allowed for this page.', rate_limited: 'Claude usage limit reached; try again later.',
          images_unavailable: 'Images cannot be sent to Claude from this view.', image_rejected: 'Claude could not read this image.',
          invalid_json: 'Claude returned an answer that could not be read; press Run again.', refused: 'Claude declined this request.',
          prompt_too_large: 'The case is too large; remove some attachments.', cancelled: 'Stopped.',
        };
        throw new Error(map[e?.code] || e?.message || 'Claude request failed');
      }
    },
  };
}

function noneAI() {
  return { mode: 'none', label: 'Offline - databases only', available: false, research: null, nhtsa: false, obd: false, images: false,
    async json() { throw new Error('No AI engine available. Run the local server with Claude credentials, or open the published artifact.'); } };
}
