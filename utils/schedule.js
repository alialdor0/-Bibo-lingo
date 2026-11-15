// جدول الحصص: جدول أساسي يتكرر كل أسبوع، ويمكن تخصيص أسبوع بعينه ونسخ الجداول بين الأسابيع.
import { addDays, parseYmd, ymd } from './dates';

// الأسبوع يبدأ يوم الأحد في العراق.
export const weekStart = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - x.getDay()); return x; };
export const weekKey = (d = new Date()) => ymd(weekStart(d));
export const BASE = 'base';

export function itemsFor(gp, key) {
  const w = (gp && gp.scheduleWeeks) || {};
  if (key !== BASE && w[key]) return w[key];
  return (gp && gp.schedule) || [];
}
export const hasOwnWeek = (gp, key) => key !== BASE && !!((gp && gp.scheduleWeeks) || {})[key];

// أوقات الحصص الافتراضية: تبدأ 8:00 ومدة الحصة 45 دقيقة وبينها استراحة 5 دقائق.
export const defaultPeriodTimes = () => {
  const out = {}; let m = 8 * 60;
  for (let p = 1; p <= 7; p++) { out[p] = { start: fmtHM(m), end: fmtHM(m + 45) }; m += 50; }
  return out;
};
const pad = (n) => String(n).padStart(2, '0');
export const fmtHM = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
const AR = /[\u0660-\u0669]/g;
// يقبل 8:00 أو 08:00 أو بأرقام عربية، ويرجع نص HH:MM أو null.
export function parseHM(s) {
  const t = String(s || '').replace(AR, (d) => String(d.charCodeAt(0) - 0x0660)).trim().replace('٫', ':').replace('.', ':');
  const m = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!m) return null;
  const h = Number(m[1]); const mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return `${pad(h)}:${pad(mi)}`;
}
export const toMins = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };

// الحصة الحالية والقادمة اليوم.
export function nowAndNext(list, now = new Date()) {
  const day = now.getDay();
  const today = list.filter((s) => s.day === day).sort((a, b) => a.period - b.period);
  const cur = now.getHours() * 60 + now.getMinutes();
  const timed = today.filter((s) => s.start && s.end);
  const current = timed.find((s) => toMins(s.start) <= cur && cur < toMins(s.end)) || null;
  const next = timed.find((s) => toMins(s.start) > cur) || null;
  return { today, current, next, hasTimes: timed.length > 0 };
}

// نسخ جدول أسبوع إلى أسبوع آخر (ينسخ الحصص بمعرّفات جديدة).
export function copyWeek(gp, fromKey, toKey, newId) {
  const src = itemsFor(gp, fromKey).map((s) => ({ ...s, id: newId() }));
  return { ...((gp && gp.scheduleWeeks) || {}), [toKey]: src };
}
export const weekLabel = (key) => {
  if (key === BASE) return 'الجدول الأساسي';
  const d = parseYmd(key); const cur = weekStart(new Date());
  const diff = Math.round((d - cur) / (7 * 86400000));
  if (diff === 0) return 'هذا الأسبوع';
  if (diff === 1) return 'الأسبوع القادم';
  if (diff === -1) return 'الأسبوع الماضي';
  return `أسبوع ${d.getDate()}/${d.getMonth() + 1}`;
};
export const weekChoices = () => [-1, 0, 1, 2].map((n) => weekKey(addDays(new Date(), n * 7)));
