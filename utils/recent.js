// آخر ما فتحه الطالب: ملخصات وكتب، لزر «متابعة من حيث توقفت». أحدث عنصر أولاً، وبحد أقصى 8.
export const MAX_RECENT = 8;
export function pushRecent(list, item) {
  const rest = (list || []).filter((x) => x.key !== item.key);
  const old = (list || []).find((x) => x.key === item.key);
  return [{ ...(old || {}), ...item, at: new Date().toISOString() }, ...rest].slice(0, MAX_RECENT);
}
