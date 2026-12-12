// الشرح بعد الإجابة: سبب الصحة والخطأ، والفكرة المرتبطة من ملخص الباب نفسه، ورابط المراجعة.
// لا يحتاج اتصالاً ولا ذكاءً اصطناعياً: الفكرة تُستخرج بمطابقة كلمات السؤال مع أقسام وتعريفات ملخص الباب.
import { answerText, correctText, gradeQuestion, isAnswered, qTitle } from './exam';
import { lookupQ, qIndex } from './qindex';
import { EXPLANATIONS } from '../data/explanationCatalog';
import { similarIds } from './build';

const STOP = new Set(['هذا', 'هذه', 'ذلك', 'التي', 'الذي', 'الذين', 'على', 'إلى', 'الى', 'عن', 'من', 'في', 'هي', 'هو', 'ما', 'ماذا', 'كيف', 'لماذا', 'علل', 'عرف', 'اذكر', 'اكتب', 'أكمل', 'اكمل', 'أي', 'اي', 'كل', 'بين', 'عند', 'التالية', 'الآتية', 'الاتية', 'صح', 'خطأ', 'خطا', 'ثم', 'أو', 'او', 'لا', 'أن', 'ان', 'إن', 'كان', 'يكون', 'تكون', 'ذات', 'ذو', 'قد', 'مع', 'بعد', 'قبل', 'حتى', 'لكن', 'غير']);
const STOP_EN = new Set(['the', 'and', 'with', 'are', 'was', 'were', 'for', 'you', 'his', 'her', 'they', 'this', 'that', 'have', 'has', 'had', 'from', 'what', 'which', 'who', 'how', 'why', 'when', 'where', 'will', 'would', 'can', 'not', 'she', 'him', 'them', 'our', 'your', 'its', 'but', 'all', 'any', 'one', 'two', 'make', 'put', 'write', 'choose', 'complete', 'sentence', 'words', 'word', 'which', 'correct', 'wrong', 'true', 'false']);
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
const norm = (s) => String(s || '').replace(MARKS, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
export const toks = (s) => {
  const out = new Set();
  norm(s).split(/[^\u0600-\u06FFa-zA-Z0-9]+/).forEach((w) => {
    let x = w.replace(/^(وال|بال|كال|فال|لل|ال)/, '');
    if (x.length >= 3 && !STOP.has(x) && !STOP_EN.has(x.toLowerCase())) out.add(x.toLowerCase());
  });
  return out;
};
export const overlap = (a, b) => { let n = 0; a.forEach((x) => { if (b.has(x)) n += 1; }); return n; };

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

// الإجابة الخاطئة الشائعة التي اختارها الطالب (من q.misconceptions المكتوبة يدوياً)، أو null.
const sig = (v) => String(v == null ? '' : v).replace(/\s+/g, '').toLowerCase();
export function matchMisconception(q, answer) {
  if (!q || !Array.isArray(q.misconceptions) || !q.misconceptions.length || !isAnswered(answer)) return null;
  const chosen = sig(answerText(q, answer));
  return q.misconceptions.find((m) => sig(m.answer) === chosen) || null;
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
    else if (f >= 1) out.ok = (q.feedback && q.feedback.correct) || 'إجابتك صحيحة. أحسنت.';
    else if (f > 0) out.wrong = 'إجابتك صحيحة جزئياً. راجع الإجابة الصحيحة أعلاه وأكمل ما نقص.';
    else if (['mcq', 'def', 'fill', 'tf', 'order', 'match', 'assemble'].includes(q.type)) out.wrong = `إجابتك: ${answerText(q, answer)}. قارنها بالإجابة الصحيحة أعلاه.`;
    else out.wrong = 'إجابتك لم تطابق الصواب. قارنها بالإجابة الصحيحة أعلاه.';
    // ردود مكتوبة يدوياً للسؤال: الإجابة الخاطئة الشائعة التي اختارها الطالب ثم رد الخطأ العام.
    if (f < 1 && isAnswered(answer)) {
      const mis = matchMisconception(q, answer);
      if (mis) out.misconception = mis;
      const extra = [mis ? `⚠️ ${mis.label}. ${mis.feedback}` : '', q.feedback && q.feedback.incorrect ? q.feedback.incorrect : ''].filter(Boolean);
      if (extra.length) out.wrong = [...extra, out.wrong].filter(Boolean).join('\n');
    }
  }
  return out;
}

export const hasChapter = (gradeId, q) => !!(lookupQ(gradeId, q.id) && lookupQ(gradeId, q.id).ch);
export const allSubjects = (gradeId) => qIndex(gradeId).subjects;

// جملة مثال من ملخص الباب نفسه (تحتوي «مثال» أو «مثل»)، الأقرب إلى كلمات السؤال. لا نخترع أمثلة.
function findExample(gradeId, q) {
  const hit = lookupQ(gradeId, q.id); const sum = hit && hit.ch && hit.ch.summary; if (!sum) return null;
  const qt = new Set([...toks(qTitle(q)), ...toks(correctText(q))]);
  let best = null; let bs = 0;
  const scan = (text) => String(text || '').split(/(?<=[.؟!۔])\s+|\n+/).forEach((s) => {
    const x = s.trim(); if (x.length < 12 || !/(مثال|مثل|for example|e\.g\.|example)/i.test(x)) return;
    const sc = overlap(qt, toks(x)); if (sc > bs) { bs = sc; best = x; }
  });
  (sum.sections || []).forEach((x) => scan(x.body));
  (sum.definitions || []).forEach((d) => scan(d.def));
  return best && bs >= 1 ? { text: best.length > 260 ? `${best.slice(0, 257)}...` : best, reviewed: false } : null;
}

// الشرح متعدد الطبقات: شرح مبسط، مثال، خطأ شائع، سؤال فحص، ومصدر الباب.
// reviewed=true يعني أن الطبقة من الكتالوج المراجع يدوياً، وfalse تعني مستخرجة آلياً من ملخص الباب.
export function explainLayers(gradeId, q, answer) {
  const base = explain(gradeId, q, answer);
  const cat = EXPLANATIONS[q.id] && EXPLANATIONS[q.id].reviewed ? EXPLANATIONS[q.id] : null;
  // الأولوية: الكتالوج المراجع، ثم النص المكتوب يدوياً مع السؤال (draft: لم يراجعه معلم بعد)، ثم المستخرج آلياً من الملخص.
  const simple = cat && cat.simple ? { text: cat.simple, reviewed: true }
    : q.ruleReminder ? { title: 'القاعدة', text: q.ruleReminder, reviewed: false, draft: true }
      : base.idea ? { title: base.idea.title, text: base.idea.text, reviewed: false } : null;
  const example = cat && cat.example ? { text: cat.example, reviewed: true } : findExample(gradeId, q);
  const mis = answer !== undefined ? matchMisconception(q, answer) : null;
  const mistake = cat && cat.commonMistake ? { text: cat.commonMistake, reviewed: true }
    : mis ? { text: `${mis.label}. ${mis.feedback}`, reviewed: false, draft: true }
      : q.solution && q.solution.commonMistake ? { text: q.solution.commonMistake, reviewed: false, draft: true }
        : (answer !== undefined && isAnswered(answer) && base.fraction < 1 && base.wrong ? { text: base.wrong, reviewed: false } : null);
  let check = null;
  try {
    const ids = similarIds(gradeId, [q.id], 6);
    const hitQ = ids.map((id) => lookupQ(gradeId, id)).filter(Boolean).map((h) => h.q).find((x) => ['tf', 'mcq', 'def', 'fill'].includes(x.type));
    check = hitQ || null;
  } catch (e) { check = null; }
  return { simple, example, commonMistake: mistake, checkQuestion: check, source: base.chapter, right: base.right };
}
