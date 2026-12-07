// JSON Schemas for the three AI tasks. Strict form (every key required,
// no extra keys) so Claude's structured outputs can enforce them.
const str = { type: 'string' };
const strs = { type: 'array', items: str };
const int = { type: 'integer' };
const nullableInt = { anyOf: [int, { type: 'null' }] };
const en = (...v) => ({ type: 'string', enum: v });
const obj = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const arr = (items) => ({ type: 'array', items });

export const CERTAINTY = en('CONFIRMED', 'LIKELY', 'POSSIBLE', 'UNKNOWN');
export const EVIDENCE = en('CONFIRMED', 'HIGHLY LIKELY', 'POSSIBLE', 'UNLIKELY', 'UNKNOWN');

const vehicleId = obj({ make: str, model: str, generation: str, body_style: str, year_range: str, status: CERTAINTY, basis: str });

export const IMAGE_SCHEMA = obj({
  image_type: str,
  vehicle_identification: vehicleId,
  components: strs,
  warning_lights: arr(obj({ name: str, colour: str, state: str, certainty: CERTAINTY })),
  visible_text: strs,
  dtcs: strs,
  part_numbers: strs,
  damage: strs, corrosion: strs, connectors: strs, wiring: strs, leaks: strs, wear: strs,
  dashboard_messages: strs,
  observations: arr(obj({ finding: str, location: str, certainty: CERTAINTY })),
  quality_issues: strs,
  follow_up_photos: strs,
  summary: str,
});

export const DOC_SCHEMA = obj({
  doc_type: str,
  vehicle: obj({ make: str, model: str, year: str, mileage: str, engine: str }),
  dtcs: strs,
  findings: strs,
  work_done: arr(obj({ date: str, mileage: str, work: str })),
  parts: strs,
  costs: arr(obj({ item: str, amount: str })),
  measurements: strs,
  concerns: strs,
  summary: str,
});

export const DIAGNOSIS_SCHEMA = obj({
  status: en('diagnosis', 'needs_more_evidence'),
  reply: str,
  vehicle_identification: vehicleId,
  likely_issue: str,
  why: str,
  evidence: arr(obj({ finding: str, source: str, strength: EVIDENCE })),
  conflicts: strs,
  causes: arr(obj({ cause: str, likelihood: en('HIGH', 'MEDIUM', 'LOW'), percent: nullableInt, status: EVIDENCE, supporting: str, against: str })),
  dtc_analysis: arr(obj({
    code: str, vehicle_specific_note: str, common_causes: strs, rare_causes: strs, tests: strs,
    freeze_frame_relevance: str, related_codes: strs, misleading_notes: str,
  })),
  decision_tree: arr(obj({ step: int, check: str, if_yes: str, if_no: str })),
  tests: arr(obj({ name: str, how: str, expected: str, interpretation: str, tools: str, safety_note: str })),
  confirmation_criteria: strs,
  repair: obj({
    recommended: str, parts: arr(obj({ part: str, note: str })),
    difficulty: en('DIY - easy', 'DIY - moderate', 'Advanced DIY', 'Professional only', 'Unknown'),
    labour_time: str, uk_cost_range: str, cost_note: str,
  }),
  solutions: arr(obj({
    rank: int, title: str, fixes_cause: str, choose_when: str, steps: strs,
    who: en('DIY - easy', 'DIY - moderate', 'Advanced DIY', 'Independent garage', 'Main dealer / specialist', 'Unknown'),
    parts: strs, uk_cost_range: str, time: str, prevents_return: str,
  })),
  manufacturer_info: arr(obj({
    type: en('Recall', 'Technical service bulletin', 'Software update', 'Warranty extension', 'Service procedure', 'Known issue'),
    title: str, applies: str, action: str, source_id: str,
  })),
  safety: obj({ level: en('SAFE', 'CAUTION', 'DO NOT DRIVE', 'EMERGENCY'), reason: str, precautions: strs }),
  urgency: str,
  confidence: obj({ percent: int, level: en('HIGH', 'MEDIUM', 'LOW'), reasons: strs, limiting_factors: strs }),
  missing_information: arr(obj({ item: str, why: str, how_to_get: str })),
  photo_requests: strs,
  sources_used: strs,
  cannot_verify: strs,
});
