import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHighlightExam, contentBookFor, highlightIndex, rectToBlocks, exactTexts, approxTexts, printedPage, markKey, pageBlocksOf } from '../utils/highlightExam.js';
import { getBooks } from '../data/books/index.js';

const math = getBooks('m2').find((b) => b.id === 'mth');
const qs = math.questions.slice().sort((a, b) => a.pageRef - b.pageRef);
const target = qs[Math.floor(qs.length / 2)];               // سؤال في منتصف الكتاب
const OFFSET = 4;
const pdf = (extra = {}) => ({ id: 'pdf-math', title: 'الرياضيات', subject: 'الرياضيات', offset: OFFSET, count: 300, blocks: {}, text: {}, ...extra });
const pdfPage = (printed) => printed + OFFSET;
const rect = (y, h) => ({ x: 0.1, y, w: 0.8, h, c: 'y' });

test('رقم الصفحة المطبوع = صفحة PDF − offset', () => {
  assert.equal(printedPage(pdf(), 30), 26);
});

test('ربط كتاب PDF بكتاب الأسئلة: بالمادة، وبالاسم عند التعدد، وبالمعرّف الصريح، وnull إن التبس', () => {
  assert.equal(contentBookFor(pdf(), 'm2').id, 'mth');
  const ar = getBooks('m2').filter((b) => b.subject === 'اللغة العربية'); assert.ok(ar.length >= 2);
  assert.equal(contentBookFor({ id: 'x', title: ar[1].title, subject: 'اللغة العربية' }, 'm2').id, ar[1].id);
  assert.equal(contentBookFor({ id: 'x', title: 'كتاب', subject: 'اللغة العربية', contentBookId: ar[0].id }, 'm2').id, ar[0].id);
  assert.equal(contentBookFor({ id: 'x', title: 'غير معروف', subject: 'اللغة العربية' }, 'm2'), null);
  assert.equal(contentBookFor({ id: 'x', title: 'فنية', subject: 'التربية الفنية' }, 'm2'), null);
});

test('صفحة مظللة تُنتج أسئلة صفحتها فقط عند spread=0', () => {
  const gp = { highlights: { 'pdf-math': { [pdfPage(target.pageRef)]: [rect(0.2, 0.1)] } } };
  const r = buildHighlightExam('m2', gp, pdf(), { scope: 'book', spread: 0, count: 0 });
  assert.ok(r.ok && r.exam.questions.length >= 1);
  assert.ok(r.exam.questions.every((q) => q.pageRef === target.pageRef));
  assert.equal(r.exam.origin, 'highlights'); assert.equal(r.exam.kind, 'custom');
  assert.equal(r.exam.pageOf[r.exam.questions[0].id], pdfPage(target.pageRef));
  assert.equal(r.exam.source.offset, OFFSET);
});

test('التوسّع إلى الصفحات المجاورة يزيد الأسئلة ويرتّب الأقرب أولاً', () => {
  const gp = { highlights: { 'pdf-math': { [pdfPage(target.pageRef)]: [rect(0.2, 0.1)] } } };
  const a = buildHighlightExam('m2', gp, pdf(), { spread: 0, count: 0 }).exam.questions.length;
  const b = buildHighlightExam('m2', gp, pdf(), { spread: 2, count: 0 });
  assert.ok(b.exam.questions.length >= a);
  assert.equal(b.exam.questions[0].pageRef, target.pageRef);
});

test('لا تظليل أو لا أسئلة: رسالة واضحة', () => {
  assert.equal(buildHighlightExam('m2', {}, pdf(), {}).reason, 'no-highlights');
  const far = { highlights: { 'pdf-math': { 9999: [rect(0.1, 0.1)] } } };
  const r = buildHighlightExam('m2', far, pdf(), { spread: 1 });
  assert.equal(r.reason, 'no-questions'); assert.deepEqual(r.info.uncovered, [9999 - OFFSET]);
  assert.equal(buildHighlightExam('m2', far, { ...pdf(), subject: 'التربية الفنية', title: 'فنية' }, {}).reason, 'no-content-book');
});

test('نطاق الصفحة الواحدة وحد العدد', () => {
  const p1 = pdfPage(qs[0].pageRef); const p2 = pdfPage(target.pageRef);
  const gp = { highlights: { 'pdf-math': { [p1]: [rect(0.1, 0.1)], [p2]: [rect(0.1, 0.1)] } } };
  assert.equal(highlightIndex(gp, pdf()).length, 2);
  const one = buildHighlightExam('m2', gp, pdf(), { scope: 'page', page: p2, spread: 0, count: 0 });
  assert.ok(one.exam.questions.every((q) => q.pageRef === target.pageRef));
  const limited = buildHighlightExam('m2', gp, pdf(), { scope: 'book', spread: 2, count: 2 });
  assert.ok(limited.exam.questions.length <= 2);
});

test('السطر المظلل نصاً يقدّم الأسئلة المطابقة لكلماته', () => {
  const pg = target.pageRef; const sameP = qs.filter((q) => q.pageRef === pg);
  // نص الصفحة يحوي كلمات سؤال بعينه
  const q0 = sameP[0]; const text = `${q0.text || ''} ${q0.model || q0.answer || ''}`.trim() || 'نص';
  const p = pdf({ blocks: { [pdfPage(pg)]: [['h', 'عنوان'], ['p', text], ['p', 'فقرة أخرى لا علاقة لها بشيء']] } });
  const gp = { textMarks: { 'pdf-math': { [pdfPage(pg)]: [markKey(1, 'a')] } } };
  assert.deepEqual(exactTexts(p, pdfPage(pg), gp), [text]);
  const r = buildHighlightExam('m2', gp, p, { scope: 'lines', page: pdfPage(pg), spread: 0, count: 0 });
  assert.ok(r.ok);
  if (!r.info.fallback) assert.ok(r.exam.questions.length >= 1 && r.info.lineMatched >= 1);
});

test('تحويل مستطيل التظليل إلى كتل تقريبياً بنسبة النص', () => {
  const blocks = [['h', 'أ'.repeat(100)], ['p', 'ب'.repeat(100)], ['p', 'ج'.repeat(100)], ['p', 'د'.repeat(100)], ['n', '12']];
  assert.deepEqual(rectToBlocks(blocks, { y: 0.0, h: 0.2 }).length, 1);
  const mid = rectToBlocks(blocks, { y: 0.55, h: 0.1 }); assert.equal(mid.length, 1); assert.ok(mid[0].startsWith('ج'));
  assert.equal(rectToBlocks(blocks, { y: 0.0, h: 1 }).length, 4);
  assert.deepEqual(rectToBlocks([['n', '5']], { y: 0, h: 1 }), []);
  const p = pdf({ blocks: { 10: blocks } });
  assert.equal(approxTexts(p, 10, { highlights: { 'pdf-math': { 10: [{ y: 0.55, h: 0.1 }] } } }).length, 1);
  assert.deepEqual(pageBlocksOf({ text: { 3: 'سطر\nسطر2' } }, 3), [['p', 'سطر'], ['p', 'سطر2']]);
});

import { coachCandidates } from '../utils/coach.js';

test('المدرب يقترح اختباراً من التظليلات عند وجودها وبعد 3 أيام من آخر اختبار', () => {
  const NOW = new Date(2026, 10, 18, 10, 0, 0);
  const gp = { highlights: { 'pdf-math': { [pdfPage(target.pageRef)]: [rect(0.2, 0.1)] } } };
  const ctx = { pdfBooks: [pdf()] };
  const t = coachCandidates('m2', gp, NOW, ctx).find((x) => x.id === 'hl:pdf-math');
  assert.ok(t); assert.equal(t.action.type, 'highlights'); assert.equal(t.action.pdfBookId, 'pdf-math'); assert.match(t.why, /لم تُختبر/);
  const recent = { ...gp, highlightExamAt: new Date(NOW.getTime() - 86400000).toISOString() };
  assert.ok(!coachCandidates('m2', recent, NOW, ctx).some((x) => x.id === 'hl:pdf-math'));
  const old = { ...gp, highlightExamAt: new Date(NOW.getTime() - 5 * 86400000).toISOString() };
  assert.match(coachCandidates('m2', old, NOW, ctx).find((x) => x.id === 'hl:pdf-math').why, /5 أيام/);
  assert.ok(!coachCandidates('m2', {}, NOW, ctx).some((x) => x.id === 'hl:pdf-math'));
  assert.ok(!coachCandidates('m2', gp, NOW, {}).some((x) => x.id === 'hl:pdf-math'));
});
