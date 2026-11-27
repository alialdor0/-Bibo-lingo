// مساعدة بيبو المعلم في أسئلة التدريب. كل مساعدة تخصم 10٪ من درجة السؤال (بحد أقصى 50٪).
// نخزّن عدد المساعدات لكل سؤال فقط، ونعيد حساب ما ظهر منها، فيبقى المنطق صرفاً ويُختبر.
import { HINT_COST, penaltyOf } from './hints';

// الأسئلة الكتابية (self وtfx) لها تلميحاتها الخاصة داخل الحقل، وpick تتكوّن من أسئلة فرعية.
export const HELP_TYPES = ['mcq', 'def', 'tf', 'fill', 'order', 'match'];
export const helpCostPct = Math.round(HINT_COST * 100);
export const helpPenaltyPct = (n) => Math.round(penaltyOf({ hints: n || 0 }) * 100);

// خطوات المساعدة المتاحة للسؤال بالترتيب: أين أبحث، ثم تلميحات المرشد (إن وُجدت)، ثم استبعاد خيارات خاطئة، ثم حرف الإجابة، ثم التلميح الأخير.
export function helpSteps(q) {
  if (!q || !HELP_TYPES.includes(q.type)) return [];
  const steps = [];
  if (Number.isInteger(q.pageRef)) steps.push({ kind: 'where' });
  // تلميحات المرشد المكتوبة مع السؤال (الهيكل الجديد): القاعدة بعد «أين أبحث»، وكل تلميح يخصم مثل غيره.
  (Array.isArray(q.hints) ? q.hints : []).filter((h) => typeof h === 'string' && h.trim()).forEach((text) => steps.push({ kind: 'hint', text }));
  if ((q.type === 'mcq' || q.type === 'def') && Array.isArray(q.options)) {
    const k = Math.min(2, q.options.length - 2); // يبقى خياران على الأقل
    for (let i = 0; i < k; i += 1) steps.push({ kind: 'eliminate' });
  }
  if (q.type === 'fill' && typeof q.answer === 'string' && q.answer.trim()) steps.push({ kind: 'letter' });
  // التلميح الأخير (يقرّب الجواب) يأتي بعد الاستبعاد وحرف الإجابة.
  if (typeof q.lastHint === 'string' && q.lastHint.trim()) steps.push({ kind: 'hint', text: q.lastHint, last: true });
  return steps;
}

// أرقام الخيارات الخاطئة التي استبعدها بيبو بعد n مساعدة (تحديدية: أول الخيارات الخاطئة بالترتيب).
export function eliminatedFor(q, n) {
  const e = helpSteps(q).slice(0, n || 0).filter((s) => s.kind === 'eliminate').length;
  if (!e) return [];
  const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer);
  return wrong.slice(0, e);
}

export const letterHint = (answer) => {
  const chars = Array.from(String(answer || '').trim());
  return { first: chars[0] || '', len: chars.filter((c) => !/\s/.test(c)).length };
};

const plural = (n) => (n >= 3 && n <= 10 ? 'حروف' : 'حرفاً');

// نص بيبو لكل خطوة ظهرت. ctx: { chapter } عنوان الباب إن عُرف.
export function stepLine(q, step, index, ctx = {}) {
  if (step.kind === 'hint') return step.last ? `تلميح أخير: ${step.text}` : step.text;
  if (step.kind === 'where') return `ابحث في صفحة ${q.pageRef} من الكتاب${ctx.chapter ? `، باب «${ctx.chapter}»` : ''}، واقرأ الفقرة بتمهّل ثم أجب.`;
  if (step.kind === 'eliminate') {
    const left = q.options.length - eliminatedFor(q, index + 1).length;
    return `استبعدت لك خياراً خاطئاً. بقي ${left} خيارات.`;
  }
  const l = letterHint(q.answer);
  return `الإجابة تبدأ بحرف «${l.first}» وتتكون من ${l.len} ${plural(l.len)}.`;
}

// كل الأسطر التي ظهرت بعد n مساعدة، بالترتيب.
export const helpLines = (q, n, ctx) => helpSteps(q).slice(0, n || 0).map((s, i) => stepLine(q, s, i, ctx));

export const helpIntro = (steps) => (steps.length
  ? `فكّر أولاً وأجب بنفسك. وإن احتجت فاسألني، لكن كل مساعدة تخصم ${helpCostPct}٪ من درجة السؤال.`
  : 'لا توجد مساعدة متاحة لهذا السؤال. اعتمد على ما تعلّمته.');
