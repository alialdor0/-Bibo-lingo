import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, comboMultiplier, featherRun, journeyResult, levelOf, liveFeathers, pickQuest, questDone } from '../utils/journey.js';
import { comboRate } from '../utils/feedback.js';
import { tint } from '../utils/examUi.js';

const det = (...f) => f.map((fraction) => ({ fraction }));

test('مضاعف السلسلة', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 9].map(comboMultiplier), [1, 1, 2, 2, 3, 3]);
});

test('ريش الجولة تتضاعف مع السلسلة وتنكسر بالخطأ أو بالمساعدة', () => {
  const r = featherRun(det(1, 1, 1, 1, 1, 1));
  assert.deepEqual(r.gains, [1, 1, 2, 2, 3, 3]); assert.equal(r.total, 12); assert.equal(r.max, 6);
  const r2 = featherRun(det(1, 1, 0, 1, 0.9, 1));            // 0.9 مساعدة: لا ريش وتكسر السلسلة
  assert.equal(r2.total, 4); assert.equal(r2.max, 2); assert.equal(r2.streak, 1);
  assert.equal(featherRun([]).total, 0);
});

test('ريش مباشرة أثناء التدريب من الإجابات الحقيقية', () => {
  const qs = [{ id: 'a', type: 'tf', answer: true }, { id: 'b', type: 'tf', answer: true }, { id: 'c', type: 'tf', answer: true }];
  assert.equal(liveFeathers(qs, { a: true, b: true, c: true }, 2).total, 4);                 // 1+1+2
  assert.equal(liveFeathers(qs, { a: true, b: false, c: true }, 2).total, 2);                // خطأ في الوسط
  assert.equal(liveFeathers(qs, { a: true, b: true, c: true }, -1).total, 0);
  assert.equal(liveFeathers(qs, { a: true, b: true, c: true, __helps: { a: 2 } }, 1).total, 1); // سؤال بمساعدة لا ريش له
});

test('مستويات بيبو', () => {
  assert.equal(levelOf(0).title, 'فرخ صغير'); assert.equal(levelOf(0).n, 1);
  const l = levelOf(45);
  assert.equal(l.n, 2); assert.equal(l.title, 'بيبو الصغير'); assert.equal(l.next, 80); assert.equal(l.toNext, 35); assert.equal(l.pct, 30);
  assert.equal(levelOf(80).n, 3);
  const top = levelOf(9999);
  assert.equal(top.n, LEVELS.length); assert.equal(top.next, null); assert.equal(top.pct, 100);
  assert.equal(levelOf(-5).feathers, 0); assert.equal(levelOf('x').n, 1);
});

test('تحدي الجولة: يتغير بالمحاولة ويناسب السياق', () => {
  const a = pickQuest({ examId: 'e1', attempts: 0, questionCount: 10 });
  const b = pickQuest({ examId: 'e1', attempts: 1, questionCount: 10 });
  assert.ok(a.title && a.bonus > 0); assert.notEqual(a.id, b.id);
  assert.equal(pickQuest({ examId: 'e1', attempts: 3, questionCount: 10 }).id, pickQuest({ examId: 'e1', attempts: 3, questionCount: 10 }).id);
  const ids = new Set(); for (let i = 0; i < 12; i += 1) ids.add(pickQuest({ examId: 'x', attempts: i, lastBest: 60, timed: true, questionCount: 10 }).id);
  assert.ok(!ids.has('nohelp'));                                   // الموقّت بلا مساعدة أصلاً
  assert.ok(ids.has('beat') && ids.has('streak3'));
  const first = new Set(); for (let i = 0; i < 12; i += 1) first.add(pickQuest({ examId: 'y', attempts: i, lastBest: null, questionCount: 10 }).id);
  assert.ok(!first.has('beat'));                                   // لا «رقم سابق» في أول محاولة
  const perfect = new Set(); for (let i = 0; i < 12; i += 1) perfect.add(pickQuest({ examId: 'z', attempts: i, lastBest: 100, questionCount: 10 }).id);
  assert.ok(!perfect.has('beat') && !perfect.has('score80'));
  assert.equal(pickQuest({ examId: 'k', attempts: 0, lastBest: 100, timed: true, questionCount: 2 }).id, 'score80'); // لا بديل: يبقى تحدي النسبة
});

test('إنجاز التحدي', () => {
  assert.equal(questDone({ id: 'streak3' }, { maxStreak: 3 }), true); assert.equal(questDone({ id: 'streak3' }, { maxStreak: 2 }), false);
  assert.equal(questDone({ id: 'nohelp' }, { helped: false }), true); assert.equal(questDone({ id: 'nohelp' }, { helped: true }), false);
  assert.equal(questDone({ id: 'beat' }, { percent: 71, lastBest: 70 }), true); assert.equal(questDone({ id: 'beat' }, { percent: 70, lastBest: 70 }), false);
  assert.equal(questDone({ id: 'beat' }, { percent: 90, lastBest: null }), false);
  assert.equal(questDone({ id: 'score80' }, { percent: 80 }), true); assert.equal(questDone({ id: 'score80' }, { percent: 79 }), false);
  assert.equal(questDone(null, {}), false);
});

test('خلاصة الرحلة: الريش والمكافأة والرقم القياسي والترقية', () => {
  const quest = { id: 'streak3', title: 't', bonus: 3 };
  const j = journeyResult({ details: det(1, 1, 1, 0, 1), percent: 80, helped: false, prevBest: 70, quest, before: 28 });
  assert.equal(j.base, 5); assert.equal(j.max, 3); assert.equal(j.bonus, 3); assert.equal(j.gain, 8);
  assert.equal(j.record, true); assert.equal(j.firstTime, false);
  assert.equal(j.after, 36); assert.equal(j.levelUp, true); assert.equal(j.level.n, 2);          // عبر 30
  assert.equal(j.quest.done, true);
  const k = journeyResult({ details: det(0, 0), percent: 0, helped: true, prevBest: null, quest: { id: 'score80', title: 't', bonus: 4 }, before: 0 });
  assert.equal(k.gain, 0); assert.equal(k.record, false); assert.equal(k.firstTime, true); assert.equal(k.levelUp, false); assert.equal(k.quest.done, false);
  assert.equal(journeyResult({ details: det(1), percent: 100, helped: false, before: 0 }).quest, null);
});

test('صوت الإجابة الصحيحة يتسارع مع السلسلة', () => {
  assert.equal(comboRate(1), 1); assert.ok(comboRate(3) > comboRate(2)); assert.equal(comboRate(99), 1.35); assert.equal(comboRate(undefined), 1);
});

test('لون بشفافية للخلفيات الخفيفة', () => {
  assert.equal(tint('#2E8B57', '22'), '#2E8B5722');
  assert.equal(tint('rgba(1,2,3,1)', '22'), 'rgba(1,2,3,1)');
});
