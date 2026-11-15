// التذكيرات: واجبات واختبارات قبل موعدها بيوم، وتذكير يومي اختياري بجلسة التركيز وبالهدف اليومي. بلا رسائل ضغط.
import { parseYmd } from './dates';

export const REMIND_HOUR = 17;
const MAX_SCHEDULED = 50; // الآيفون يسمح بحوالي 64 إشعاراً مجدولاً

export function remindAtFor(item, now = new Date(), hour = REMIND_HOUR) {
  if (!item || item.done || !item.due) return null;
  const at = parseYmd(item.due);
  at.setDate(at.getDate() - 1);
  at.setHours(hour, 0, 0, 0);
  return at.getTime() > now.getTime() ? at : null;
}

export function reminderText(item) {
  const exam = item.kind === 'exam';
  return exam
    ? { title: 'تذكير باختبار', body: `غداً اختبار ${item.subject}: ${item.title}` }
    : { title: 'تذكير بواجب', body: `غداً موعد تسليم واجب ${item.subject}: ${item.title}` };
}

let N = null;
try { N = require('expo-notifications'); } catch (e) {}
let ready = false;
function setup() {
  if (ready || !N) return;
  ready = true;
  try {
    N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
  } catch (e) {}
}
async function ensurePermission() {
  const { status: cur } = await N.getPermissionsAsync();
  if (cur === 'granted') return true;
  const { status } = await N.requestPermissionsAsync();
  return status === 'granted';
}
const trig = (name, extra) => ({ type: N.SchedulableTriggerInputTypes ? N.SchedulableTriggerInputTypes[name] : name.toLowerCase(), ...extra });

// يلغي التذكيرات القديمة (واجبات ويومية) ويجدول الحالية بحسب إعدادات الإشعارات. يرجع { ok, reason }.
export async function syncReminders(items, settings) {
  if (!N) return { ok: false, reason: 'unavailable' };
  setup();
  const s = settings || {};
  const enabled = s.notifications !== false && !s.offline;
  try {
    const all = await N.getAllScheduledNotificationsAsync();
    for (const n of all) { const id = String(n.identifier); if (id.startsWith('hw-') || id.startsWith('daily-')) await N.cancelScheduledNotificationAsync(n.identifier); }
    if (!enabled) return { ok: true, count: 0 };
    const hour = Number.isFinite(s.notifHour) ? s.notifHour : REMIND_HOUR;
    const wants = (it) => (it.kind === 'exam' ? s.notifExam !== false : s.notifHomework !== false);
    const todo = items.filter(wants).map((it) => ({ it, at: remindAtFor(it, new Date(), hour) })).filter((x) => x.at).sort((a, b) => a.at - b.at).slice(0, MAX_SCHEDULED);
    const daily = [];
    if (s.notifFocus) daily.push({ id: 'daily-focus', hour: Number.isFinite(s.notifFocusHour) ? s.notifFocusHour : 16, content: { title: 'وقت جلسة التركيز', body: 'جلسة قصيرة اليوم تكفي. اختر مادة وابدأ.' } });
    if (s.notifGoal) daily.push({ id: 'daily-goal', hour: Number.isFinite(s.notifGoalHour) ? s.notifGoalHour : 19, content: { title: 'هدفك اليومي', body: 'تذكير لطيف بهدفك اليومي. ما تنجزه اليوم يكفي.' } });
    if (!todo.length && !daily.length) return { ok: true, count: 0 };
    if (!(await ensurePermission())) return { ok: false, reason: 'denied' };
    for (const { it, at } of todo) {
      await N.scheduleNotificationAsync({ identifier: `hw-${it.id}`, content: reminderText(it), trigger: trig('DATE', { date: at }) });
    }
    for (const d of daily) {
      await N.scheduleNotificationAsync({ identifier: d.id, content: d.content, trigger: trig('DAILY', { hour: d.hour, minute: 0 }) });
    }
    return { ok: true, count: todo.length + daily.length };
  } catch (e) {
    return { ok: false, reason: 'error' };
  }
}

// إشعار نهاية جلسة التركيز (يصل ولو كان التطبيق في الخلفية).
export async function scheduleFocusEnd(endAt, subject) {
  if (!N) return false;
  setup();
  try {
    if (!(await ensurePermission())) return false;
    await N.scheduleNotificationAsync({ identifier: 'focus-end', content: { title: 'انتهت جلسة التركيز', body: subject ? `أحسنت. ارجع وسجّل ما أنجزته في ${subject}.` : 'أحسنت. ارجع وسجّل ما أنجزته.' }, trigger: trig('DATE', { date: new Date(endAt) }) });
    return true;
  } catch (e) { return false; }
}
export async function cancelFocusEnd() {
  if (!N) return;
  try { await N.cancelScheduledNotificationAsync('focus-end'); } catch (e) {}
}
