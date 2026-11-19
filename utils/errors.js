// مركز مراجعة الأخطاء: لكل سؤال أخطأ فيه الطالب سجل: w عدد الأخطاء، r الإجابات الصحيحة المتتالية بعد آخر خطأ، m متقن، g أُعطيت جوهرة الإتقان.
export const MASTER_AFTER = 2;

export function applyDetails(errors, details, nowIso) {
  const next = { ...(errors || {}) }; let gems = 0;
  details.forEach(({ q, fraction }) => {
    if (!q || !q.id) return;
    const e = next[q.id];
    if (fraction < 1) {
      next[q.id] = { w: (e ? e.w : 0) + 1, r: 0, first: e ? e.first : nowIso, last: nowIso, m: false, g: e ? !!e.g : false };
    } else if (e && !e.m) {
      const r = (e.r || 0) + 1; const m = r >= MASTER_AFTER;
      const g = e.g || m;
      if (m && !e.g) gems += 1;
      next[q.id] = { ...e, r, m, g, ...(m ? { mAt: nowIso } : {}) };
    }
  });
  return { errors: next, gems };
}

export function setMastered(errors, id, value) {
  const e = (errors || {})[id]; if (!e) return { errors, gems: 0 };
  const gems = value && !e.g ? 1 : 0;
  return { errors: { ...errors, [id]: { ...e, m: !!value, r: value ? Math.max(e.r || 0, MASTER_AFTER) : 0, g: e.g || value, ...(value ? { mAt: new Date().toISOString() } : {}) } }, gems };
}

export const openErrorIds = (errors) => Object.keys(errors || {}).filter((id) => !errors[id].m);
export function errorStats(errors) {
  const ids = Object.keys(errors || {}); const m = ids.filter((id) => errors[id].m).length;
  return { total: ids.length, mastered: m, open: ids.length - m, percent: ids.length ? Math.round((m / ids.length) * 100) : 0 };
}
