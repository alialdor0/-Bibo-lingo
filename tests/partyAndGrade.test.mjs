import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYER_STYLES, cheerFor, placeName, rankPlayers, styleFor, winnersLine } from '../utils/partyUi.js';
import { NO_WRITE_CAP, baseExamId, countsInAverage, isPartialExam, noWriteGrade } from '../utils/examPolicy.js';
import { withoutWriting } from '../utils/build.js';
import { GATED } from '../utils/exam.js';
import { bestByExam, summarize } from '../utils/results.js';

const rows = (...r) => r.map((right, k) => ({ k, right, pct: right * 10 }));
const nm = (k) => ['علي', 'سارة', 'حسن', 'ليث'][k];

test('الاختبار الجماعي: الترتيب بالتعادل والميداليات', () => {
  const r = rankPlayers(rows(5, 8, 8, 2));
  assert.deepEqual(r.map((x) => x.k), [1, 2, 0, 3]);
  assert.deepEqual(r.map((x) => x.rank), [1, 1, 3, 4]);          // 1، 1، 3، 4 (تعادل على الأول)
  assert.deepEqual(r.map((x) => x.medal), ['🥇', '🥇', '🥉', '']);
  assert.deepEqual(rankPlayers(rows(3, 2)).map((x) => x.rank), [1, 2]);
  assert.deepEqual(rankPlayers([]), []);
  assert.equal(placeName(1), 'الأول'); assert.equal(placeName(3), 'الثالث'); assert.equal(placeName(7), '7');
});

test('الاختبار الجماعي: إعلان الفائز في كل الحالات', () => {
  assert.equal(winnersLine(rankPlayers(rows(5, 8)), nm), 'الفائز: سارة 🏆');
  assert.equal(winnersLine(rankPlayers(rows(8, 8, 5)), nm), 'الفائزون بالتعادل: علي و' + 'سارة 🏆');
  assert.equal(winnersLine(rankPlayers(rows(8, 8, 8)), nm), 'تعادل بين الجميع! أبطال كلكم 🤝');
  assert.match(winnersLine(rankPlayers(rows(0, 0)), nm), /لم يصب أحد/);
  assert.equal(winnersLine(rankPlayers(rows(9, 9, 9, 2)), nm), 'الفائزون بالتعادل: علي، سارة و' + 'حسن 🏆');
  assert.equal(winnersLine([], nm), '');
});

test('ألوان اللاعبين تدور على أربعة، وعبارات الحماس متنوعة ولا تكشف الصحة', () => {
  assert.equal(PLAYER_STYLES.length, 4);
  assert.equal(styleFor(0).emoji, PLAYER_STYLES[0].emoji);
  assert.equal(styleFor(4).color, styleFor(0).color);
  assert.equal(styleFor(-1).color, styleFor(3).color);
  assert.equal(new Set(PLAYER_STYLES.map((s) => s.color)).size, 4);
  assert.match(cheerFor(0, 10), /انطلق/);
  assert.match(cheerFor(9, 10), /الأخير/);
  assert.match(cheerFor(5, 10), /المنتصف/);
  assert.equal(cheerFor(0, 1).includes('الأخير'), true);
  const set = new Set(Array.from({ length: 12 }, (_, i) => cheerFor(i, 14)));
  assert.ok(set.size >= 5, [...set].join('|'));
  for (let i = 0; i < 12; i += 1) assert.ok(!/(صح|خطأ|أصبت|أخطأت)/.test(cheerFor(i, 12)));
});

// الألوان تحمل نصاً أبيض: التباين مع الأبيض لا يقل عن 4.5
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
test('تباين ألوان اللاعبين مع النص الأبيض', () => {
  PLAYER_STYLES.forEach((s) => assert.ok(1.05 / (lum(s.color) + 0.05) >= 4.5, `${s.color}`));
});

test('درجة بلا كتابة: سقف 80', () => {
  assert.equal(NO_WRITE_CAP, 80);
  assert.equal(noWriteGrade(100), 80);
  assert.equal(noWriteGrade(50), 40);
  assert.equal(noWriteGrade(75), 60);
  assert.equal(noWriteGrade(0), 0);
  assert.equal(noWriteGrade(NaN), 0);
  assert.ok(noWriteGrade(100) < 100);                                       // أقل من الاختبار بكل الأسئلة دائماً
});

const base = { id: 'g-book-ch1', title: 'اختبار الباب الأول', kind: 'pages', subject: 'العلوم', semester: 1, questions: [{ id: 'a', type: 'mcq' }, { id: 'b', type: 'self' }, { id: 'c', type: 'tf' }] };

test('withoutWriting: يبقى رسمياً ويُحتسب، بمعرّف ثابت ودرجة جزئية', () => {
  const nw = withoutWriting(base, GATED);
  assert.equal(nw.kind, 'pages');                                             // لم يعد custom
  assert.equal(nw.partial, true); assert.equal(isPartialExam(nw), true);
  assert.equal(nw.id, 'g-book-ch1-nw');                                       // ثابت: لا طابع زمني
  assert.equal(withoutWriting(nw, GATED).id, 'g-book-ch1-nw');                // لا يتكرر اللاحق
  assert.equal(nw.title, 'اختبار الباب الأول (بدون كتابة)');
  assert.equal(withoutWriting(nw, GATED).title, 'اختبار الباب الأول (بدون كتابة)');
  assert.deepEqual(nw.questions.map((q) => q.id), ['a', 'c']);
  assert.equal(baseExamId(nw.id), base.id);
  assert.equal(countsInAverage({ kind: nw.kind }), true);
  assert.equal(isPartialExam(base), false);
});

test('withoutWriting: غير الرسمي لا يصير جزئياً', () => {
  const nw = withoutWriting({ ...base, kind: 'custom' }, GATED);
  assert.equal(nw.partial, false); assert.equal(nw.kind, 'custom');
});

test('الاختبار الكامل ونسخته بلا كتابة اختبار واحد في المعدل (أفضل نتيجة)', () => {
  assert.equal(baseExamId('x-nw-k3j2'), 'x');                                 // نتائج قديمة بالطابع الزمني
  assert.equal(baseExamId('x'), 'x'); assert.equal(baseExamId(null), '');
  const d = (n) => `2026-12-0${n}T10:00:00Z`;
  const res = [
    { examId: 'e1', kind: 'pages', semester: 1, subject: 'العلوم', percent: 70, date: d(1) },
    { examId: 'e1-nw', kind: 'pages', semester: 1, subject: 'العلوم', percent: 80, partial: true, rawPercent: 100, date: d(2) },
    { examId: 'e2-nw', kind: 'pages', semester: 1, subject: 'العلوم', percent: 48, partial: true, rawPercent: 60, date: d(3) },
  ];
  const best = bestByExam(res);
  assert.equal(best.length, 2);                                               // e1 و e2 لا ثلاثة
  assert.equal(best.find((r) => baseExamId(r.examId) === 'e1').percent, 80);
  assert.equal(best.find((r) => baseExamId(r.examId) === 'e1').firstDate, d(1));
  const s = summarize(res);
  assert.equal(s.exams, 2); assert.equal(s.avg, 64); assert.equal(s.passed, 1);
});

test('اختبار بلا كتابة مقابل الكامل: لا يتفوق أبداً بالدرجة نفسها', () => {
  for (let raw = 0; raw <= 100; raw += 5) assert.ok(noWriteGrade(raw) <= raw);
  assert.ok(noWriteGrade(100) < 100);
});
