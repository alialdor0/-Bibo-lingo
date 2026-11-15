// الشارات: كلها مرتبطة بسلوك تعليمي حقيقي. تُحسب من البيانات، وتُمنح مرة واحدة مع جواهر مكافأة.
export const BADGES = [
  { id: 'journey', icon: '🧭', name: 'بداية الرحلة', desc: 'بدأت رحلتك التعليمية.', reward: 2, ok: () => true },
  { id: 'first-note', icon: '🖊️', name: 'صاحب الملاحظة الأولى', desc: 'اكتب أول ملاحظة في مفكرتك.', reward: 2, ok: (o) => o.notes >= 1 },
  { id: 'first-unit', icon: '🎯', name: 'أول وحدة', desc: 'انجح في اختبار باب واحد (50 فأكثر).', reward: 4, ok: (o) => o.unitsPassed >= 1 },
  { id: 'first-book', icon: '📚', name: 'أول كتاب', desc: 'أكمل كل أبواب كتاب واحد.', reward: 10, ok: (o) => o.bookDone },
  { id: 'cards-10', icon: '🃏', name: 'عشر بطاقات مراجعة', desc: 'أنشئ عشر بطاقات سؤال وجواب.', reward: 4, ok: (o) => o.cards >= 10 },
  { id: 'first-lesson', icon: '📖', name: 'أول درس مكتمل', desc: 'أنهِ قراءة ملخص باب واحد.', reward: 3, ok: (o) => o.lessons >= 1 },
  { id: 'first-quiz', icon: '✏️', name: 'أول مجموعة أسئلة', desc: 'أنهِ اختباراً واحداً.', reward: 3, ok: (o) => o.exams >= 1 },
  { id: 'streak-3', icon: '🔥', name: 'ثلاثة أيام متتالية', desc: 'تعلّم ثلاثة أيام متتالية.', reward: 3, ok: (o) => o.bestStreak >= 3 },
  { id: 'streak-7', icon: '🏅', name: 'أسبوع من الالتزام', desc: 'تعلّم سبعة أيام متتالية.', reward: 8, ok: (o) => o.bestStreak >= 7 },
  { id: 'improve', icon: '📈', name: 'تحسن واضح', desc: 'ارفع درجتك في اختبار 15 درجة أو أكثر عند الإعادة.', reward: 5, ok: (o) => o.maxGain >= 15 },
  { id: 'master-unit', icon: '🧠', name: 'إتقان وحدة صعبة', desc: 'ابدأ باب بدرجة أقل من 60 ثم أتقنه بدرجة 85 أو أكثر.', reward: 8, ok: (o) => o.hardWon >= 1 },
  { id: 'focus-1', icon: '⏱️', name: 'أول جلسة تركيز', desc: 'أكمل جلسة تركيز واحدة.', reward: 2, ok: (o) => o.sessions >= 1 },
  { id: 'focus-5', icon: '🎯', name: 'خمس جلسات تركيز', desc: 'أكمل خمس جلسات تركيز.', reward: 6, ok: (o) => o.sessions >= 5 },
  { id: 'focus-20', icon: '🧘', name: 'عشرون جلسة تركيز', desc: 'أكمل عشرين جلسة تركيز.', reward: 15, ok: (o) => o.sessions >= 20 },
  { id: 'mastered-1', icon: '✅', name: 'أول خطأ تتقنه', desc: 'أتقن سؤالاً أخطأت فيه سابقاً.', reward: 2, ok: (o) => o.er.mastered >= 1 },
  { id: 'mastered-10', icon: '🏹', name: 'عشرة أخطاء أتقنتها', desc: 'أتقن عشرة أسئلة أخطأت فيها.', reward: 8, ok: (o) => o.er.mastered >= 10 },
  { id: 'notes-5', icon: '📝', name: 'مفكرة نشيطة', desc: 'اكتب أو احفظ خمس ملاحظات في مفكرتك.', reward: 3, ok: (o) => o.notes >= 5 },
  { id: 'perfect', icon: '🌟', name: 'درجة كاملة', desc: 'احصل على 100 في اختبار.', reward: 5, ok: (o) => o.perfect },
  { id: 'subject-done', icon: '🎓', name: 'مادة مكتملة', desc: 'أكمل كل أبواب مادة واحدة.', reward: 15, ok: (o) => o.subjectComplete },
];
export const findBadge = (id) => BADGES.find((b) => b.id === id);
export const earnedIds = (o) => BADGES.filter((b) => b.ok(o)).map((b) => b.id);
