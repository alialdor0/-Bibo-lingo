// حالة اكتمال محتوى كل صف، حتى لا يظن الطالب أن كل الصفوف مكتملة.
import { isSampleContent } from './books';

export const VERIFIED = { state: 'verified', label: 'محتوى متحقق منه', note: 'كتب هذا الصف وأسئلتها وملخصاتها مكتملة.' };
export const PARTIAL = { state: 'partial', label: 'محتوى تجريبي قيد الإكمال', note: 'ما تراه نماذج لعرض الشكل، وسيُستبدل بكتب هذا الصف وأسئلتها.' };

// الصفوف المتحقق منها صراحة. غيرها يُحدَّد بحسب وجود كتب فعلية أو نماذج تجريبية.
export const CONTENT_STATUS = { m2: VERIFIED };

export function contentStatusOf(gradeId) {
  if (CONTENT_STATUS[gradeId]) return CONTENT_STATUS[gradeId];
  return isSampleContent(gradeId) ? PARTIAL : VERIFIED;
}
export const isPartial = (gradeId) => contentStatusOf(gradeId).state === 'partial';
