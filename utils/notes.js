// ملاحظات مفكرتي: ملاحظات الطالب والتعريفات والأسئلة التي أخطأ فيها وبطاقات السؤال والجواب وأفكار المختبر والرسوم.
export const KIND = { note: 'ملاحظة', definition: 'تعريف', wrong: 'سؤال أخطأت فيه', card: 'بطاقة سؤال وجواب', need: 'أحتاج أن أفهم', idea: 'فكرة', draw: 'رسم', diary: 'يوميات' };
export const LEVEL = ['جديدة', 'قيد التعلم', 'متقنة'];
export const IDEA_CATS = [['lesson', 'درس'], ['question', 'سؤال'], ['project', 'مشروع'], ['review', 'مراجعة'], ['creative', 'فكرة إبداعية']];
export const ideaCatName = (k) => (IDEA_CATS.find((x) => x[0] === k) || [0, 'غير مصنفة'])[1];
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// يضيف ملاحظات جديدة دون تكرار الملاحظات ذات المفتاح نفسه.
export function mergeNotes(old, list) {
  const keys = new Set(old.filter((n) => n.key).map((n) => n.key));
  const out = [...old];
  list.forEach((n) => {
    if (n.key) { if (keys.has(n.key)) return; keys.add(n.key); }
    out.push({ id: newId(), level: 0, fav: false, created: new Date().toISOString(), ...n });
  });
  return out;
}

// بحث داخل الملاحظات: العنوان والنص والمادة ووصف الرسم.
const MARKS = /[\u064B-\u0652\u0640]/g;
const flat = (s) => String(s || '').replace(MARKS, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
export const matches = (n, q) => {
  const t = flat(q).trim(); if (!t) return true;
  return flat(`${n.title} ${n.body} ${n.subject || ''} ${n.alt || ''}`).includes(t);
};

// يرتب: المثبتة أولاً ثم الأحدث.
export const sortNotes = (list) => [...list].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || String(b.created).localeCompare(String(a.created)));

export function notesText(list) {
  return sortNotes(list).map((n) => {
    const head = `${KIND[n.kind] || 'ملاحظة'}${n.subject ? ` (${n.subject})` : ''}${n.kind === 'idea' ? ` - ${ideaCatName(n.cat)}` : ''}`;
    if (n.kind === 'draw') return `${head}\n${n.title}\n${n.alt ? `وصف الرسم: ${n.alt}` : '(رسم)'}`;
    if (n.kind === 'card') return `${head}\nسؤال: ${n.title}\nجواب: ${n.body}`;
    return `${head}\n${n.title}\n${n.body}`;
  }).join('\n\n----------\n\n');
}

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function strokesToSvg(strokes, w = 360, h = 240, bg = '#FFFFFF') {
  const lines = (strokes || []).map((s) => `<polyline fill="none" stroke="${esc(s.c)}" stroke-width="${s.w || 3}" stroke-linecap="round" stroke-linejoin="round" points="${s.p.map((p) => `${(p[0] * w).toFixed(1)},${(p[1] * h).toFixed(1)}`).join(' ')}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" style="border:1px solid #999;background:${bg}">${lines}</svg>`;
}
// تصدير المفكرة كصفحة PDF: النصوص والرسوم معاً.
export function notesHtml(list, owner) {
  const body = sortNotes(list).map((n) => {
    const head = `<div class="k">${esc(KIND[n.kind] || 'ملاحظة')}${n.subject ? ` | ${esc(n.subject)}` : ''}${n.kind === 'idea' ? ` | ${esc(ideaCatName(n.cat))}` : ''}</div>`;
    if (n.kind === 'draw') return `<div class="n">${head}<h3>${esc(n.title)}</h3>${strokesToSvg(n.strokes)}${n.alt ? `<p>${esc(n.alt)}</p>` : ''}</div>`;
    if (n.kind === 'card') return `<div class="n">${head}<p><b>سؤال:</b> ${esc(n.title)}</p><p><b>جواب:</b> ${esc(n.body)}</p></div>`;
    return `<div class="n">${head}<h3>${esc(n.title)}</h3><p>${esc(n.body).replace(/\n/g, '<br/>')}</p></div>`;
  }).join('');
  return `<html dir="rtl" lang="ar"><head><meta charset="utf-8"/><style>body{font-family:-apple-system,Arial,sans-serif;padding:24px;color:#1B2A24}h1{text-align:center}.n{border:1px solid #999;border-radius:8px;padding:10px 14px;margin:10px 0;page-break-inside:avoid}.k{color:#555;font-size:12px}h3{margin:4px 0}</style></head><body><h1>مفكرتي</h1><p style="text-align:center;color:#555">${esc(owner || '')}</p>${body || '<p>المفكرة فارغة.</p>'}</body></html>`;
}
