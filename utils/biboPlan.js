// خطة بيبو القصيرة بعد كل اختبار، وخطوته التالية الرئيسية. منطق صرف يُختبر.
// canRescue: نتيجة منخفضة تستحق مسار تحسين الدرجة. weakTitle: أضعف باب إن وُجد.
export function improvementPlan({ percent, wrongCount, weakTitle, canRescue }) {
  let main;
  if (canRescue) main = { action: 'rescue', title: 'لنثبت هذا الباب معاً', cta: 'أبدأ المسار الآن' };
  else if (wrongCount > 0) main = { action: 'errors', title: `راجع أخطاءك الآن (${wrongCount})`, cta: 'افتح مراجعة الأخطاء' };
  else main = { action: 'exit', title: 'ممتاز! لا أخطاء. تابع بدرس جديد', cta: 'العودة' };

  const steps = [];
  if (wrongCount > 0) steps.push({ action: 'errors', text: `راجع الأسئلة التي أخطأت فيها (${wrongCount}) وافهم سبب كل خطأ.` });
  if (weakTitle) steps.push({ action: 'chapter', text: `اقرأ ملخص باب «${weakTitle}».` });
  if (wrongCount > 0) steps.push({ action: null, text: 'بعد يومين: أعد الأسئلة نفسها في جلسة قصيرة، وسيذكّرك مركز الأخطاء بموعدها.' });
  else steps.push({ action: 'exit', text: 'اختر باباً جديداً أو اختباراً آخر.' });

  const p = Number(percent) || 0;
  const say = p >= 75 ? 'أحسنت! نتيجتك جيدة. ثبّتها بخطوة قصيرة.' : p >= 50 ? 'نتيجة مقبولة، ويمكنك تحسينها بخطوات صغيرة.' : 'لا بأس، البداية الصعبة تتحسن بالمراجعة. هذه خطتي لك.';
  return { main, steps: steps.slice(0, 3), say };
}
