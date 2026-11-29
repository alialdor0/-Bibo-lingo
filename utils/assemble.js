// أسئلة «التركيب» تحلّ محل الإجابة الكتابية: الطالب لا يكتب، بل يضغط القطع بالترتيب الصحيح.
//   words  : جملة مفرّقة إلى كلمات (عربي أو إنكليزي) يرتّبها الطالب.
//   letters: كلمة إنكليزية مفرّقة إلى حروف يركّبها الطالب.
//   digits : عدد مفرّق إلى أرقام يركّبها الطالب (مع أرقام زائدة مضلِّلة).
// المنطق هنا صرف ولا يعتمد على الواجهة، فيُختبر مباشرة. صيغة السؤال:
// { type:'assemble', mode, parts:[الصحيح بالترتيب], pool:[{id,t}] مخلوطة، answerText, meaning? , ...بقية حقول السؤال }

const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

// خلط ثابت لكل سؤال (لا يتغير عند إعادة العرض)، ويضمن ألّا يخرج بالترتيب الصحيح نفسه.
export function shuffleStable(items, seedText) {
  const base = items.map((t, i) => ({ id: `p${i}`, t }));
  if (base.length < 2) return base;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const r = rng(hash(`${seedText}#${attempt}`));
    const a = base.slice();
    for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.some((x, i) => x.t !== base[i].t)) return a;
  }
  return base.slice().reverse();
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toLatinDigits = (s) => String(s).replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
const isNumeric = (s) => /^[0-9٠-٩\s,٬.\-]+$/.test(String(s).trim()) && /[0-9٠-٩]/.test(String(s));
const isLatinWord = (s) => /^[A-Za-z'’-]+$/.test(String(s).trim());
const isLatinText = (s) => /^[A-Za-z0-9'’,.?!\-\s]+$/.test(String(s).trim()) && /[A-Za-z]/.test(String(s));

// بنّاء السؤال. extra: قطع زائدة مضلِّلة (اختياري).
export function makeAssemble(base, mode, parts, extra = []) {
  const seed = `${base.id || ''}|${base.text || ''}`;
  const all = [...parts, ...extra];
  return {
    ...base,
    type: 'assemble', mode, parts, pool: shuffleStable(all, seed),
    answerText: mode === 'words' ? parts.join(' ') : parts.join(''),
  };
}

// أرقام زائدة (حتى 2) ليست كلها من أرقام الجواب فيصير التركيب تفكيراً لا مجرد ترتيب.
const digitDistractors = (digits, seed) => {
  const r = rng(hash(seed));
  const pool = '0123456789'.split('');
  const out = [];
  while (out.length < Math.min(2, Math.max(1, Math.floor(digits.length / 3) + 1))) {
    const d = pool[Math.floor(r() * pool.length)];
    if (!out.includes(d)) out.push(d);
  }
  return out;
};

// يحوّل سؤالاً كتابياً (fill أو self القصير) إلى تركيب. يعيد null إن لم يصلح (يبقى كما هو أو يُحوَّل لاختيار).
export function toAssemble(q) {
  if (!q || (q.type !== 'fill' && q.type !== 'self')) return null;
  const ans = String(q.answer || q.model || '').trim();
  if (!ans) return null;
  const seed = `${q.id || ''}|${q.text || ''}`;
  if (isNumeric(ans)) {
    const clean = toLatinDigits(ans).replace(/[\s,٬]/g, '');
    if (clean.length < 1 || clean.length > 12) return null;
    const parts = Array.from(clean);
    return makeAssemble(q, 'digits', parts, digitDistractors(parts, seed));
  }
  if (isLatinWord(ans) && ans.length >= 3 && ans.length <= 14) {
    return makeAssemble(q, 'letters', Array.from(ans.toLowerCase()));
  }
  const words = ans.replace(/[.،؛!؟?]+$/u, '').split(/\s+/).filter(Boolean);
  if (words.length >= 2 && words.length <= 9) return makeAssemble(q, 'words', words);
  if (words.length === 1) return toAssembleLetters(q, words[0]); // كلمة عربية واحدة: تُركَّب من حروفها
  return null;
}

// كلمة عربية واحدة تُركَّب من حروفها المنفصلة.
export function toAssembleLetters(q, word) {
  const chars = Array.from(String(word).trim()).filter((c) => !/\s/.test(c));
  return chars.length >= 3 && chars.length <= 10 ? makeAssemble(q, 'letters', chars) : null;
}


// ── الإجابات الطويلة: بدل أن يكتبها الطالب، يرتّب جملها أو مقاطعها ──
const splitSentences = (t) => String(t).split(/(?<=[.؟!?؛])\s+|\n+/u).map((x) => x.trim().replace(/^[\-•\d\u0660-\u0669]+[.)\-]\s*/u, '')).filter(Boolean);
const chunkWords = (words, size) => { const out = []; for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size).join(' ')); return out; };

// جواب طويل (self غير الإنشاء الحر) ← order بجمله، أو assemble بمقاطع قصيرة إن كان جملة واحدة طويلة.
export function toOrderOrChunks(q) {
  if (!q || q.type !== 'self' || q.free) return null;
  const model = String(q.model || '').trim();
  if (!model) return null;
  const sents = splitSentences(model);
  if (sents.length >= 2 && sents.length <= 6 && sents.every((x) => x.split(/\s+/).length <= 30)) {
    return { ...q, type: 'order', items: sents, answer: undefined };
  }
  const words = model.replace(/[.،؛!؟?]+$/u, '').split(/\s+/).filter(Boolean);
  if (sents.length === 1 && words.length >= 10 && words.length <= 30) {
    // الأفضل أن تُقسَّم الجملة عند علامات الوقف الطبيعية (، : ؛) حتى تبقى المقاطع ذات معنى.
    let parts = model.replace(/[.؟!?]+$/u, '').split(/(?<=[،,:؛])\s+/u).map((x) => x.trim()).filter(Boolean);
    const merged = [];
    parts.forEach((x) => { if (merged.length && x.split(/\s+/).length < 2) merged[merged.length - 1] += ` ${x}`; else merged.push(x); });
    parts = merged;
    const okNatural = parts.length >= 3 && parts.length <= 7 && parts.every((x) => x.split(/\s+/).length <= 8);
    // إن لم تنقسم بشكل طبيعي نقسّمها آلياً فقط إن كانت قصيرة (حتى 18 كلمة)؛ الأطول يبقى كما هو ليُعاد تبسيطه يدوياً.
    if (!okNatural) parts = words.length <= 18 ? chunkWords(words, words.length <= 15 ? 4 : 5) : [];
    if (parts.length >= 3 && parts.length <= 7) return { ...makeAssemble(q, 'words', parts), chunked: true };
  }
  return null;
}

// يحوّل كل الأسئلة الكتابية في قائمة، ويترك الباقي كما هو. يعيد القائمة وعدد ما تحوّل وما بقي كتابياً.
export function convertWritten(list) {
  let converted = 0; const left = [];
  const out = list.map((q) => {
    if (q.type !== 'fill' && q.type !== 'self') return q;
    const a = toAssemble(q) || toOrderOrChunks(q);
    if (a) { converted += 1; return a; }
    left.push(q.id || q.text);
    return q;
  });
  return { questions: out, converted, left };
}

// ── التصحيح ──
const joinPicked = (q, ids) => ids.map((id) => (q.pool.find((x) => x.id === id) || {}).t || '');
export function pickedTexts(q, ids) { return joinPicked(q, ids); }

export function checkAssemble(q, ids) {
  const got = joinPicked(q, ids);
  const ok = got.length === q.parts.length && got.every((t, i) => t === q.parts[i]);
  let prefix = 0;
  while (prefix < got.length && got[prefix] === q.parts[prefix]) prefix += 1;
  return { ok, prefix, full: got.length === q.parts.length };
}

// ── كلام بيبو المرشد (بصيغة المخاطب) ──
export function guideInstruction(q) {
  if (q.mode === 'digits') return `ركّب العدد بنفسك: اضغط على الأرقام بالترتيب الصحيح. العدد يتكوّن من ${q.parts.length} ${q.parts.length === 1 ? 'خانة' : 'خانات'}، وانتبه فبعض الأرقام زائدة.`;
  if (q.mode === 'letters') return `ركّب الكلمة: اضغط على الحروف واحداً بعد الآخر لتكوّن الكلمة${q.meaning ? ` التي معناها «${q.meaning}»` : ''}. إن أخطأت اضغط على الحرف لتعيده.`;
  return 'رتّب الكلمات لتكوّن جملة صحيحة: اضغط على كل كلمة بحسب موضعها في الجملة. وإن أخطأت اضغط عليها لتعيدها.';
}

export function guideFeedback(q, res) {
  if (res.ok) return 'أحسنت! ركّبتها صحيحة.';
  if (!res.full) return 'ما زال ينقصك بعض القطع، أكمل.';
  if (res.prefix === 0) return 'ليست صحيحة. ابدأ من جديد وفكّر بالقطعة الأولى.';
  const unit = q.mode === 'words' ? 'كلمة' : q.mode === 'digits' ? 'رقم' : 'حرف';
  return `قريب! أول ${res.prefix} ${unit} صحيحة، والخطأ بعدها. صحّح وحاول مرة ثانية.`;
}

// معرّفات القطع التي كشفها بيبو (أول n قطعة من الجواب) لتوضع مقفلة في مكانها.
export function lockedIds(q, n) {
  const used = new Set(); const ids = [];
  for (let i = 0; i < Math.min(n || 0, q.parts.length); i += 1) {
    const t = q.pool.find((x) => x.t === q.parts[i] && !used.has(x.id));
    if (t) { used.add(t.id); ids.push(t.id); }
  }
  return ids;
}
