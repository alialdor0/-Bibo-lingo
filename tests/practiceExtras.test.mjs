import test from 'node:test';
import assert from 'node:assert/strict';
import { CONF_KEYS, compactConfidence, confNote, confidenceLines, summarizeConfidence } from '../utils/confidence.js';
import { confettiSpec, shouldCelebrate } from '../utils/celebrate.js';
import { buildMixed, interleaveQuestions } from '../utils/build.js';
import { gradeExam } from '../utils/exam.js';
import { getBooks } from '../data/books/index.js';

const d = (id, fraction) => ({ q: { id }, fraction });

test('تقدير الثقة: التخمين الموفق والتأكد الخاطئ والثقة المناسبة', () => {
  const conf = { a: 'sure', b: 'sure', c: 'guess', d: 'guess', e: 'think', f: undefined };
  const s = summarizeConfidence([d('a', 1), d('b', 0), d('c', 1), d('d', 0), d('e', 1), d('f', 1)], conf);
  assert.equal(s.rated, 5);                                    // f بلا تقدير
  assert.deepEqual(s.lucky, ['c']); assert.deepEqual(s.over, ['b']);
  assert.equal(s.calibrated, 2);                               // a (متأكد وصواب) و d (خمّن وأخطأ)
  assert.equal(s.sure, 2); assert.equal(s.guess, 2); assert.equal(s.think, 1);
  assert.equal(summarizeConfidence([d('a', 1)], {}), null);
  assert.equal(summarizeConfidence([], null), null);
  assert.equal(summarizeConfidence(null, null), null);
  assert.equal(summarizeConfidence([d('a', 0.5)], { a: 'sure' }).over.length, 1);   // نصف درجة ليست صواباً
  assert.deepEqual(compactConfidence(s), { rated: 5, calibrated: 2, lucky: 1, over: 1 });
  assert.equal(compactConfidence(null), null);
  assert.deepEqual(CONF_KEYS, ['sure', 'think', 'guess']);
});

test('أسطر الثقة تعمل مع الملخص الكامل والمضغوط ومع الاسم', () => {
  const s = summarizeConfidence([d('a', 1), d('b', 0), d('c', 1), d('d', 0)], { a: 'sure', b: 'sure', c: 'guess', d: 'guess' });
  const full = confidenceLines(s, ' يا علي'); const small = confidenceLines(compactConfidence(s), ' يا علي');
  assert.deepEqual(full, small);
  assert.equal(full.length, 3);
  assert.match(full[0], /أخطأت في سؤال واحد وأنت متأكد يا علي/);
  assert.match(full[1], /أصبت في سؤال واحد وأنت تخمّن/);
  assert.match(full[2], /2 من 4/);
  assert.deepEqual(confidenceLines(null), []);
  assert.deepEqual(confidenceLines({ rated: 2, calibrated: 2, over: 0, lucky: 0 }), []);   // أقل من 3 ولا ملاحظات
  assert.match(confidenceLines({ rated: 3, calibrated: 1, over: 2, lucky: 0 })[0], /سؤالين/);
  assert.match(confidenceLines({ rated: 14, calibrated: 1, over: 12, lucky: 0 })[0], /12 سؤالاً/);
});

test('تعليق السؤال الواحد', () => {
  assert.match(confNote('sure', false), /متأكداً وأخطأت/);
  assert.match(confNote('guess', true), /وأنت تخمّن/);
  assert.equal(confNote('sure', true), null); assert.equal(confNote('guess', false), null);
  assert.equal(confNote('think', true), null); assert.equal(confNote(null, false), null);
});

test('الثقة مع تصحيح الاختبار الحقيقي (details من gradeExam)', () => {
  const exam = { questions: [{ id: 'x', type: 'tf', answer: true }, { id: 'y', type: 'tf', answer: false }] };
  const r = gradeExam(exam, { x: true, y: true, __conf: { x: 'guess', y: 'sure' } });
  const s = summarizeConfidence(r.details, { x: 'guess', y: 'sure' });
  assert.deepEqual([s.lucky, s.over], [['x'], ['y']]);
  assert.equal(r.percent, 50);                                   // الثقة لا تغيّر الدرجة
});

test('قصاصات الاحتفال: حتمية وضمن حدودها', () => {
  const a = confettiSpec(16, 7); const b = confettiSpec(16, 7); const c = confettiSpec(16, 8);
  assert.deepEqual(a, b); assert.notDeepEqual(a, c); assert.equal(a.length, 16);
  a.forEach((s) => { assert.ok(s.x >= 0 && s.x <= 1 && s.size >= 18 && s.size <= 32 && s.delay <= 900 && s.duration >= 2200 && s.duration <= 3600 && Math.abs(s.drift) <= 45 && Math.abs(s.spin) <= 360); assert.ok(s.emoji); });
  assert.equal(confettiSpec(0, 1).length, 0);
  assert.equal(confettiSpec(3, 0).length, 3); assert.equal(confettiSpec(3, -5).length, 3);
  assert.ok(new Set(confettiSpec(30, 3).map((s) => s.emoji)).size >= 3);
  assert.equal(shouldCelebrate(80), true); assert.equal(shouldCelebrate(79), false); assert.equal(shouldCelebrate(100), true); assert.equal(shouldCelebrate(undefined), false);
});

test('التناوب بين الأبواب', () => {
  const g = { a: [1, 2, 3], b: [4, 5], c: [6] };
  assert.deepEqual(interleaveQuestions(g, 10, (k) => k), [1, 4, 6, 2, 5, 3]);   // سؤال من كل باب في كل دورة
  assert.deepEqual(interleaveQuestions(g, 4, (k) => k), [1, 4, 6, 2]);
  assert.deepEqual(interleaveQuestions({}, 5), []);
  assert.deepEqual(interleaveQuestions({ a: [1] }, 0), []);
  assert.equal(new Set(interleaveQuestions(g, 10)).size, 6);                     // لا تكرار
  assert.deepEqual(g.a, [1, 2, 3]);                                              // لا تعدّل المدخل
});

test('تدريب مختلط على الكتب الحقيقية: متنوع ولا يكرر ويفضّل الجديد', () => {
  ['m2', 'p5'].forEach((grade) => {
    const ex = buildMixed(grade, { errors: [], seen: {}, results: [] }, 10);
    assert.equal(ex.questions.length, 10);
    assert.equal(new Set(ex.questions.map((q) => q.id)).size, 10);
    assert.ok(ex.questions.every((q) => q.type !== 'pick'));
    assert.equal(ex.kind, 'custom'); assert.equal(ex.title, 'تدريب مختلط');
    assert.ok(!ex.minutes);                                                      // غير موقوت: يعمل فيه تقدير الثقة والتحقق الفوري
    const books = new Set(ex.questions.map((q) => String(q.id).split('-u')[0]));
    assert.ok(books.size >= 3, `${grade}: ${[...books]}`);                       // من أكثر من كتاب/باب
    // الجديد أولاً: بعد أن يرى الطالب كل أسئلة باب لا تُختار منه قبل أسئلة أبواب لم تُرَ
    const all = {}; ex.questions.forEach((q) => { all[q.id] = 1; });
    const ex2 = buildMixed(grade, { errors: [], seen: all, results: [] }, 10);
    assert.equal(ex2.questions.filter((q) => all[q.id]).length < 10, true);
  });
  const small = buildMixed('p5', { errors: [], seen: {}, results: [] }, 3);
  assert.equal(small.questions.length, 3);
});
