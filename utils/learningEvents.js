// سجل أحداث تعليمي محلي موحّد: مصدر واحد تعتمد عليه الإحصاءات والمدرب وتقرير ولي الأمر.
// كل حدث صغير: { t: وقت بالمللي ثانية، k: النوع، s: المادة، c: مفتاح الباب (كتاب:باب)، q: معرّف السؤال، f: درجة 0..1، n: رقم }
export const MAX_EVENTS = 1500; // يحذف الأقدم تلقائياً فلا يكبر التخزين

export const EVENT_TYPES = ['question_answered', 'chapter_opened', 'focus_completed', 'card_reviewed', 'exam_finished', 'error_mastered'];

export function makeEvent(type, data = {}, now = Date.now()) {
  const e = { t: now, k: type };
  ['s', 'c', 'q', 'f', 'n'].forEach((key) => { if (data[key] !== undefined && data[key] !== null) e[key] = data[key]; });
  return e;
}

export function appendEvents(list, evs) {
  const next = [...(Array.isArray(list) ? list : []), ...evs];
  return next.length > MAX_EVENTS ? next.slice(next.length - MAX_EVENTS) : next;
}

export const eventsBetween = (events, fromMs, toMs = Date.now()) => (events || []).filter((e) => e.t >= fromMs && e.t <= toMs);

const DAY = 86400000;
// آخر لمس لكل باب (فتح الملخص أو الإجابة عن سؤال منه).
export function lastTouchByChapter(events) {
  const m = {};
  (events || []).forEach((e) => { if (e.c && (e.k === 'chapter_opened' || e.k === 'question_answered')) m[e.c] = Math.max(m[e.c] || 0, e.t); });
  return m;
}
export const daysSince = (ms, now = Date.now()) => (ms ? Math.floor((now - ms) / DAY) : null);

// ملخص فترة: عدد الأسئلة والصحيح منها والأبواب والمواد المدروسة.
export function summarizeEvents(events) {
  const qs = (events || []).filter((e) => e.k === 'question_answered');
  const right = qs.filter((e) => (e.f || 0) >= 1).length;
  const subjects = {}; (events || []).forEach((e) => { if (e.s) subjects[e.s] = (subjects[e.s] || 0) + 1; });
  return { questions: qs.length, correct: right, accuracy: qs.length ? Math.round((right / qs.length) * 100) : null, subjects };
}
