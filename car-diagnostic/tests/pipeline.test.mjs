// node --test tests/
// Runs the real diagnostic pipeline. Database lookups, VIN, Honda/opendbc,
// knowledge routing, safety floor, evidence gate and confidence limits are
// real; the AI step uses recorded TEST FIXTURES (tests/fixtures/replay.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import { replayAI, noAI, fakeImage, fakeDoc } from './helpers.mjs';
import * as E from '../web/js/engine.js';
import * as DTC from '../web/js/dtc.js';
import * as VIN from '../web/js/vin.js';
import * as Safety from '../web/js/safety.js';
import * as Honda from '../web/js/honda.js';
import { maskVINs } from '../web/js/util.js';

const CIVIC = { make: 'Honda', model: 'Civic', year: '2018', market: 'United Kingdom', engine: '1.0 VTEC Turbo', fuel: 'Petrol', transmission: 'Manual' };

function mk(profile, symptoms, extra = {}) {
  const c = E.newCase();
  Object.assign(c, { profile: { ...profile }, symptoms, ...extra });
  return c;
}
async function diagnose(c, log = []) {
  const stages = {};
  const r = await E.run(c, { ai: replayAI(log), onStage: (id, state, note) => { stages[id] = { state, note }; } });
  return { r, stages, log };
}

// ------------------------------------------------------------- Honda Civic scenarios
test('Honda Civic no-start: tree, Honda systems, generation, opendbc platform', async () => {
  const { r, stages } = await diagnose(mk(CIVIC, "Car won't start. Rapid clicking when I turn the key and the dashboard lights go dim."));
  assert.equal(r.gated, undefined);
  assert.ok(r.knowledgeUsed.some((u) => /Engine Won't Start/.test(u.detail)), 'no-start decision tree routed');
  assert.ok(r.honda.systems.includes('Starting system'));
  assert.ok(r.honda.systems.includes('Charging system'));
  assert.equal(r.honda.civic.generation, 10);
  assert.equal(r.honda.civic.marketBasis, 'UK/EU');
  assert.ok(r.honda.opendbc.platforms.some((p) => p.platform === 'HONDA_CIVIC_BOSCH'), 'opendbc Civic Bosch platform for 2018');
  assert.ok(r.confidence.percent <= 55, `symptom-only confidence capped, got ${r.confidence.percent}`);
  assert.equal(r.showPercents, false, 'no percentages without objective evidence');
  assert.equal(stages.research.state, 'skipped');
});

test('Honda Civic ABS warning: images -> DTC, safety floor, citation and torque audit, follow-up', async () => {
  const c = mk(CIVIC, 'ABS warning light and Check VSA System message since yesterday.');
  c.attachments = [fakeImage('dash.jpg'), fakeImage('fixture-scanner.jpg'), fakeImage('fixture-connector.jpg')];
  const log = [];
  const { r } = await diagnose(c, log);
  assert.equal(log.filter((l) => l.task === 'image').length, 3, 'three images analysed');
  const c35 = r.dtcs.find((d) => d.code === 'C0035');
  assert.ok(c35, 'C0035 read from the scanner image');
  assert.deepEqual(c35.origins, ['image 2']);
  assert.equal(E.dtcMeaning(c35).verified, true);
  assert.match(E.dtcMeaning(c35).text, /Right Front Wheel Speed Sensor/i);
  assert.equal(r.safety.level, 'CAUTION', 'fixture said SAFE; ABS rule raises to CAUTION');
  assert.equal(r.safety.raisedBySafetyEngine, true);
  assert.ok(r.flags.some((f) => /torque figure/.test(f)), 'torque figure flagged');
  assert.ok(r.flags.some((f) => /57450-TGG-A01/.test(f)), 'invented part number flagged');
  assert.ok(r.flags.some((f) => /did not match a consulted source/.test(f)), 'fake source S99 dropped');
  assert.ok(!r.sources.some((s) => s.id === 'S99'));
  assert.equal(r.showPercents, true);
  assert.ok(r.honda.opendbc.ecusSeen.vsa, 'opendbc lists the VSA unit for this platform');

  // Follow-up keeps the case and re-ranks; images are not re-analysed.
  const before = log.length;
  const f = await E.followUp(c, 'I already replaced the sensor.', { ai: replayAI(log) });
  assert.match(f.reply, /changes the diagnostic path/);
  assert.equal(log.slice(before).filter((l) => l.task === 'image').length, 0, 'no repeated image analysis');
  assert.equal(c.history.length, 2);
  assert.match(log.at(-1).prompt, /previous_diagnosis/);
});

test('Honda Civic battery drain: electrical tree and charging system', async () => {
  const { r } = await diagnose(mk(CIVIC, 'Battery keeps going flat overnight. New battery fitted last month, still flat after two days parked.'));
  assert.ok(r.knowledgeUsed.some((u) => /Electrical \/ Battery/.test(u.detail)));
  assert.ok(r.honda.systems.includes('Charging system'));
});

test('Honda Civic overheating: DO NOT DRIVE floor', async () => {
  const { r } = await diagnose(mk(CIVIC, 'My car overheats in traffic, the temperature gauge goes to red and there is steam from the bonnet.'));
  assert.equal(r.safety.level, 'DO NOT DRIVE');
  assert.ok(r.knowledgeUsed.some((u) => /Overheating/.test(u.detail)));
});

test('Honda Civic check-engine light flashing with P0301', async () => {
  const c = mk(CIVIC, 'Check engine light flashing and the engine is shaking at idle.');
  c.manualDtcs = ['P0301'];
  const { r } = await diagnose(c);
  assert.equal(r.safety.level, 'DO NOT DRIVE', 'flashing MIL');
  const d = r.dtcs.find((x) => x.code === 'P0301');
  assert.equal(E.dtcMeaning(d).verified, true);
  assert.ok(d.family.some((f) => f.code === 'P0300'), 'misfire family listed');
  assert.ok(r.knowledgeUsed.some((u) => /obd2-diagnostic-assistant/.test(u.name)));
});

test('Honda Civic electrical fault with a network code', async () => {
  const c = mk(CIVIC, 'Central locking and electric windows stopped working, scanner shows U0155.');
  const { r } = await diagnose(c);
  const u = r.dtcs.find((x) => x.code === 'U0155');
  assert.ok(u);
  assert.equal(u.system, 'Network / communication');
  assert.ok(r.honda.systems.includes('Body electronics (BCM)'));
  assert.ok(r.honda.systems.includes('CAN communication'));
});

// ------------------------------------------------------------- generic scenarios
test('Generic misfire (Ford): no Honda module, misfire tree, P0300 verified', async () => {
  const c = mk({ make: 'Ford', model: 'Focus', year: '2014', market: 'UK' }, 'Engine shaking at idle and misfiring, code P0300.');
  const { r } = await diagnose(c);
  assert.equal(r.honda, null);
  assert.ok(r.knowledgeUsed.some((u) => /Misfires/.test(u.detail)));
  assert.equal(E.dtcMeaning(r.dtcs[0]).verified, true);
});

test('Generic brake problem: pedal to the floor is DO NOT DRIVE', async () => {
  const { r } = await diagnose(mk({ make: 'Vauxhall', model: 'Astra', year: '2016' }, 'The brake pedal goes to the floor and the car barely stops.'));
  assert.equal(r.safety.level, 'DO NOT DRIVE');
});

test('Generic steering problem: heavy steering is CAUTION with steering tree', async () => {
  const { r } = await diagnose(mk({ make: 'Peugeot', model: '208', year: '2017' }, 'The steering has become heavy at low speed and a warning light came on.'));
  assert.ok(Safety.rank(r.safety.level) >= Safety.rank('CAUTION'));
  assert.ok(r.knowledgeUsed.some((u) => /Steering/.test(u.detail)));
});

test('Generic EV warning: high-voltage caution, EV knowledge and fault family', async () => {
  const c = mk({ make: 'Nissan', model: 'Leaf', year: '2019', fuel: 'Electric' }, 'EV system warning, the car will not go into READY. Scanner shows P0AA6 isolation fault.');
  const { r } = await diagnose(c);
  assert.ok(Safety.rank(r.safety.level) >= Safety.rank('CAUTION'));
  assert.ok(r.safety.triggers.some((t) => /High-voltage/.test(t.reason)));
  assert.ok(r.knowledgeUsed.some((u) => /ev-safety/.test(u.name)), 'EV safety reference routed');
  assert.ok(r.knowledgeUsed.some((u) => /ev-assistant/.test(u.name)));
});

test('Unknown problem with insufficient evidence: AI is not called, evidence is requested', async () => {
  const log = [];
  const { r, stages } = await diagnose(mk({}, "it's broken"), log);
  assert.equal(log.length, 0, 'no AI call: nothing to guess from');
  assert.equal(r.gated, true);
  assert.equal(r.status, 'needs_more_evidence');
  assert.ok(r.missing_information.length >= 2);
  assert.equal(r.causes.length, 0);
  assert.equal(stages.compare.state, 'skipped');
});

// ------------------------------------------------------------- input handling
test('Missing vehicle information: diagnosis allowed but confidence limited', async () => {
  const { r } = await diagnose(mk({}, 'Grinding noise from the front left when braking, worse when cold.'));
  assert.equal(r.vehicle.status, 'UNKNOWN');
  assert.ok(r.confidence.percent <= 45);
  assert.ok(r.confidence.caps.some((x) => /Vehicle not identified/.test(x.reason)));
});

test('Incorrect vehicle identification: photo disagrees with profile', async () => {
  const c = mk(CIVIC, 'Clunk over bumps from the front.');
  c.attachments = [fakeImage('fixture-ford-front.jpg')];
  const { r } = await diagnose(c);
  assert.ok(r.conflicts.some((x) => /Ford Focus/.test(x) && /Honda Civic/.test(x)));
  assert.ok(r.confidence.percent <= 50);
});

test('Conflicting evidence: "no warning lights" but the photo shows lamps', async () => {
  const c = mk(CIVIC, 'Strange noise but there are no warning lights on.');
  c.attachments = [fakeImage('dash.jpg')];
  const { r } = await diagnose(c);
  assert.ok(r.conflicts.some((x) => /no warning lights/i.test(x) && /ABS/.test(x)));
});

test('Low-confidence diagnosis: overconfident AI is capped and percentages withheld', async () => {
  const { r } = await diagnose(mk({ make: 'Toyota', model: 'Yaris', year: '2015' }, 'Car loses power when accelerating uphill sometimes.'));
  assert.equal(r.confidence.aiPercent, 95);
  assert.ok(r.confidence.percent <= 55);
  assert.equal(r.confidence.capped, true);
  assert.equal(r.showPercents, false);
});

test('Multiple images: each analysed once, cached on re-run', async () => {
  const c = mk(CIVIC, 'ABS light on.');
  c.attachments = [fakeImage('a.jpg'), fakeImage('fixture-connector.jpg'), fakeImage('fixture-blurry.jpg')];
  const log = [];
  await diagnose(c, log);
  await diagnose(c, log);
  assert.equal(log.filter((l) => l.task === 'image').length, 3);
  assert.equal(c.attachments.every((a) => a.status === 'analysed'), true);
});

test('PDF/document upload: DTCs extracted, VIN masked', async () => {
  const c = mk(CIVIC, 'ABS light came back after the garage visit.');
  c.attachments = [fakeDoc('invoice.pdf', maskVINs('Invoice. VIN SHHFK7760JU123456. Fault code C0035 read. Replaced FR wheel speed sensor.'))];
  const log = [];
  const { r } = await diagnose(c, log);
  assert.ok(r.dtcs.some((d) => d.code === 'C0035' && d.origins.includes('document 1')));
  const docCall = log.find((l) => l.task === 'document');
  assert.ok(docCall.prompt.includes('SHHFK7760JU******'));
  assert.ok(!docCall.prompt.includes('123456'));
});

test('No AI engine: databases still answer, nothing is invented', async () => {
  const c = mk(CIVIC, 'Engine light on with code P0420.');
  const r = await E.run(c, { ai: noAI });
  assert.equal(r.offline, true);
  assert.equal(r.causes.length, 0);
  assert.equal(E.dtcMeaning(r.dtcs[0]).text, 'Catalyst System Efficiency Below Threshold Bank 1');
});

// ------------------------------------------------------------- data layers
test('DTC engine: manufacturer codes need a make match', async () => {
  const honda = await DTC.lookup('P1457', 'Honda');
  assert.equal(honda.verified, true);
  assert.match(honda.makeSpecific[0].text, /Evaporative Emission/);
  const none = await DTC.lookup('P1457', '');
  assert.equal(none.verified, false);
  const fake = await DTC.lookup('P1ZZZ'.replace('ZZZ', '9F9'), 'Honda');
  assert.equal(fake.verified, false);
  assert.deepEqual(DTC.extract('codes p0301, P0171 and C0035 plus junk P9999X'), ['P0301', 'P0171', 'C0035']);
  assert.equal(DTC.structure('P0A80').subsystem, 'Hybrid / electric propulsion');
  assert.equal(DTC.isManufacturerRange('B1234'), true);
  assert.equal(DTC.isManufacturerRange('P0420'), false);
});

test('VIN: check digit, model year, masking, privacy', async () => {
  assert.equal(VIN.checkDigitOK('1HGCM82633A004352'), true);
  assert.equal(VIN.checkDigitOK('1HGCM82633A004353'), false);
  assert.deepEqual(VIN.modelYears('1HGCM82633A004352'), [2003]);
  assert.equal(VIN.mask('1HGCM82633A004352'), '1HGCM82633A******');
  const d = await VIN.decodeLocal('SHHFK7760JU123456');
  assert.equal(d.make.name, 'Honda');
  assert.equal(d.region, 'Europe');
  assert.ok(d.notes.some((n) => /V5C/.test(n)));
  assert.equal(maskVINs('vin 1HGCM82633A004352 ok'), 'vin 1HGCM82633A****** ok');
});

test('Safety engine: negation and emergencies', () => {
  assert.equal(Safety.assess({ text: 'There is no smoke and no fuel smell' }).level, 'SAFE');
  assert.equal(Safety.assess({ text: 'Smoke is pouring from the bonnet' }).level, 'EMERGENCY');
  assert.equal(Safety.assess({ text: 'strong smell of petrol in the cabin' }).level, 'EMERGENCY');
  assert.equal(Safety.assess({ text: 'misfire at idle' }).level, 'SAFE', '"misfire" is not "fire"');
  assert.equal(Safety.assess({ text: '', dtcs: ['B0001'] }).level, 'CAUTION');
  const c = Safety.combine({ level: 'SAFE', reason: 'x', precautions: [] }, Safety.assess({ text: 'oil pressure light came on' }));
  assert.equal(c.level, 'DO NOT DRIVE');
});

test('Honda module: market-aware Civic generation', () => {
  assert.equal(Honda.civicGeneration(2018, 'UK').generation, 10);
  const y17 = Honda.civicGeneration(2017, 'UK');
  assert.equal(y17.generation, 10);
  assert.equal(y17.changeover, true);
  assert.equal(y17.status, 'POSSIBLE');
  assert.match(y17.note, /changeover year/);
  assert.equal(Honda.civicGeneration(2016, 'UK').generation, 9, '2016 UK Civic is 9th gen');
  assert.equal(Honda.civicGeneration(2016, 'USA').generation, 10, '2016 US Civic is 10th gen');
  assert.match(Honda.civicGeneration(2016, 'UK').note, /generation 10 in the North-American/);
  assert.equal(Honda.civicGeneration(2016, '').status, 'POSSIBLE');
});

test('confidence is capped at 80% until a test or measurement confirms the cause', () => {
  const ai = { status: 'diagnosed', confidence: { percent: 92 } };
  const ctx = { veh: { status: 'CONFIRMED' }, objective: 2, conflicts: [], dtcs: [], attachmentFailures: false };
  assert.equal(E.governConfidence(ai, { ...ctx, measured: false }).percent, 80);
  assert.equal(E.governConfidence(ai, { ...ctx, measured: true }).percent, 92);
  assert.equal(E.hasMeasurement({ symptoms: 'sensor reads 0.4 V at idle', history: [] }), true);
  assert.equal(E.hasMeasurement({ symptoms: 'light on after pothole', history: [] }), false);
});

test('solutions are ranked and manufacturer items without a consulted source are removed', async () => {
  const c = E.newCase();
  Object.assign(c.profile, { make: 'Honda', model: 'Civic', year: '2018', market: 'UK' });
  c.symptoms = 'ABS and VSA lights on after a pothole';
  c.manualDtcs = ['C0035'];
  const r = await E.run(c, { ai: replayAI() });
  assert.ok(r.solutions.length >= 2);
  assert.equal(r.solutions[0].rank, 1);
  assert.deepEqual(r.manufacturer_info, []);
  assert.ok(r.flags.some((f) => /manufacturer item/.test(f)));
});
