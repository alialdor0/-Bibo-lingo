import test from 'node:test';
import assert from 'node:assert/strict';
import { getBooks } from '../data/books/index.js';
import { answerText, guideBlocks, guideHtml, guideQuestions } from '../utils/studyGuide.js';

const mth = () => getBooks('m2').find((b) => b.id === 'mth');

test('ملزمة الدرس: لكل درس رياضيات من 3 إلى 5 أسئلة وأجوبتها غير فارغة', () => {
  const b = mth();
  b.chapters.forEach((ch) => {
    const qs = guideQuestions(b.questions, ch);
    assert.ok(qs.length >= 3 && qs.length <= 5, `${ch.id}: ${qs.length}`);
    qs.forEach((q) => assert.ok(q.type === 'self' ? answerText(q) : answerText(q).length > 0, `${q.id}: جواب فارغ`));
  });
});

test('كتل الملزمة: العنوان ثم الملخص ثم الأسئلة، وتبدأ الأمثلة بـ «مثال:»', () => {
  const b = mth(); const ch = b.chapters.find((c) => c.id === 'c5-4');
  const blocks = guideBlocks(ch, b.questions);
  assert.deepEqual(blocks[0], ['h', ch.title]);
  assert.ok(blocks.some((x) => x[0] === 'h' && x[1] === 'أمثلة محلولة'));
  assert.ok(blocks.some((x) => x[0] === 'l' && /^مثال:/.test(x[1])));
  assert.ok(blocks.some((x) => x[0] === 'h' && x[1] === 'التعريفات'));
  assert.ok(blocks.some((x) => x[0] === 'h' && x[1] === 'أهم أسئلة الدرس مع أجوبتها'));
  assert.ok(blocks.some((x) => x[0] === 'n' && x[1].startsWith('🔎 كيف وصلنا')));
  assert.ok(blocks.every((x) => ['h', 'p', 'l', 'n'].includes(x[0]) && typeof x[1] === 'string' && x[1].trim()));
});

test('ملف الملزمة HTML صالح ولا يحوي رموزاً غير مهرّبة من نص السؤال', () => {
  const b = mth(); const ch = b.chapters.find((c) => c.id === 'c3-3');
  const html = guideHtml({ title: 'الرياضيات • ملزمة الدرس', chapters: [ch], questions: b.questions, date: '1/1/2027' });
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('ملزمة الدرس'));
  assert.ok(!/<\s*script/i.test(html));
  assert.ok(html.includes('(x + 3)') || html.includes('x²'), 'يحوي مادة الدرس');
});

test('جواب كل نوع سؤال', () => {
  assert.equal(answerText({ type: 'mcq', options: ['أ', 'ب'], answer: 1 }), 'ب');
  assert.equal(answerText({ type: 'tf', answer: true }), 'صحيحة');
  assert.equal(answerText({ type: 'tfx', answer: false, fix: 'س' }), 'خاطئة، والصواب: س');
  assert.equal(answerText({ type: 'assemble', answer: '13', answerText: '13' }), '13');
  assert.equal(answerText({ type: 'order', items: ['أ', 'ب'] }), '1) أ ← 2) ب');
  assert.equal(answerText({ type: 'match', pairs: [['س', 'ص']] }), 'س = ص');
});
