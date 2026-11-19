// سياسة واحدة لتعريف الاختبار الرسمي. كل الملفات تعتمد عليها، فلا تختلف النتيجة بين الشاشات.
// الرسمي: اختبارات الصفحات والفصل والامتحان الوزاري (تُعطي جواهر وتُحسب رسمياً).
export const OFFICIAL_KINDS = new Set(['pages', 'semester', 'ministerial']);
// ما يدخل في المعدل: الصفحات والفصل فقط. الوزاري يُعرض منفصلاً في «الامتحانات الوزارية».
export const AVERAGE_KINDS = new Set(['pages', 'semester']);

export const isOfficialKind = (kind) => OFFICIAL_KINDS.has(kind);
export const isOfficialExam = (exam) => !!exam && OFFICIAL_KINDS.has(exam.kind);
export const countsInAverage = (result) => !!result && AVERAGE_KINDS.has(result.kind);

