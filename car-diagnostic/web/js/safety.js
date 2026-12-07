// Safety engine: a deterministic floor. The AI's safety level can raise it,
// never lower it. Every trigger says which words or codes set it.
export const LEVELS = ['SAFE', 'CAUTION', 'DO NOT DRIVE', 'EMERGENCY'];
export const rank = (l) => Math.max(0, LEVELS.indexOf(String(l || '').toUpperCase()));

const R = (level, re, reason, advice) => ({ level, re, reason, advice });

export const TEXT_RULES = [
  R('EMERGENCY', /\b(on fire|fire|flames?|smoke (?:is )?(?:coming|pouring)|smoking (?:engine|bonnet|hood)|engine (?:is )?smoking)\b/i,
    'Fire or smoke from the vehicle.', 'Stop safely, switch off, get everyone out and away from the car, call 999 (112 in the EU, 911 in North America).'),
  R('EMERGENCY', /\b(smell(?:s|ing)? (?:of )?(?:petrol|fuel|gas(?:oline)?)|fuel (?:is )?(?:leaking|pouring|dripping)|petrol leak|fuel leak)\b/i,
    'Possible fuel leak: fire risk.', 'Do not start the engine or smoke nearby. Move away and arrange recovery; call emergency services if fuel is pooling.'),
  R('DO NOT DRIVE', /\b(no brakes|brakes? (?:failed|failing|not working|don'?t work|gone)|(?:brake )?pedal (?:goes|went|sinks?) (?:to|down to) the floor|brake fluid leak)\b/i,
    'Possible loss of braking.', 'Do not drive. Have the car recovered to a garage.'),
  R('DO NOT DRIVE', /\b(steering (?:locked|seized|failed|failure)|lost steering|wheel (?:is )?(?:loose|wobbl\w*|falling off)|loose wheel nuts?|tyre (?:bulge|blow ?out)|tire (?:bulge|blow ?out)|cords? showing)\b/i,
    'Steering, wheel or tyre failure risk.', 'Do not drive. Fit the spare only if it is safe to do so, otherwise call recovery.'),
  R('DO NOT DRIVE', /\b(overheat\w*|temperature (?:gauge|warning|light).{0,20}(?:red|high|max)|steam(?:ing)? from|coolant (?:is )?boiling|engine too hot)\b/i,
    'Overheating can wreck the engine within minutes.', 'Pull over, switch off, let it cool. Do not open the coolant cap while hot.'),
  R('DO NOT DRIVE', /\b(oil pressure (?:light|warning)|red oil (?:can|light)|oil light (?:on|came on|flashing))\b/i,
    'Low oil pressure warning.', 'Stop the engine as soon as it is safe. Driving on can destroy the engine.'),
  R('DO NOT DRIVE', /\b((?:check )?engine (?:light|warning|lamp) (?:is )?flashing|flashing (?:check )?engine (?:light|lamp)|flashing mil)\b/i,
    'A flashing engine light means a severe misfire that can overheat the catalytic converter.', 'Reduce speed and stop driving; have it diagnosed before further use.'),
  R('DO NOT DRIVE', /\b(red brake (?:warning|light)|brake warning light)\b/i,
    'Brake system warning lamp.', 'Check the fluid level only if safe. Do not drive if the pedal feels different or the fluid is low.'),
  R('CAUTION', /\b(abs (?:warning|light|fault)|vsa (?:warning|light)|traction control light|stability (?:control )?light)\b/i,
    'ABS/VSA warning: normal brakes usually remain but anti-lock and stability help may be off.', 'Drive gently with extra stopping distance until checked.'),
  R('CAUTION', /\b(heavy steering|steering (?:has become |is |feels )?(?:heavy|stiff|hard)|eps (?:light|warning|fault)|power steering (?:warning|failure|fault))\b/i,
    'Power-steering assist may be lost, which makes low-speed manoeuvres hard.', 'Avoid driving until checked if steering effort is high; never force a locked wheel.'),
  R('CAUTION', /\b(airbag|srs)\b/i,
    'Airbag/SRS faults may stop airbags deploying, and SRS parts can deploy if handled.', 'Do not probe SRS connectors or wiring. SRS work is for qualified technicians only.'),
  R('CAUTION', /\b(high[- ]voltage|orange cables?|hybrid system (?:fault|warning|check)|ev system|electric(?:al)? (?:motor|drive) (?:fault|warning)|battery pack|e:hev|ready light|isolation fault)\b/i,
    'High-voltage system involved.', 'Never open or probe orange high-voltage parts. HV diagnosis requires a qualified, insulated-tools technician.'),
  R('CAUTION', /\b(gearbox|transmission|cvt) (?:is )?(?:slipping|jerking|juddering|stuck)|\bslipping (?:gears|clutch)\b/i,
    'Drive can be lost unexpectedly.', 'Avoid motorways and heavy traffic until checked.'),
  R('CAUTION', /\b(burning smell|smell(?:s)? (?:of )?burning|electrical (?:burning )?smell|melting)\b/i,
    'Burning smell: possible electrical overheating, clutch, brake or oil on the exhaust.', 'Stop and look for smoke. If it returns or you see smoke, do not drive.'),
  R('CAUTION', /\b(knock\w*)\b/i,
    'Engine knocking can mean bearing wear or detonation.', 'Check the oil level. If the knock is deep and rises with revs, stop driving.'),
  R('CAUTION', /\b(stall\w*|cuts? out|loses? power|limp mode)\b/i,
    'The engine may stall or lose power in traffic.', 'Avoid fast roads until checked; keep a safe gap.'),
];

const DTC_RULES = [
  { re: /^P0217$|^P1299$/, level: 'DO NOT DRIVE', reason: 'Engine over-temperature code.' },
  { re: /^P052[0-4]$/, level: 'DO NOT DRIVE', reason: 'Oil pressure sensor/system code: verify oil pressure before driving.' },
  { re: /^B00[0-9A-F]{2}$/, level: 'CAUTION', reason: 'SRS/airbag circuit code: airbags may not deploy.' },
  { re: /^P0A[0-9A-F]{2}$|^P0B[0-9A-F]{2}$|^P0C[0-9A-F]{2}$/, level: 'CAUTION', reason: 'Hybrid/EV propulsion code: high-voltage system involved.' },
  { re: /^C0[0-9A-F]{3}$/, level: 'CAUTION', reason: 'Chassis code (ABS/stability/steering).' },
  { re: /^P030[0-9]|^P031[0-2]$/, level: 'CAUTION', reason: 'Misfire code: if the engine light flashes, stop driving.' },
];

export function assess({ text = '', dtcs = [], imageFindings = [] } = {}) {
  const triggers = [];
  const negated = (m, src) => /\b(no|not|without|never|isn'?t|aren'?t)\s+(?:\w+\s){0,2}$/i.test(src.slice(Math.max(0, m.index - 24), m.index));
  for (const rule of TEXT_RULES) {
    const m = rule.re.exec(text);
    if (m && !negated(m, text)) triggers.push({ level: rule.level, reason: rule.reason, advice: rule.advice, matched: m[0], from: 'description' });
  }
  for (const code of dtcs) {
    const r = DTC_RULES.find((x) => x.re.test(code));
    if (r) triggers.push({ level: r.level, reason: r.reason, advice: '', matched: code, from: 'DTC' });
  }
  for (const f of imageFindings) {
    for (const rule of TEXT_RULES) {
      const m = rule.re.exec(f);
      if (m) { triggers.push({ level: rule.level, reason: rule.reason, advice: rule.advice, matched: m[0], from: 'image analysis' }); break; }
    }
  }
  const level = triggers.reduce((best, t) => (rank(t.level) > rank(best) ? t.level : best), 'SAFE');
  return { level, triggers };
}

// Final safety: the higher of the AI's level and the deterministic floor.
export function combine(ai, floor) {
  const aiLevel = LEVELS.includes(String(ai?.level || '').toUpperCase()) ? ai.level.toUpperCase() : 'CAUTION';
  const raised = rank(floor.level) > rank(aiLevel);
  return {
    level: raised ? floor.level : aiLevel,
    reason: raised ? floor.triggers.filter((t) => t.level === floor.level).map((t) => t.reason).join(' ') : (ai?.reason || ''),
    precautions: [...new Set([...(ai?.precautions || []), ...floor.triggers.map((t) => t.advice).filter(Boolean)])],
    raisedBySafetyEngine: raised,
    aiLevel,
    triggers: floor.triggers,
  };
}
