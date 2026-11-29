// «رحلة بيبو»: ريش يكسبه الطالب بإجاباته الصحيحة، يتضاعف مع السلسلة المتتالية، وتحدٍّ صغير لكل جولة،
// ومستويات لبيبو تكبر مع ريش الطالب، وتحية للرقم القياسي. منطق صرف يُختبر خارج الواجهة.
import { gradeExam } from './exam';

// ريش الإجابة الصحيحة يتضاعف مع السلسلة: 1 و2 (×1)، 3 و4 (×2)، 5 فأكثر (×3).
export const comboMultiplier = (streak) => (streak >= 5 ? 3 : streak >= 3 ? 2 : 1);

// details: [{ fraction }] بترتيب الأسئلة. الإجابة تُحتسب صحيحة إن كانت درجتها كاملة (فالمساعدة تُسقط الريش).
export function featherRun(details) {
  let streak = 0; let max = 0; let total = 0; const gains = [];
  details.forEach((d) => {
    if (d && d.fraction >= 1) { streak += 1; const g = comboMultiplier(streak); total += g; gains.push(g); } else { streak = 0; gains.push(0); }
    if (streak > max) max = streak;
  });
  return { total, max, gains, streak };
}

// ريش الجولة حتى الآن (للعرض أثناء التدريب): نصحح الأسئلة حتى رقم upto ونحسب ريشها.
export function liveFeathers(qs, answers, upto) {
  if (upto < 0) return { total: 0, max: 0, gains: [], streak: 0 };
  const { details } = gradeExam({ questions: qs.slice(0, upto + 1) }, answers);
  return featherRun(details);
}

export const LEVELS = [
  { min: 0, title: 'فرخ صغير' }, { min: 30, title: 'بيبو الصغير' }, { min: 80, title: 'بيبو الطيّار' },
  { min: 160, title: 'بيبو الماهر' }, { min: 300, title: 'بيبو الحكيم' }, { min: 500, title: 'بيبو الأسطورة' },
];
export function levelOf(feathers) {
  const f = Math.max(0, Number(feathers) || 0);
  let i = 0; LEVELS.forEach((l, k) => { if (f >= l.min) i = k; });
  const next = LEVELS[i + 1] || null;
  const span = next ? next.min - LEVELS[i].min : 1;
  return { n: i + 1, title: LEVELS[i].title, feathers: f, next: next ? next.min : null, toNext: next ? next.min - f : 0, pct: next ? Math.round(((f - LEVELS[i].min) / span) * 100) : 100 };
}

const hash = (s) => { let h = 0; String(s || '').split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };

// تحدي الجولة: يختار بيبو واحداً بحسب الاختبار وعدد محاولاته، فيتغير من محاولة إلى أخرى.
export function pickQuest({ examId, attempts = 0, lastBest = null, timed = false, questionCount = 0 }) {
  const list = [];
  if (questionCount >= 3) list.push({ id: 'streak3', title: 'أجب عن 3 أسئلة صحيحة متتالية', bonus: 3 });
  if (!timed) list.push({ id: 'nohelp', title: 'أنهِ الاختبار دون أي مساعدة من بيبو', bonus: 3 });
  if (lastBest !== null && lastBest < 100) list.push({ id: 'beat', title: `تغلّب على رقمك السابق (${lastBest})`, bonus: 5 });
  if (lastBest === null || lastBest < 80) list.push({ id: 'score80', title: 'حقق 80٪ أو أكثر', bonus: 4 });
  if (!list.length) list.push({ id: 'score80', title: 'حقق 80٪ أو أكثر', bonus: 4 });
  return list[(hash(examId) + attempts) % list.length];
}
// stats: { percent, maxStreak, helped, lastBest }
export function questDone(quest, stats) {
  if (!quest) return false;
  switch (quest.id) {
    case 'streak3': return stats.maxStreak >= 3;
    case 'nohelp': return !stats.helped;
    case 'beat': return stats.lastBest !== null && stats.lastBest !== undefined && stats.percent > stats.lastBest;
    case 'score80': return stats.percent >= 80;
    default: return false;
  }
}

// خلاصة الرحلة بعد الاختبار.
export function journeyResult({ details, percent, helped, prevBest = null, quest = null, before = 0 }) {
  const run = featherRun(details);
  const done = questDone(quest, { percent, maxStreak: run.max, helped, lastBest: prevBest });
  const bonus = done ? quest.bonus : 0;
  const gain = run.total + bonus;
  const lv0 = levelOf(before); const lv1 = levelOf(before + gain);
  return {
    base: run.total, max: run.max, gain, bonus, quest: quest ? { ...quest, done } : null,
    record: prevBest !== null && percent > prevBest, firstTime: prevBest === null,
    before, after: before + gain, level: lv1, levelUp: lv1.n > lv0.n,
  };
}
