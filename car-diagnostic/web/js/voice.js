// Voice input: the artifact runtime's dictation where available, else the
// browser's Web Speech API (Chrome/Edge). Hidden when neither exists.
export async function initVoice() {
  if (typeof window === 'undefined') return null;
  if (window.claude?.use) {
    const d = await window.claude.use('dictation').catch(() => null);
    if (d) return dictationVoice(d);
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) return webSpeechVoice(SR);
  return null;
}

function dictationVoice(d) {
  let handlers = {};
  d.onPartial(({ text }) => handlers.partial?.(text));
  d.onFinal(({ text }) => handlers.final?.(text));
  d.onState(({ state, reason }) => handlers.state?.(state === 'listening', reason));
  return {
    kind: 'claude-dictation',
    on(h) { handlers = h; },
    start() { return d.start().catch((e) => { handlers.state?.(false, e?.code || 'error'); }); }, // call straight from the click
    stop() { return d.stop(); },
  };
}

function webSpeechVoice(SR) {
  let handlers = {}, rec = null;
  return {
    kind: 'web-speech',
    on(h) { handlers = h; },
    start() {
      rec = new SR();
      rec.lang = navigator.language || 'en-GB';
      rec.interimResults = true;
      rec.continuous = true;
      rec.onresult = (ev) => {
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          if (r.isFinal) handlers.final?.(r[0].transcript); else handlers.partial?.(r[0].transcript);
        }
      };
      rec.onstart = () => handlers.state?.(true);
      rec.onend = () => handlers.state?.(false, 'stopped');
      rec.onerror = (e) => handlers.state?.(false, e.error);
      rec.start();
    },
    stop() { rec?.stop(); },
  };
}
