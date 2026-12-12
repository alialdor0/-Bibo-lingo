// ترحيل تقدم الطالب عند تقسيم باب قديم إلى دروس (مثل mth:c1 ← mth:c1-1 … mth:c1-5).
// القاعدة عامة: كل باب معرّفه c<رقم>-<رقم> يُعدّ ابناً للباب c<رقم> إن لم يبقَ في الكتاب باب بهذا المعرّف القديم.
// الترحيل «إضافي» لا يحذف شيئاً: يملأ مفاتيح الدروس الجديدة الفارغة فقط، فيمكن تكراره بأمان.
import { getBooks } from '../data/books';
import { chapterKey, qIndex } from './qindex';
import { baseExamId } from './examPolicy';

const PARENT = /^(.+?)-\d+$/;

// { 'mth:c1': ['mth:c1-1', ...] } لكل باب قديم قُسّم إلى دروس.
export function legacyChapterMap(gradeId) {
  const out = {};
  getBooks(gradeId).forEach((book) => {
    const ids = new Set((book.chapters || []).map((c) => c.id));
    (book.chapters || []).forEach((c) => {
      const m = PARENT.exec(c.id);
      if (!m || ids.has(m[1])) return;
      (out[chapterKey(book.id, m[1])] ||= []).push(chapterKey(book.id, c.id));
    });
  });
  return out;
}

const fill = (obj, news, value, base) => {
  let changed = false; const out = { ...(obj || {}) };
  news.forEach((k) => { if (out[k] === undefined) { out[k] = typeof value === 'function' ? value() : value; changed = true; } });
  return changed ? out : base;
};

// أسئلة حُذفت من بنك كتاب (مثل إعادة كتابة فصل كاملاً): يُحذف سجلها القديم من الأخطاء ومن «ما رأيته»، فلا يشير إلى سؤال غير موجود.
// القاعدة آمنة: لا يُحذف إلا معرّف على نمط <كتاب>-u<فصل>-<رقم> لكتاب موجود حالياً ولم يعد فيه هذا السؤال.
const LEGACY_ID = /^([a-z0-9]+)-u\d+-\d+(?:-\d+)?$/;
function pruneDead(store, byId, bookIds) {
  if (!store || typeof store !== 'object' || Array.isArray(store)) return store;
  const dead = Object.keys(store).filter((id) => { const m = LEGACY_ID.exec(id); return m && bookIds.has(m[1]) && !byId[id] && !byId[id.replace(/-\d+$/, '')]; });
  if (!dead.length) return store;
  const out = { ...store }; dead.forEach((id) => { delete out[id]; }); return out;
}

// يرجع تقدم الصف نفسه إن لم يتغير شيء، وإلا نسخة جديدة.
export function migrateGrade(gradeId, gp) {
  if (!gp) return gp;
  const map = legacyChapterMap(gradeId); const olds = Object.keys(map);
  let next = gp; const patch = {};
  const idx = qIndex(gradeId).byId; const bookIds = new Set(getBooks(gradeId).map((b) => b.id));
  ['errors', 'seen'].forEach((f) => { const p = pruneDead(gp[f], idx, bookIds); if (p !== gp[f]) patch[f] = p; });
  if (!olds.length) return Object.keys(patch).length ? { ...gp, ...patch } : gp;
  const results = Array.isArray(gp.results) ? gp.results : [];
  olds.forEach((old) => {
    const news = map[old];
    ['lessonsDone', 'doneChapters', 'reads'].forEach((f) => {
      const src = gp[f] && gp[f][old]; if (src === undefined) return;
      const cur = patch[f] || gp[f]; const upd = fill(cur, news, src, cur);
      if (upd !== cur) patch[f] = upd;
    });
    // اختبار الباب القديم الذي نجح فيه الطالب (50% فأكثر) يُعدّ إنجازاً للدروس الجديدة.
    const [bookId, chId] = old.split(':'); const examId = `${gradeId}-${bookId}-${chId}`;
    const passed = results.filter((r) => baseExamId(r.examId) === examId && r.percent >= 50).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    if (passed.length) {
      const cur = patch.doneChapters || gp.doneChapters; const upd = fill(cur, news, () => passed[passed.length - 1].date, cur);
      if (upd !== cur) patch.doneChapters = upd;
    }
  });
  // روابط الملاحظات و«آخر ما فتحته» تُوجَّه إلى أول درس في الباب القديم.
  const firstOf = (bookId, chId) => { const n = map[chapterKey(bookId, chId)]; return n ? n[0].split(':')[1] : null; };
  const relink = (list, get, set) => {
    if (!Array.isArray(list)) return list;
    let ch = false;
    const res = list.map((x) => { const t = get(x); const to = t && firstOf(t.bookId, t.chapterId); if (!to) return x; ch = true; return set(x, to); });
    return ch ? res : list;
  };
  const notes = relink(gp.notes, (n) => n && n.link, (n, to) => ({ ...n, link: { ...n.link, chapterId: to } }));
  if (notes !== gp.notes) patch.notes = notes;
  const recent = relink(gp.recent, (r) => r, (r, to) => ({ ...r, chapterId: to, key: r.key && r.key.startsWith('s:') ? `s:${chapterKey(r.bookId, to)}` : r.key }));
  if (recent !== gp.recent) patch.recent = recent;
  if (Object.keys(patch).length) next = { ...gp, ...patch };
  return next;
}

// progress: { [gradeId]: تقدم الصف }
export function migrateProgress(progress) {
  if (!progress || typeof progress !== 'object') return progress;
  let changed = false; const out = {};
  Object.keys(progress).forEach((g) => { const m = migrateGrade(g, progress[g]); if (m !== progress[g]) changed = true; out[g] = m; });
  return changed ? out : progress;
}
