// Test helpers: load app data from disk and a replay AI driven by tests/fixtures/replay.json.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { setLoader } from '../web/js/util.js';

const here = dirname(fileURLToPath(import.meta.url));
export const WEB = join(here, '..', 'web');
setLoader(async (p) => JSON.parse(readFileSync(join(WEB, p), 'utf8')));

const replay = JSON.parse(readFileSync(join(here, 'fixtures', 'replay.json'), 'utf8'));

export function taskOf(prompt) {
  if (prompt.includes('TASK: Analyse image')) return 'image';
  if (prompt.includes('TASK: Extract diagnostic evidence')) return 'document';
  return 'diagnosis';
}

export function replayAnswer(prompt) {
  const task = taskOf(prompt);
  const rule = replay.rules.find((r) => r.task === task && new RegExp(r.match, 'i').test(prompt));
  return structuredClone(replay[rule.file]);
}

export function replayAI(log = []) {
  return {
    mode: 'test', label: 'Replay fixtures (test)', available: true, research: null, nhtsa: false, obd: false, images: true,
    async json(prompt, opts = {}) { log.push({ task: taskOf(prompt), prompt, images: (opts.images || []).length }); return replayAnswer(prompt); },
  };
}

export const noAI = { mode: 'none', label: 'none', available: false, research: null, async json() { throw new Error('no ai'); } };

// Minimal image attachment for Node (no canvas): a tagged blob whose name steers the replay rule.
export function fakeImage(name) {
  return { id: name, name, kind: 'image', status: 'queued', hash: 'h-' + name, aiBlob: new Blob([name], { type: 'image/jpeg' }) };
}
export function fakeDoc(name, text) {
  return { id: name, name, kind: 'pdf', status: 'queued', hash: 'd-' + name, text };
}
