// مساعدات بيبو: بديل زر «إظهار الإجابة النموذجية».
// بيبو يساعد بدرجات متدرّجة، وكل مساعدة لها كلفة (نسبة تُخصم من درجة السؤال) تُسجَّل على الطالب.
// الاستعمال:
//   const helps = availableHelps(q, ctx);            // قائمة أزرار المساعدة المناسبة لنوع السؤال
//   const h = runHelp('start', q, ctx);              // { text, spoken, cost, removeOptions?, reveal? }
//   const msg = biboReaction('wrong', q, seed);      // رد بيبو بعد التصحيح
// ctx = { summary?, shownOptions?, used?: string[], seed?: number, revealed?: number }
import { candidatesOf, isNumericAnswer, isTypedQuestion, normalizeText, pickField, toLatinDigits } from './answerCheck';

// كلفة كل مساعدة من درجة السؤال (0 = مجانية).
export const HELP_COST = {
  where: 0, think: 0, cheer: 0, recall: 0,
  length: 0.05, start: 0.1, mask: 0.2, keywords: 0.2, eliminate: 0.2, pair: 0.2, next: 0.2,
  explain: 0.4, fill: 0.6,
};

const LABELS = {
  where: 'أين أجد الجواب؟',
  recall: 'ذكّرني من الملخص',
  think: 'فكّر معي',
  cheer: 'شجّعني',
  length: 'كم طول الجواب؟',
  start: 'ابدأ لي الجواب',
  mask: 'أظهر بعض الحروف',
  keywords: 'أعطني كلمات مفتاحية',
  eliminate: 'احذف خيارين خاطئين',
  pair: 'اقترح لي زوجاً صحيحاً',
  next: 'ما العنصر التالي؟',
  explain: 'اشرح لي بيبو',
  fill: 'أكمل الجواب معي',
};

// ───────────── أدوات ─────────────
const hash = (s) => { let h = 0; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
const pick = (pool, q, seed = 0, salt = '') => pool[(hash((q && q.id) || '') + hash(salt) + seed) % pool.length];

const stripRef = (why) => String(why || '').split('\n').filter((l) => !l.includes('📖')).join(' ').trim();
const wordsOf = (s) => normalizeText(s).split(' ').filter(Boolean);

// نص الإجابة الصحيحة لكل نوع سؤال.
export function answerText(q) {
  if (!q) return '';
  if (q.type === 'mc') return String(q.options?.[pickField(q, ['answer', 'correct', 'correctIndex']) ?? 0] ?? '');
  if (q.type === 'tf') return pickField(q, ['answer', 'correct']) === false ? 'خطأ' : 'صح';
  if (q.type === 'tfx') return pickField(q, ['answer', 'correct']) === false ? `خطأ، والصواب: ${q.fix || ''}`.trim() : 'صح';
  if (q.type === 'od') return (q.items || []).join('، ثم ');
  if (q.type === 'mt') return (q.pairs || []).map((p) => (Array.isArray(p) ? p.join(' ← ') : `${p.left ?? p.a ?? ''} ← ${p.right ?? p.b ?? ''}`)).join('، ');
  return candidatesOf(q)[0] || '';
}

// أقرب قسم في ملخص الدرس لسؤال معيّن (لتوجيه الطالب إلى مراجعته).
export function bestSection(q, summary) {
  if (!summary || !Array.isArray(summary.sections)) return null;
  const qw = new Set(wordsOf(`${q.text} ${candidatesOf(q)[0] || ''}`).filter((w) => w.length > 2));
  let best = null, bestHit = 1;
  for (const s of summary.sections) {
    if (/^(تنبيه|خلاصة)/.test(s.h)) continue;
    const hit = wordsOf(s.body).filter((w) => qw.has(w)).length;
    if (hit > bestHit) { best = s.h; bestHit = hit; }
  }
  return best;
}

function maskedWord(w, ratio) {
  const chars = [...w];
  if (chars.length <= 1) return w;
  return chars.map((c, i) => (i === 0 || (i % 2 === 1 && ratio >= 0.5) || (ratio >= 0.75 && i === chars.length - 1) ? c : '•')).join('');
}

// ───────────── جمل بيبو (متنوعة وتتبدل مع كل مرة) ─────────────
const OPEN = [
  'فكرة صغيرة مني:', 'تعال أهمس لك بشيء:', 'سأعطيك طرف الخيط:', 'خذ هذه النصيحة من بيبو:',
  'أنت قريب، جرّب هذا:', 'لحظة، عندي تلميح:', 'هيا نحلّها معاً:', 'انتبه معي لهذه النقطة:',
];
const CHEER = [
  'أنت تتقدّم، حتى الخطأ خطوة نحو الفهم!', 'خذ نفساً عميقاً وأعد قراءة السؤال ببطء، أنت قادر.',
  'العلماء الكبار أخطأوا كثيراً قبل أن ينجحوا، فلا تتوقف.', 'كل محاولة تقرّبك أكثر، وأنا معك.',
  'ركّز على كلمة السؤال الأهم، فهي تدلّك على الجواب.', 'ما شاء الله عليك، واصل وستصل!',
  'جرّب أن تقول الجواب بصوتك أولاً ثم اكتبه.', 'لا تستعجل، الفهم أهم من السرعة.',
];
const RIGHT = [
  'صح! أحسنت يا بطل 🌟', 'صح، ما شاء الله عليك!', 'إجابة صحيحة، استمر هكذا 👏',
  'صح مئة بالمئة، فخور بك!', 'ممتاز! جوابك في محله.', 'صح، عقلك يعمل بسرعة اليوم!',
  'بارك الله فيك، صح.', 'رائع! خطوة جديدة نحو الإتقان.',
];
const WRONG = [
  'خطأ، لا بأس، حاول مرة أخرى.', 'خطأ، لكن المحاولة شجاعة. أعد التفكير قليلاً.',
  'ليست هذه، جرّب مرة أخرى وأنا بجانبك.', 'خطأ، اقرأ السؤال مرة ثانية بهدوء.',
  'ليس تماماً، اطلب مني تلميحاً إن شئت.', 'خطأ، لكنك ستصيب في المرة القادمة.',
];
const CLOSE = [
  'خطأ، لكنك قريب جداً! أعد صياغة جوابك.', 'قريب من الصواب، ينقصك شيء بسيط.',
  'أوشكت! راجع الكلمات المهمة في جوابك.', 'خطأ، لكن فكرتك في الاتجاه الصحيح.',
  'اقتربت من الجواب، دقّق أكثر.', 'جوابك ناقص قليلاً، أضف المعلومة المفقودة.',
];
const EMPTY = ['اكتب جوابك أولاً ثم اضغط تحقق.', 'لم تكتب شيئاً بعد، جرّب حتى لو كنت غير متأكد.', 'الحقل فارغ، اكتب ما تظنه وأنا أصحّحه لك.'];
const TF_WORDS = [
  [/(^|\s)(كل|جميع)(\s|$)/, 'انتبه إلى كلمة «كل»: العبارات التي تعمّم على الجميع تحتاج حذراً، فقد يوجد استثناء.'],
  [/(^|\s)(دائما|دائماً|أبدا|أبداً)(\s|$)/, 'كلمتا «دائماً» و«أبداً» تجعلان العبارة قوية جداً، فاسأل نفسك: هل يوجد استثناء؟'],
  [/(^|\s)(فقط|وحده|وحدها)(\s|$)/, 'كلمة «فقط» تحصر المعنى، فتأكد هل الكتاب يقول إنه الوحيد حقاً.'],
  [/(^|\s)(لا|ليس|ليست|لم)(\s|$)/, 'في العبارة نفي، فاقرأها مرتين وانتبه إلى معنى النفي.'],
];
const TF_GENERIC = [
  'اقرأ العبارة ببطء ثم اسأل نفسك: هل أتذكر هذه المعلومة من الدرس؟',
  'قارن العبارة بما قرأته في الملخص، فإن اختلف شيء فيها فهي خطأ غالباً.',
  'ابحث عن رقم أو اسم أو كلمة قد تكون بدّلتها العبارة عن الأصل.',
];

// ───────────── المساعدات المتاحة حسب نوع السؤال ─────────────
export function availableHelps(q, ctx = {}) {
  const used = new Set(ctx.used || []);
  const base = ['where'];
  if (ctx.summary) base.push('recall');
  let kinds;
  switch (q?.type) {
    case 'mc': kinds = [...base, 'eliminate', 'explain']; break;
    case 'tf': case 'tfx': kinds = [...base, 'think', 'explain']; break;
    case 'mt': kinds = [...base, 'pair', 'explain']; break;
    case 'od': kinds = [...base, 'next', 'explain']; break;
    default: {
      if (!isTypedQuestion(q)) { kinds = [...base, 'explain']; break; }
      const long = wordsOf(answerText(q)).length > 6 && !isNumericAnswer(q);
      kinds = [...base, 'length', 'start', long ? 'keywords' : 'mask', 'explain'];
    }
  }
  kinds.push('cheer');
  return kinds.filter((k) => k === 'cheer' || !used.has(k)).map((k) => ({ kind: k, label: LABELS[k], cost: HELP_COST[k] }));
}

// ───────────── تنفيذ مساعدة ─────────────
export function runHelp(kind, q, ctx = {}) {
  const seed = ctx.seed || 0;
  const cost = HELP_COST[kind] ?? 0;
  const op = pick(OPEN, q, seed, kind);
  const done = (text, extra = {}) => ({ kind, cost, text, spoken: extra.spoken || text, ...extra });
  const answer = answerText(q);

  switch (kind) {
    case 'where':
      return done(`${op} الجواب في صفحة ${q.pageRef} من كتابك. افتحها وابحث عن كلمات السؤال المهمة.`);
    case 'recall': {
      const sec = bestSection(q, ctx.summary);
      return done(sec ? `${op} راجع في ملخص الدرس قسم «${sec}»، ففيه ما تحتاجه.` : `${op} راجع ملخص الدرس وخلاصته، ثم عد إلى السؤال.`);
    }
    case 'think': {
      const hit = TF_WORDS.find(([re]) => re.test(` ${normalizeText(q.text)} `));
      return done(`${op} ${hit ? hit[1] : pick(TF_GENERIC, q, seed, 'tf')}`);
    }
    case 'cheer':
      return done(pick(CHEER, q, seed, 'cheer'));
    case 'length': {
      if (isNumericAnswer(q)) {
        const digits = toLatinDigits(answer).replace(/\D/g, '').length;
        return done(`${op} الجواب عدد فيه ${digits} ${digits <= 10 ? 'أرقام' : 'رقماً'}.`);
      }
      const n = wordsOf(answer).length;
      return done(`${op} الجواب ${n === 1 ? 'كلمة واحدة' : n === 2 ? 'كلمتان' : n <= 10 ? `${n} كلمات` : `${n} كلمة`}.`);
    }
    case 'start': {
      if (isNumericAnswer(q)) {
        const first = toLatinDigits(answer).match(/\d/)?.[0];
        return done(`${op} الجواب يبدأ بالرقم ${first}.`);
      }
      const ws = answer.split(/\s+/).filter(Boolean);
      const lead = ws.slice(0, 1).map((w) => [...w].slice(0, 2).join('')).join('');
      return done(`${op} الجواب يبدأ بـ «${lead}».`, { spoken: `${op} الجواب يبدأ بالحرفين ${[...lead].join(' ثم ')}.` });
    }
    case 'mask': {
      if (isNumericAnswer(q)) {
        const t = toLatinDigits(answer).replace(/\s+/g, '');
        const shown = [...t].map((c, i) => (/\d/.test(c) && i % 2 === 1 ? '•' : c)).join('');
        return done(`${op} الجواب هكذا: ${shown}`, { spoken: `${op} الجواب عدد تظهر بعض أرقامه وتغيب أخرى، وقد عرضته لك على الشاشة.` });
      }
      const ws = answer.split(/\s+/).filter(Boolean);
      const ratio = ws.length <= 3 ? 0.5 : 0.75;
      const masked = ws.map((w, i) => (i % 2 === 0 ? maskedWord(w, ratio) : '•'.repeat(Math.min(4, [...w].length)))).join(' ');
      return done(`${op} الجواب هكذا: ${masked}`, { spoken: `${op} الجواب فيه ${ws.length} كلمات تبدأ الأولى بـ ${[...ws[0]][0]}.` });
    }
    case 'keywords': {
      const keys = [...new Set(wordsOf(answer).filter((w) => w.length > 3))]
        .sort((a, b) => hash(`${q.id}${a}`) - hash(`${q.id}${b}`)).slice(0, 3);
      const shown = answer.split(/\s+/).filter((w) => keys.includes(normalizeText(w)));
      return done(`${op} في الجواب كلمات مهمة مثل: ${(shown.length ? shown : keys).join('، ')}. حاول أن تبني جملتك حولها.`);
    }
    case 'eliminate': {
      const shown = ctx.shownOptions || q.options || [];
      const right = answer;
      const wrong = shown.map((o, i) => ({ o, i })).filter((x) => x.o !== right);
      const remove = wrong.sort((a, b) => hash(`${q.id}${a.o}`) - hash(`${q.id}${b.o}`)).slice(0, 2).map((x) => x.i);
      return done(`${op} حذفت لك خيارين لا يصلحان، اختر من الباقي.`, { removeOptions: remove });
    }
    case 'pair': {
      const pairs = q.pairs || [];
      const i = Math.min(ctx.revealed || 0, Math.max(0, pairs.length - 1));
      const p = pairs[i];
      const [l, r] = Array.isArray(p) ? p : [p?.left ?? p?.a, p?.right ?? p?.b];
      return done(`${op} صِل «${l}» مع «${r}»، ثم أكمل الباقي.`, { revealIndex: i });
    }
    case 'next': {
      const items = q.items || [];
      const i = Math.min(ctx.revealed || 0, Math.max(0, items.length - 1));
      return done(`${op} العنصر رقم ${i + 1} في الترتيب هو «${items[i]}».`, { revealIndex: i });
    }
    case 'explain': {
      const why = stripRef(q.why);
      return done(why ? `يقول بيبو: ${why}` : `${op} راجع صفحة ${q.pageRef} وستجد الشرح.`);
    }
    case 'fill':
      return done(`إليك الجواب: ${answer}. ${pick(CHEER, q, seed, 'fillcheer')}`, { reveal: answer });
    default:
      return done(pick(CHEER, q, seed, 'x'));
  }
}

// «أكمل الجواب معي»: تظهر فقط بعد محاولتين خاطئتين، وتُسجَّل على الطالب مع الخصم.
export const FILL_AFTER_WRONG = 2;
export const canFill = (wrongAttempts) => wrongAttempts >= FILL_AFTER_WRONG;

// ───────────── رد بيبو بعد التصحيح ─────────────
export function biboReaction(status, q, seed = 0) {
  const pool = status === 'correct' ? RIGHT : status === 'close' ? CLOSE : status === 'empty' ? EMPTY : WRONG;
  return pick(pool, q, seed, status);
}

// مجموع خصم المساعدات من درجة السؤال (بين 0 و1).
export const totalPenalty = (usedKinds) => Math.min(1, (usedKinds || []).reduce((s, k) => s + (HELP_COST[k] || 0), 0));
