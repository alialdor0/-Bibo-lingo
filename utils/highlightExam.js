// اختبار من تظليلات الطالب: تُربط الصفحة المظللة (أو السطر المظلل) بأسئلة الصفحة نفسها في بنك أسئلة الكتاب.
// التظليل نوعان: مستطيلات على صورة الصفحة (gp.highlights[كتاب][صفحة]) وأسطر في وضع نص الصفحة (gp.textMarks[كتاب][صفحة] = ["كتلة:سطر"]).
// رقم الصفحة المطبوع = رقم صفحة PDF − offset، وهو ما يقابله pageRef في الأسئلة. تحديد السطر من المستطيل تقريبي (لا إحداثيات للنص).
import { getBooks } from '../data/books';
import { subjectOfBook } from './qindex';
import { makeExam } from './build';
import { correctText, qTitle } from './exam';
import { overlap, toks } from './explain';
import { splitLines } from './readLines';

export const SPREADS = [[0, 'الصفحة نفسها فقط'], [1, 'مع الصفحة المجاورة'], [2, 'مع صفحتين مجاورتين']];
export const printedPage = (pdf, p) => p - (pdf.offset || 0);
const MARKS = /[\u064B-\u0652\u0640]/g;
const norm = (s) => String(s || '').replace(MARKS, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().trim();

// كتاب الأسئلة المقابل لكتاب PDF: contentBookId صريح، وإلا المادة نفسها، وإلا الأقرب عنواناً. يرجع null إن التبس.
export function contentBookFor(pdf, gradeId) {
  const books = getBooks(gradeId);
  if (pdf.contentBookId) return books.find((b) => b.id === pdf.contentBookId) || null;
  const same = books.filter((b) => subjectOfBook(b) === pdf.subject);
  if (same.length === 1) return same[0];
  if (!same.length) return books.find((b) => norm(b.title) === norm(pdf.title)) || null;
  const t = norm(pdf.title);
  const exact = same.find((b) => norm(b.title) === t); if (exact) return exact;
  const inc = same.filter((b) => t.includes(norm(b.title)) || norm(b.title).includes(t)); if (inc.length === 1) return inc[0];
  const tt = toks(pdf.title); const scored = same.map((b) => ({ b, s: overlap(tt, toks(b.title)) })).sort((a, b) => b.s - a.s);
  return scored[0].s > scored[1].s ? scored[0].b : null;
}

// كتل الصفحة: كما يعرضها القارئ (نوع، نص).
export const pageBlocksOf = (pdf, page) => (pdf.blocks && pdf.blocks[String(page)]) || String((pdf.text && pdf.text[String(page)]) || '').split('\n').filter((x) => x.trim()).map((x) => ['p', x]);

// أسطر الكتلة: في عرض الأسطر تُقسَّم إلى جمل، وإلا الكتلة كلها سطر واحد.
export const linesOfBlock = (type, text, lineMode = true) => (lineMode && (type === 'p' || type === 'l' || type === 'd') ? splitLines(text) : [text]);
export const markKey = (k, j) => `${k}:${j}`;

// الصفحات المظللة في كتاب: مستطيلات وأسطر.
export function highlightIndex(gp, pdf) {
  const rect = ((gp && gp.highlights) || {})[pdf.id] || {}; const text = ((gp && gp.textMarks) || {})[pdf.id] || {};
  const pages = [...new Set([...Object.keys(rect), ...Object.keys(text)].map(Number))].filter((p) => (rect[p] || []).length || (text[p] || []).length).sort((a, b) => a - b);
  return pages.map((p) => ({ page: p, printed: printedPage(pdf, p), rects: (rect[p] || []).length, lines: (text[p] || []).length }));
}

// نصوص الأسطر المظللة نصاً (دقيقة) في صفحة.
export function exactTexts(pdf, page, gp) {
  const keys = (((gp && gp.textMarks) || {})[pdf.id] || {})[page] || []; if (!keys.length) return [];
  const blocks = pageBlocksOf(pdf, page); const out = [];
  keys.forEach((key) => {
    const [k, j] = String(key).split(':'); const b = blocks[Number(k)]; if (!b) return;
    const lines = linesOfBlock(b[0], b[1], true);
    out.push(j === 'a' || lines[Number(j)] === undefined ? b[1] : lines[Number(j)]);
  });
  return out;
}

// الكتل التي يغطيها مستطيل تظليل: تقريبياً بتوزيع النص على ارتفاع الصفحة بنسبة عدد الأحرف.
export function rectToBlocks(blocks, mark) {
  const body = blocks.map((b, i) => ({ i, t: b[0], text: b[1], w: b[0] === 'n' ? 0 : Math.max(1, String(b[1]).length) })).filter((x) => x.w > 0);
  const total = body.reduce((s, x) => s + x.w, 0); if (!total) return [];
  const y0 = Math.max(0, mark.y - 0.02); const y1 = Math.min(1, mark.y + mark.h + 0.02);
  let acc = 0; const out = [];
  body.forEach((x) => { const s = acc / total; acc += x.w; const e = acc / total; if (e > y0 && s < y1) out.push(x.text); });
  return out;
}
export function approxTexts(pdf, page, gp) {
  const marks = (((gp && gp.highlights) || {})[pdf.id] || {})[page] || []; if (!marks.length) return [];
  const blocks = pageBlocksOf(pdf, page); return marks.flatMap((m) => rectToBlocks(blocks, m));
}

// scope: book (كل تظليلات الكتاب) | page (صفحة محددة) | lines (الأسطر المظللة في صفحة محددة)
export function buildHighlightExam(gradeId, gp, pdf, opts = {}) {
  const { scope = 'book', page = null, spread = 1, count = 10 } = opts;
  const cb = contentBookFor(pdf, gradeId);
  if (!cb) return { ok: false, reason: 'no-content-book', message: 'لم نجد كتاب الأسئلة المقابل لهذا الكتاب، فلا يمكن بناء اختبار منه.' };
  const marked = highlightIndex(gp, pdf).filter((h) => scope === 'book' || h.page === page);
  if (!marked.length) return { ok: false, reason: 'no-highlights', message: scope === 'book' ? 'لم تظلل شيئاً في هذا الكتاب بعد.' : 'لا تظليل في هذه الصفحة.' };

  const byPage = {}; cb.questions.forEach((q) => { (byPage[q.pageRef] = byPage[q.pageRef] || []).push(q); });
  const cand = new Map(); const uncovered = [];
  marked.forEach((h) => {
    const tokens = new Set([...exactTexts(pdf, h.page, gp), ...approxTexts(pdf, h.page, gp)].flatMap((t) => [...toks(t)]));
    let found = 0;
    for (let d = -spread; d <= spread; d++) {
      (byPage[h.printed + d] || []).forEach((q) => {
        found += 1; const qt = new Set([...toks(qTitle(q)), ...toks(correctText(q))]); const ov = overlap(qt, tokens);
        const lineHit = tokens.size > 0 && (ov >= 2 || (ov >= 1 && qt.size <= 3));
        const prev = cand.get(q.id); const dist = Math.abs(d);
        if (!prev || dist < prev.dist || (dist === prev.dist && ov > prev.ov)) cand.set(q.id, { q, dist, ov, lineHit, printed: h.printed, page: h.page });
      });
    }
    if (!found) uncovered.push(h.printed);
  });

  let list = [...cand.values()]; let fallback = false;
  if (scope === 'lines') { const hit = list.filter((x) => x.lineHit); if (hit.length) list = hit; else fallback = true; }
  const rnd = () => Math.random() - 0.5;
  list.sort((a, b) => (Number(b.lineHit) - Number(a.lineHit)) || (a.dist - b.dist) || (b.ov - a.ov) || rnd());
  const take = count === 0 ? list : list.slice(0, count);
  const qs = take.map((x) => x.q);
  const info = { pages: marked.map((h) => h.printed), candidates: cand.size, lineMatched: list.filter((x) => x.lineHit).length, uncovered, fallback, contentBookId: cb.id };
  if (!qs.length) return { ok: false, reason: 'no-questions', info, message: 'لا توجد أسئلة مرتبطة بصفحات تظليلك. جرّب «مع صفحتين مجاورتين».' };
  const exam = makeExam({ title: `اختبار من تظليلاتي: ${pdf.title}`, kind: 'custom', subject: subjectOfBook(cb), questions: qs });
  exam.origin = 'highlights'; exam.source = { pdfBookId: pdf.id, offset: pdf.offset || 0 };
  // سؤال ← صفحة PDF للعودة إليها من النتيجة
  exam.pageOf = Object.fromEntries(take.map((x) => [x.q.id, x.printed + (pdf.offset || 0)]));
  return { ok: true, exam, info };
}
