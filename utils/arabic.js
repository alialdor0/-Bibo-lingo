// أدوات مقارنة كتابة الطالب بالإجابة النموذجية، كلمة كلمة.
// نتجاهل التشكيل وعلامات الترقيم، ونبقي الهمزات والتاء المربوطة كما هي لأنها من الإملاء.
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
const PUNCT = /[،؛؟.,:;!?"'’‘“”«»()[\]{}\-–—_…*﴿﴾/\\]/g;
const NUMERIC = /^[0-9\u0660-\u0669]+$/;

// الإنجليزية: لا تفرّق الكلمة بين الحروف الكبيرة والصغيرة (She = she).
export const cleanWord = (w) => String(w).replace(MARKS, '').replace(PUNCT, '').toLowerCase();

// هل النص إنجليزي في أغلبه؟ لتحديد اتجاه العرض وأداء القراءة الصوتية.
export const isLatin = (s) => {
  const t = String(s || '');
  const lat = (t.match(/[A-Za-z]/g) || []).length; const ar = (t.match(/[\u0600-\u06FF]/g) || []).length;
  return lat > 0 && lat > ar;
};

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

// ---------- التصحيح التلقائي للإجابات الكتابية ----------
// الإجابة تُعدّ صحيحة إذا بلغ تطابقها مع النموذج 80٪ (مقياس F على كلمات الإجابة، بعد توحيد الهمزات والتاء المربوطة والألف المقصورة
// والأرقام الهندية). الأرقام تُحتسب كلمات، فنقصها يخفض النسبة. وإن كان النموذج رقماً فقط فالمقارنة بالقيمة.
export const AUTO_PASS = 0.8;
const NUM = '[0-9\\u0660-\\u0669\\u06F0-\\u06F9]';
export const normalizeDigits = (s) => String(s || '')
  .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
  .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
  .replace(/\u066B/g, '.');

export const looseWord = (w) => normalizeDigits(cleanWord(w)).replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
// كلمات المقارنة: نحذف الحرف الواحد (ترقيم مثل أ، ب) ونبقي الأرقام.
export const looseWordsOf = (s) => String(s || '').split(/\s+/).map(looseWord).filter((w) => w.length > 1 || /^[0-9]$/.test(w));

const NUM_ONLY = new RegExp(`^\\s*-?${NUM}+(?:[.,\\u066B]${NUM}+)?\\s*(?:[%\\u066A])?\\s*$`);
export const isNumericAnswer = (s) => NUM_ONLY.test(String(s == null ? '' : s));
export const numberValue = (s) => { const n = Number(normalizeDigits(String(s)).replace(',', '.').replace(/[%\u066A\s]/g, '')); return Number.isNaN(n) ? null : n; };
// لوحة المفاتيح المناسبة للحقل: أرقام فقط إن كانت كل الإجابات المقبولة أرقاماً، وإلا لوحة الكتابة.
export function answerKeyboard(...answers) {
  const list = answers.flat().filter((x) => x !== undefined && x !== null && String(x).trim() !== '');
  if (!list.length || !list.every(isNumericAnswer)) return 'default';
  if (list.some((x) => /-/.test(String(x)))) return 'numbers-and-punctuation';
  return list.some((x) => /[.,\u066B]/.test(String(x))) ? 'decimal-pad' : 'number-pad';
}

// كلمات شائعة لا نذكرها لبيبو على أنها «ناقصة».
const STOP = new Set(['في', 'من', 'على', 'الي', 'عن', 'التي', 'الذي', 'الذين', 'هو', 'هي', 'ما', 'ان', 'او', 'ثم', 'كان', 'كانت', 'هذا', 'هذه', 'ذلك', 'مع', 'بين', 'قد', 'لا', 'كل', 'حيث', 'لان', 'بعد', 'قبل', 'عند', 'الا']);

// يرجع { kind, pass, similarity (0..1), missing: كلمات مهمة غابت (بصيغتها الأصلية), threshold }.
export function judgeAnswer(typed, model) {
  const raw = String(typed == null ? '' : typed).trim();
  if (isNumericAnswer(model)) {
    const ok = isNumericAnswer(raw) && numberValue(raw) === numberValue(model);
    return { kind: 'number', pass: ok, similarity: ok ? 1 : 0, missing: [], threshold: 1 };
  }
  const mOrig = String(model || '').split(/\s+/);
  const mw = [...new Set(looseWordsOf(model))];
  const tw = new Set(looseWordsOf(raw));
  if (!mw.length) { const same = looseWordsOf(raw).length === 0 && raw === ''; return { kind: 'text', pass: false, similarity: same ? 1 : 0, missing: [], threshold: AUTO_PASS }; }
  const common = mw.filter((w) => tw.has(w));
  const recall = common.length / mw.length;
  const precision = tw.size ? common.length / tw.size : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const seen = new Set(); const missing = [];
  mOrig.forEach((o) => { const l = looseWord(o); if (l.length > 1 && !tw.has(l) && !STOP.has(l) && !seen.has(l)) { seen.add(l); missing.push(cleanWord(o)); } });
  return { kind: 'text', pass: f1 >= AUTO_PASS, similarity: f1, missing: missing.slice(0, 5), threshold: AUTO_PASS };
}
