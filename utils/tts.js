// القراءة الصوتية: تُقرأ الجمل واحدة بعد أخرى، فيعرف التطبيق الجملة الحالية ويظللها، ويمكن الإيقاف المؤقت والاستئناف من الجملة نفسها.
// تعتمد على حزمة expo-speech (متوفرة في Expo Go). إن لم تتوفر يختفي زر الاستماع ولا يتعطل التطبيق.
import { isLatin } from './arabic';

let Speech = null;
try { Speech = require('expo-speech'); } catch (e) {}

export const ttsAvailable = () => !!Speech && typeof Speech.speak === 'function';
// السرعة 1 في الجهاز بطيئة للعربية، فالعادي هنا أسرع ليقارب الكلام البشري.
export const RATES = [['بطيء', 0.9], ['عادي', 1.15], ['سريع', 1.35], ['أسرع', 1.6]];
export const DEFAULT_RATE = 1.15;
export const LANG = 'ar-SA';
// نبرة بيبو: الطبيعية 1، والمرحة أعلى قليلاً. ووقفة قصيرة بعد كل جملة (أطول عند نقطة أو علامة استفهام) تقرّب القراءة من الكلام البشري.
export const BIBO_PITCH = { normal: 1, cheerful: 1.12 };
export const pitchOf = (k) => BIBO_PITCH[k] || 1;
export const pauseFor = (text, base = 280) => {
  const t = String(text || '').trim();
  if (/[.؟!?۔]$/.test(t)) return base;
  if (/[،,؛:]$/.test(t)) return Math.round(base / 2);
  return 0;
};
export const LANG_EN = 'en-US';
// لغة القراءة بحسب النص: الإنجليزي بصوت إنجليزي، والعربي بالصوت العربي المختار.
export const langOf = (text) => (isLatin(text) ? LANG_EN : LANG);
// تهيئة النص للنطق: الفراغ ____ يُنطق «blank» أو «فراغ» بدل أن يُقرأ كرموز.
export const prep = (text) => String(text || '').replace(/_{2,}/g, isLatin(text) ? ' blank ' : ' فراغ ');

// يقسّم النص إلى جمل عند علامات النهاية، ويقصّ الجمل الطويلة عند الفاصلة العربية.
export function splitSentences(text) {
  const out = [];
  String(text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.؟!۔:?])\s+/).forEach((p) => {
    const s = p.trim(); if (!s) return;
    if (s.length <= 220) { out.push(s); return; }
    let cur = '';
    s.split(/(?<=[،,؛])\s+/).forEach((c) => { if ((cur + ' ' + c).length > 220 && cur) { out.push(cur.trim()); cur = c; } else cur = `${cur} ${c}`; });
    if (cur.trim()) out.push(cur.trim());
  });
  return out;
}

// الأصوات العربية على الجهاز، الأفضل جودة أولاً (المحسّنة Enhanced ثم السعودية ar-SA).
export async function listArabicVoices() {
  try {
    if (!Speech || !Speech.getAvailableVoicesAsync) return [];
    const v = await Speech.getAvailableVoicesAsync();
    const score = (x) => (String(x.quality) === 'Enhanced' ? 2 : 0) + (String(x.language).toLowerCase() === 'ar-sa' ? 1 : 0);
    return (Array.isArray(v) ? v : []).filter((x) => String(x.language || '').toLowerCase().startsWith('ar'))
      .sort((a, b) => score(b) - score(a)).map((x) => ({ id: x.identifier, name: x.name || x.identifier, quality: x.quality, language: x.language }));
  } catch (e) { return []; }
}
let voiceId = null; // المحدد من الإعدادات؛ فارغ = أفضل صوت عربي تلقائياً
let autoVoice;      // يُحسب مرة واحدة
export async function applyVoice(id) {
  voiceId = id || null;
  if (!voiceId && autoVoice === undefined) { const l = await listArabicVoices(); autoVoice = l.length ? l[0].id : null; }
}
const currentVoice = () => voiceId || autoVoice || undefined;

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
export function createPlayer({ rate = 1, pitch = 1, pauseMs = 0, onIndex, onEnd } = {}) {
  let queue = []; let i = 0; let running = false; let token = 0; let r = rate; let pt = pitch;
  const next = () => {
    if (!running) return;
    if (i >= queue.length) { running = false; if (onIndex) onIndex(-1); if (onEnd) onEnd(false); return; }
    const my = ++token;
    if (onIndex) onIndex(i);
    try {
      const tx = queue[i].text; const lg = langOf(tx);
      Speech.speak(prep(tx), {
        language: lg, rate: r, pitch: pt, voice: lg === LANG ? currentVoice() : undefined,
        onDone: () => {
          if (my !== token || !running) return;
          const gap = pauseMs ? pauseFor(tx, pauseMs) : 0;
          if (gap) setTimeout(() => { if (my === token && running) { i += 1; next(); } }, gap);
          else { i += 1; next(); }
        },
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
    setPitch(v) { pt = v; },
    isRunning: () => running, index: () => i, hasQueue: () => queue.length > 0,
  };
}

export function speakTest(rate = DEFAULT_RATE) {
  if (!ttsAvailable()) return false;
  try { Speech.stop(); Speech.speak('مرحباً، هذا اختبار للقراءة الصوتية.', { language: LANG, rate, voice: currentVoice() }); return true; } catch (e) { return false; }
}

// قراءة نص واحد عند الضغط عليه (للأسئلة)؛ الضغط مرة ثانية يوقفها.
let onceToken = 0;
export function speakOnce(text, rate, onDone) {
  if (!ttsAvailable()) return false;
  const my = ++onceToken;
  try {
    Speech.stop();
    const lg = langOf(text);
    Speech.speak(prep(text), { language: lg, rate: rate || DEFAULT_RATE, voice: lg === LANG ? currentVoice() : undefined, onDone: () => { if (my === onceToken && onDone) onDone(); }, onStopped: () => { if (my === onceToken && onDone) onDone(); }, onError: () => { if (my === onceToken && onDone) onDone(); } });
    return true;
  } catch (e) { return false; }
}
export function stopSpeaking() { onceToken += 1; try { if (Speech) Speech.stop(); } catch (e) {} }
