// الفرق بين التدريب والاختبار الموقّت، بنص واحد يُعرض في كل مكان حتى لا يختلف.
export const modeOf = (exam) => (exam && exam.minutes ? 'timed' : 'training');
export const MODE_INFO = {
  training: { icon: '🟢', title: 'تدريب', points: ['بلا مؤقت.', 'شرح فوري بعد كل سؤال.', 'بيبو يساعدك، وتُخصم المساعدة من درجة السؤال.'] },
  timed: { icon: '⏱️', title: 'اختبار موقّت', points: ['مؤقت لا يتوقف.', 'النتيجة والشرح بعد التسليم.', 'بيبو صامت ليقيس مستواك الحقيقي.'] },
};
export const modeLine = (exam) => { const m = MODE_INFO[modeOf(exam)]; return `${m.icon} ${m.title}: ${m.points.join(' ')}`; };
export const modeSummary = () => `${MODE_INFO.training.title}: شرح فوري وبيبو يساعد. ${MODE_INFO.timed.title}: مؤقت وبيبو صامت.`;
