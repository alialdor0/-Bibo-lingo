import test from 'node:test';
import assert from 'node:assert/strict';
import { findByUser, loginState, userKey } from '../utils/profiles.js';

test('مفتاح الطالب يتجاهل الفروق الإملائية الشائعة', () => {
  const a = { name: 'أحمد  علي', school: 'مدرسة النور', section: 'أ' };
  const b = { name: 'احمد علي', school: 'مدرسه النور', section: 'ا' };
  assert.equal(userKey(a), userKey(b));
  assert.equal(userKey({ name: 'مُحَمَّد', school: 'م', section: 'ب' }), userKey({ name: 'محمد', school: 'م', section: 'ب' }));
  assert.equal(userKey({ name: 'علي', school: 'مدرسة ٥', section: 'ب' }), userKey({ name: 'علي', school: 'مدرسة 5', section: 'ب' }));
});

test('اسمان مختلفان لا يُدمجان', () => {
  assert.notEqual(userKey({ name: 'علي', school: 'م', section: 'أ' }), userKey({ name: 'علي', school: 'م', section: 'ب' }));
  assert.notEqual(userKey({ name: 'علي', school: 'م', section: 'أ' }), userKey({ name: 'عمر', school: 'م', section: 'أ' }));
});

test('الدخول بكتابة مختلفة قليلاً يعيد الملف نفسه ولا ينشئ ملفاً ثانياً', () => {
  let s = { activeId: null, profiles: {}, settings: {} };
  s = loginState(s, { name: 'أحمد علي', school: 'مدرسة النور', section: 'أ' });
  const id = s.activeId;
  s = { ...s, activeId: null };
  s = loginState(s, { name: 'احمد علي', school: 'مدرسه النور', section: 'أ' });
  assert.equal(s.activeId, id);
  assert.equal(Object.keys(s.profiles).length, 1);
  assert.ok(findByUser(s, { name: 'أحمد علي', school: 'مدرسة النور', section: 'أ' }));
});
