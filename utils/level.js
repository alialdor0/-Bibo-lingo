// المستوى التعليمي: يرتفع بمجموع سلوكيات (قراءة، حل، مراجعة، تركيز، استمرار، ملاحظات)، وليس بالاختبارات وحدها.
export const LEVELS = [
  { min: 0, name: 'قارئ مبتدئ' }, { min: 20, name: 'متعلم مستمر' }, { min: 60, name: 'باحث نشيط' },
  { min: 140, name: 'متقن المادة' }, { min: 300, name: 'عالم صغير' },
];
export function effortPoints(o) {
  return o.lessons * 3 + o.exams * 2 + o.er.mastered * 2 + o.sessions * 3 + o.bestStreak * 2 + o.notes + o.cardReviews + Math.floor(o.pages / 10);
}
export function levelOf(o) {
  const pts = effortPoints(o);
  let i = 0; LEVELS.forEach((l, k) => { if (pts >= l.min) i = k; });
  const next = LEVELS[i + 1] || null;
  return { index: i, name: LEVELS[i].name, points: pts, next, toNext: next ? next.min - pts : 0, percent: next ? Math.round(((pts - LEVELS[i].min) / (next.min - LEVELS[i].min)) * 100) : 100 };
}
