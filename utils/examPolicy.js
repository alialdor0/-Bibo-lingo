// سياسة واحدة لتعريف الاختبار الرسمي. كل الملفات تعتمد عليها، فلا تختلف النتيجة بين الشاشات.
// الرسمي: اختبارات الصفحات والفصل والامتحان الوزاري (تُعطي جواهر وتُحسب رسمياً).
export const OFFICIAL_KINDS = new Set(['pages', 'semester', 'ministerial']);
// ما يدخل في المعدل: الصفحات والفصل فقط. الوزاري يُعرض منفصلاً في «الامتحانات الوزارية».
export const AVERAGE_KINDS = new Set(['pages', 'semester']);

export const isOfficialKind = (kind) => OFFICIAL_KINDS.has(kind);
export const isOfficialExam = (exam) => !!exam && OFFICIAL_KINDS.has(exam.kind);
export const countsInAverage = (result) => !!result && AVERAGE_KINDS.has(result.kind);

// الاختبار بلا كتابة: يُحتسب في المعدل والجواهر مثل غيره، لكن درجته العظمى 80 من 100،
// فيبقى الاختبار بكل الأسئلة أعلى قيمة. معرّفه ثابت (…-nw) فيُجمع مع الاختبار الكامل كاختبار واحد (أفضل نتيجة منهما).
export const NO_WRITE_CAP = 80;
export const noWriteGrade = (percent) => Math.round((Number(percent) || 0) * NO_WRITE_CAP / 100);
export const baseExamId = (id) => String(id == null ? '' : id).replace(/-nw(?:-[a-z0-9]+)?$/, '');
export const isPartialExam = (exam) => !!exam && exam.partial === true;
