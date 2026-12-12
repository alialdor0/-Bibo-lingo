// فهرس أسئلة الصف: يربط كل سؤال بكتابه وبابه ومادته، ليُستعمل في مركز الأخطاء وربط النتائج بالدروس والاختبار المخصص.
import { getBooks } from '../data/books';
import { getExams } from '../data/exams';

const cache = {};
const examCache = {};
export const chapterKey = (bookId, chapterId) => `${bookId}:${chapterId}`;
export const subjectOfBook = (b) => b.subject || b.title;

export function qIndex(gradeId) {
  if (cache[gradeId]) return cache[gradeId];
  const byId = {}; const chapters = []; const subjects = [];
  getBooks(gradeId).forEach((book) => {
    const subject = subjectOfBook(book);
    if (!subjects.includes(subject)) subjects.push(subject);
    book.chapters.forEach((ch) => chapters.push({ key: chapterKey(book.id, ch.id), book, ch, subject }));
    book.questions.forEach((q) => {
      const ch = book.chapters.find((c) => q.pageRef >= c.pages[0] && q.pageRef <= c.pages[1]);
      if (q.id) byId[q.id] = { q, book, ch, subject };
    });
    // أسئلة الامتحانات الشهرية تُفهرس بمعرّفاتها (لمركز الأخطاء) دون أن تدخل في أسئلة الأبواب.
    (book.monthlyExams || []).forEach((m) => m.forms.forEach((f) => f.questions.forEach((q) => {
      if (q.id) byId[q.id] = { q, book, ch: book.chapters.find((c) => c.id === q.topicId), subject, exam: m.id };
    })));
  });
  cache[gradeId] = { byId, chapters, subjects };
  return cache[gradeId];
}

// يجد سؤالاً بمعرّفه، وللفقرة الفرعية في «أجب عن» يرجع إلى السؤال الأب.
export function lookupQ(gradeId, id) {
  const idx = qIndex(gradeId).byId;
  if (idx[id]) return idx[id];
  const pid = String(id).replace(/-\d+$/, '');
  return idx[pid] || null;
}

export const findChapter = (gradeId, key) => qIndex(gradeId).chapters.find((c) => c.key === key) || null;

// معرّفات أسئلة كل اختبار (تُستعمل لمعرفة الأسئلة التي حُلّت سابقاً من سجل النتائج القديم).
export function examQuestionIds(gradeId) {
  if (examCache[gradeId]) return examCache[gradeId];
  const m = {};
  getExams(gradeId).forEach((ex) => { m[ex.id] = ex.questions.map((q) => q.id); });
  examCache[gradeId] = m;
  return m;
}

// الأسئلة التي حلّها الطالب من قبل: من سجل seen الجديد ومن نتائج الاختبارات القديمة.
export function seenSet(gradeId, gp) {
  const s = new Set(Object.keys((gp && gp.seen) || {}));
  const map = examQuestionIds(gradeId);
  ((gp && gp.results) || []).forEach((r) => { (map[r.examId] || []).forEach((id) => s.add(id)); });
  return s;
}

// صعوبة تقريبية بحسب نوع السؤال.
export const DIFF = { easy: ['tf', 'mcq', 'def'], medium: ['fill', 'order', 'match', 'tfx', 'assemble'], hard: ['self', 'pick'] };
export const difficultyOf = (q) => (DIFF.easy.includes(q.type) ? 'easy' : DIFF.medium.includes(q.type) ? 'medium' : 'hard');
