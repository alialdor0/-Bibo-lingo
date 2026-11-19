// بطاقات المراجعة بالتكرار المتباعد: تظهر البطاقة بعد يوم، ثم 3 أيام، ثم أسبوع، ثم أسبوعين، ثم شهر، وتعود إلى البداية إن لم يعرفها.
import { addDays, ymd } from './dates';

export const INTERVALS = [1, 3, 7, 14, 30];
export const isCardNote = (n) => n.kind === 'card' || n.kind === 'definition';
export const dueToday = (n, today = ymd(new Date())) => isCardNote(n) && (!n.srs || n.srs.due <= today);
// المستحقة أولاً بحسب الأقدم استحقاقاً، والجديدة بعدها.
export function dueCards(notes, today = ymd(new Date())) {
  return notes.filter((n) => dueToday(n, today)).sort((a, b) => (a.srs ? a.srs.due : '9999').localeCompare(b.srs ? b.srs.due : '9999'));
}
// grade: easy | hard | again
export function rateCard(note, grade, now = new Date()) {
  const box = note.srs ? note.srs.box : 0;
  const nb = grade === 'easy' ? Math.min(INTERVALS.length - 1, box + 1) : grade === 'hard' ? box : 0;
  const due = ymd(addDays(now, INTERVALS[nb]));
  return { ...note, srs: { box: nb, due, last: ymd(now), n: ((note.srs && note.srs.n) || 0) + 1 }, level: nb >= 3 ? 2 : nb >= 1 ? 1 : 0 };
}

const daysBetween = (a, b) => Math.round((new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / 86400000);
const dayWord = (n) => (n === 1 ? 'يوم' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يوماً`);
// هل البطاقة مستحقة، ولماذا؟ يُعرض السبب للطالب ليفهم التكرار المتباعد.
export function dueInfo(note, today = ymd(new Date())) {
  if (!note.srs) return { due: true, reason: 'بطاقة جديدة لم تُراجَع بعد' };
  if (note.srs.due > today) return { due: false, reason: `موعدها ${note.srs.due}` };
  const since = note.srs.last ? daysBetween(note.srs.last, today) : null;
  const late = daysBetween(note.srs.due, today);
  const base = since !== null ? `مرّ ${since === 1 ? 'يوم واحد' : since === 2 ? 'يومان' : `${since} أيام`} على آخر مراجعة` : 'حان موعد مراجعتها';
  return { due: true, reason: late > 0 ? `${base}، وهي متأخرة ${dayWord(late)}` : base };
}
