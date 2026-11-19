// أنشطة مختبر البيت: التقييم الذاتي بمعايير، واشتراطات الإكمال، وفحص السلامة.
import { MISSIONS } from '../data/fieldActivities';
import { wordsOf } from './arabic';

export const RATING = [[0, 'لم أفعلها'], [1, 'فعلت جزءاً'], [2, 'أتقنتها']];
export const FORBIDDEN_WORDS = ['نار', 'لهب', 'شعلة', 'كحول', 'مادة كيميائية', 'مواد كيميائية', 'حمض', 'مبيض', 'كهرباء', 'مقص حاد', 'سكين', 'تصوير', 'صوّر', 'GPS', 'عنوانك الكامل'];
export const missionsFor = (subject) => (subject ? MISSIONS.filter((m) => m.subject === subject) : MISSIONS);

export function scoreRubric(m, ratings) {
  const max = m.rubric.length * 2;
  const points = m.rubric.reduce((s, r) => s + (ratings && typeof ratings[r.id] === 'number' ? ratings[r.id] : 0), 0);
  const percent = Math.round((points / max) * 100);
  const weak = m.rubric.filter((r) => (ratings || {})[r.id] !== 2).map((r) => r.label);
  const feedback = percent >= 85 ? 'عمل ممتاز. أتقنت معظم الخطوات.' : percent >= 60 ? `عمل جيد. لتتقنه أكثر: ${weak[0] || 'راجع الخطوات'}.` : `بداية طيبة. جرّب إعادة النشاط وركّز على: ${weak[0] || 'الخطوات'}.`;
  return { points, max, percent, feedback };
}

// يُكمل النشاط عند: تأشير كل الخطوات، وإجابة كل ملاحظة بثلاث كلمات فأكثر، وتقييم كل المعايير.
export function missionProblems(m, state) {
  const out = [];
  const done = (state.steps || []).filter(Boolean).length;
  if (done < m.steps.length) out.push(`أكمل الخطوات (${done} من ${m.steps.length})`);
  m.observe.forEach((o) => { if (wordsOf((state.obs || {})[o.id]).length < 3) out.push(`اكتب ملاحظتك: ${o.prompt}`); });
  m.rubric.forEach((r) => { if (typeof (state.rubric || {})[r.id] !== 'number') out.push(`قيّم نفسك: ${r.label}`); });
  return out;
}

export function missionNoteBody(m, state) {
  const sc = scoreRubric(m, state.rubric);
  return [`الهدف: ${m.goal}`, '', ...m.observe.map((o) => `${o.prompt}\n${(state.obs || {})[o.id] || ''}`), '', `تقييمي الذاتي: ${sc.percent}٪. ${sc.feedback}`].join('\n');
}

// فحص أمان نصي: لا كلمات ممنوعة في الخطوات والمواد، وكل الأعلام مفعلة.
export function safetyIssues(m) {
  const issues = [];
  const text = [...m.steps, ...m.materials, m.goal].join(' ');
  FORBIDDEN_WORDS.forEach((w) => { if (text.includes(w)) issues.push(`كلمة ممنوعة في الخطوات: ${w}`); });
  ['noFire', 'noChemicals', 'noPhotoOfPeople', 'noLocationShare'].forEach((f) => { if (m[f] !== true) issues.push(`علم السلامة ${f} غير مفعل`); });
  if (!m.safety || m.safety.length < 15) issues.push('تنبيه السلامة ناقص');
  return issues;
}
