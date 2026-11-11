// أدوات مشتركة لكتابة بنوك الأسئلة. كل دالة تنشئ سؤالاً من نوع محدد.
export const mc = (pg, text, options, answer = 0) => ({ type: 'mcq', pageRef: pg, text, options, answer });
export const tf = (pg, text, answer) => ({ type: 'tf', pageRef: pg, text, answer });
export const tfx = (pg, text, answer, fix) => ({ type: 'tfx', pageRef: pg, text, answer, fix: fix || '' });
export const fl = (pg, text, answer, accepted = []) => ({ type: 'fill', pageRef: pg, text, answer, accepted });
export const sf = (kind, pg, text, model) => ({ type: 'self', kind, pageRef: pg, text, model, points: kind === 'irab' ? 2 : 1 });
// موضوع إنشاء: لا مؤشر كلمات له، ويكتب الطالب حداً أدنى من الكلمات ثم يقارن بالنموذج ويقيّم نفسه.
export const essay = (pg, text, model, min = 40) => ({ type: 'self', kind: 'essay', pageRef: pg, text, model, min, free: true, points: 2 });
// وصل بين عمودين: كل زوج [الأول، ما يقابله].
export const mt = (pg, text, pairs) => ({ type: 'match', pageRef: pg, text, pairs });
export const od = (pg, text, items) => ({ type: 'order', pageRef: pg, text, items });
export const pk = (pg, text, need, items) => ({ type: 'pick', pageRef: pg, text, need, items, points: need });

// يعطي كل سؤال رقماً ثابتاً (مثل ar1-u3-5)، ولكل فقرة داخل «أجب عن» رقماً فرعياً.
export const makeAssign = (prefix) => (unit, list) => list.map((q, i) => {
  const id = `${prefix}-u${unit}-${i + 1}`;
  const r = { ...q, id };
  if (q.type === 'pick') r.items = q.items.map((it, k) => ({ ...it, id: `${id}-${k + 1}`, pageRef: it.pageRef || q.pageRef }));
  return r;
});
