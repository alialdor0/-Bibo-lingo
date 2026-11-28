import test from 'node:test';
import assert from 'node:assert/strict';
import { examSummaryLine, heroOf, starsFor, starsLabel, starsText, streakCheer, streakOf, timerTone } from '../utils/examUi.js';

test('نجوم النتيجة', () => {
  assert.equal(starsFor(100), 3); assert.equal(starsFor(90), 3); assert.equal(starsFor(89), 2); assert.equal(starsFor(75), 2);
  assert.equal(starsFor(74), 1); assert.equal(starsFor(50), 1); assert.equal(starsFor(49), 0); assert.equal(starsFor(undefined), 0);
  assert.equal(starsText(2), '★★☆'); assert.equal(starsText(0), '☆☆☆');
  assert.equal(starsLabel(3), 'ثلاث نجوم من ثلاث'); assert.equal(starsLabel(2), 'نجمتان من ثلاث'); assert.equal(starsLabel(1), 'نجمة واحدة من ثلاث'); assert.equal(starsLabel(0), 'بلا نجوم بعد');
});

test('لون المؤقت: عادي ثم تنبيه ثم خطر', () => {
  assert.equal(timerTone(1500, 1800), 'ok');
  assert.equal(timerTone(450, 1800), 'warn');          // ربع الوقت
  assert.equal(timerTone(451, 1800), 'ok');
  assert.equal(timerTone(60, 1800), 'danger');
  assert.equal(timerTone(0, 1800), 'danger');
  assert.equal(timerTone(200, 0), 'ok');                // بلا مدة: لا تنبيه نسبي
});

test('سلسلة الإجابات الصحيحة المتتالية', () => {
  const qs = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
  const ck = { a: 'ok', b: 'ok', c: 'bad', d: 'ok', e: 'ok' };
  assert.equal(streakOf(qs, ck, 1), 2);
  assert.equal(streakOf(qs, ck, 2), 0);                 // الخطأ يكسر السلسلة
  assert.equal(streakOf(qs, ck, 4), 2);                 // d وe ثم يكسرها c
  assert.equal(streakOf(qs, { a: 'ok', b: 'ok', d: 'ok' }, 3), 1);   // سؤال لم يُتحقق منه (c) يكسرها
  assert.equal(streakOf(qs, ck, -1), 0);
  assert.equal(streakOf(qs, { a: 'ok', b: 'ok', c: 'ok', d: 'ok', e: 'ok' }, 99), 5);
  assert.match(streakCheer(3), /ثلاث/); assert.equal(streakCheer(4), ''); assert.match(streakCheer(10), /عشر/);
});

test('ملخص وبطاقة بيبو في شاشة الاختبارات', () => {
  assert.equal(examSummaryLine({ done: 3, total: 40, avg: 71 }), 'أنجزت 3 من 40 اختباراً، المعدل 71');
  assert.equal(examSummaryLine({ done: 0, total: 40, avg: 0 }), 'أنجزت 0 من 40 اختباراً');
  assert.equal(heroOf(null).state, 'welcome');
  assert.equal(heroOf({ weak: true, best: 40 }).state, 'encourage');
  assert.match(heroOf({ weak: true, best: 40 }).say, /40/);
  assert.equal(heroOf({ weak: false }).state, 'idea');
});
