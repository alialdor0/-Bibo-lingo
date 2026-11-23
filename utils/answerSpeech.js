// نص الشرح للقراءة الصوتية بعد الإجابة. لا نكرر سطر «الإجابة الصحيحة» لأنها تُقرأ قبله.
export function explainSpeech(e, { skipRight = true } = {}) {
  if (!e) return '';
  const out = [];
  if (e.right && !(skipRight && /^الإجابة الصحيحة/.test(e.right))) out.push(`لماذا هذه الإجابة؟ ${e.right}`);
  if (e.idea) out.push(`الفكرة المرتبطة: ${e.idea.title}. ${e.idea.text}`);
  if (e.ok) out.push(e.ok);
  if (e.wrong) out.push(`${e.fraction > 0 ? 'ما نقص في إجابتك' : 'سبب الخطأ'}: ${e.wrong}`);
  return out.length ? `الشرح. ${out.join(' ')}` : '';
}
export const answerSpeech = (title, text, e) => [`${title}.`, text, explainSpeech(e)].filter(Boolean).join(' ');
