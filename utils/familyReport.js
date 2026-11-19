// تقرير ولي الأمر الأسبوعي: ملخص هادئ ومحدد بلا مقارنة بالآخرين ولا لوم.
import { addDays, daysUntil, dueLabel, ymd } from './dates';
import { dayOf, sumDays } from './activity';
import { openErrorIds } from './errors';
import { chapterProgress } from './stats';
import { qIndex } from './qindex';
import { qTitle, correctText } from './exam';

const pct = (c, q) => (q ? Math.round((c / q) * 100) : null);

function subjectSecs(gp, now, days, offset = 0) {
  const out = {}; const sd = gp.subjDay || {};
  for (let i = offset; i < offset + days; i++) { const day = sd[ymd(addDays(now, -i))]; if (day) Object.keys(day).forEach((s) => { out[s] = (out[s] || 0) + day[s]; }); }
  return out;
}
const mins = (secs) => Math.round(secs / 60);

export function buildFamilyReport(gradeId, gp, now = new Date()) {
  const act = gp.activity || {};
  const week = sumDays(act, 7, now);
  const prevWeek = sumDays(act, 7, addDays(now, -7));
  let activeDays = 0; for (let i = 0; i < 7; i++) { const d = dayOf(gp, ymd(addDays(now, -i))); if (d.secs >= 60 || d.questions > 0 || d.pages > 0 || d.lessons > 0) activeDays += 1; }
  const acc = pct(week.correct, week.questions); const prevAcc = pct(prevWeek.correct, prevWeek.questions);
  const enough = week.questions >= 5 && prevWeek.questions >= 5;
  const trend = !enough ? 'unknown' : acc - prevAcc >= 5 ? 'up' : acc - prevAcc <= -5 ? 'down' : 'same';

  const secs = subjectSecs(gp, now, 7);
  const top = Object.keys(secs).sort((a, b) => secs[b] - secs[a])[0] || null;

  // أكثر باب يحتاج إلى دعم: أكثر أخطاء مفتوحة فيه، وإلا أدنى نتيجة اختبار.
  const idx = qIndex(gradeId); const cp = chapterProgress(gradeId, gp);
  const errs = gp.errors || {}; const byCh = {};
  openErrorIds(errs).forEach((id) => { const h = idx.byId[id]; if (h && h.ch) { const k = `${h.book.id}:${h.ch.id}`; byCh[k] = (byCh[k] || 0) + 1; } });
  const worstKey = Object.keys(byCh).sort((a, b) => byCh[b] - byCh[a])[0];
  let support = null;
  if (worstKey) { const c = idx.chapters.find((x) => x.key === worstKey); support = { title: c.ch.title, subject: c.subject, reason: `${byCh[worstKey]} أسئلة لم يتقنها بعد`, key: worstKey }; }
  else {
    const low = idx.chapters.filter((c) => cp[c.key].best !== null && cp[c.key].best < 60).sort((a, b) => cp[a.key].best - cp[b.key].best)[0];
    if (low) support = { title: low.ch.title, subject: low.subject, reason: `آخر نتيجة ${cp[low.key].best} من 100`, key: low.key };
  }

  const upcoming = (gp.homework || []).filter((h) => !h.done && daysUntil(h.due) >= 0 && daysUntil(h.due) <= 7).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3)
    .map((h) => ({ title: `${h.subject}: ${h.title}`, when: dueLabel(h.due) }));
  const late = (gp.homework || []).filter((h) => !h.done && daysUntil(h.due) < 0).length;

  // سؤال شفهي مقترح من الباب الأحوج، أو من أي سؤال كتابي.
  const pool = Object.keys(idx.byId).map((id) => idx.byId[id]).filter((h) => (h.q.type === 'self' || h.q.type === 'tfx') && (!support || `${h.book.id}:${h.ch && h.ch.id}` === support.key));
  const oral = pool.length ? pool[Math.floor((now.getDate() * 7 + now.getMonth()) % pool.length)] : null;
  const oralQ = oral ? { question: qTitle(oral.q), answer: correctText(oral.q), subject: oral.subject } : null;

  const lines = [];
  lines.push(week.secs || week.questions ? `درس ${activeDays} أيام من 7، بوقت ${mins(week.secs)} دقيقة وحل ${week.questions} سؤالاً.` : 'لم يسجَّل نشاط تعليمي هذا الأسبوع.');
  if (trend === 'up') lines.push(`نسبة الإجابات الصحيحة ارتفعت من ${prevAcc}٪ إلى ${acc}٪.`);
  else if (trend === 'down') lines.push(`نسبة الإجابات الصحيحة ${acc}٪ مقابل ${prevAcc}٪ قبله. قد يفيده تخفيف السرعة ومراجعة الأخطاء.`);
  else if (trend === 'same') lines.push(`نسبة الإجابات الصحيحة مستقرة قرب ${acc}٪.`);
  if (top) lines.push(`أكثر مادة درسها: ${top}.`);
  if (support) lines.push(`يحتاج إلى دعم في «${support.title}» (${support.subject}): ${support.reason}.`);
  if (upcoming.length) lines.push(`قادم: ${upcoming.map((u) => `${u.title} (${u.when})`).join('، ')}.`);
  if (late) lines.push(`${late} مهام متأخرة، يمكن تخصيص وقت هادئ لها.`);

  return { week, prevWeek, activeDays, accuracy: acc, prevAccuracy: prevAcc, trend, topSubject: top, topMinutes: top ? mins(secs[top]) : 0, support, upcoming, late, oral: oralQ, lines, minutes: mins(week.secs) };
}

export function reportText(r, name) {
  return [`تقرير الأسبوع للطالب ${name}`, '', ...r.lines.map((l) => `• ${l}`), r.oral ? `\nسؤال شفهي مقترح (${r.oral.subject}):\n${r.oral.question}\nالجواب: ${r.oral.answer}` : ''].join('\n').trim();
}
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function reportHtml(r, name, school) {
  return `<html dir="rtl" lang="ar"><head><meta charset="utf-8"/><style>body{font-family:-apple-system,Arial,sans-serif;padding:28px;color:#1B2A24}h1{color:#1F5C4A}li{margin:8px 0;font-size:17px}.o{border:1px solid #999;border-radius:8px;padding:10px 14px;margin-top:16px}</style></head><body><h1>تقرير الأسبوع</h1><p>${esc(name)}${school ? `، ${esc(school)}` : ''}</p><ul>${r.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>${r.oral ? `<div class="o"><b>سؤال شفهي مقترح (${esc(r.oral.subject)})</b><p>${esc(r.oral.question)}</p><p><b>الجواب:</b> ${esc(r.oral.answer)}</p></div>` : ''}</body></html>`;
}
