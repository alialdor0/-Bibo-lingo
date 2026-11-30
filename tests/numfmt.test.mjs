import test from 'node:test';
import assert from 'node:assert/strict';
import { LRI, PDI, fixNumbers, groupDigits, isPlainNumber, stripIsolates } from '../utils/numfmt.js';

test('الأعداد المجمَّعة بمسافات تُحصَّن من الانعكاس داخل النص العربي', () => {
  assert.equal(fixNumbers('7 000 000 000'), `${LRI}7 000 000 000${PDI}`);
  assert.equal(fixNumbers('العدد 3 400 000 000 كبير'), `العدد ${LRI}3 400 000 000${PDI} كبير`);
  assert.equal(fixNumbers('من 1 000 إلى 2 500 000'), `من ${LRI}1 000${PDI} إلى ${LRI}2 500 000${PDI}`);
  assert.equal(fixNumbers('١ ٠٠٠ ٠٠٠'), `${LRI}١ ٠٠٠ ٠٠٠${PDI}`);                 // أرقام هندية
  assert.equal(fixNumbers('1\u00A0000\u00A0000'), `${LRI}1\u00A0000\u00A0000${PDI}`);  // مسافة غير قابلة للكسر
});

test('لا يمس ما ليس عدداً مجمَّعاً', () => {
  ['1948', '1,000,000,000', '73', 'سنة 2024 و2025', '12 345', 'ab', '', '5 كتب', '2024 2025'].forEach((x) => {
    const y = fixNumbers(x);
    if (x === '12 345') assert.equal(y, `${LRI}12 345${PDI}`);                       // مجموعة صحيحة: 12 ثم 345
    else assert.equal(y, x, x);
  });
  assert.equal(fixNumbers(undefined), undefined); assert.equal(fixNumbers(5), 5);
  assert.equal(stripIsolates(fixNumbers('7 000 000 000')), '7 000 000 000');
});

test('تجميع الأعداد الكبيرة كما في الكتاب', () => {
  assert.equal(groupDigits('1000000000'), '1 000 000 000');
  assert.equal(groupDigits('7400000000'), '7 400 000 000');
  assert.equal(groupDigits('١٠٠٠٠٠'), '100 000');
  assert.equal(groupDigits('1948'), '1948');                    // سنة: لا تجميع
  assert.equal(groupDigits('73'), '73');
  assert.equal(groupDigits('12345'), '12 345');
  assert.equal(groupDigits('3.14159'), '3.14159');
  assert.equal(groupDigits('1234567.5'), '1 234 567.5');
  assert.equal(groupDigits('-1000000'), '-1 000 000');
  assert.equal(groupDigits('1000000000', ','), '1,000,000,000');
  assert.equal(groupDigits('كلمة'), 'كلمة');
  assert.equal(isPlainNumber('7000'), true); assert.equal(isPlainNumber('7 000'), false);
});
