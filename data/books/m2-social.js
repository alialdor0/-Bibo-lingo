// الاجتماعيات للصف الثاني المتوسط: جغرافية العالم العربي (الفصل الأول) وتاريخ العالم العربي (الفصل الثاني).
import { GEO } from './m2-social-geo';
import { HIST } from './m2-social-hist';

export const SOC = {
  id: 'soc', subject: 'الاجتماعيات', title: 'الاجتماعيات',
  chapters: [...GEO.chapters, ...HIST.chapters],
  questions: [...GEO.questions, ...HIST.questions],
};
