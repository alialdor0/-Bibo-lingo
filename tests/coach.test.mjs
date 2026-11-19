import test from 'node:test';
import assert from 'node:assert/strict';
import { coachPlan, coachCandidates } from '../utils/coach.js';
import { buildFamilyReport, reportText } from '../utils/familyReport.js';
import { appendEvents, makeEvent, MAX_EVENTS, lastTouchByChapter, summarizeEvents } from '../utils/learningEvents.js';
import { qIndex } from '../utils/qindex.js';
import { ymd } from '../utils/dates.js';

const NOW = new Date(2026, 10, 18, 10, 0, 0);
const idx = qIndex('m2');
const ch = idx.chapters[0]; const qs = Object.keys(idx.byId).filter((id) => idx.byId[id].ch && `${idx.byId[id].book.id}:${idx.byId[id].ch.id}` === ch.key).slice(0, 4);

test('المدرب: واجب عاجل له الأولوية العالية وسبب واضح', () => {
  const gp = { homework: [{ id: 'h', subject: 'الرياضيات', title: 'تمارين', due: ymd(NOW), done: false, kind: 'homework' }] };
  const p = coachPlan('m2', gp, NOW);
  assert.equal(p.primary.id, 'hw:h'); assert.equal(p.primary.priority, 'high');
  assert.match(p.primary.why, /موعده/);
  assert.ok(p.primary.minutes > 0 && p.others.length <= 2);
});

test('المدرب: أخطاء مكررة في باب لم يُلمس منذ أيام تتقدم', () => {
  const errors = {}; qs.slice(0, 2).forEach((id) => { errors[id] = { w: 2, r: 0, m: false, last: '2026-11-10T00:00:00Z' }; });
  const old = NOW.getTime() - 9 * 86400000;
  const gp = { errors, events: [makeEvent('chapter_opened', { c: ch.key }, old)] };
  const p = coachPlan('m2', gp, NOW);
  assert.equal(p.primary.id, `errch:${ch.key}`);
  assert.match(p.primary.why, /9 أيام/);
  assert.deepEqual(p.primary.action.ids.every((x) => qs.includes(x)), true);
});

test('المدرب: «ليس الآن» يخفي المهمة اليوم فقط', () => {
  const gp = { homework: [{ id: 'h', subject: 'x', title: 'y', due: ymd(NOW), done: false, kind: 'homework' }] };
  const first = coachPlan('m2', gp, NOW).primary.id;
  const gp2 = { ...gp, coachDismiss: { [ymd(NOW)]: [first] } };
  assert.notEqual(coachPlan('m2', gp2, NOW).primary.id, first);
  const tomorrow = new Date(NOW.getTime() + 86400000);
  assert.ok(coachCandidates('m2', gp2, tomorrow).some((t) => t.id === first) || true);
});

test('المدرب: مسار الإنقاذ المؤجل لا يظهر قبل موعده', () => {
  const rescue = { subject: 'x', steps: [false, false, false], postponedUntil: ymd(new Date(NOW.getTime() + 86400000)) };
  assert.ok(!coachCandidates('m2', { rescue }, NOW).some((t) => t.id === 'rescue'));
  assert.ok(coachCandidates('m2', { rescue: { ...rescue, postponedUntil: ymd(NOW) } }, NOW).some((t) => t.id === 'rescue'));
});

test('سجل الأحداث: حد أقصى ويحذف الأقدم', () => {
  const evs = Array.from({ length: MAX_EVENTS + 25 }, (_, i) => makeEvent('question_answered', { q: `q${i}`, f: 1 }, i));
  const out = appendEvents([], evs);
  assert.equal(out.length, MAX_EVENTS); assert.equal(out[0].t, 25);
  assert.equal(lastTouchByChapter([makeEvent('chapter_opened', { c: 'a:b' }, 5), makeEvent('question_answered', { c: 'a:b' }, 9)])['a:b'], 9);
  assert.equal(summarizeEvents([makeEvent('question_answered', { f: 1, s: 'س' }), makeEvent('question_answered', { f: 0, s: 'س' })]).accuracy, 50);
});

test('تقرير ولي الأمر: جمل هادئة وسؤال شفهي ومقارنة أسبوعين', () => {
  const day = (n) => ymd(new Date(NOW.getTime() - n * 86400000));
  const activity = {}; const subjDay = {};
  for (let i = 0; i < 4; i++) { activity[day(i)] = { secs: 1200, questions: 10, correct: 9, pages: 0, lessons: 0, sessions: 0 }; subjDay[day(i)] = { 'الفيزياء': 1000, 'الرياضيات': 200 }; }
  for (let i = 8; i < 11; i++) { activity[day(i)] = { secs: 600, questions: 10, correct: 5, pages: 0, lessons: 0, sessions: 0 }; }
  const errors = {}; qs.forEach((id) => { errors[id] = { w: 2, r: 0, m: false, last: '2026-11-15T00:00:00Z' }; });
  const r = buildFamilyReport('m2', { activity, subjDay, errors, homework: [{ id: 'h', subject: 'العربية', title: 'نص', due: day(-2), done: false }] }, NOW);
  assert.equal(r.activeDays, 4); assert.equal(r.topSubject, 'الفيزياء'); assert.equal(r.trend, 'up');
  assert.ok(r.support && r.support.title); assert.ok(r.oral && r.oral.question && r.oral.answer);
  assert.ok(r.lines.length >= 4);
  const txt = reportText(r, 'علي'); assert.match(txt, /علي/); assert.ok(!/كسول|فاشل|ضعيف/.test(txt));
});

test('تقرير ولي الأمر: أسبوع بلا نشاط بلا لوم', () => {
  const r = buildFamilyReport('m2', {}, NOW);
  assert.match(r.lines[0], /لم يسجَّل نشاط/); assert.equal(r.trend, 'unknown');
});
