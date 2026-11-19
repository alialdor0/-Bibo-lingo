import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS } from '../data/fieldActivities.js';
import { missionProblems, scoreRubric, safetyIssues, missionNoteBody, FORBIDDEN_WORDS } from '../utils/missions.js';
import { readinessOverview, recencyFactor, levelName, WEIGHTS } from '../utils/readiness.js';
import { packFor, manifest, checksumOf, usability, verify, CONTENT_VERSION } from '../utils/contentManifest.js';
import { explainLayers } from '../utils/explain.js';
import { qIndex } from '../utils/qindex.js';
import { getBooks } from '../data/books/index.js';
import { makeEvent } from '../utils/learningEvents.js';

const NOW = new Date(2026, 10, 18, 10, 0, 0);

test('كل نشاط مختبر بيت آمن ومرتبط بباب موجود', () => {
  const keys = new Set(qIndex('m2').chapters.map((c) => c.key));
  assert.ok(MISSIONS.length >= 8);
  MISSIONS.forEach((m) => { assert.deepEqual(safetyIssues(m), [], m.id); assert.ok(keys.has(m.chapterKey), `${m.id} -> ${m.chapterKey}`); });
  assert.ok(FORBIDDEN_WORDS.length > 5);
});

test('فاحص السلامة يرفض كلمة ممنوعة وعلماً ناقصاً', () => {
  const bad = { ...MISSIONS[0], steps: ['أشعل نار صغيرة', ...MISSIONS[0].steps], noFire: false };
  const issues = safetyIssues(bad);
  assert.ok(issues.some((i) => i.includes('نار')) && issues.some((i) => i.includes('noFire')));
});

test('النشاط لا يكتمل قبل الخطوات والملاحظات والتقييم', () => {
  const m = MISSIONS[0];
  assert.ok(missionProblems(m, { steps: [], obs: {}, rubric: {} }).length >= 3);
  const full = { steps: m.steps.map(() => true), obs: Object.fromEntries(m.observe.map((o) => [o.id, 'ملاحظة طويلة بما يكفي'])), rubric: Object.fromEntries(m.rubric.map((r) => [r.id, 2])) };
  assert.deepEqual(missionProblems(m, full), []);
  assert.equal(scoreRubric(m, full.rubric).percent, 100);
  assert.equal(scoreRubric(m, {}).percent, 0);
  assert.match(missionNoteBody(m, full), /تقييمي الذاتي: 100/);
});

test('الجاهزية: الأوزان مجموعها 1 ودرجات المستويات', () => {
  assert.equal(Math.round(Object.values(WEIGHTS).reduce((a, b) => a + b, 0) * 100), 100);
  assert.equal(levelName(85), 'جاهز جيداً'); assert.equal(levelName(65), 'قريب'); assert.equal(levelName(45), 'يحتاج متابعة'); assert.equal(levelName(5), 'في البداية');
  assert.equal(recencyFactor(3), 1); assert.equal(recencyFactor(10), 0.7); assert.equal(recencyFactor(null), 0);
});

test('الجاهزية: بيانات فارغة منخفضة، وباب مقروء ومختبر ومُتقَن أعلى', () => {
  const empty = readinessOverview('m2', {}, NOW);
  assert.ok(empty.overall <= 5); assert.equal(empty.weakest.length, 3);
  const ch = qIndex('m2').chapters[0];
  const gp = {
    doneChapters: { [ch.key]: 'x' }, results: [{ examId: `m2-${ch.book.id}-${ch.ch.id}`, subject: ch.subject, kind: 'pages', percent: 90, date: '2026-11-10T00:00:00Z' }],
    events: [makeEvent('chapter_opened', { c: ch.key }, NOW.getTime() - 2 * 86400000)],
  };
  const o = readinessOverview('m2', gp, NOW);
  const row = o.subjects.flatMap((s) => s.chapters).find((c) => c.key === ch.key);
  assert.ok(row.score > 55 && row.parts.reading === 1 && row.parts.exam === 90 && row.parts.days === 2, JSON.stringify(row));
});

test('بيان المحتوى: بصمة ثابتة وتتغير بتغير المحتوى، والحزمة الفارغة مرفوضة', () => {
  const p = packFor('m2'); const again = packFor('m2');
  assert.equal(p.checksum, again.checksum); assert.match(p.checksum, /^[0-9a-f]{8}$/);
  assert.equal(p.version, CONTENT_VERSION); assert.ok(p.questions > 1000 && p.books.length >= 7);
  assert.equal(verify(p).ok, true);
  assert.equal(verify({ ...p, checksum: '00000000' }).ok, false);
  const books = getBooks('m2'); const altered = books.map((b, i) => (i ? b : { ...b, questions: b.questions.slice(1) }));
  assert.notEqual(checksumOf(altered), p.checksum);
  assert.equal(usability({ books: [], questions: 0, status: 'verified' }).ok, false);
  assert.equal(usability({ books: [{}], questions: 0, status: 'verified' }).ok, false);
  assert.ok(manifest().length >= 6);
});

test('الشرح متعدد الطبقات: يوسم المستخرج آلياً بأنه غير مراجع، ويقترح سؤال فحص', () => {
  const idx = qIndex('m2'); const q = Object.keys(idx.byId).map((id) => idx.byId[id].q).find((x) => x.type === 'mcq');
  const L = explainLayers('m2', q, (q.answer + 1) % q.options.length);
  assert.ok(L.source && L.source.title);
  if (L.simple) assert.equal(L.simple.reviewed, false);
  assert.ok(L.commonMistake && L.commonMistake.reviewed === false);
  assert.ok(!L.checkQuestion || L.checkQuestion.id !== q.id);
});

import { buildPackage, encryptPackage, parsePackage, validatePackage, MIN_PASSWORD, SHARE_KIND } from '../utils/sharePackage.js';
import { encryptText } from '../utils/crypto.js';

test('حزمة المشاركة: تشفير وفك، وكلمة خاطئة، وعبث، ورفض غير المشفر', () => {
  const gp = { activity: {}, errors: {}, results: [{ examId: 'e1', title: 'اختبار', subject: 'الفيزياء', kind: 'pages', percent: 77, date: '2026-11-10T00:00:00Z', wrong: ['a', 'b'] }] };
  const pkg = buildPackage({ scope: 'exam', gradeId: 'm2', gp, user: { name: 'علي' }, examId: 'e1', now: NOW });
  assert.equal(pkg.readOnly, true); assert.equal(pkg.kind, SHARE_KIND);
  assert.ok(!JSON.stringify(pkg).includes('"wrong"'));
  assert.throws(() => encryptPackage(pkg, '123'), /أقل من/);
  const enc = encryptPackage(pkg, 'secret-pass');
  assert.equal(parsePackage(enc).status, 'password');
  assert.equal(parsePackage(enc, 'bad-pass!').status, 'wrong');
  const ok = parsePackage(enc, 'secret-pass'); assert.equal(ok.status, 'ok'); assert.equal(ok.pkg.student.name, 'علي'); assert.match(ok.pkg.lines[0], /77/);
  assert.equal(parsePackage(enc.slice(0, -8) + 'AAAAAAAA', 'secret-pass').status, 'wrong');
  assert.equal(parsePackage(JSON.stringify(pkg), 'x').status, 'invalid');
  assert.ok(MIN_PASSWORD >= 6);
});

test('حزمة المشاركة: ترفض الأشكال الخاطئة والكبيرة والمحتوى غير القابل للكتابة', () => {
  const good = { kind: SHARE_KIND, v: 1, scope: 'week', readOnly: true, created: '2026-11-18T10:00:00.000Z', student: { name: 'س' }, title: 'ت', lines: ['أ'] };
  assert.ok(validatePackage(good));
  assert.equal(validatePackage({ ...good, readOnly: false }), null);
  assert.equal(validatePackage({ ...good, scope: 'all' }), null);
  assert.equal(validatePackage({ ...good, lines: Array(41).fill('x') }), null);
  const bigTxt = encryptText(JSON.stringify({ ...good, lines: ['x'.repeat(30000)] }), 'secret-pass');
  assert.equal(parsePackage(bigTxt.padEnd(61000, 'A'), 'secret-pass').status, 'toolarge');
  assert.equal(parsePackage(encryptText('ليس JSON', 'secret-pass'), 'secret-pass').status, 'invalid');
  // الحزمة المستخرجة لا تحمل حقولاً زائدة (لا تُمرَّر بيانات تعبث بالتقدم)
  const dirty = validatePackage({ ...good, progress: { m2: { results: [] } }, gems: 9999 });
  assert.equal(dirty.progress, undefined); assert.equal(dirty.gems, undefined);
});

test('بناء حزمة المادة والأسبوع', () => {
  const subj = buildPackage({ scope: 'subject', gradeId: 'm2', gp: {}, user: { name: 'ب' }, subject: 'الرياضيات', now: NOW });
  assert.match(subj.lines[0], /وحدات/); assert.ok(subj.lines.length > 3);
  const wk = buildPackage({ scope: 'week', gradeId: 'm2', gp: {}, user: { name: 'ب' }, now: NOW });
  assert.ok(wk.lines.length >= 1);
  assert.throws(() => buildPackage({ scope: 'subject', gradeId: 'm2', gp: {}, user: { name: 'ب' }, subject: 'غير موجودة' }), /مادة/);
});

import { resolveSettings } from '../utils/settingsMigration.js';
import { DEFAULT_SETTINGS } from '../utils/profiles.js';

test('ترحيل الإعدادات: الجديد أولاً ثم v2 ثم v1 ثم الافتراضي، مع إكمال المفاتيح الجديدة', () => {
  assert.deepEqual(resolveSettings({}), DEFAULT_SETTINGS);
  assert.equal(resolveSettings({ saved: { darkMode: true } }).darkMode, true);
  assert.equal(resolveSettings({ saved: { darkMode: true } }).voiceRate, DEFAULT_SETTINGS.voiceRate);
  assert.equal(resolveSettings({ saved: null, v2: { settings: { fontSize: 'XL' } } }).fontSize, 'XL');
  assert.equal(resolveSettings({ saved: { fontSize: 'S' }, v2: { settings: { fontSize: 'XL' } } }).fontSize, 'S');
  assert.equal(resolveSettings({ v1: { settings: { sfx: false } } }).sfx, false);
  assert.deepEqual(resolveSettings({ saved: [1, 2], v2: 'x' }), DEFAULT_SETTINGS);
});
