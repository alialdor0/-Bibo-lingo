// إحصاءات التقدم: لكل باب ولكل مادة، ثم الهوية التعليمية.
import { bestByExam } from './results';
import { qIndex } from './qindex';
import { errorStats } from './errors';
import { bestStreak, streakOf, sumDays, totalSecs } from './activity';
import { isOfficialKind, baseExamId } from './examPolicy';

const mean = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);

// تقدم كل باب: هل قُرئ ملخصه، وأفضل وأول نتيجة لاختبار صفحاته.
export function chapterProgress(gradeId, gp) {
  const out = {}; const results = (gp && gp.results) || []; const done = (gp && gp.doneChapters) || {};
  qIndex(gradeId).chapters.forEach((c) => {
    const rs = results.filter((r) => baseExamId(r.examId) === `${gradeId}-${c.book.id}-${c.ch.id}`).sort((a, b) => a.date.localeCompare(b.date));
    const best = rs.length ? Math.max(...rs.map((r) => r.percent)) : null;
    const first = rs.length ? rs[0].percent : null;
    out[c.key] = { read: !!done[c.key], best, first, attempts: rs.length, done: !!done[c.key] || (best !== null && best >= 50), mastered: best !== null && best >= 85 };
  });
  return out;
}

export function subjectStats(gradeId, gp) {
  const idx = qIndex(gradeId); const cp = chapterProgress(gradeId, gp);
  const results = ((gp && gp.results) || []).filter((r) => r.kind !== 'ministerial');
  const errors = (gp && gp.errors) || {}; const reads = (gp && gp.reads) || {};
  return idx.subjects.map((name) => {
    const chs = idx.chapters.filter((c) => c.subject === name);
    const doneN = chs.filter((c) => cp[c.key].done).length;
    const mine = results.filter((r) => r.subject === name && isOfficialKind(r.kind));
    const best = bestByExam(mine);
    const byExam = {};
    mine.forEach((r) => { (byExam[r.examId] = byExam[r.examId] || []).push(r); });
    const gains = Object.keys(byExam).filter((k) => byExam[k].length >= 2).map((k) => {
      const l = [...byExam[k]].sort((a, b) => a.date.localeCompare(b.date));
      return Math.max(...l.map((x) => x.percent)) - l[0].percent;
    });
    const retakes = Object.keys(byExam).reduce((s, k) => s + byExam[k].length - 1, 0);
    const rereads = chs.reduce((s, c) => s + Math.max(0, (reads[c.key] || 0) - 1), 0);
    const ids = Object.keys(errors).filter((id) => idx.byId[id] && idx.byId[id].subject === name);
    const mastered = ids.filter((id) => errors[id].m).length;
    return {
      name, chapters: chs.length, doneChapters: doneN, coverage: chs.length ? Math.round((doneN / chs.length) * 100) : 0,
      avg: mean(best.map((r) => r.percent)), examsDone: best.length,
      improvement: gains.length ? mean(gains) : null, reviews: retakes + rereads + mastered,
      openErrors: ids.length - mastered, secs: ((gp && gp.subjTime) || {})[name] || 0,
    };
  });
}

// قيم مجمّعة تُستعمل في الشارات والهوية والمتابعة الأسرية.
export function overview(gradeId, gp) {
  const subs = subjectStats(gradeId, gp); const er = errorStats(gp && gp.errors); const act = (gp && gp.activity) || {};
  const cp = chapterProgress(gradeId, gp); const results = (gp && gp.results) || [];
  const week = sumDays(act, 7);
  const lessons = Object.keys((gp && gp.doneChapters) || {}).length;
  const pages = Object.keys(act).reduce((s, k) => s + (act[k].pages || 0), 0);
  const sessions = ((gp && gp.sessions) || []).filter((s) => s.mins >= 5).length;
  const touched = subs.filter((s) => s.examsDone > 0 || s.doneChapters > 0 || s.secs > 0).length;
  const reviews = subs.reduce((s, x) => s + x.reviews, 0);
  const gains = subs.map((s) => s.improvement).filter((x) => x !== null);
  let hardWon = 0;
  Object.keys(cp).forEach((k) => { const c = cp[k]; if (c.first !== null && c.first < 60 && c.best >= 85) hardWon += 1; });
  const noteList = (gp && gp.notes) || [];
  const notes = noteList.length;
  const cards = noteList.filter((n) => n.kind === 'card').length;
  const cardReviews = noteList.reduce((s, n) => s + ((n.srs && n.srs.n) || 0), 0);
  const unitsPassed = Object.keys(cp).filter((k) => cp[k].best !== null && cp[k].best >= 50).length;
  const byBook = {}; qIndex(gradeId).chapters.forEach((c) => { (byBook[c.book.id] = byBook[c.book.id] || []).push(c.key); });
  const bookDone = Object.keys(byBook).some((b) => byBook[b].length > 0 && byBook[b].every((k) => cp[k] && cp[k].done));
  return {
    subs, er, cp, lessons, pages, sessions, touched, reviews, hardWon, notes, week, cards, cardReviews, unitsPassed, bookDone,
    streak: streakOf(act), bestStreak: bestStreak(act), secs: totalSecs(act),
    maxGain: gains.length ? Math.max(...gains) : 0, exams: results.length,
    perfect: results.some((r) => r.percent === 100),
    subjectComplete: subs.some((s) => s.chapters > 0 && s.doneChapters === s.chapters),
    avgAll: mean(subs.filter((s) => s.avg !== null).map((s) => s.avg)),
  };
}

// الهوية التعليمية: وصف تحفيزي غير تنافسي يتغير بحسب ما يفعله الطالب أكثر.
const IDENT = [
  { id: 'streak', name: 'بطل الاستمرارية', need: 7, val: (o) => o.bestStreak, hint: (n) => `${n} أيام متتالية من التعلم`, desc: 'تتعلم بانتظام، وهذا أقوى سر من أسرار النجاح.' },
  { id: 'hunter', name: 'صائد الأخطاء', need: 5, val: (o) => o.er.mastered, hint: (n) => `أتقنت ${n} من أخطائك`, desc: 'تحوّل أخطاءك إلى فرص للتعلم.' },
  { id: 'reader', name: 'قارئ نشيط', need: 5, val: (o) => o.lessons + Math.floor(o.pages / 10), hint: (n) => `قرأت ${n} دروس`, desc: 'تقرأ وتتابع دروسك باهتمام.' },
  { id: 'master', name: 'متقن المراجعة', need: 10, val: (o) => o.reviews, hint: (n) => `راجعت ${n} مرة`, desc: 'تعود إلى دروسك حتى تتقنها.' },
  { id: 'explorer', name: 'مستكشف المعرفة', need: 3, val: (o) => o.touched, hint: (n) => `تعلمت في ${n} مواد`, desc: 'تستكشف أكثر من مادة وتتسع معرفتك.' },
];
export function identityOf(o) {
  const scored = IDENT.map((x) => ({ x, v: x.val(o), r: x.val(o) / x.need })).sort((a, b) => b.r - a.r);
  const top = scored[0];
  if (top.r >= 1) return { id: top.x.id, name: top.x.name, desc: `${top.x.desc} (${top.x.hint(top.v)})` };
  return { id: 'starter', name: 'مستكشف المعرفة', desc: 'بدأت رحلتك. كل نشاط تتعلم منه يكشف لك هوية جديدة.' };
}
