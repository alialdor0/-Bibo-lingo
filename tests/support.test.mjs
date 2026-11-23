import test from 'node:test';
import assert from 'node:assert/strict';
import { supportMailto, supportReport } from '../utils/support.js';

test('تقرير الدعم يتضمن الإصدار والنظام والصف ولا يتضمن بيانات الطالب', () => {
  const t = supportReport({ version: '0.1.0', platform: 'android 15', gradeId: 'm2' });
  assert.match(t, /الإصدار: 0\.1\.0/);
  assert.match(t, /النظام: android 15/);
  assert.match(t, /الصف: m2/);
  assert.doesNotMatch(t, /اسم الطالب:/);
  assert.match(supportReport({}), /الإصدار: -/);
});

test('رابط البريد مرمّز بشكل صحيح', () => {
  const u = supportMailto('سطر 1\nسطر 2', 'help@example.com');
  assert.ok(u.startsWith('mailto:help@example.com?subject='));
  assert.ok(!u.includes('\n') && !u.includes(' '));
  assert.ok(decodeURIComponent(u.split('body=')[1]).includes('سطر 2'));
});
