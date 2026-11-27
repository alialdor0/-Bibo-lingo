import test from 'node:test';
import assert from 'node:assert/strict';
import { toLegacyBook, toLegacyQuestion, lessonSummary } from '../utils/v2adapter.js';
import { P5_AR_V2 } from '../data/books/v2/p5-arabic.v2.js';
import { gradeQuestion } from '../utils/exam.js';
import { helpSteps } from '../utils/biboHelp.js';

const { book, summaries } = toLegacyBook(P5_AR_V2);
const str = (x) => typeof x === 'string' && x.trim().length > 0;

test('البنية: 4 حلقات و11 درساً و224 سؤالاً بلا فقد', () => {
  assert.equal(book.modules.length, 4);
  assert.equal(book.chapters.length, 11);
  assert.equal(book.questions.length, 224);
  assert.deepEqual(book.modules.map((m) => m.chapterIds.length), [3, 3, 3, 2]);
  assert.equal(new Set(book.questions.map((q) => q.id)).size, 224);
});

test('كل سؤال يطابق قواعد الصيغة القديمة (نوع، إجابة، pageRef داخل باب)', () => {
  const TYPES = ['mcq', 'tf', 'tfx', 'fill', 'order', 'match', 'self'];
  for (const q of book.questions) {
    assert.ok(TYPES.includes(q.type), q.id);
    assert.ok(str(q.text), q.id);
    assert.ok(book.chapters.some((c) => q.pageRef >= c.pages[0] && q.pageRef <= c.pages[1]), `${q.id} pageRef`);
    if (q.type === 'mcq') { assert.ok(q.answer >= 0 && q.answer < q.options.length, q.id); assert.equal(new Set(q.options).size, q.options.length); }
    if (q.type === 'tfx') { assert.equal(q.answer, false); assert.ok(str(q.fix)); }
    if (q.type === 'tf') assert.equal(typeof q.answer, 'boolean');
    if (q.type === 'fill') assert.ok(str(q.answer));
    if (q.type === 'order') assert.ok(q.items.length >= 2);
    if (q.type === 'match') assert.ok(q.pairs.length >= 2 && q.pairs.every((p) => p.length === 2));
    if (q.type === 'self') assert.ok(str(q.model) && q.written === true);
  }
});

test('التصحيح يعمل على الأسئلة المحوّلة: الإجابة الصحيحة تنال الدرجة الكاملة', () => {
  const mcq = book.questions.find((q) => q.type === 'mcq');
  assert.equal(gradeQuestion(mcq, mcq.answer), 1);
  assert.equal(gradeQuestion(mcq, (mcq.answer + 1) % mcq.options.length), 0);
  const fill = book.questions.find((q) => q.type === 'fill');
  assert.equal(gradeQuestion(fill, fill.answer), 1);
  const order = book.questions.find((q) => q.type === 'order');
  assert.equal(gradeQuestion(order, order.items.map((_, i) => i)), 1);
  const tf = book.questions.find((q) => q.type === 'tf');
  assert.equal(gradeQuestion(tf, tf.answer), 1);
});

test('صح وخطأ: العبارة الأصلية تُستعاد دون غلاف السؤال', () => {
  const t = book.questions.filter((q) => q.type === 'tf' || q.type === 'tfx');
  assert.ok(t.length > 30);
  assert.ok(t.every((q) => !q.text.startsWith('الجملة الآتية')));
});

test('التلميحات: لكل سؤال اختيار تلميح قاعدة وتلميح أخير، وتدخل خطوات بيبو', () => {
  const mcq = book.questions.find((q) => q.type === 'mcq');
  assert.ok(str(mcq.hints[0]) && str(mcq.lastHint));
  const kinds = helpSteps(mcq).map((s) => s.kind);
  assert.equal(kinds[0], 'where'); assert.equal(kinds[1], 'hint'); assert.equal(kinds[kinds.length - 1], 'hint');
  assert.ok(kinds.includes('eliminate'));
  assert.ok(book.questions.filter((q) => q.type === 'mcq').every((q) => q.options.length < 3 || helpSteps(q).some((s) => s.kind === 'eliminate')));
  const self = book.questions.find((q) => q.type === 'self');
  assert.deepEqual(helpSteps(self), []);   // الكتابي له تلميحاته الخاصة
});

test('الملخصات: كل باب فيه نبذة وخطوات وأمثلة محلولة وغير محلولة وتعريفات، وأقسامه غير فارغة', () => {
  for (const c of book.chapters) {
    const s = summaries[c.id];
    assert.equal(c.summary, s);
    assert.ok(str(s.intro));
    assert.ok(s.sections.length >= 9, c.id);
    assert.ok(s.sections.every((x) => str(x.h) && str(x.body)), c.id);
    assert.ok(s.sections.some((x) => x.h.startsWith('مثال محلول')) && s.sections.some((x) => x.h.startsWith('جرّب بنفسك')));
    assert.ok(s.definitions.length >= 1 && s.definitions.every((d) => str(d.term) && str(d.def)));
  }
});

test('الحلقات: الاختبار الشامل يغطي أسئلة دروسه فقط ونسبة النجاح 75', () => {
  for (const m of book.modules) {
    assert.equal(m.exam.passPercent, 75);
    const pages = m.chapterIds.map((id) => book.chapters.find((c) => c.id === id).pages);
    for (const id of m.exam.questionIds) {
      const q = book.questions.find((x) => x.id === id);
      assert.ok(pages.some(([a, b]) => q.pageRef >= a && q.pageRef <= b), `${id} خارج دروس الحلقة`);
    }
  }
  assert.equal(book.modules[3].exam.questionIds.length, 8);
});

test('نوع غير معروف يرفع خطأً واضحاً', () => {
  assert.throws(() => toLegacyQuestion({ question_id: 'x', question_type: 'zzz', book_page_ref: 1 }), /غير معروف/);
});

test('lessonSummary: لا يكشف حل المثال غير المحلول قبل التلميحات', () => {
  const l = P5_AR_V2.subjects[0].modules[0].lessons[0];
  const body = lessonSummary(l).sections.find((x) => x.h === 'جرّب بنفسك 1').body;
  assert.ok(body.indexOf('تلميحات') < body.indexOf('الحل:'));
});
