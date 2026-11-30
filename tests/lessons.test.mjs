import test from 'node:test';
import assert from 'node:assert/strict';
import { chapterExam } from '../data/books/index.js';
import { getBooks } from '../data/books/index.js';
import { lessonBack, lessonChapters, lessonDone, lessonForWeakness, lessonOf, lessonSpeech, lessonTargetFor, nextLesson } from '../utils/lessons.js';

const GRADE = 'p5';

test('الأبواب التي لها دروس', () => {
  const l = lessonChapters(GRADE);
  assert.ok(l.length >= 1);
  l.forEach((x) => { assert.ok(x.key && x.bookId && x.chapterId && x.title && x.topics > 0); });
  assert.equal(lessonOf({}), null); assert.equal(lessonOf({ lesson: { topics: [] } }), null);
  assert.deepEqual(lessonChapters('m2').filter((x) => x.topics < 1), []);
});

test('الدرس المنجز والدرس التالي', () => {
  const l = lessonChapters(GRADE);
  assert.equal(nextLesson(GRADE, {}).key, l[0].key);
  assert.equal(lessonDone({ lessonsDone: { [l[0].key]: 'x' } }, l[0].key), true);
  const n = nextLesson(GRADE, { lessonsDone: { [l[0].key]: 'x' } });
  assert.ok(!n || n.key !== l[0].key);
  assert.equal(nextLesson(GRADE, { lessonsDone: Object.fromEntries(l.map((x) => [x.key, 'x'])) }), null);
});

test('اقتراح درس قبل التمرين وبعد النتيجة الضعيفة', () => {
  const l = lessonChapters(GRADE)[0];
  const book = getBooks(GRADE).find((b) => b.id === l.bookId); const ch = book.chapters.find((c) => c.id === l.chapterId);
  const exam = chapterExam(GRADE, book, ch);
  assert.ok(exam.questions.length > 0);
  assert.equal(lessonTargetFor(GRADE, exam, {}).key, l.key);                                 // لم يتعلّمه
  assert.equal(lessonTargetFor(GRADE, exam, { lessonsDone: { [l.key]: 'x' } }), null);        // تعلّمه: لا تذكير قبل التمرين
  assert.equal(lessonTargetFor(GRADE, { questions: [] }, {}), null);
  const details = exam.questions.map((q, i) => ({ q, fraction: i < 3 ? 0 : 1 }));
  assert.equal(lessonForWeakness(GRADE, details).key, l.key);                                // بعد ضعف: يُقترح ولو تعلّمه
  assert.equal(lessonForWeakness(GRADE, exam.questions.map((q) => ({ q, fraction: 1 }))), null);
  assert.equal(lessonForWeakness(GRADE, []), null);
});

const lesson = { welcome: 'أهلاً', topics: [
  { n: 1, title: 'الأول', learn: 'نتعلم أمراً. ثم آخر.', idea: 'فكرة', examples: ['مثال 1'], tip: 'تذكّر', steps: [{ title: 'خ1', body: 'شرح 1.', eg: '5 + 5' }, { title: 'خ2', body: 'شرح 2.' }], guided: { text: 'جرّب', steps: [{ ask: 'سؤال 1؟', options: ['أ', 'ب'] }, { ask: 'سؤال 2؟', options: ['أ', 'ب'] }] }, bibo: { say: 'مرحباً' } },
  { n: 2, title: 'الثاني', learn: 'ل', idea: 'ف' },
] };

test('نص القراءة لكل شاشة من الدرس', () => {
  const w = lessonSpeech({ lesson, chapterTitle: 'الباب', ti: -1, phase: 'intro', si: 0 });
  assert.equal(w[0], 'الباب'); assert.ok(w.some((x) => x.includes('الأول، الثاني')));
  const i = lessonSpeech({ lesson, chapterTitle: 'الباب', ti: 0, phase: 'intro', si: 0 });
  assert.ok(i.includes('الأول') && i.includes('مرحباً') && i.includes('فكرة') && i.includes('مثال 1') && i.some((x) => x.startsWith('نصيحة')));
  assert.deepEqual(lessonSpeech({ lesson, chapterTitle: 'x', ti: 0, phase: 'steps', si: 0 }).slice(0, 3), ['الخطوة 1 من 2', 'خ1', 'شرح 1.']);
  const st = lessonSpeech({ lesson, chapterTitle: 'x', ti: 0, phase: 'steps', si: 0 });
  assert.ok(st.includes('مثال:') && st.includes('5 + 5'));                  // تُقسَّم الجمل عند النقطتين فتتوقف القراءة بعد «مثال»
  const g = lessonSpeech({ lesson, chapterTitle: 'x', ti: 0, phase: 'guided', si: 1 });
  assert.ok(g.includes('جرّب') && g.includes('الخطوة 2 من 2') && g.includes('سؤال 2؟'));
  assert.ok(lessonSpeech({ lesson, chapterTitle: 'x', ti: 2, phase: 'intro', si: 0 })[0].includes('أحسنت'));
  assert.ok(lessonSpeech({ lesson, chapterTitle: 'x', ti: 1, phase: 'intro', si: 0 }).length >= 3);   // درس بلا خطوات ولا مثال
});

test('الرجوع داخل الدرس مستوى واحداً للخلف', () => {
  const topics = lesson.topics;
  assert.equal(lessonBack({ ti: -1, phase: 'intro', si: 0, topics }), null);                          // الترحيب: خروج
  assert.deepEqual(lessonBack({ ti: 0, phase: 'intro', si: 0, topics }), { ti: -1, phase: 'intro', si: 0 });
  assert.deepEqual(lessonBack({ ti: 1, phase: 'intro', si: 0, topics }), { ti: 0, phase: 'intro', si: 0 });
  assert.deepEqual(lessonBack({ ti: 0, phase: 'steps', si: 1, topics }), { ti: 0, phase: 'steps', si: 0 });
  assert.deepEqual(lessonBack({ ti: 0, phase: 'steps', si: 0, topics }), { ti: 0, phase: 'intro', si: 0 });
  assert.deepEqual(lessonBack({ ti: 0, phase: 'guided', si: 1, topics }), { ti: 0, phase: 'guided', si: 0 });
  assert.deepEqual(lessonBack({ ti: 0, phase: 'guided', si: 0, topics }), { ti: 0, phase: 'steps', si: 1 });   // من التمرين إلى آخر خطوة شرح
  assert.deepEqual(lessonBack({ ti: 1, phase: 'guided', si: 0, topics: [topics[0], { ...topics[1], guided: { steps: [{}] } }] }), { ti: 1, phase: 'intro', si: 0 });
  assert.deepEqual(lessonBack({ ti: 2, phase: 'intro', si: 0, topics }), { ti: 1, phase: 'intro', si: 0 });   // من النهاية إلى آخر درس
});
