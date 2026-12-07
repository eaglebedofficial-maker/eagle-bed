// Routes a case to the installed skill knowledge: vehicle-diagnostics decision
// trees and OBD guide, and the relevant automotive-ai-skills specialists.
import { loadData } from './util.js';

const TREE_WORDS = {
  "Engine Won't Start": /won'?t start|no start|not start|doesn'?t start|will not start|cranks?|no crank|click(?:ing)? when|turn the key|starts? (?:and|but|then) (?:immediately )?(?:stalls?|dies)/i,
  'Engine Misfires / Rough Idle': /misfir|rough idle|shak\w* at idle|shudder at idle|idle (?:is )?rough|p03[01]/i,
  'Overheating': /overheat|temperature gauge|coolant|steam|running hot/i,
  'Vibration at Speed': /vibrat|wobble|shak\w* (?:at|when) (?:speed|driving|braking)/i,
  'Brake Issues': /brake|pedal|grind\w* when (?:stopping|braking)|pulls? when braking/i,
  'Transmission Problems': /gearbox|transmission|slipp|cvt|shift|clutch|judder/i,
  'Electrical / Battery Issues': /battery|flat|drain|electrical|alternator|charging|check engine|engine light|fuse|warning lights?/i,
  'Noise Diagnosis': /noise|knock|click|squeal|rattle|grind|whine|clunk|hum|squeak|tick/i,
  'Fluid Leak Identification': /leak|puddle|drip/i,
  'AC Not Cooling': /air ?con|a\/c|\bac\b|aircon|air conditioning|not cooling/i,
  'Steering Problems': /steering|wander|pulls? to/i,
  'Suspension Issues': /suspension|bouncy|leans?|nose dive|bump/i,
};

const EV_RE = /\b(ev|electric car|hybrid|e:hev|phev|charging|charge port|high[- ]voltage|battery pack|ready light|p0a|p0b|p0c)\b/i;

export async function route(caseText, { hasDTC = false, hasDocs = false } = {}) {
  const text = String(caseText || '');
  const out = { trees: [], obd2: [], ev: null, skills: [], used: [] };
  try {
    const t = await loadData('data/knowledge/trees.json');
    const titles = Object.entries(TREE_WORDS).filter(([, re]) => re.test(text)).map(([k]) => k);
    out.trees = t.sections.filter((s) => titles.includes(s.title)).slice(0, 3);
    if (out.trees.length) out.used.push({ name: t.source, detail: out.trees.map((s) => s.title).join(', ') });
  } catch { /* optional */ }
  if (hasDTC) {
    try {
      const o = await loadData('data/knowledge/obd2.json');
      out.obd2 = o.sections.filter((s) => /Freeze Frame|Live Data|Monitor Readiness/i.test(s.title)).slice(0, 2);
      if (out.obd2.length) out.used.push({ name: o.source, detail: out.obd2.map((s) => s.title).join(', ') });
    } catch { /* optional */ }
  }
  if (EV_RE.test(text)) {
    try {
      const [safety, trees] = await Promise.all([loadData('data/knowledge/ev_safety.json'), loadData('data/knowledge/ev_trees.json')]);
      out.ev = { safety: safety.text.slice(0, 3000), trees: trees.sections.slice(0, 2) };
      out.used.push({ name: safety.source, detail: 'EV safety and scope' });
    } catch { /* optional */ }
  }
  try {
    const skills = await loadData('data/knowledge/skills.json');
    const low = text.toLowerCase();
    const scored = Object.entries(skills).map(([name, s]) => {
      let score = s.words.includes('*') ? 0.5 : 0;
      for (const w of s.words) if (w !== '*' && low.includes(w)) score += 1;
      if (name === 'obd2-diagnostic-assistant' && hasDTC) score += 2;
      if (name === 'repair-estimate-reviewer' && hasDocs && /invoice|quote|estimate/i.test(text)) score += 2;
      return { name, score, ...s };
    }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
    out.skills = scored.map((s) => ({ name: s.name, text: s.text.slice(0, 3200), source: s.source }));
    for (const s of scored) out.used.push({ name: s.source, detail: 'workflow and limits' });
  } catch { /* optional */ }
  return out;
}

export function knowledgeText(k) {
  const parts = [];
  for (const s of k.trees) parts.push(`### Decision tree: ${s.title} (vehicle-diagnostics)\n${s.text.trim().slice(0, 3500)}`);
  for (const s of k.obd2) parts.push(`### OBD-II guide: ${s.title} (vehicle-diagnostics)\n${s.text.trim().slice(0, 2500)}`);
  if (k.ev) parts.push(`### EV/hybrid safety and scope (vehicle-diagnostics)\n${k.ev.safety}\n${k.ev.trees.map((s) => `#### ${s.title}\n${s.text.slice(0, 1800)}`).join('\n')}`);
  for (const s of k.skills) parts.push(`### Specialist skill: ${s.name} (automotive-ai-skills)\n${s.text}`);
  return parts.join('\n\n');
}
