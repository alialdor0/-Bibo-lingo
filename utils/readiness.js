// مؤشر متابعة الجاهزية: يبيّن أين يقف الطالب في كل باب ومادة. هو مؤشر للمتابعة وليس توقعاً للنجاح في الامتحان.
// الدرجة (0..100) = 25٪ قراءة + 25٪ نتيجة الاختبار + 25٪ إتقان الأخطاء + 15٪ حداثة المراجعة + 10٪ الانتظام.
import { chapterProgress } from './stats';
import { qIndex, seenSet } from './qindex';
import { daysSince, lastTouchByChapter } from './learningEvents';
import { addDays, ymd } from './dates';
import { dayOf } from './activity';

export const WEIGHTS = { reading: 0.25, exam: 0.25, errors: 0.25, recency: 0.15, consistency: 0.1 };
export const LEVELS = [[80, 'جاهز جيداً'], [60, 'قريب'], [40, 'يحتاج متابعة'], [0, 'في البداية']];
export const levelName = (score) => (LEVELS.find(([min]) => score >= min) || LEVELS[3])[1];

export const recencyFactor = (days) => (days === null ? 0 : days <= 7 ? 1 : days <= 14 ? 0.7 : days <= 30 ? 0.4 : 0.1);

export function consistencyFactor(gp, now = new Date()) {
  let active = 0;
  for (let i = 0; i < 14; i++) { const d = dayOf(gp, ymd(addDays(now, -i))); if (d.secs >= 60 || d.questions > 0 || d.pages > 0 || d.lessons > 0) active += 1; }
  return active / 14;
}

export function readinessOverview(gradeId, gp, now = new Date()) {
  const idx = qIndex(gradeId); const cp = chapterProgress(gradeId, gp);
  const seen = seenSet(gradeId, gp); const errs = gp.errors || {};
  const touch = lastTouchByChapter(gp.events); const cons = consistencyFactor(gp, now);
  const qByCh = {}; Object.keys(idx.byId).forEach((id) => { const h = idx.byId[id]; if (h.ch) { const k = `${h.book.id}:${h.ch.id}`; (qByCh[k] = qByCh[k] || []).push(id); } });
  const best = (gp.results || []).filter((r) => r.kind === 'ministerial');

  const subjects = idx.subjects.map((name) => {
    const chapters = idx.chapters.filter((c) => c.subject === name).map((c) => {
      const ids = qByCh[c.key] || []; const p = cp[c.key];
      const errIds = ids.filter((id) => errs[id]); const mastered = errIds.filter((id) => errs[id].m).length;
      const reading = p.done ? 1 : 0;
      const exam = p.best !== null ? p.best / 100 : 0;
      const errorsF = errIds.length ? mastered / errIds.length : (p.attempts > 0 ? 1 : 0);
      const days = daysSince(touch[c.key], now.getTime());
      const rec = recencyFactor(days);
      const score = Math.round(100 * (WEIGHTS.reading * reading + WEIGHTS.exam * exam + WEIGHTS.errors * errorsF + WEIGHTS.recency * rec + WEIGHTS.consistency * cons));
      return {
        key: c.key, title: c.ch.title, subject: name, bookId: c.book.id, chapterId: c.ch.id, score, level: levelName(score),
        parts: { reading, exam: p.best, errors: errIds.length ? { open: errIds.length - mastered, total: errIds.length } : null, days, solved: ids.filter((id) => seen.has(id)).length, total: ids.length },
      };
    });
    const score = chapters.length ? Math.round(chapters.reduce((s, c) => s + c.score, 0) / chapters.length) : 0;
    const min = best.filter((r) => r.subject === name).map((r) => r.percent); const ministerial = min.length ? Math.max(...min) : null;
    return { name, score, level: levelName(score), chapters, ministerial };
  });
  const overall = subjects.length ? Math.round(subjects.reduce((s, x) => s + x.score, 0) / subjects.length) : 0;
  const weakest = subjects.flatMap((s) => s.chapters).sort((a, b) => a.score - b.score).slice(0, 3);
  return { overall, level: levelName(overall), subjects, weakest, consistency: Math.round(cons * 100) };
}
