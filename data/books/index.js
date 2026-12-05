import { SAMPLE_BOOKS } from './sample';
import { AR1 } from './m2/m2-arabic-1';
import { AR2 } from './m2/m2-arabic-2';
import { ISL } from './m2/m2-islamic';
import { BIO } from './m2/m2-biology';
import { SOC } from './m2/m2-social';
import { PHY } from './m2/m2-physics';
import { MTH } from './m2/m2-math';
import { ENG } from './m2/m2-english';
import { ETH } from './m2/m2-ethics';
import { COMP } from './m2/m2-computer';
import { CHEM } from './m2/m2-chemistry';
import { P5_SOC } from './p5/p5-social';
import { P5_ISL } from './p5/p5-islamic';
import { P5_MATH } from './p5/p5-math';
import { P5_MEX } from './p5/p5-mathex';
import { P5_SCI } from './p5/p5-science';
import { P5_AR } from './p5/p5-arabic';
import { P5_EN } from './p5/p5-english';
import { P6_ISL } from './p6/p6-islamic';
import { P6_AR } from './p6/p6-arabic';
import { P6_MATH } from './p6/p6-math';
import { P6_MATHEX } from './p6/p6-mathex';
import { P6_SOC } from './p6/p6-social';
import { convertWritten } from '../../utils/assemble';

// كتب حقيقية لكل صف تُضاف هنا. الصفوف التي ليس لها كتب حقيقية تعرض الكتب التجريبية.
// ملاحظات الثاني المتوسط (m2) بعد إضافات المرحلة المتوسطة:
// - كل كتاب من كتب m2 يدمج ملف إضافاته m2-<الكتاب>-extras.js بنفسه (أهداف، أمثلة، أخطاء شائعة، خلاصة، أسئلة جديدة) فلا تغيير في التسجيل هنا.
// - كتاب الاجتماعيات SOC صار يجمع الجغرافية (الفصل الأول) والتاريخ (الفصل الثاني) من m2-social-geo و m2-social-hist داخل ملف m2-social.js.
// - كتابا اللغة العربية AR1 و AR2 يستوردان m2-arabic-lit و m2-arabic-prose كما كانا.
const REAL_BOOKS = {
  m2: [AR1, AR2, ISL, BIO, SOC, PHY, MTH, ENG, ETH, COMP, CHEM],
  p5: [P5_SOC, P5_ISL, P5_MATH, P5_MEX, P5_SCI, P5_AR, P5_EN],
  p6: [P6_SOC, P6_ISL, P6_MATH, P6_MATHEX, P6_AR],
};

// الأسئلة الكتابية القصيرة (الإكمال والإجابات القصيرة) تتحول إلى «تركيب»: جملة مفرّقة أو حروف أو أرقام يركّبها الطالب.
// تُحوَّل مرة واحدة لكل صف وتُخزَّن، فتبقى المعرّفات والكائنات ثابتة. الإجابات الطويلة تبقى كما هي.
const CONVERTED = {};
export const getBooks = (gradeId) => {
  if (!CONVERTED[gradeId]) {
    CONVERTED[gradeId] = (REAL_BOOKS[gradeId] || SAMPLE_BOOKS).map((b) => ({ ...b, questions: convertWritten(b.questions).questions }));
  }
  return CONVERTED[gradeId];
};
export const isSampleContent = (gradeId) => !REAL_BOOKS[gradeId];

const inPages = (q, [from, to]) => q.pageRef >= from && q.pageRef <= to;

// اختبار صفحات باب واحد.
export function chapterExam(gradeId, book, ch) {
  return {
    id: `${gradeId}-${book.id}-${ch.id}`, title: `اختبار ${book.subject ? '' : `${book.title}: `}${ch.title}`, kind: 'pages', semester: ch.semester, subject: book.subject || book.title, bookTitle: book.title,
    questions: book.questions.filter((q) => inPages(q, ch.pages)),
  };
}

// اختبار الفصل الدراسي الكامل للكتاب.
export function semesterExam(gradeId, book, semester) {
  const chs = book.chapters.filter((c) => c.semester === semester);
  return {
    id: `${gradeId}-${book.id}-sem${semester}`, title: `اختبار ${book.title}: الفصل ${semester === 1 ? 'الأول' : 'الثاني'} الشامل`, kind: 'semester', semester, subject: book.subject || book.title, bookTitle: book.title,
    questions: book.questions.filter((q) => chs.some((c) => inPages(q, c.pages))),
  };
}
