// عرض الأعداد في نص عربي. المنهج يكتب الأعداد الكبيرة بمسافات (7 000 000 000)، ونظام الاتجاهات في الفقرة العربية يعامل
// المسافة بين مجموعات الأرقام كفاصل يمين-يسار، فتنعكس المجموعات (000 000 000 7). نُحصّن كل عدد مجمَّع بعازل اتجاه (LRI..PDI)
// ليبقى من اليسار إلى اليمين كما نقرؤه. هذا للعرض فقط، فالنص المنطوق والمقارنات تستعمل النص الأصلي.
export const LRI = '\u2066';
export const PDI = '\u2069';
const D = '[0-9\\u0660-\\u0669]';
const GROUPED = new RegExp(`(?<!${D})${D}{1,3}(?:[ \\u00A0\\u202F]${D}{3})+(?!${D})`, 'g');

export const fixNumbers = (s) => (typeof s === 'string' && s.length >= 5 ? s.replace(GROUPED, (m) => `${LRI}${m}${PDI}`) : s);
export const stripIsolates = (s) => String(s == null ? '' : s).replace(/[\u2066-\u2069]/g, '');

const toLatin = (s) => String(s).replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
export const isPlainNumber = (s) => /^\s*-?[0-9\u0660-\u0669]+(?:[.,\u066B][0-9\u0660-\u0669]+)?\s*$/.test(String(s == null ? '' : s));

// تجميع الأعداد الكبيرة (5 خانات فأكثر) بمجموعات من ثلاث خانات تفصلها مسافة كما في الكتاب: 7000000000 ← 7 000 000 000.
// الأعداد الأقصر (مثل السنوات 1948) تبقى كما هي.
export function groupDigits(s, sep = ' ') {
  const raw = String(s == null ? '' : s);
  if (!isPlainNumber(raw)) return raw;
  const t = toLatin(raw).trim();
  const m = /^(-?)(\d+)([.,]\d+)?$/.exec(t.replace('\u066B', '.'));
  if (!m || m[2].length < 5) return raw;
  return `${m[1]}${m[2].replace(/\B(?=(\d{3})+(?!\d))/g, sep)}${m[3] || ''}`;
}
