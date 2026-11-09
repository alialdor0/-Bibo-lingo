// يقسّم الفقرة إلى جمل وأسطر قصيرة، يتنقل بينها قارئ الشاشة عنصراً عنصراً بدل قراءة الفقرة قطعة واحدة.
export function splitLines(text, max = 100, min = 18) {
  const raw = (String(text).match(/[^.؟?!؛:]+[.؟?!؛:]*\s*/g) || [String(text)]).map((x) => x.trim()).filter(Boolean);
  const merged = []; let buf = '';
  for (const part of raw) {
    buf = buf ? `${buf} ${part}` : part;
    if (buf.length >= min) { merged.push(buf); buf = ''; }
  }
  if (buf) { if (merged.length) merged[merged.length - 1] += ` ${buf}`; else merged.push(buf); }
  const out = [];
  for (const m of merged) {
    let s = m;
    while (s.length > max) {
      let cut = Math.max(s.lastIndexOf('،', max), s.lastIndexOf(',', max));
      if (cut < min) cut = s.lastIndexOf(' ', max);
      if (cut < min) cut = max;
      out.push(s.slice(0, cut + 1).trim()); s = s.slice(cut + 1).trim();
    }
    if (s) out.push(s);
  }
  return out;
}
