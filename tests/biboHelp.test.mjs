import test from 'node:test';
import assert from 'node:assert/strict';
import { eliminatedFor, helpIntro, helpLines, helpPenaltyPct, helpSteps, letterHint } from '../utils/biboHelp.js';
import { BIBO_HELP, contextOf, helpSpeech, phraseFor } from '../utils/biboSays.js';
import { gradeExam } from '../utils/exam.js';
import { assistSummary } from '../utils/hints.js';

const mcq = { id: 'q1', type: 'mcq', text: 'س', options: ['أ', 'ب', 'ج', 'د'], answer: 2, pageRef: 12 };
const fill = { id: 'q2', type: 'fill', text: 'ص', answer: 'الماء', pageRef: 3 };
const tf = { id: 'q3', type: 'tf', text: 'ع', answer: true };

test('خطوات المساعدة بحسب نوع السؤال', () => {
  assert.deepEqual(helpSteps(mcq).map((s) => s.kind), ['where', 'eliminate', 'eliminate']);
  assert.deepEqual(helpSteps(fill).map((s) => s.kind), ['where', 'letter']);
  assert.deepEqual(helpSteps(tf), []);                       // بلا pageRef لا توجد خطوة
  assert.deepEqual(helpSteps({ type: 'self' }), []);         // الكتابي له تلميحاته الخاصة
  assert.equal(helpSteps({ ...mcq, options: ['أ', 'ب'] }).filter((s) => s.kind === 'eliminate').length, 0);
});

test('الاستبعاد لا يمس الإجابة الصحيحة ويبقي خيارين على الأقل', () => {
  assert.deepEqual(eliminatedFor(mcq, 0), []);
  assert.deepEqual(eliminatedFor(mcq, 1), []);               // الخطوة الأولى هي «أين أبحث»
  assert.deepEqual(eliminatedFor(mcq, 2), [0]);
  assert.deepEqual(eliminatedFor(mcq, 3), [0, 1]);
  assert.ok(!eliminatedFor(mcq, 9).includes(mcq.answer));
  assert.deepEqual(eliminatedFor({ ...mcq, answer: 0 }, 3), [1, 2]);
});

test('أسطر بيبو', () => {
  const l = helpLines(mcq, 3, { chapter: 'الباب الأول' });
  assert.match(l[0], /صفحة 12.*الباب الأول/);
  assert.match(l[1], /بقي 3 خيارات/);
  assert.match(l[2], /بقي 2 خيارات/);
  assert.match(helpLines(fill, 2)[1], /بحرف «ا».*5 حروف/);
  assert.deepEqual(letterHint('عبد الله'), { first: 'ع', len: 7 });
  assert.match(helpIntro(helpSteps(mcq)), /10٪/);
  assert.match(helpIntro([]), /لا توجد مساعدة/);
});

test('خصم المساعدة بالنسبة المئوية', () => {
  assert.equal(helpPenaltyPct(0), 0); assert.equal(helpPenaltyPct(3), 30); assert.equal(helpPenaltyPct(9), 50);
});

test('درجة الاختبار تتأثر بمساعدات بيبو المخزّنة مع الإجابات', () => {
  const exam = { questions: [mcq, fill] };
  const answers = { q1: 2, q2: 'الماء' };
  assert.equal(gradeExam(exam, answers).percent, 100);
  const helped = gradeExam(exam, { ...answers, __helps: { q1: 2 } });
  assert.equal(helped.percent, 90);                          // السؤال الأول 0.8 والثاني 1 من سؤالين
  assert.equal(gradeExam(exam, { ...answers, __helps: { q1: 9, q2: 9 } }).percent, 50);
  assert.equal(gradeExam(exam, { q1: 0, q2: 'x', __helps: { q1: 2 } }).percent, 0);
});

test('ملخص الاستعانة يضم مساعدات بيبو', () => {
  const details = [{ q: mcq }, { q: fill }, { q: tf }];
  assert.deepEqual(assistSummary(details, { __helps: { q1: 2, q2: 1 } }), { questions: 2, hints: 3, filled: 0 });
  assert.deepEqual(assistSummary(details, {}), { questions: 0, hints: 0, filled: 0 });
});

test('سياق الشاشة وكل سياق له محتوى كامل', () => {
  assert.equal(contextOf({ tab: 'home' }), 'home');
  assert.equal(contextOf({ tab: 'home', sub: 'errors' }), 'errors');
  assert.equal(contextOf({ tab: 'exams' }), 'exams');
  assert.equal(contextOf({ tab: 'home', run: {} }), 'exam');
  assert.equal(contextOf({ tab: 'home', pending: {} }), 'examPick');
  assert.equal(contextOf({ tab: 'library', summary: {} }), 'reader');
  assert.equal(contextOf({}), 'home');
  for (const [k, h] of Object.entries(BIBO_HELP)) {
    assert.ok(h.title && h.intro && h.state, k);
    assert.ok(Array.isArray(h.tips) && Array.isArray(h.actions), k);
    h.actions.forEach((a) => assert.match(a.key, /^(tab|sub):[a-z]+$/, k));
  }
  assert.match(helpSpeech(BIBO_HELP.home), /صفحتك الرئيسية/);
});

test('عبارة التشجيع ثابتة للسؤال نفسه', () => {
  assert.equal(phraseFor('ok', 'q1'), phraseFor('ok', 'q1'));
  assert.ok(phraseFor('bad', 'q9').length > 5);
});
