// بيبو المعلم: ما يقوله في كل شاشة، وعبارات التشجيع بعد التحقق من الإجابة. منطق صرف يُختبر.

// أي سياق هو الشاشة الحالية في الرئيسية (Home هي الملاح).
export function contextOf({ tab, sub, run, summary, pending } = {}) {
  if (run) return 'exam';
  if (pending) return 'examPick';
  if (summary) return 'reader';
  if (tab === 'home') return sub || 'home';
  return tab || 'home';
}

// action.key: tab:<id> أو sub:<id> وتنفذه الرئيسية.
export const BIBO_HELP = {
  intro: { state: 'welcome', title: 'أنا بيبو، معلمك', intro: 'أهلاً! سأكون معك في كل صفحة. اضغط على صورتي في أي وقت وسأشرح لك هذه الشاشة وأساعدك.',
    tips: ['في التدريب أعطيك تلميحاً عندما تحتاج، وكل تلميح يخصم 10٪ من درجة السؤال.', 'في وضع الاختبار الموقوت أصمت لتقيس مستواك الحقيقي.', 'يمكنك إيقاف زر المساعدة من الإعدادات.'], actions: [] },
  home: { state: 'welcome', title: 'صفحتك الرئيسية', intro: 'هنا تتابع هدف اليوم وموادك وواجباتك.',
    tips: ['ابدأ بجلسة قصيرة لتحقق هدف اليوم.', 'اضغط على مادة لتفتح كتابها وأسئلتها.', 'راجع أخطاءك دائماً، فهي أسرع طريق للتحسن.'],
    actions: [{ label: 'مراجعة الأخطاء', key: 'sub:errors' }, { label: 'الاختبارات', key: 'tab:exams' }, { label: 'جلسة تركيز', key: 'sub:focus' }] },
  subject: { state: 'idea', title: 'مادتك', intro: 'اقرأ الباب أولاً ثم جرّب أسئلته.',
    tips: ['اقرأ الملخص قبل الأسئلة.', 'أجب بنفسك قبل أن تطلب مني تلميحاً.', 'أعد الأبواب الضعيفة أكثر من مرة.'], actions: [{ label: 'اختبارات المادة', key: 'tab:exams' }] },
  exams: { state: 'attention', title: 'الاختبارات', intro: 'ابدأ بوضع التدريب لتتعلم، ثم جرّب وضع الاختبار.',
    tips: ['في التدريب أساعدك بتلميحات تخصم من الدرجة.', 'في وضع الاختبار الموقوت أصمت لتقيس مستواك.', 'بعد كل اختبار راجع أخطاءك.'],
    actions: [{ label: 'اختبار مخصص', key: 'sub:custom' }, { label: 'مراجعة الأخطاء', key: 'sub:errors' }] },
  examPick: { state: 'thinking', title: 'اختر طريقة الاختبار', intro: 'التدريب يشرح لك بعد كل سؤال، والموقوت يشبه الامتحان.',
    tips: ['للتعلم اختر التدريب.', 'للتأكد من مستواك اختر الموقوت.'], actions: [] },
  reader: { state: 'idea', title: 'القراءة', intro: 'اقرأ الفقرة بتمهّل، ولا تتعجل.',
    tips: ['استمع للنص بالقراءة الصوتية إن أحببت.', 'دوّن ما لا تفهمه في مفكرتي.', 'بعد القراءة جرّب أسئلة الباب.'], actions: [{ label: 'مفكرتي', key: 'tab:notebook' }] },
  library: { state: 'welcome', title: 'المكتبة', intro: 'هنا كتب صفك. افتح كتاباً وتابع من حيث توقفت.',
    tips: ['ابدأ من الباب الذي توقفت عنده.', 'يمكنك الاستماع إلى الكتاب بدل قراءته.'], actions: [] },
  notebook: { state: 'idea', title: 'مفكرتي', intro: 'هنا ملاحظاتك وخطتك ويومياتك وبطاقاتك.',
    tips: ['دوّن الأخطاء المهمة بكلماتك أنت.', 'البطاقات تثبّت المعلومة بالتكرار.', 'ضع خطة صغيرة لكل يوم.'], actions: [] },
  profile: { state: 'welcome', title: 'ملفك', intro: 'هنا إنجازاتك وإعداداتك.',
    tips: ['من الإعدادات يمكنك تكبير الخط وضبط القراءة الصوتية.', 'احتفظ بنسخة احتياطية من بياناتك.', 'شارك تقريرك مع أهلك أو معلمك.'], actions: [] },
  homework: { state: 'attention', title: 'الواجبات', intro: 'سجّل واجباتك واختباراتك لأذكّرك بها.',
    tips: ['اكتب موعد التسليم دائماً.', 'ابدأ بالأقرب موعداً.'], actions: [] },
  schedule: { state: 'welcome', title: 'جدول الحصص', intro: 'اكتب جدولك لأخبرك بحصة اليوم والقادمة.', tips: ['راجع درس الغد قبل النوم.'], actions: [{ label: 'الواجبات', key: 'sub:homework' }] },
  lessons: { state: 'idea', title: 'تعلّم خطوة بخطوة', intro: 'أشرح لك كل باب بخطوات صغيرة ثم تتمرن معي.',
    tips: ['ابدأ بالدرس الأول ولا تتخطّ الشرح.', 'في كل شاشة يمكنني أن أقرأ لك ما فيها.', 'لا تنتقل في التمرين قبل أن تجيب كل خطوة صحيحة.'], actions: [{ label: 'الاختبارات', key: 'tab:exams' }] },
  errors: { state: 'encourage', title: 'مراجعة الأخطاء', intro: 'الخطأ ليس عيباً، هو طريقك للتعلم. لنراجعها معاً.',
    tips: ['ابدأ بالأخطاء الأقدم.', 'أجب بنفسك أولاً ثم قارن بالإجابة.', 'عندما تتقن سؤالاً يخرج من القائمة.'], actions: [] },
  focus: { state: 'thinking', title: 'جلسة التركيز', intro: 'اختر هدفاً صغيراً وابدأ المؤقت.',
    tips: ['ضع الهاتف جانباً إلا للدراسة.', 'خذ استراحة قصيرة بعد كل جلسة.'], actions: [] },
  custom: { state: 'idea', title: 'اختبار مخصص', intro: 'اختر المادة والأبواب وعدد الأسئلة، وأنا أجهّز الاختبار.',
    tips: ['اختر الأبواب التي تحتاج مراجعة.', 'ابدأ بعدد قليل ثم زد.'], actions: [] },
  rescue: { state: 'encourage', title: 'تحسين الدرجة', intro: 'خطوات قصيرة تجعل درجتك أفضل. سأرافقك فيها.', tips: ['أكمل الخطوات بالترتيب.', 'لا تيأس، الدرجة تتحسن بالتدريب.'], actions: [] },
  knowledge: { state: 'idea', title: 'خريطة المعرفة', intro: 'ترى هنا كيف ترتبط دروسك ببعضها.', tips: ['اربط الدرس الجديد بما تعرفه.'], actions: [] },
  adaptive: { state: 'attention', title: 'الاختبار المتكيف', intro: 'تتغير صعوبة الأسئلة بحسب أدائك.', tips: ['أجب بتركيز، فكل إجابة تحدد السؤال التالي.'], actions: [] },
  party: { state: 'celebrate', title: 'الاختبار الجماعي', intro: 'تنافسوا بروح طيبة على جهاز واحد!', tips: ['تبادلوا الجهاز بهدوء.', 'المهم أن يتعلم الجميع.'], actions: [] },
  missions: { state: 'idea', title: 'مختبر البيت', intro: 'أنشطة عملية بأدوات منزلية. جرّب وتعلم.', tips: ['اطلب مساعدة الكبار عند الحاجة.', 'سجّل ما لاحظته.'], actions: [] },
  readiness: { state: 'attention', title: 'خريطة الجاهزية', intro: 'ترى أين تقف في كل مادة وكل باب.', tips: ['ابدأ بالأبواب الأضعف.', 'عد إلى الخريطة بعد كل مراجعة.'], actions: [{ label: 'مراجعة الأخطاء', key: 'sub:errors' }] },
};

const CORRECT = ['أحسنت! إجابة صحيحة.', 'ممتاز، أنت تتقن هذا.', 'رائع! واصل على هذا المستوى.', 'صحيح! أنا فخور بك.', 'تمام! فهمتَ الفكرة.', 'أحسنت، خطوة جيدة.'];
const WRONG = ['لا بأس، لنفهم السبب معاً.', 'قريب! اقرأ الشرح وستفهمها.', 'الخطأ يعلّمنا. انظر إلى الإجابة الصحيحة.', 'لا تقلق، ستتقنها في المرة القادمة.', 'تعلّمنا شيئاً جديداً الآن.', 'راجع الشرح ثم جرّب سؤالاً مشابهاً.'];

const hash = (s) => { let h = 0; String(s || '').split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
// عبارة ثابتة للسؤال نفسه (لا تتغير عند إعادة الرسم).
export const phraseFor = (kind, seed) => { const pool = kind === 'ok' ? CORRECT : WRONG; return pool[hash(seed) % pool.length]; };
export const helpSpeech = (h) => [h.title, h.intro, ...h.tips].join('. ');

// عند لمس بيبو في الرئيسية: عبارة مرحة وتحفيزية.
export const POKES = ['هاهاها، دغدغتني! هيا نذاكر معاً.', 'أنا هنا! ماذا نتعلم اليوم؟', 'أتعلم؟ كل سؤال تحلّه يجعلك أقوى.', 'خذ نفساً عميقاً، وابدأ بأسهل درس.', 'أحبّ حين تتعلم شيئاً جديداً!', 'نصيحتي: راجع أخطاءك، فهي كنز.', 'هل شربت ماء اليوم؟ الدماغ يحبه!', 'أنا فخور بك لأنك تحاول.'];
export const pokeLine = (n) => POKES[Math.abs(Number(n) || 0) % POKES.length];
export const LATE_LINE = 'الوقت متأخر. النوم الكافي يثبّت ما تعلمته، فاستعد للراحة وراجع غداً.';

const cut = (t, n) => { const x = String(t || '').replace(/\s+/g, ' ').trim(); return x.length > n ? `${x.slice(0, n - 1)}…` : x; };
// تعليق بيبو بعد «تحقق من إجابتي»: للصحيحة تشجيع، وللخاطئة سبب الخطأ ثم الخطوة التالية.
export function feedbackLine({ ok, seed, chosen, correct, why, pageRef, chapter, helps = 0, answered = true }) {
  if (ok) return helps ? `${phraseFor('ok', seed)} لكنك استعنت بي، فجرّب المرة القادمة بمفردك.` : phraseFor('ok', seed);
  const cause = !answered ? 'لم تُجب عن السؤال.' : chosen ? `اخترت «${cut(chosen, 40)}» والصحيح «${cut(correct, 60)}».` : `الصحيح: «${cut(correct, 60)}».`;
  const reason = why ? ` السبب: ${cut(why, 90)}` : '';
  const next = Number.isInteger(pageRef)
    ? ` الخطوة التالية: راجع صفحة ${pageRef}${chapter ? ` (${chapter})` : ''} ثم أعد المحاولة.`
    : ' الخطوة التالية: اقرأ الشرح أدناه ثم جرّب سؤالاً مشابهاً.';
  return `${cause}${reason}${next}`;
}

// تعليق بيبو بعد تصحيح الإجابة الكتابية تلقائياً (80٪): النسبة، وأهم ما غاب، والخطوة التالية.
const PASS_LEADS = ['أحسنت!', 'ممتاز!', 'رائع!', 'صحيح!'];
export function writtenFeedback({ pass, similarity, missing = [], pageRef, helps = 0, model, kind = 'text', threshold = 0.8, seed = '' }) {
  const pct = Math.round((similarity || 0) * 100);
  if (kind === 'number') return pass ? 'أحسنت! الرقم صحيح.' : `الرقم الصحيح هو ${model}.${Number.isInteger(pageRef) ? ` راجع صفحة ${pageRef} وتأكد منه.` : ''}`;
  if (pass) return `${PASS_LEADS[hash(seed) % PASS_LEADS.length]} إجابتك تطابق ${pct}٪ من الإجابة النموذجية.${helps ? ' لكنك استعنت بي، فجرّب المرة القادمة بمفردك.' : ''}`;
  const need = Math.round(threshold * 100);
  const gone = missing.length ? ` من أهم ما غاب عنها: ${missing.join('، ')}.` : '';
  const next = Number.isInteger(pageRef) ? ` الخطوة التالية: راجع صفحة ${pageRef} ثم أعد صياغتها بالنموذج.` : ' الخطوة التالية: اقرأ الإجابة النموذجية أدناه وقارنها بإجابتك.';
  return `إجابتك تطابق ${pct}٪ فقط، والمطلوب ${need}٪.${gone}${next}`;
}
