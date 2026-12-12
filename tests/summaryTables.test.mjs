import test from 'node:test';
import assert from 'node:assert/strict';
import { getBooks } from '../data/books/index.js';

// قوانين الملخص وجداوله (components/SummaryTables.js): الشكل الذي يعرضه التطبيق دون أن يتعطل أو يعرض خلية فارغة
const chapters = () => ['m2', 'p5'].flatMap((g) => getBooks(g).flatMap((b) => (b.chapters || []).map((ch) => ({ b, ch, s: ch.summary || {} }))));

test('قوانين الملخص: اسم وصيغة نصيان', () => {
  let n = 0;
  chapters().forEach(({ b, ch, s }) => {
    if (s.formulas === undefined) return;
    assert.ok(Array.isArray(s.formulas), `${b.id}/${ch.id}`);
    s.formulas.forEach((f, i) => { n += 1; assert.ok(f && typeof f.name === 'string' && f.name.trim() && typeof f.formula === 'string' && f.formula.trim(), `${b.id}/${ch.id} قانون ${i}`); });
  });
  assert.ok(n >= 30, `formulas=${n}`);
});

test('جداول الملخص: عناوين وصفوف بعدد خلايا واحد ولا خلية فارغة', () => {
  let n = 0;
  chapters().forEach(({ b, ch, s }) => {
    if (s.tables === undefined) return;
    assert.ok(Array.isArray(s.tables), `${b.id}/${ch.id}`);
    s.tables.forEach((t, i) => {
      n += 1; const at = `${b.id}/${ch.id} جدول ${i}`;
      assert.ok(Array.isArray(t.headers) && t.headers.length >= 2, `${at}: عناوين`);
      assert.ok(Array.isArray(t.rows) && t.rows.length >= 1, `${at}: صفوف`);
      t.rows.forEach((r, k) => { assert.equal(r.length, t.headers.length, `${at} صف ${k}`); r.forEach((c) => assert.ok(c !== '' && c != null, `${at} صف ${k}: خلية فارغة`)); });
    });
  });
  assert.ok(n >= 25, `tables=${n}`);
});

test('كتاب الرياضيات للثاني المتوسط: بنية الدروس (درس = باب) وأسئلة بمعرّفات فريدة', () => {
  const b = getBooks('m2').find((x) => x.id === 'mth');
  assert.ok(b);
  assert.equal(b.subject, 'الرياضيات'); assert.equal(b.chapters.length, 38);
  assert.equal(new Set(b.questions.map((q) => q.id)).size, b.questions.length);        // لا معرّفات مكررة
  assert.ok(b.questions.every((q) => /^mth-(u\d+-\d+|c\d-\d-p\d{2})$/.test(q.id)), 'نمط المعرّفات');
  assert.ok(b.questions.length >= 550);
  let prevEnd = 0;
  b.chapters.forEach((ch) => {
    assert.ok(/^c\d-\d$/.test(ch.id), ch.id);
    assert.ok(ch.summary && ch.summary.intro && ch.summary.sections.length, ch.id);
    assert.ok(ch.summary.sections.some((x) => /مثال:/.test(x.body)), `${ch.id}: جملة «مثال:» في الملخص`);
    assert.ok(ch.lesson && ch.lesson.topics.length === 1, `${ch.id}: درس واحد`);
    ch.lesson.topics.forEach((t) => { assert.ok(t.title && t.learn && t.idea && Array.isArray(t.steps) && t.steps.length, ch.id); });
    assert.ok(/\(ص \d+–\d+\)$/.test(ch.title), `${ch.id}: مدى الصفحات في العنوان`);
    const [lo, hi] = ch.pages;
    assert.ok(hi - lo + 1 <= 5, `${ch.id}: الدرس لا يتجاوز 5 صفحات`);
    assert.ok(lo > prevEnd, `${ch.id}: نطاقات الصفحات لا تتداخل`); prevEnd = hi;
    const qs = b.questions.filter((q) => q.pageRef >= lo && q.pageRef <= hi);
    assert.ok(qs.length >= 10 && qs.length <= 22, `${ch.id}: عدد أسئلة الدرس ${qs.length}`);
    assert.ok(qs.some((q) => ['fill', 'assemble'].includes(q.type)) && qs.some((q) => q.type === 'self'), `${ch.id}: إكمال وكتابي`);
    assert.ok(qs.filter((q) => ['order', 'match'].includes(q.type)).length >= (ch.planStatus ? 2 : 1), `${ch.id}: ترتيب/وصل`);
    const g = qs.filter((q) => q.inGuide).length; assert.ok(g >= 3 && g <= 5, `${ch.id}: أسئلة الملزمة ${g}`);
    assert.ok(Array.isArray(ch.prerequisites) && Array.isArray(ch.nextLessons) && ch.tools.length && ch.mastery && ch.session, `${ch.id}: حقول سلسلة التعلم`);
  });
  const GENERIC = /^اقرأ السؤال جيداً|^اقرأ العبارة ثم|^انتبه لخطأ|^اكتب إجابتك|^اكتب الحل/;
  b.questions.forEach((q) => { assert.ok(q.task && !GENERIC.test(q.task), `${q.id}: المطلوب خاص بالسؤال`); assert.ok(/📖 مكان الإجابة في الكتاب: صفحة \d+\./.test(q.why), `${q.id}: why`); assert.ok(/🔎 كيف وصلنا/.test(q.why), `${q.id}: كيف وصلنا`); });
});

test('رياضيات الثاني المتوسط: معرّفات أسئلة الفصول 2–7 ثابتة (سجل الطلاب)', () => {
  const b = getBooks('m2').find((x) => x.id === 'mth');
  const byId = Object.fromEntries(b.questions.map((q) => [q.id, q]));
  assert.equal(byId['mth-u7-1'].pageRef, 148);
  assert.equal(b.questions.filter((q) => q.id.startsWith('mth-u2-')).length, 90);
  assert.equal(b.questions.filter((q) => q.id.startsWith('mth-u3-')).length, 89);
  assert.ok(!b.questions.some((q) => q.id.startsWith('mth-u1-')), 'أسئلة الفصل 1 القديمة حُذفت وعُوّضت بأسئلة مؤلَّفة');
});
