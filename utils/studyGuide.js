// ملزمة الدرس: ملخص الباب (القاعدة والأمثلة والأخطاء الشائعة والتعريفات والقوانين والجداول) + أهم أسئلته الموسومة inGuide
// بأجوبتها وشروحها. تُبنى من بيانات الكتاب نفسها، وتُحوَّل إلى PDF بالمسار نفسه الذي يستعمله تصدير الكتاب (bookExport).
// منطق صرف يُختبر خارج الواجهة.
import { bookHtml } from './bookExport';

const clean = (s) => String(s == null ? '' : s).trim();

// الجواب الصحيح بنص قابل للقراءة، لكل أنواع الأسئلة (ومنها assemble المحوّل من fill).
export function answerText(q) {
  if (!q) return '';
  switch (q.type) {
    case 'mcq': return clean(q.options && q.options[q.answer]);
    case 'tf': return q.answer ? 'صحيحة' : 'خاطئة';
    case 'tfx': return q.answer ? 'صحيحة' : `خاطئة، والصواب: ${clean(q.fix)}`;
    case 'fill': return clean(q.answer);
    case 'assemble': return clean(q.answer || q.answerText);
    case 'order': return (q.items || []).map((x, i) => `${i + 1}) ${x}`).join(' ← ');
    case 'match': return (q.pairs || []).map((p) => `${p[0]} = ${p[1]}`).join('، ');
    case 'self': return clean(q.model);
    default: return clean(q.answer);
  }
}

// الأسئلة الموسومة inGuide ضمن صفحات الباب، بترتيبها في ملف البيانات.
export function guideQuestions(questions, chapter) {
  const [lo, hi] = chapter.pages;
  return (questions || []).filter((q) => q.inGuide && q.pageRef >= lo && q.pageRef <= hi);
}

const lines = (body) => clean(body).split('\n').map(clean).filter(Boolean);

// كتل صفحة الدرس: [نوع، نص] بأنواع bookExport (h عنوان، p فقرة، l بند، n ملاحظة).
export function guideBlocks(chapter, questions) {
  const s = chapter.summary || {}; const b = [];
  b.push(['h', chapter.title]);
  if (s.intro) b.push(['p', s.intro]);
  (s.sections || []).forEach((x) => { b.push(['h', x.h]); lines(x.body).forEach((l) => b.push([/^\d+\)/.test(l) || /^مثال/.test(l) ? 'l' : 'p', l])); });
  if ((s.definitions || []).length) { b.push(['h', 'التعريفات']); s.definitions.forEach((d) => b.push(['l', `${d.term}: ${d.def}`])); }
  if ((s.formulas || []).length) { b.push(['h', 'القوانين']); s.formulas.forEach((f) => b.push(['l', `${f.name}: ${f.formula}${f.note ? ` (${f.note})` : ''}`])); }
  (s.tables || []).forEach((t) => {
    b.push(['h', t.title]);
    if ((t.headers || []).length) b.push(['n', t.headers.join(' | ')]);
    (t.rows || []).forEach((r) => b.push(['l', r.join(' | ')]));
  });
  const qs = guideQuestions(questions, chapter);
  if (qs.length) {
    b.push(['h', 'أهم أسئلة الدرس مع أجوبتها']);
    qs.forEach((q, i) => {
      b.push(['p', `${i + 1}) ${clean(q.text)}`]);
      if (q.type === 'mcq') b.push(['l', `الخيارات: ${(q.options || []).join(' ، ')}`]);
      if (q.type === 'self') b.push(['n', `الجواب النموذجي: ${answerText(q)}`]);
      lines(q.why).forEach((l) => b.push(['n', l]));
    });
  }
  return b;
}

// pages: [{ label, blocks }] لدرس واحد أو لعدة دروس (كل درس صفحة منفصلة).
export const guidePages = (chapters, questions) => chapters.map((c) => ({ label: c.title, blocks: guideBlocks(c, questions) }));

export function guideHtml({ title, chapters, questions, date }) {
  return bookHtml({ title, pages: guidePages(chapters, questions), date });
}
