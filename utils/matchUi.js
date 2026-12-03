// أسئلة «صِل»: بعض الأسئلة تكرر النص نفسه في الجهة اليمنى (اسمية، فعلية، اسمية، فعلية). كان الخيار المكرر يظهر مرتين
// ويُصحَّح بموضعه لا بنصه، فيحار الطالب ويُحتسب الصواب خطأ إن ضغط الخيار المطابق الآخر. الآن يظهر النص المتكرر مرة واحدة،
// ويُستعمل بقدر تكراره، ويُقارن التصحيح بالنص.
export const cleanText = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
export const sameChoice = (a, b) => cleanText(a) === cleanText(b);

// مجموعات الخيارات بترتيب العرض: { text, rep (أول موضع للنص)، cap (كم مرة يُستعمل) }.
export function matchGroups(pairs, order) {
  const m = new Map();
  order.forEach((r) => {
    const t = cleanText(pairs[r][1]);
    if (!m.has(t)) m.set(t, { text: t, rep: r, cap: 0 });
    m.get(t).cap += 1;
  });
  return [...m.values()];
}

// العناصر اليسرى (مفاتيح نصية) التي وصلها الطالب بهذه المجموعة.
export const usersOf = (pairs, a, group) => Object.keys(a || {}).filter((k) => a[k] !== undefined && pairs[a[k]] && sameChoice(pairs[a[k]][1], group.text));

// يصل العنصر sel بالمجموعة. إن استُعمل الخيار بكامل عدده يُفكّ أقدم وصل به (كما كان في الخيار الفريد).
export function assignMatch(pairs, a, sel, group) {
  const users = usersOf(pairs, a, group);
  const next = { ...(a || {}) };
  if (!users.includes(String(sel)) && users.length >= group.cap) delete next[users[0]];
  next[sel] = group.rep;
  return next;
}

const TIMES = { 2: 'مرتين', 3: 'ثلاث مرات', 4: 'أربع مرات' };
// نص الخيار المعروض: المتكرر يذكر كم بقي منه.
export function groupLabel(pairs, a, g) {
  if (g.cap < 2) return g.text;
  const left = g.cap - usersOf(pairs, a, g).length;
  return `${g.text} • ${left <= 0 ? `استُعمل ${TIMES[g.cap] || `${g.cap} مرات`}` : `يتبقى ${left} من ${g.cap}`}`;
}
