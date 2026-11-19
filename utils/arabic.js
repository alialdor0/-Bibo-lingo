// أدوات مقارنة كتابة الطالب بالإجابة النموذجية، كلمة كلمة.
// نتجاهل التشكيل وعلامات الترقيم، ونبقي الهمزات والتاء المربوطة كما هي لأنها من الإملاء.
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
const PUNCT = /[،؛؟.,:;!?"'«»()[\]{}\-–—_…*﴿﴾/\\]/g;
const NUMERIC = /^[0-9\u0660-\u0669]+$/;

export const isLatin = (s) => /[A-Za-z]/.test(String(s || '')) && !/[\u0600-\u06FF]/.test(String(s || ''));

export const cleanWord = (w) => String(w).replace(MARKS, '').replace(PUNCT, '');

// كلمات النص: نحذف الأرقام والحرف الواحد (مثل أ، ب، ١) لأنها ترقيم لا إجابة.
export const wordsOf = (s) => String(s || '').split(/\s+/).map(cleanWord).filter((w) => w.length > 1 && !NUMERIC.test(w));

// أقل عدد كلمات يكتبه الطالب قبل أن تظهر له الإجابة النموذجية.
export const minWords = (model) => Math.min(3, Math.max(1, wordsOf(model).length));

const lastIsOpen = (raw) => raw !== '' && !/\s$/.test(raw);

// إجابة بالصياغة الحرة: الكلمة صحيحة إذا وردت في الإجابة النموذجية بأي موضع.
export function checkOwn(typed, model) {
  const set = new Set(wordsOf(model));
  const list = [...set];
  const raw = String(typed || '');
  const toks = wordsOf(raw);
  return toks.map((w, i) => {
    if (set.has(w)) return { w, s: 'ok' };
    if (i === toks.length - 1 && lastIsOpen(raw) && list.some((m) => m.startsWith(w))) return { w, s: 'typing' };
    return { w, s: 'bad' };
  });
}

// تمرين نسخ الإجابة النموذجية: الكلمة صحيحة إذا طابقت الكلمة التي في موضعها.
export function checkCopy(typed, model) {
  const m = wordsOf(model);
  const raw = String(typed || '');
  const toks = wordsOf(raw);
  return toks.map((w, i) => {
    const exp = m[i];
    if (exp === undefined) return { w, s: 'bad' };
    if (w === exp) return { w, s: 'ok' };
    if (i === toks.length - 1 && lastIsOpen(raw) && exp.startsWith(w)) return { w, s: 'typing' };
    return { w, s: 'bad' };
  });
}

// نسبة الكلمات التي كتبت صحيحة في موضعها من الإجابة النموذجية (من 0 إلى 1).
export function copyAccuracy(typed, model) {
  const m = wordsOf(model);
  if (!m.length) return 1;
  const t = wordsOf(typed);
  let ok = 0;
  m.forEach((w, i) => { if (t[i] === w) ok += 1; });
  return ok / m.length;
}
// أدوات مقارنة كتابة الطالب بالإجابة النموذجية، كلمة كلمة.
// نتجاهل التشكيل وعلامات الترقيم، ونبقي الهمزات والتاء المربوطة كما هي لأنها من الإملاء.
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
const PUNCT = /[،؛؟.,:;!?"'«»()[\]{}\-–—_…*﴿﴾/\\]/g;
const NUMERIC = /^[0-9\u0660-\u0669]+$/;

export const cleanWord = (w) => String(w).replace(MARKS, '').replace(PUNCT, '');

// كلمات النص: نحذف الأرقام والحرف الواحد (مثل أ، ب، ١) لأنها ترقيم لا إجابة.
export const wordsOf = (s) => String(s || '').split(/\s+/).map(cleanWord).filter((w) => w.length > 1 && !NUMERIC.test(w));

// أقل عدد كلمات يكتبه الطالب قبل أن تظهر له الإجابة النموذجية.
export const minWords = (model) => Math.min(3, Math.max(1, wordsOf(model).length));

const lastIsOpen = (raw) => raw !== '' && !/\s$/.test(raw);

// إجابة بالصياغة الحرة: الكلمة صحيحة إذا وردت في الإجابة النموذجية بأي موضع.
export function checkOwn(typed, model) {
  const set = new Set(wordsOf(model));
  const list = [...set];
  const raw = String(typed || '');
  const toks = wordsOf(raw);
  return toks.map((w, i) => {
    if (set.has(w)) return { w, s: 'ok' };
    if (i === toks.length - 1 && lastIsOpen(raw) && list.some((m) => m.startsWith(w))) return { w, s: 'typing' };
    return { w, s: 'bad' };
  });
}

// تمرين نسخ الإجابة النموذجية: الكلمة صحيحة إذا طابقت الكلمة التي في موضعها.
export function checkCopy(typed, model) {
  const m = wordsOf(model);
  const raw = String(typed || '');
  const toks = wordsOf(raw);
  return toks.map((w, i) => {
    const exp = m[i];
    if (exp === undefined) return { w, s: 'bad' };
    if (w === exp) return { w, s: 'ok' };
    if (i === toks.length - 1 && lastIsOpen(raw) && exp.startsWith(w)) return { w, s: 'typing' };
    return { w, s: 'bad' };
  });
}

// نسبة الكلمات التي كتبت صحيحة في موضعها من الإجابة النموذجية (من 0 إلى 1).
export function copyAccuracy(typed, model) {
  const m = wordsOf(model);
  if (!m.length) return 1;
  const t = wordsOf(typed);
  let ok = 0;
  m.forEach((w, i) => { if (t[i] === w) ok += 1; });
  return ok / m.length;
}
