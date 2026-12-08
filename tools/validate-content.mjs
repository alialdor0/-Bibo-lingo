// فحص بنوك الأسئلة والملخصات قبل النشر: يفشل مع ذكر الكتاب والسؤال إن وُجد خلل.
// التشغيل: npm run validate:content
import { STAGES } from '../data/stages.js';
import { getBooks } from '../data/books/index.js';
import { qTitle } from '../utils/exam.js';
import { MISSIONS } from '../data/fieldActivities.js';
import { safetyIssues } from '../utils/missions.js';
import { EXPLANATIONS } from '../data/explanationCatalog.js';

const TYPES = ['mcq', 'def', 'tf', 'tfx', 'fill', 'order', 'match', 'self', 'pick', 'assemble'];
const errors = []; const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const str = (x) => typeof x === 'string' && x.trim().length > 0;

function checkLeaf(q, where, top) {
  if (!str(q.id)) err(where, 'معرّف السؤال مفقود');
  if (!TYPES.includes(q.type)) return err(where, `نوع غير معروف: ${q.type}`);
  if (!str(qTitle(q))) err(where, 'نص السؤال فارغ');
  if (top && !Number.isInteger(q.pageRef)) err(where, 'pageRef مفقود أو ليس رقماً');
  switch (q.type) {
    case 'mcq': case 'def':
      if (!Array.isArray(q.options) || q.options.length < 2) err(where, 'الخيارات أقل من اثنين');
      else {
        if (q.options.some((o) => !str(o))) err(where, 'خيار فارغ');
        if (new Set(q.options.map((o) => String(o).trim())).size !== q.options.length) err(where, 'خيارات مكررة');
        // خياران يختلفان بمسافة أو بتشكيل أحدهما فقط يحيّران الطالب (الوطنُ والوطن، 153/10 و1 53/10)
        const strip = (s) => String(s).replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, '');
        const marked = (s) => /[\u064B-\u0652]/.test(s);
        q.options.forEach((x, i) => q.options.slice(i + 1).forEach((y) => {
          if (String(x).trim() !== String(y).trim() && strip(x) === strip(y) && (!marked(x) || !marked(y))) warn(where, `خياران متشابهان جداً: «${x}» و«${y}»`);
        }));
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) err(where, `answer خارج نطاق الخيارات (${q.answer})`);
      }
      break;
    case 'tf': if (typeof q.answer !== 'boolean') err(where, 'answer يجب أن يكون صح أو خطأ'); break;
    case 'tfx':
      if (typeof q.answer !== 'boolean') err(where, 'answer يجب أن يكون صح أو خطأ');
      if (q.answer === false && !str(q.fix)) err(where, 'عبارة خاطئة بلا تصحيح fix');
      break;
    case 'fill':
      if (!str(q.answer)) err(where, 'إجابة الإكمال فارغة');
      if (q.accepted !== undefined && !(Array.isArray(q.accepted) && q.accepted.every(str))) err(where, 'accepted ليست مصفوفة نصوص صالحة');
      break;
    case 'assemble':
      if (!Array.isArray(q.parts) || q.parts.length < 2 && q.mode === 'words' || q.parts.some((x) => !str(x))) err(where, 'قطع التركيب غير صالحة');
      else if (!Array.isArray(q.pool) || q.parts.some((p) => !q.pool.some((x) => x.t === p))) err(where, 'مجموعة القطع لا تحوي كل أجزاء الجواب');
      break;
    case 'order':
      if (!Array.isArray(q.items) || q.items.length < 2 || q.items.some((x) => !str(x))) err(where, 'عناصر الترتيب غير صالحة');
      break;
    case 'match':
      if (!Array.isArray(q.pairs) || q.pairs.length < 2 || q.pairs.some((p) => !Array.isArray(p) || p.length !== 2 || !str(p[0]) || !str(p[1]))) err(where, 'أزواج الوصل غير صالحة');
      break;
    case 'self':
      if (!str(q.model)) err(where, 'الإجابة النموذجية model فارغة');
      if (q.min !== undefined && !(Number.isInteger(q.min) && q.min > 0)) err(where, 'min غير صالح');
      break;
    case 'pick':
      if (!Array.isArray(q.items) || q.items.length < 2) err(where, 'فقرات pick أقل من اثنتين');
      else {
        if (!Number.isInteger(q.need) || q.need < 1 || q.need > q.items.length) err(where, `need غير صالح (${q.need})`);
        q.items.forEach((it, i) => checkLeaf(it, `${where} فقرة ${i + 1}`, false));
      }
      break;
    default: break;
  }
}

const seenBooks = new Set(); const seenIds = new Map(); let nQ = 0; let nCh = 0;
const seenText = new Map(); // نص السؤال داخل الصف الواحد، لكشف التكرار والتناقض المحتمل
const normText = (t) => String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, ' ').trim();
const ansKey = (q) => JSON.stringify(q.answer ?? q.model ?? q.fix ?? q.correct ?? null);
STAGES.forEach((st) => st.grades.forEach((g) => {
  getBooks(g.id).forEach((b) => {
    const bkey = `${g.id}/${b.id}`; if (seenBooks.has(bkey)) return; seenBooks.add(bkey);
    const where = `[${g.id}] كتاب ${b.id}`;
    if (!str(b.id) || !str(b.title)) err(where, 'id أو title مفقود');
    if (!Array.isArray(b.chapters) || !b.chapters.length) { warn(where, 'لا أبواب'); return; }
    const chIds = new Set();
    b.chapters.forEach((c) => {
      nCh++; const cw = `${where} باب ${c.id}`;
      if (!str(c.id) || chIds.has(c.id)) err(cw, 'معرّف الباب مفقود أو مكرر'); chIds.add(c.id);
      if (!str(c.title)) err(cw, 'عنوان الباب فارغ');
      if (![1, 2].includes(c.semester)) err(cw, `الفصل غير صالح: ${c.semester}`);
      if (!Array.isArray(c.pages) || c.pages.length !== 2 || !(c.pages[0] <= c.pages[1])) err(cw, 'نطاق الصفحات غير صالح');
      const s = c.summary;
      if (!s || !str(s.intro) || !Array.isArray(s.sections) || !s.sections.length) err(cw, 'الملخص ناقص (intro/sections)');
      else {
        s.sections.forEach((x, i) => { if (!str(x.h) || !str(x.body)) err(cw, `قسم الملخص ${i + 1} ناقص`); });
        (s.definitions || []).forEach((d, i) => { if (!str(d.term) || !str(d.def)) err(cw, `تعريف ${i + 1} ناقص (term/def)`); });
        // القوانين والجداول (اختياران يعرضهما SummaryTables): formulas: [{name, formula}] ، tables: [{title, headers, rows}]
        if (s && s.formulas !== undefined) {
          if (!Array.isArray(s.formulas)) err(cw, 'formulas يجب أن تكون قائمة');
          else s.formulas.forEach((f, i) => { if (!f || !str(f.name) || !str(f.formula)) err(cw, `قانون ${i + 1} ناقص (name/formula)`); });
        }
        if (s && s.tables !== undefined) {
          if (!Array.isArray(s.tables)) err(cw, 'tables يجب أن تكون قائمة');
          else s.tables.forEach((t, i) => {
            const h = t && t.headers; const rows = t && t.rows;
            if (!Array.isArray(h) || !h.length) return err(cw, `جدول ${i + 1}: عناوين ناقصة`);
            if (!Array.isArray(rows) || !rows.length) return err(cw, `جدول ${i + 1}: صفوف ناقصة`);
            rows.forEach((r, k) => { if (!Array.isArray(r) || r.length !== h.length) err(cw, `جدول ${i + 1} («${t.title || ''}») الصف ${k + 1}: عدد الخلايا لا يطابق العناوين`); else if (r.some((c) => c === '' || c == null)) err(cw, `جدول ${i + 1} الصف ${k + 1}: خلية فارغة`); });
          });
        }
      }
    });
    (b.questions || []).forEach((q) => {
      nQ++; const qw = `${where} سؤال ${q.id}`;
      checkLeaf(q, qw, true);
      if (str(q.id)) {
        if (seenIds.has(`${g.id}/${q.id}`)) err(qw, `معرّف مكرر مع ${seenIds.get(`${g.id}/${q.id}`)}`);
        else seenIds.set(`${g.id}/${q.id}`, b.id);
      }
      if (str(q.text) && normText(q.text).length > 12) {
        const tk = `${g.id}|${q.pageRef ?? ''}|${normText(q.text)}|${normText(JSON.stringify(q.options || q.items || q.pairs || q.parts || ''))}`; const prev = seenText.get(tk);
        if (prev) warn(qw, prev.ans !== ansKey(q) ? `نص السؤال مكرر مع ${prev.id} بإجابة مختلفة (تناقض محتمل، راجعه)` : `نص السؤال مكرر مع ${prev.id}`);
        else seenText.set(tk, { id: q.id, ans: ansKey(q) });
      }
      if (Number.isInteger(q.pageRef) && !b.chapters.some((c) => q.pageRef >= c.pages[0] && q.pageRef <= c.pages[1])) err(qw, `pageRef=${q.pageRef} لا يقع في أي باب`);
    });
    b.chapters.forEach((c) => { if (!(b.questions || []).some((q) => q.pageRef >= c.pages[0] && q.pageRef <= c.pages[1])) warn(`${where} باب ${c.id}`, 'لا أسئلة لهذا الباب'); });
  });
}));

// ----- أنشطة مختبر البيت -----
const chapterKeys = new Set(); const questionIds = new Set();
STAGES.forEach((st) => st.grades.forEach((g) => getBooks(g.id).forEach((b) => { b.chapters.forEach((c) => chapterKeys.add(`${b.id}:${c.id}`)); b.questions.forEach((q) => questionIds.add(q.id)); })));
const missionIds = new Set();
MISSIONS.forEach((m) => {
  const w = `نشاط ${m.id}`;
  if (!str(m.id) || missionIds.has(m.id)) err(w, 'معرّف مفقود أو مكرر'); missionIds.add(m.id);
  ['subject', 'title', 'goal', 'safety'].forEach((f) => { if (!str(m[f])) err(w, `${f} فارغ`); });
  if (!chapterKeys.has(m.chapterKey)) err(w, `chapterKey غير موجود: ${m.chapterKey}`);
  if (!Array.isArray(m.steps) || m.steps.length < 3 || m.steps.some((x) => !str(x))) err(w, 'خطوات غير صالحة');
  if (!Array.isArray(m.materials) || !m.materials.length) err(w, 'المواد ناقصة');
  if (!Array.isArray(m.observe) || !m.observe.length || m.observe.some((o) => !str(o.id) || !str(o.prompt))) err(w, 'أسئلة الملاحظة ناقصة');
  if (!Array.isArray(m.rubric) || m.rubric.length < 2 || m.rubric.some((r) => !str(r.id) || !str(r.label))) err(w, 'معايير التقييم ناقصة');
  if (!(m.minutes > 0 && m.minutes <= 60)) err(w, 'المدة يجب أن تكون بين 1 و60 دقيقة');
  safetyIssues(m).forEach((i) => err(w, i));
});
// ----- كتالوج الشروحات المراجعة -----
Object.keys(EXPLANATIONS).forEach((id) => {
  const e = EXPLANATIONS[id]; const w = `شرح ${id}`;
  if (!questionIds.has(id)) err(w, 'معرّف سؤال غير موجود');
  if (e.reviewed !== true || !str(e.reviewer)) err(w, 'يجب reviewed: true واسم المراجع reviewer');
  if (!str(e.simple) && !str(e.example) && !str(e.commonMistake)) err(w, 'لا طبقة شرح');
});

console.log(`فُحص ${seenBooks.size} كتاباً، ${nCh} باباً، ${nQ} سؤالاً، ${MISSIONS.length} أنشطة، ${Object.keys(EXPLANATIONS).length} شروحات مراجعة.`);
warnings.slice(0, 20).forEach((w) => console.log(`تنبيه: ${w}`));
if (warnings.length > 20) console.log(`... و${warnings.length - 20} تنبيهاً آخر`);
if (errors.length) {
  console.error(`\nفشل الفحص: ${errors.length} خطأ`);
  errors.slice(0, 80).forEach((e) => console.error(`خطأ: ${e}`));
  process.exit(1);
}
console.log('المحتوى سليم.');
