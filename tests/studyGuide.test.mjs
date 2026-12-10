import test from 'node:test';
import assert from 'node:assert/strict';
import { getBooks } from '../data/books/index.js';
import { answerText, bookGuideHtml, coverBlocks, guideBlocks, guideHtml, guidePages, guideQuestions } from '../utils/studyGuide.js';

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

test('الملزمة ورقة مراجعة مركّزة وليست نسخة من الملخص: خلاصة ذهبية بلا أهداف ولا «كيف أتذكر»', () => {
  const b = mth(); const ch = b.chapters.find((c) => c.id === 'c2-4');
  const heads = guideBlocks(ch, b.questions).filter((x) => x[0] === 'h').map((x) => x[1]);
  assert.ok(heads.includes('الخلاصة الذهبية') && heads.includes('أمثلة محلولة') && heads.includes('خطوات الحل') && heads.includes('أخطاء شائعة'));
  ['أهداف الدرس', 'كيف أتذكر؟', 'نصيحة للامتحان', 'القاعدة الأساسية'].forEach((h) => assert.ok(!heads.includes(h), h));
  assert.ok(heads.indexOf('الخلاصة الذهبية') < heads.indexOf('أمثلة محلولة') && heads.indexOf('أمثلة محلولة') < heads.indexOf('أهم أسئلة الدرس مع أجوبتها'));
});

test('ملزمة الكتاب: غلاف وفهرس بكل الدروس وصفحاتها ثم 38 درساً بالترتيب', () => {
  const b = mth();
  const cover = coverBlocks({ book: b, gradeName: 'الثاني المتوسط', chapters: b.chapters });
  assert.deepEqual(cover[0], ['h', 'ملزمة الرياضيات']);
  assert.ok(cover.some((x) => x[1] === 'الصف: الثاني المتوسط'));
  assert.ok(cover.some((x) => x[1] === 'الفصل الدراسي: الأول والثاني'));
  const items = cover.filter((x) => x[0] === 'l').map((x) => x[1]);
  assert.equal(items.length, 38);
  assert.ok(items.every((t) => /\(ص \d+–\d+\)$/.test(t)), 'كل بند في الفهرس يحمل مدى الصفحات');
  const pages = guidePages(b.chapters, b.questions, { book: b, gradeName: 'الثاني المتوسط', chapters: b.chapters });
  assert.equal(pages.length, 39); assert.equal(pages[0].label, 'الفهرس'); assert.equal(pages[1].label, b.chapters[0].title); assert.equal(pages[38].label, b.chapters[37].title);
  const html = bookGuideHtml({ book: b, gradeName: 'الثاني المتوسط', chapters: b.chapters, scopeLabel: 'الكتاب كاملاً', date: '1/1/2027' });
  assert.ok(html.startsWith('<!doctype html>') && html.includes('ملزمة الكتاب كاملاً') && html.includes('فهرس الدروس'));
});

test('ملزمة فصل دراسي واحد تضم دروسه فقط', () => {
  const b = mth(); const s2 = b.chapters.filter((c) => c.semester === 2);
  const cover = coverBlocks({ book: b, gradeName: 'ب', chapters: s2 });
  assert.equal(cover.filter((x) => x[0] === 'l').length, s2.length);
  assert.ok(cover.some((x) => x[1] === 'الفصل الدراسي: الثاني'));
});
