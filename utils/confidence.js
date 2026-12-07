// تقدير الثقة: قبل أن يتحقق الطالب من إجابته يقول: «متأكد» أو «أظن ذلك» أو «أخمّن». الغاية أن يعرف ما يعرفه فعلاً:
// إجابة صحيحة بالتخمين لا تعني أنه تعلّمها، وإجابة خاطئة مع التأكد هي أخطر ما يراجعه. لا يؤثر في الدرجة.
export const CONF = {
  sure: { label: 'متأكد', icon: '💪' },
  think: { label: 'أظن ذلك', icon: '🤔' },
  guess: { label: 'أخمّن', icon: '🎲' },
};
export const CONF_KEYS = Object.keys(CONF);
const isRight = (d) => d && d.fraction >= 0.999;

// ملخص من نتائج التصحيح (details من gradeExam) وخريطة الثقة { معرّف السؤال: مستوى }. null إن لم يقيّم الطالب شيئاً.
export function summarizeConfidence(details, confMap) {
  const map = confMap || {};
  const s = { rated: 0, calibrated: 0, sure: 0, think: 0, guess: 0, lucky: [], over: [] };
  (details || []).forEach((d) => {
    const c = map[d.q.id];
    if (!CONF[c]) return;
    const ok = isRight(d);
    s.rated += 1; s[c] += 1;
    if (c === 'guess' && ok) s.lucky.push(d.q.id);
    if (c === 'sure' && !ok) s.over.push(d.q.id);
    if ((c === 'sure' && ok) || (c === 'guess' && !ok)) s.calibrated += 1;
  });
  return s.rated ? s : null;
}
// نسخة مضغوطة تُحفظ مع النتيجة (أعداد فقط).
export const compactConfidence = (s) => (s ? { rated: s.rated, calibrated: s.calibrated, lucky: s.lucky.length, over: s.over.length } : null);

const qs = (n) => (n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالين' : n <= 10 ? `${n} أسئلة` : `${n} سؤالاً`);
// أسطر التعليق في شاشة النتيجة. s من summarizeConfidence أو compactConfidence. tag: « يا علي» أو فارغ.
export function confidenceLines(s, tag = '') {
  if (!s || !s.rated) return [];
  const over = Array.isArray(s.over) ? s.over.length : s.over || 0;
  const lucky = Array.isArray(s.lucky) ? s.lucky.length : s.lucky || 0;
  const out = [];
  if (over) out.push(`⚠️ أخطأت في ${qs(over)} وأنت متأكد${tag}. هذه أهم ما تراجعه، لأنك تظن أنك تعرفه.`);
  if (lucky) out.push(`🎲 أصبت في ${qs(lucky)} وأنت تخمّن. راجع فكرتها لتتأكد أنك تعرفها فعلاً.`);
  if (s.rated >= 3) out.push(`✅ كانت ثقتك مناسبة لإجابتك في ${s.calibrated} من ${s.rated}.`);
  return out;
}
// تعليق قصير بعد التحقق من سؤال واحد.
export function confNote(level, ok) {
  if (level === 'sure' && !ok) return '⚠️ كنت متأكداً وأخطأت. هذه فكرة تظن أنك تعرفها، فاقرأ الشرح جيداً.';
  if (level === 'guess' && ok) return '🎲 أصبت وأنت تخمّن. راجع الفكرة لتتأكد أنك تعرفها.';
  return null;
}
