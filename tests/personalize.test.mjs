import test from 'node:test';
import assert from 'node:assert/strict';
import { callName, callTag, firstName } from '../utils/addressee.js';
import { levelOf, LEVELS } from '../utils/qlevel.js';
import { lessonProgress, lessonStats, lessonOf } from '../utils/lessons.js';
import { feedbackLine, phraseFor } from '../utils/biboSays.js';
import { getBooks } from '../data/books/index.js';

test('الاسم الأول: يضم عبد وأبو وأم إلى ما بعدها', () => {
  assert.equal(firstName('علي حسن الكعبي'), 'علي');
  assert.equal(firstName('  محمد   '), 'محمد');
  assert.equal(firstName('عبد الله أحمد'), 'عبد الله');
  assert.equal(firstName('عبدالله أحمد'), 'عبدالله');
  assert.equal(firstName('أبو بكر علي'), 'أبو بكر');
  assert.equal(firstName('ابو بكر'), 'ابو بكر');
  assert.equal(firstName('أم كلثوم'), 'أم كلثوم');
  assert.equal(firstName('عبد'), 'عبد');
  assert.equal(firstName('Ali Hassan'), 'Ali');
  assert.equal(firstName(''), '');
  assert.equal(firstName(null), '');
  assert.equal(firstName(undefined), '');
});

test('المناداة: يا علي للعربي، وفاصلة للاسم اللاتيني، وبلا «ال» في النداء', () => {
  assert.equal(callTag('علي'), ' يا علي');
  assert.equal(callTag('الحسن'), ' يا حسن');
  assert.equal(callTag('عبد الله'), ' يا عبد الله');
  assert.equal(callTag('Ali'), '، Ali');
  assert.equal(callTag(''), '');
  assert.equal(callTag(null), '');
  assert.equal(callName({ name: 'علي حسن' }, {}), 'علي');
  assert.equal(callName({ name: 'علي حسن' }, { useName: true }), 'علي');
  assert.equal(callName({ name: 'علي حسن' }, { useName: false }), '');   // عطّله الطالب
  assert.equal(callName(null, {}), '');
  assert.equal(callName({ name: 'علي' }, undefined), 'علي');
});

test('عبارات بيبو: الاسم في نحو نصف الأسئلة، وثابتة للسؤال نفسه، وبلا اسم تبقى كما كانت', () => {
  const tag = callTag('علي');
  let named = 0;
  for (let i = 0; i < 40; i += 1) {
    const a = phraseFor('ok', `q${i}`, tag); const b = phraseFor('ok', `q${i}`, tag);
    assert.equal(a, b);
    if (a.includes('يا علي')) named += 1;
    assert.ok(!phraseFor('ok', `q${i}`).includes('يا علي'));
    assert.ok(!phraseFor('bad', `q${i}`).includes('علي'));
    assert.ok(!/[{}]/.test(phraseFor('bad', `q${i}`, tag)));
  }
  assert.ok(named > 8 && named < 32, `named=${named}`);                    // نصفها تقريباً لا كلها ولا لا شيء
  assert.ok(Array.from({ length: 40 }, (_, i) => phraseFor('bad', `w${i}`, tag)).some((x) => x.includes('يا علي')));
});

test('تعليق بيبو بعد التصحيح مع الاسم', () => {
  const tag = callTag('علي');
  const okLines = Array.from({ length: 30 }, (_, i) => feedbackLine({ ok: true, seed: `s${i}`, tag }));
  assert.ok(okLines.some((x) => x.includes('يا علي')));
  const bad = Array.from({ length: 30 }, (_, i) => feedbackLine({ ok: false, seed: `s${i}`, chosen: 'ب', correct: 'ج', tag }));
  assert.ok(bad.some((x) => x.startsWith('علي، ')));
  assert.ok(bad.every((x) => x.includes('«ج»')));                          // السبب والصحيح يبقيان دائماً
  assert.equal(feedbackLine({ ok: false, seed: 'q', chosen: 'ب', correct: 'ج' }).startsWith('اخترت'), true);
  assert.match(feedbackLine({ ok: true, seed: 'q1', helps: 2, tag }), /استعنت بي/);
  const latin = Array.from({ length: 30 }, (_, i) => feedbackLine({ ok: false, seed: `s${i}`, correct: 'ج', tag: callTag('Ali') }));
  assert.ok(latin.some((x) => x.startsWith('Ali، ')));
});

test('مستوى السؤال: لكل نوع مستوى، والترتيب من تمهيدي إلى تحدٍّ', () => {
  assert.equal(levelOf({ type: 'tf' }).label, 'تمهيدي');
  assert.equal(levelOf({ type: 'mcq' }).label, 'تمهيدي');
  assert.equal(levelOf({ type: 'fill' }).label, 'تدريب');
  assert.equal(levelOf({ type: 'order' }).label, 'تدريب');
  assert.equal(levelOf({ type: 'tfx' }).label, 'إتقان');
  assert.equal(levelOf({ type: 'self' }).label, 'تحدٍّ');
  assert.equal(levelOf({ type: 'غريب' }), null);
  assert.equal(levelOf(null), null);
  assert.equal(Object.keys(LEVELS).length, 4);
  // كل أسئلة الكتب لها مستوى
  let n = 0;
  ['m2', 'p5'].forEach((g) => getBooks(g).forEach((b) => b.questions.forEach((q) => { assert.ok(levelOf(q), `${q.id}:${q.type}`); n += 1; })));
  assert.ok(n > 100);
});

const L = { topics: [
  { n: 1, title: 'أ', steps: [{}, {}, {}], guided: { steps: [{}, {}] } },   // 1 + 3 + 2 = 6 شاشات
  { n: 2, title: 'ب', steps: [{}, {}], guided: { steps: [{}] } },            // 1 + 2 + 1 = 4
  { n: 3, title: 'ج', steps: [], guided: null },                              // 1
] };

test('حجم الدرس وتقدير الوقت', () => {
  assert.deepEqual(lessonStats(L), { topics: 3, steps: 5, guided: 3, screens: 11, minutes: 9 });
  assert.deepEqual(lessonStats({ topics: [] }), { topics: 0, steps: 0, guided: 0, screens: 0, minutes: 1 });
  assert.deepEqual(lessonStats(null), { topics: 0, steps: 0, guided: 0, screens: 0, minutes: 1 });
});

test('شريط التقدم: يبدأ من صفر، ويزيد دون تراجع، وينتهي بمئة', () => {
  const pos = [];
  L.topics.forEach((t, ti) => {
    pos.push({ ti, phase: 'intro', si: 0 });
    (t.steps || []).forEach((_, si) => pos.push({ ti, phase: 'steps', si }));
    if (t.guided) t.guided.steps.forEach((_, si) => pos.push({ ti, phase: 'guided', si }));
  });
  const vals = pos.map((p) => lessonProgress({ ...p, topics: L.topics }));
  assert.equal(lessonProgress({ ti: -1, phase: 'intro', si: 0, topics: L.topics }), 0);
  assert.equal(lessonProgress({ ti: 3, phase: 'intro', si: 0, topics: L.topics }), 100);
  assert.equal(vals[0], 0);
  for (let i = 1; i < vals.length; i += 1) assert.ok(vals[i] > vals[i - 1], `${i}: ${vals.join(',')}`);
  assert.ok(vals[vals.length - 1] < 100);
  assert.equal(lessonProgress({ ti: 0, phase: 'intro', si: 0, topics: [] }), 0);
});

test('دروس الكتب الحقيقية: إحصاء وتقدم سليمان', () => {
  let n = 0;
  ['m2', 'p5'].forEach((g) => getBooks(g).forEach((b) => (b.chapters || []).forEach((ch) => {
    const l = lessonOf(ch); if (!l) return;
    const st = lessonStats(l); n += 1;
    assert.ok(st.screens >= st.topics && st.minutes >= 1, ch.title);
    const last = l.topics.length - 1;
    const end = lessonProgress({ ti: last, phase: l.topics[last].guided ? 'guided' : 'steps', si: Math.max(0, ((l.topics[last].guided && l.topics[last].guided.steps.length) || (l.topics[last].steps || []).length) - 1), topics: l.topics });
    assert.ok(end > 0 && end <= 100, `${ch.title}: ${end}`);
  })));
  console.log('lesson chapters checked:', n);
});
