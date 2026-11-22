import test from 'node:test';
import assert from 'node:assert/strict';
import { FREE_TRIES, MAX_LOCK_MS, lockoutMs, lockRemainingMs, nextFail, pinHash } from '../utils/pin.js';

test('خمس محاولات حرة ثم تعليق يتضاعف حتى حد أقصى', () => {
  for (let i = 0; i < FREE_TRIES; i += 1) assert.equal(lockoutMs(i), 0);
  assert.equal(lockoutMs(5), 30000);
  assert.equal(lockoutMs(6), 60000);
  assert.equal(lockoutMs(7), 120000);
  assert.equal(lockoutMs(40), MAX_LOCK_MS);
});

test('المحاولة الخامسة الخاطئة تعلّق الفتح، والسادسة تضاعف المدة', () => {
  let st = null; const t = 1000;
  for (let i = 1; i <= 4; i += 1) { st = nextFail(st, t); assert.equal(lockRemainingMs(st, t), 0); }
  st = nextFail(st, t);
  assert.equal(st.n, 5); assert.equal(lockRemainingMs(st, t), 30000);
  assert.equal(lockRemainingMs(st, t + 30001), 0);
  st = nextFail(st, t + 40000);
  assert.equal(lockRemainingMs(st, t + 40000), 60000);
});

test('تغيير ساعة الجهاز لا يعلّق التطبيق أكثر من الحد الأقصى', () => {
  assert.equal(lockRemainingMs({ n: 9, until: 5e12 }, 1000), MAX_LOCK_MS);
  assert.equal(lockRemainingMs(null, 1000), 0);
});

test('التجزئة ثابتة وتختلف باختلاف الرقم', () => {
  assert.equal(pinHash('app', '1234'), pinHash('app', '1234'));
  assert.notEqual(pinHash('app', '1234'), pinHash('app', '1235'));
});
