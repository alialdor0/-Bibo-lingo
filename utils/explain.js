// الشرح بعد الإجابة: سبب الصحة والخطأ، والفكرة المرتبطة من ملخص الباب نفسه، ورابط المراجعة.
// لا يحتاج اتصالاً ولا ذكاءً اصطناعياً: الفكرة تُستخرج بمطابقة كلمات السؤال مع أقسام وتعريفات ملخص الباب.
import { answerText, correctText, gradeQuestion, isAnswered, qTitle } from './exam';
import { lookupQ, qIndex } from './qindex';

const STOP = new Set(['هذا', 'هذه', 'ذلك', 'التي', 'الذي', 'الذين', 'على', 'إلى', 'الى', 'عن', 'من', 'في', 'هي', 'هو', 'ما', 'ماذا', 'كيف', 'لماذا', 'علل', 'عرف', 'اذكر', 'اكتب', 'أكمل', 'اكمل', 'أي', 'اي', 'كل', 'بين', 'عند', 'التالية', 'الآتية', 'الاتية', 'صح', 'خطأ', 'خطا', 'ثم', 'أو', 'او', 'لا', 'أن', 'ان', 'إن', 'كان', 'يكون', 'تكون', 'ذات', 'ذو', 'قد', 'مع', 'بعد', 'قبل', 'حتى', 'لكن', 'غير']);
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
const norm = (s) => String(s || '').replace(MARKS, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const toks = (s) => {
  const out = new Set();
  norm(s).split(/[^\u0600-\u06FFa-zA-Z0-9]+/).forEach((w) => {
    let x = w.replace(/^(وال|بال|كال|فال|لل|ال)/, '');
    if (x.length >= 3 && !STOP.has(x)) out.add(x);
  });
  return out;
};
const overlap = (a, b) => { let n = 0; a.forEach((x) => { if (b.has(x)) n += 1; }); return n; };

function bestSentence(body, qt) {
  const parts = String(body || '').split(/(?<=[.؟!۔])\s+|\n+/).map((x) => x.trim()).filter((x) => x.length > 12);
  let best = null; let bs = 0;
  parts.forEach((p) => { const s = overlap(qt, toks(p)); if (s > bs) { bs = s; best = p; } });
  return best ? (best.length > 240 ? `${best.slice(0, 237)}...` : best) : null;
}

// الفكرة أو القاعدة المرتبطة بالسؤال داخل ملخص بابه.
export function relatedIdea(gradeId, q) {
  const hit = lookupQ(gradeId, q.id);
  const sum = hit && hit.ch && hit.ch.summary;
  if (!sum) return null;
  const qt = new Set([...toks(qTitle(q)), ...toks(correctText(q))]);
  if (!qt.size) return null;
  let best = null; let bs = 0;
  (sum.definitions || []).forEach((d) => {
    const s = overlap(qt, toks(`${d.term} ${d.def}`)) + (overlap(qt, toks(d.term)) ? 1 : 0);
    if (s > bs) { bs = s; best = { title: d.term, text: d.def }; }
  });
  (sum.sections || []).forEach((x) => {
    const s = overlap(qt, toks(`${x.h} ${x.body}`)) + (overlap(qt, toks(x.h)) ? 1 : 0);
    if (s > bs) { bs = s; best = { title: x.h, text: bestSentence(x.body, qt) || x.body.slice(0, 200) }; }
  });
  return bs >= 2 ? best : null;
}

// يرجع { right, wrong, idea, chapter } للسؤال.
export function explain(gradeId, q, answer) {
  const hit = lookupQ(gradeId, q.id);
  const out = { right: null, wrong: null, idea: relatedIdea(gradeId, q), chapter: hit && hit.ch ? { bookId: hit.book.id, chapterId: hit.ch.id, title: hit.ch.title } : null };
  if (q.why) out.right = q.why;
  else if (q.type === 'tf') out.right = q.answer ? 'العبارة صحيحة.' : 'العبارة خاطئة.';
  else if (q.type === 'tfx') out.right = q.answer ? 'العبارة صحيحة.' : `العبارة خاطئة، والصواب: ${q.fix}`;
  else if (q.type === 'mcq' || q.type === 'def' || q.type === 'fill') out.right = `الإجابة الصحيحة: ${correctText(q)}`;
  else out.right = `الإجابة الصحيحة: ${correctText(q)}`;
  // التعليق على إجابة الطالب يعتمد على صحتها فعلاً: لا نقول «أخطأت» لمن أجاب صحيحاً.
  if (answer !== undefined) {
    const f = isAnswered(answer) ? gradeQuestion(q, answer) : 0;
    out.fraction = f;
    if (!isAnswered(answer)) out.wrong = 'لم تجب عن هذا السؤال.';
    else if (f >= 1) out.ok = 'إجابتك صحيحة. أحسنت.';
    else if (f > 0) out.wrong = 'إجابتك صحيحة جزئياً. راجع الإجابة الصحيحة أعلاه وأكمل ما نقص.';
    else if (['mcq', 'def', 'fill', 'tf', 'order', 'match'].includes(q.type)) out.wrong = `إجابتك: ${answerText(q, answer)}. قارنها بالإجابة الصحيحة أعلاه.`;
    else out.wrong = 'إجابتك لم تطابق الصواب. قارنها بالإجابة الصحيحة أعلاه.';
  }
  return out;
}

export const hasChapter = (gradeId, q) => !!(lookupQ(gradeId, q.id) && lookupQ(gradeId, q.id).ch);
export const allSubjects = (gradeId) => qIndex(gradeId).subjects;
