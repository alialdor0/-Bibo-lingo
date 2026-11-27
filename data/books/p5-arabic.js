// قواعد اللغة العربية للصف الخامس الابتدائي. البيانات الأصلية بالهيكل الجديد في ./v2/p5-arabic.v2.js
// ويحوّلها المحوّل إلى الصيغة التي يقرؤها التطبيق (أبواب = دروس، وأسئلة، وملخصات).
import { P5_AR_V2 } from './v2/p5-arabic.v2';
import { toLegacyBook } from '../../utils/v2adapter';

const built = toLegacyBook(P5_AR_V2);
export const P5_AR = built.book;
export const P5_AR_SUMMARIES = built.summaries;
