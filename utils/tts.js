// القراءة الصوتية: تُقرأ الجمل واحدة بعد أخرى، فيعرف التطبيق الجملة الحالية ويظللها، ويمكن الإيقاف المؤقت والاستئناف من الجملة نفسها.
// تعتمد على حزمة expo-speech (متوفرة في Expo Go). إن لم تتوفر يختفي زر الاستماع ولا يتعطل التطبيق.
let Speech = null;
try { Speech = require('expo-speech'); } catch (e) {}

export const ttsAvailable = () => !!Speech && typeof Speech.speak === 'function';
export const RATES = [['بطيء', 0.8], ['عادي', 1], ['سريع', 1.25]];
export const LANG = 'ar-SA';

// يقسّم النص إلى جمل عند علامات النهاية، ويقصّ الجمل الطويلة عند الفاصلة العربية.
export function splitSentences(text) {
  const out = [];
  String(text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.؟!۔:])\s+/).forEach((p) => {
    const s = p.trim(); if (!s) return;
    if (s.length <= 220) { out.push(s); return; }
    let cur = '';
    s.split(/(?<=[،,؛])\s+/).forEach((c) => { if ((cur + ' ' + c).length > 220 && cur) { out.push(cur.trim()); cur = c; } else cur = `${cur} ${c}`; });
    if (cur.trim()) out.push(cur.trim());
  });
  return out;
}

// هل على الجهاز صوت عربي؟ إن تعذر التحقق نفترض نعم.
export async function hasArabicVoice() {
  try {
    if (!Speech || !Speech.getAvailableVoicesAsync) return true;
    const v = await Speech.getAvailableVoicesAsync();
    if (!Array.isArray(v) || !v.length) return true;
    return v.some((x) => String(x.language || '').toLowerCase().startsWith('ar'));
  } catch (e) { return true; }
}

// مشغّل: queue = [{ text, ... }]، onIndex(i) يُستدعى عند بدء كل جملة، onEnd(error) عند الانتهاء.
export function createPlayer({ rate = 1, onIndex, onEnd } = {}) {
  let queue = []; let i = 0; let running = false; let token = 0; let r = rate;
  const next = () => {
    if (!running) return;
    if (i >= queue.length) { running = false; if (onIndex) onIndex(-1); if (onEnd) onEnd(false); return; }
    const my = ++token;
    if (onIndex) onIndex(i);
    try {
      Speech.speak(queue[i].text, {
        language: LANG, rate: r,
        onDone: () => { if (my === token && running) { i += 1; next(); } },
        onError: () => { if (my === token) { running = false; if (onEnd) onEnd(true); } },
      });
    } catch (e) { running = false; if (onEnd) onEnd(true); }
  };
  const halt = () => { token += 1; try { Speech.stop(); } catch (e) {} };
  return {
    start(q, from = 0) { halt(); queue = q; i = Math.max(0, from); running = true; next(); },
    pause() { running = false; halt(); },
    resume() { if (!queue.length) return; halt(); running = true; next(); },
    stop() { running = false; halt(); i = 0; if (onIndex) onIndex(-1); },
    setRate(v) { r = v; if (running) { halt(); next(); } },
    isRunning: () => running, index: () => i, hasQueue: () => queue.length > 0,
  };
}

export function speakTest(rate = 1) {
  if (!ttsAvailable()) return false;
  try { Speech.stop(); Speech.speak('مرحباً، هذا اختبار للقراءة الصوتية.', { language: LANG, rate }); return true; } catch (e) { return false; }
}
