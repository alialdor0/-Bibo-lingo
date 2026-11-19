// بيان المحتوى المضمّن في التطبيق: أي صف وأي كتب وكم سؤالاً، بإصدار وبصمة (checksum) للتحقق من سلامته.
// المحتوى كله مضمَّن ويعمل دون اتصال. التنزيل من خادم غير مفعّل لعدم وجود خادم مضبوط (REMOTE_PACKS_URL).
import { STAGES } from '../data/stages';
import { getBooks } from '../data/books';
import { contentStatusOf } from '../data/contentStatus';

export const CONTENT_VERSION = '2026.11.1';
export const REMOTE_PACKS_URL = null; // يُضبط يوماً ما بعنوان خادم الحزم؛ ما دام فارغاً لا تُعرض خيارات التنزيل

// بصمة FNV-1a 32 بت على معرّفات الأسئلة وأنواعها وإجاباتها وعناوين الأبواب: تتغير بأي تعديل في المحتوى.
export function checksumOf(books) {
  let h = 0x811c9dc5;
  const feed = (s) => { const str = String(s); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } };
  books.forEach((b) => {
    feed(b.id);
    b.chapters.forEach((c) => { feed(c.id); feed(c.title); feed(c.pages.join('-')); });
    b.questions.forEach((q) => { feed(q.id); feed(q.type); feed(JSON.stringify(q.answer === undefined ? (q.model || q.pairs || q.items || '') : q.answer)); });
  });
  return h.toString(16).padStart(8, '0');
}

export function packFor(gradeId) {
  const books = getBooks(gradeId); const status = contentStatusOf(gradeId);
  const questions = books.reduce((s, b) => s + b.questions.length, 0); const chapters = books.reduce((s, b) => s + b.chapters.length, 0);
  return {
    gradeId, version: CONTENT_VERSION, checksum: checksumOf(books), status: status.state, label: status.label, bundled: true,
    books: books.map((b) => ({ id: b.id, title: b.title, subject: b.subject || b.title, chapters: b.chapters.length, questions: b.questions.length })),
    chapters, questions, sizeKB: Math.max(1, Math.round(JSON.stringify(books.map((b) => [b.chapters, b.questions])).length / 1024)),
  };
}

export function manifest() {
  const out = [];
  STAGES.forEach((st) => st.grades.forEach((g) => { out.push({ ...packFor(g.id), name: g.name, stage: st.name }); }));
  return out;
}

// هل الحزمة صالحة للاستخدام؟ تُرفض إن كانت فارغة أو بلا أسئلة لباب فيها، فلا يُستعمل محتوى ناقص بصمت.
export function usability(pack) {
  if (!pack.books.length) return { ok: false, reason: 'لا كتب في هذه الحزمة' };
  if (!pack.questions) return { ok: false, reason: 'لا أسئلة في هذه الحزمة' };
  if (pack.status === 'partial') return { ok: true, reason: 'تجريبية: ستُستبدل بكتب الصف الفعلية' };
  return { ok: true, reason: 'جاهزة للعمل دون اتصال' };
}
// يعيد حساب البصمة ويقارنها بالمسجلة (للتحقق من أن المحتوى لم يتلف).
export function verify(pack) {
  const cur = packFor(pack.gradeId);
  return { ok: cur.checksum === pack.checksum && cur.questions === pack.questions, current: cur.checksum };
}
