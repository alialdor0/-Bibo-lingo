// مستوى السؤال للطالب: تمهيدي ← تدريب ← إتقان ← تحدٍّ، يُشتق من نوع السؤال (وهو نفس ترتيب الصعوبة في build.js).
// لا يغيّر الدرجة ولا الاختبارات: شارة توضّح ماذا يُطلب منه وكيف يتدرج.
export const LEVELS = {
  intro: { key: 'intro', label: 'تمهيدي', icon: '🌱', hint: 'سؤال بسيط يثبّت الفكرة' },
  practice: { key: 'practice', label: 'تدريب', icon: '✏️', hint: 'تطبيق الفكرة بنفسك' },
  master: { key: 'master', label: 'إتقان', icon: '⭐', hint: 'تمييز الخطأ وتصحيحه' },
  challenge: { key: 'challenge', label: 'تحدٍّ', icon: '🚀', hint: 'صياغة إجابتك بكلماتك' },
};
const BY_TYPE = { tf: 'intro', mcq: 'intro', def: 'intro', fill: 'practice', assemble: 'practice', order: 'practice', match: 'practice', tfx: 'master', self: 'challenge', pick: 'challenge' };

export const levelOf = (q) => (q && LEVELS[BY_TYPE[q.type]]) || null;
