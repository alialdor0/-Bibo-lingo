import { SAMPLE_BOOKS } from './sample.js'; import { AR1 } from './m2-arabic-1.js'; import { AR2 } from './m2-arabic-2.js'; import { ISL } from './m2-islamic.js'; import { BIO } from './m2-biology.js'; import { SOC } from './m2-social.js'; import { PHY } from './m2-physics.js'; import { MTH } from './m2-math.js'; import { ENG } from './m2-english.js'; import { ETH } from './m2-ethics.js'; import { COMP } from './m2-computer.js'; import { CHEM } from './m2-chemistry.js';

// كتب حقيقية لكل صف تُضاف هنا. الصفوف التي ليس لها كتب حقيقية تعرض الكتب التجريبية. const REAL_BOOKS = {   m2: [AR1, AR2, ISL, BIO, SOC, PHY, MTH, ENG, ETH, COMP, CHEM], };

export const getBooks = (gradeId) => REAL_BOOKS[gradeId] || SAMPLE_BOOKS; export const isSampleContent = (gradeId) => !REAL_BOOKS[gradeId];

const inPages = (q, [from, to]) => q.pageRef >= from && q.pageRef <= to;

// اختبار صفحات باب واحد. export function chapterExam(gradeId, book, ch) {   return {     id: `${gradeId}-${book.id}-${ch.id}`, title: `اختبار ${book.subject ? '' : `${book.title}: `}${ch.title}`, kind: 'pages', semester: ch.semester, subject: book.subject || book.title, bookTitle: book.title,     questions: book.questions.filter((q) => inPages(q, ch.pages)),   }; }

// اختبار الفصل الدراسي الكامل للكتاب. export function semesterExam(gradeId, book, semester) {   const chs = book.chapters.filter((c) => c.semester === semester);   return {     id: `${gradeId}-${book.id}-sem${semester}`, title: `اختبار ${book.title}: الفصل ${semester === 1 ? 'الأول' : 'الثاني'} الشامل`, kind: 'semester', semester, subject: book.subject || book.title, bookTitle: book.title,     questions: book.questions.filter((q) => chs.some((c) => inPages(q, c.pages))),   }; }