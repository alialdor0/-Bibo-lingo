// منطق صرف لواجهة الاختبار الجميلة: النجوم، ولون المؤقت، وسلسلة الإجابات الصحيحة. يُختبر خارج الواجهة.
export const starsFor = (percent) => { const p = Number(percent) || 0; return p >= 90 ? 3 : p >= 75 ? 2 : p >= 50 ? 1 : 0; };
export const starsText = (n) => `${'★'.repeat(n)}${'☆'.repeat(3 - n)}`;
export const starsLabel = (n) => (n === 0 ? 'بلا نجوم بعد' : n === 1 ? 'نجمة واحدة من ثلاث' : n === 2 ? 'نجمتان من ثلاث' : 'ثلاث نجوم من ثلاث');

// لون المؤقت: عادي، ثم تنبيه عند ربع الوقت، ثم خطر في الدقيقة الأخيرة.
export const timerTone = (left, total) => {
  if (left <= 60) return 'danger';
  if (total && left <= total * 0.25) return 'warn';
  return 'ok';
};

// عدد الإجابات الصحيحة المتتالية المنتهية عند السؤال رقم upto (تُكسر السلسلة بخطأ أو بسؤال لم يُتحقق منه).
export const streakOf = (qs, checked, upto) => {
  let n = 0;
  for (let i = Math.min(upto, qs.length - 1); i >= 0; i -= 1) { if (checked[qs[i].id] === 'ok') n += 1; else break; }
  return n;
};
export const streakCheer = (n) => ({ 3: 'ثلاث إجابات صحيحة متتالية!', 5: 'خمس متتالية! أنت في أفضل حالاتك.', 7: 'سبع متتالية! مذهل.', 10: 'عشر متتالية! بطل حقيقي.' })[n] || '';

export const examSummaryLine = ({ done, total, avg }) => `أنجزت ${done} من ${total} اختباراً${avg ? `، المعدل ${avg}` : ''}`;
// ما الذي يقترحه بيبو في أعلى شاشة الاختبارات.
export function heroOf(suggestion) {
  if (!suggestion) return { state: 'welcome', say: 'جاهز لاختبار قصير؟ اختر أحد الاختصارات أدناه.' };
  return suggestion.weak
    ? { state: 'encourage', say: `نتيجتك السابقة في هذا الباب ${suggestion.best}. فرصة جيدة لتحسينها.` }
    : { state: 'idea', say: 'لم تختبر هذا الباب بعد. جرّبه الآن وسأساعدك.' };
}

// لون بشفافية (للخلفيات الخفيفة): يضيف قناة الشفافية إن كان اللون سداسياً، وإلا يبقيه كما هو.
export const tint = (color, alphaHex) => (/^#[0-9a-fA-F]{6}$/.test(String(color)) ? `${color}${alphaHex}` : color);
