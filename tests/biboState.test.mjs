import test from 'node:test';
import assert from 'node:assert/strict';
import { BIBO_LABELS_AR, biboLabel, biboStateForHome, biboStateForPercent } from '../utils/biboState.js';

test('حالة بيبو بعد الاختبار بحسب النتيجة', () => {
  assert.equal(biboStateForPercent(100), 'celebrate');
  assert.equal(biboStateForPercent(75), 'celebrate');
  assert.equal(biboStateForPercent(74), 'idea');
  assert.equal(biboStateForPercent(50), 'idea');
  assert.equal(biboStateForPercent(49), 'encourage');
  assert.equal(biboStateForPercent(0), 'encourage');
  assert.equal(biboStateForPercent(undefined), 'encourage');
});

test('الرئيسية: احتفال عند إنجاز الهدف وإلا ترحيب', () => {
  assert.equal(biboStateForHome({ pct: 100 }), 'celebrate');
  assert.equal(biboStateForHome({ pct: 40 }), 'welcome');
  assert.equal(biboStateForHome({}), 'welcome');
});

test('وصف بيبو لقارئ الشاشة', () => {
  assert.equal(biboLabel('celebrate'), 'بيبو، احتفال');
  assert.equal(biboLabel('غير معروف'), 'بيبو، ترحيب');
  assert.equal(Object.keys(BIBO_LABELS_AR).length, 7);
});
