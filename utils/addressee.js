// مخاطبة الطالب باسمه الذي أدخله في معلوماته: «أحسنت يا علي». منطق صرف يُختبر خارج الواجهة.
// firstName: الاسم الأول (ويضم «عبد» و«أبو» و«أم» إلى ما بعدها: عبد الله، أبو بكر).
// callTag: الجزء الذي يُلحق بالعبارة: « يا علي» للاسم العربي (وتُحذف «ال» من أوله)، و«، Ali» لغيره.
// callName: يرجع الاسم الأول، أو فارغاً إن عطّل الطالب ذكر اسمه (settings.useName === false).
import { isLatin } from './arabic';

const JOINERS = new Set(['عبد', 'ابو', 'ام', 'ابي']);
const plain = (w) => String(w || '').replace(/[إأآٱ]/g, 'ا').replace(/[\u064B-\u0652\u0640]/g, '');

export function firstName(full) {
  const parts = String(full == null ? '' : full).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!parts.length) return '';
  if (parts.length > 1 && JOINERS.has(plain(parts[0]))) return `${parts[0]} ${parts[1]}`;
  return parts[0];
}

export const callName = (user, settings) => (settings && settings.useName === false ? '' : firstName(user && user.name));

export function callTag(name) {
  const n = String(name || '').trim();
  if (!n) return '';
  if (isLatin(n)) return `، ${n}`;
  return ` يا ${/^ال.{3,}/.test(n) ? n.slice(2) : n}`;
}
