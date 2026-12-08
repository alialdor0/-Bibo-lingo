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

test('كتاب الرياضيات للثاني المتوسط: معرّف قديم محفوظ وبنية كاملة', () => {
  const b = getBooks('m2').find((x) => x.id === 'mth');
  assert.ok(b);
  assert.equal(b.subject, 'الرياضيات'); assert.equal(b.chapters.length, 7);
  assert.equal(new Set(b.questions.map((q) => q.id)).size, b.questions.length);        // لا معرّفات مكررة
  assert.ok(b.questions.every((q) => /^mth-u\d+-\d+$/.test(q.id)), 'نمط المعرّفات');
  b.chapters.forEach((ch) => {
    assert.ok(ch.summary && ch.summary.intro && ch.summary.sections.length, ch.id);
    assert.ok(ch.lesson && ch.lesson.topics.length >= 5, `${ch.id}: دروس`);
    ch.lesson.topics.forEach((t) => { assert.ok(t.title && t.learn && t.idea && Array.isArray(t.steps) && t.steps.length, `${ch.id}/${t.n}`); });
    const [lo, hi] = ch.pages;
    assert.ok(b.questions.filter((q) => q.pageRef >= lo && q.pageRef <= hi).length >= 50, `${ch.id}: أسئلة الباب`);
  });
  assert.ok(b.questions.length >= 450);
});
