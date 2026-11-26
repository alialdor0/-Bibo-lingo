// تصحيح الإجابات المكتوبة وتحديد نوع الكيبورد حسب نوع الإجابة.
// الاستعمال:
//   const props = inputPropsFor(q);              // خصائص TextInput (نوع الكيبورد والاتجاه)
//   const r = gradeAnswer(q, text);              // { ok, status, score }
// الحدّ الافتراضي للقبول 80% (PASS_THRESHOLD).
// يعمل مع أسئلة: fl (أكمل الفراغ) و self (الكتابة والإجابة القصيرة)، ولا يحتاج أي مكتبة خارجية.

export const PASS_THRESHOLD = 0.8; // نسبة التطابق المطلوبة لتعدّ الإجابة صحيحة
export const CLOSE_THRESHOLD = 0.5; // بين 50% و80%: «قريبة» (خطأ، لكن بيبو يلمّح للطالب)

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function toLatinDigits(s) {
  return String(s ?? '').replace(/[٠-٩۰-۹]/g, (d) => {
    const i = AR_DIGITS.indexOf(d);
    return String(i >= 0 ? i : FA_DIGITS.indexOf(d));
  });
}

// توحيد النص العربي والإنجليزي للمقارنة: حذف التشكيل والتطويل، توحيد الهمزات والياء والتاء المربوطة.
export function normalizeText(s) {
  return toLatinDigits(s)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[‘’“”"'`´]/g, '')
    .replace(/[^\u0600-\u06FFa-z0-9\s./\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const hasLatin = (s) => /[A-Za-z]/.test(String(s ?? ''));
const hasArabic = (s) => /[\u0600-\u06FF]/.test(String(s ?? ''));

// ───────────── الأعداد ─────────────
// يستخرج الأعداد من نص: يدعم 1 000 000 و 1,000 و 3.5 و 1/2 والأرقام العربية.
export function extractNumbers(s) {
  let t = toLatinDigits(s).replace(/[−–—]/g, '-').replace(/٫/g, '.').replace(/٬/g, ',');
  // الفاصلة العشرية العربية: 4,25 (منزلة أو منزلتان بعد الفاصلة) تُعامل كنقطة عشرية
  t = t.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2');
  // دمج مجموعات الآلاف: "3 400 000 000" أو "3,400,000"
  let prev;
  do {
    prev = t;
    t = t.replace(/(\d)[ ,\u00A0](?=\d{3}(?!\d))/g, '$1');
  } while (t !== prev);
  const out = [];
  const re = /-?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?/g;
  let m;
  while ((m = re.exec(t))) {
    const raw = m[0].replace(/\s+/g, '');
    if (raw.includes('/')) {
      const [a, b] = raw.split('/').map(Number);
      if (b) out.push(a / b);
    } else out.push(Number(raw));
  }
  return out.filter((n) => Number.isFinite(n));
}

const sameNum = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

// ───────────── المرشّحات: الإجابة الصحيحة ومرادفاتها ─────────────
// ملاحظة: ملف qhelp.js غير موجود في الأرشيف، فالقراءة هنا تتحمل أكثر من اسم للحقل.
export const pickField = (q, names) => {
  for (const n of names) if (q && q[n] != null && q[n] !== '') return q[n];
  return undefined;
};
const FL_ANSWER = ['answer', 'correct', 'a', 'solution'];
const FL_ACCEPTED = ['accepted', 'alt', 'alternatives', 'acceptedAnswers'];
const SELF_MODEL = ['model', 'modelAnswer', 'sample', 'answerModel', 'answer'];

// هل السؤال يُجاب بالكتابة؟ (أكمل الفراغ أو إجابة قصيرة أو كتابة)
export const isTypedQuestion = (q) => !!q && (['fl', 'self', 'fill', 'short', 'written'].includes(q.type) || q.written === true);

export function candidatesOf(q) {
  if (!isTypedQuestion(q)) return [];
  const main = q.type === 'fl' || q.type === 'fill' ? pickField(q, FL_ANSWER) : pickField(q, SELF_MODEL);
  const extra = q.type === 'fl' || q.type === 'fill' ? pickField(q, FL_ACCEPTED) || [] : [];
  return [main, ...(Array.isArray(extra) ? extra : [extra])]
    .filter((x) => x != null && String(x).trim() !== '')
    .map(String);
}

// هل الإجابة رقمية؟ (عدد صرف، أو عدد مع وحدة قصيرة مثل «5 سم»)
export function isNumericAnswer(q) {
  const c = candidatesOf(q)[0];
  if (!c) return false;
  const nums = extractNumbers(c);
  if (!nums.length) return false;
  const letters = toLatinDigits(c).replace(/[^\u0600-\u06FFA-Za-z]/g, '');
  if (!letters.length) return true; // أرقام ورموز فقط
  // إذا كانت الإجابة جملة (أكثر من 3 كلمات) فهي نصية وإن احتوت أرقاماً
  const words = normalizeText(c).split(' ').filter((w) => /[\u0600-\u06FFa-z]/.test(w));
  return words.length <= 2 && letters.length <= 10 && !/[=]/.test(c) ? true : !words.length;
}

// نوع الكيبورد المناسب لـ React Native TextInput.
export function keyboardTypeFor(q) {
  if (!isNumericAnswer(q)) return 'default';
  const all = candidatesOf(q).join(' ');
  const t = toLatinDigits(all);
  if (/[\/\-]/.test(t.replace(/\d+\s*-\s*\d+/g, ''))) return 'numbers-and-punctuation'; // كسور أو سالب
  if (/\d[.٫]\d/.test(t)) return 'decimal-pad';
  return 'number-pad';
}

// خصائص جاهزة لـ <TextInput {...inputPropsFor(q)} />
export function inputPropsFor(q) {
  const numeric = isNumericAnswer(q);
  const cand = candidatesOf(q).join(' ');
  const latin = !numeric && hasLatin(cand) && !hasArabic(cand);
  const long = !numeric && normalizeText(cand).split(' ').length > 6;
  return {
    keyboardType: keyboardTypeFor(q),
    textAlign: latin ? 'left' : 'right',
    writingDirection: latin ? 'ltr' : 'rtl',
    autoCapitalize: latin ? 'sentences' : 'none',
    autoCorrect: false,
    spellCheck: false,
    multiline: long,
    returnKeyType: long ? 'default' : 'done',
    blurOnSubmit: !long,
    accessibilityHint: numeric ? 'اكتب الإجابة بالأرقام' : latin ? 'اكتب الإجابة بالإنجليزية' : 'اكتب الإجابة بالعربية',
  };
}

// ───────────── تشابه النصوص ─────────────
function levRatio(a, b) {
  if (a === b) return 1;
  if (!a.length || !b.length) return 0;
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}

const STOP = new Set(['في', 'من', 'على', 'الى', 'عن', 'ان', 'ما', 'هو', 'هي', 'هذا', 'هذه', 'التي', 'الذي', 'او', 'ثم', 'كل', 'مع', 'لا', 'the', 'a', 'an', 'is', 'are', 'of', 'to', 'in', 'on', 'and']);

function stem(w) {
  let t = w;
  if (hasArabic(t)) {
    t = t.replace(/^(وال|بال|كال|فال|لل|ال)/, '').replace(/^[وفبل](?=.{4,})/, '');
    t = t.replace(/(ات|ون|ين|ان|ه|ها|هم|ي)$/, (m) => (t.length - m.length >= 3 ? '' : m));
  } else {
    t = t.replace(/(ing|ed|es|s)$/, (m) => (t.length - m.length >= 3 ? '' : m));
  }
  return t;
}

const tokensOf = (s) => normalizeText(s).split(' ').filter((w) => w && !STOP.has(w));

function dice(a, b) {
  const bi = (s) => {
    const x = s.replace(/\s/g, '');
    const out = new Map();
    for (let i = 0; i < x.length - 1; i++) out.set(x.slice(i, i + 2), (out.get(x.slice(i, i + 2)) || 0) + 1);
    return out;
  };
  const A = bi(a), B = bi(b);
  let inter = 0, tA = 0, tB = 0;
  A.forEach((v) => (tA += v));
  B.forEach((v) => (tB += v));
  A.forEach((v, k) => { if (B.has(k)) inter += Math.min(v, B.get(k)); });
  return tA + tB ? (2 * inter) / (tA + tB) : 0;
}

// درجة التطابق بين ما كتبه الطالب وإجابة واحدة (0 إلى 1)
export function textScore(input, target) {
  const a = normalizeText(input), b = normalizeText(target);
  if (!a || !b) return 0;
  if (a === b) return 1;
  const ta = tokensOf(a), tb = tokensOf(b);
  if (!tb.length) return levRatio(a, b);
  // إجابة قصيرة (كلمة أو كلمتان): نسبة التشابه بين الحروف
  if (tb.length <= 2) return Math.max(levRatio(a, b), levRatio(ta.join(' '), tb.join(' ')));
  // إجابة أطول: نسبة الكلمات المفتاحية الموجودة (مع قبول خطأ إملائي بسيط)
  const sa = ta.map(stem);
  const sb = tb.map(stem);
  let hit = 0;
  for (const w of sb) {
    let best = 0;
    for (const x of sa) best = Math.max(best, w === x ? 1 : levRatio(w, x));
    if (best >= 0.8) hit += 1;
    else if (best >= 0.6) hit += 0.5;
  }
  const recall = hit / sb.length;
  return Math.min(1, 0.75 * recall + 0.25 * dice(a, b) + (recall === 1 ? 0.0 : 0));
}

// ───────────── التصحيح ─────────────
// يعيد: { ok, status: 'correct'|'close'|'wrong'|'empty', score }
export function gradeAnswer(q, input, threshold = PASS_THRESHOLD) {
  const typed = String(input ?? '').trim();
  if (!typed) return { ok: false, status: 'empty', score: 0 };
  const cands = candidatesOf(q);
  if (!cands.length) return { ok: false, status: 'wrong', score: 0 };

  let best = 0;
  if (isNumericAnswer(q)) {
    const got = extractNumbers(typed);
    for (const c of cands) {
      const want = extractNumbers(c);
      if (!want.length) {
        // إجابة مقبولة مكتوبة بالحروف (مثل «مئة وتسعون») تُقارن كنص
        best = Math.max(best, textScore(typed, c));
        continue;
      }
      if (!got.length) continue;
      let s;
      if (/=/.test(c)) s = want.some((w) => got.some((g) => sameNum(g, w))) ? 1 : 0; // صيغ متكافئة: يكفي واحدة
      else s = want.filter((w) => got.some((g) => sameNum(g, w))).length / want.length;
      // رفض الزيادة الكبيرة: إذا كتب أعداداً كثيرة لا تطابق
      if (s === 1 && got.length > want.length + 1 && !/=/.test(c)) s = 0.6;
      best = Math.max(best, s);
    }
  } else {
    for (const c of cands) best = Math.max(best, textScore(typed, c));
  }
  const status = best >= threshold ? 'correct' : best >= CLOSE_THRESHOLD ? 'close' : 'wrong';
  return { ok: status === 'correct', status, score: Math.round(best * 100) / 100 };
}
