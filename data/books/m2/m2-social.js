// الاجتماعيات للصف الثاني المتوسط: جغرافية العالم العربي (الفصل الدراسي الأول)، وتاريخ العالم العربي (الفصل الدراسي الثاني).
import { GEO } from './m2-social-geo';
import { HIST } from './m2-social-hist';

export const SOC = {
  id: 'soc', subject: 'الاجتماعيات', title: 'الاجتماعيات',
  chapters: [...GEO.chapters, ...HIST.chapters],
  questions: [...GEO.questions, ...HIST.questions],
};
