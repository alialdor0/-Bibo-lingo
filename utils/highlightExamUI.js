// تحميل نص الكتاب (إن لم يكن محمّلاً) قبل بناء اختبار التظليلات، ليُستفاد من الأسطر المظللة. يعمل بلا نص إن تعذر التحميل.
import { loadBookData } from './bookData';

export async function pdfWithData(meta) {
  if (meta.text && meta.blocks) return meta;
  try { const d = await loadBookData(meta); return { ...meta, text: d.text, blocks: d.blocks }; } catch (e) { return meta; }
}
