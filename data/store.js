// متجر المكافآت: تُفتح عناصره بالجواهر أو بالشارات أو بالتفوق في المواد، وبعضها موسمي.
export const CATS = [['cover', 'الأغلفة'], ['pen', 'الأقلام'], ['sticker', 'الملصقات']];
export const COLLECTIONS = { basic: 'الأساسيات', subjects: 'مجموعة المواد', achieve: 'مجموعة الإنجازات', season: 'مجموعة الموسم' };
// المواسم بحسب الشهر (السنة الدراسية العراقية: الصيف عطلة).
export const SEASONS = { winter: { name: 'الشتاء', months: [12, 1, 2] }, spring: { name: 'الربيع', months: [3, 4, 5] }, summer: { name: 'الصيف', months: [6, 7, 8] }, autumn: { name: 'الخريف', months: [9, 10, 11] } };
export const currentSeason = (month) => Object.keys(SEASONS).find((k) => SEASONS[k].months.includes(month));

// requires: { subject } يُفتح بالنجاح في أي اختبار من المادة، { badge } يُمنح مجاناً مع الشارة. season: متاح للشراء في موسمه فقط.
export const STORE_ITEMS = [
  { id: 'cv-blue', cat: 'cover', col: 'basic', name: 'غلاف أزرق', price: 20, color: '#1D4ED8' },
  { id: 'cv-red', cat: 'cover', col: 'basic', name: 'غلاف أحمر', price: 20, color: '#B91C1C' },
  { id: 'cv-purple', cat: 'cover', col: 'basic', name: 'غلاف بنفسجي', price: 25, color: '#6D28D9' },
  { id: 'cv-gold', cat: 'cover', col: 'basic', name: 'غلاف ذهبي', price: 40, color: '#B45309' },
  { id: 'pn-blue', cat: 'pen', col: 'basic', name: 'قلم أزرق', price: 10, color: '#1D4ED8' },
  { id: 'pn-red', cat: 'pen', col: 'basic', name: 'قلم أحمر', price: 10, color: '#B91C1C' },
  { id: 'pn-green', cat: 'pen', col: 'basic', name: 'قلم أخضر', price: 10, color: '#15803D' },
  { id: 'pn-purple', cat: 'pen', col: 'basic', name: 'قلم بنفسجي', price: 15, color: '#7E22CE' },
  { id: 'st-star', cat: 'sticker', col: 'basic', name: 'نجمة', price: 5, emoji: '⭐' },
  { id: 'st-rocket', cat: 'sticker', col: 'basic', name: 'صاروخ', price: 10, emoji: '🚀' },
  { id: 'st-owl', cat: 'sticker', col: 'basic', name: 'بومة', price: 15, emoji: '🦉' },
  { id: 'st-books', cat: 'sticker', col: 'basic', name: 'كتب', price: 15, emoji: '📚' },
  { id: 'st-trophy', cat: 'sticker', col: 'basic', name: 'كأس', price: 30, emoji: '🏆' },
  // عناصر المواد: تُفتح بعد النجاح في اختبار من المادة.
  { id: 'st-atom', cat: 'sticker', col: 'subjects', name: 'ذرة (الفيزياء)', price: 15, emoji: '⚛️', requires: { subject: 'الفيزياء' } },
  { id: 'st-dna', cat: 'sticker', col: 'subjects', name: 'حمض نووي (الأحياء)', price: 15, emoji: '🧬', requires: { subject: 'علم الأحياء' } },
  { id: 'st-calc', cat: 'sticker', col: 'subjects', name: 'قسمة (الرياضيات)', price: 15, emoji: '➗', requires: { subject: 'الرياضيات' } },
  { id: 'st-globe', cat: 'sticker', col: 'subjects', name: 'كرة أرضية (الاجتماعيات)', price: 15, emoji: '🌍', requires: { subject: 'الاجتماعيات' } },
  { id: 'st-quill', cat: 'sticker', col: 'subjects', name: 'ريشة (اللغة العربية)', price: 15, emoji: '🪶', requires: { subject: 'اللغة العربية' } },
  { id: 'st-moon', cat: 'sticker', col: 'subjects', name: 'هلال (التربية الإسلامية)', price: 15, emoji: '🌙', requires: { subject: 'القرآن الكريم والتربية الإسلامية' } },
  { id: 'cv-science', cat: 'cover', col: 'subjects', name: 'غلاف العلوم', price: 25, color: '#0F766E', requires: { subject: 'الفيزياء' } },
  // عناصر الشارات: تُمنح مجاناً عند نيل الشارة.
  { id: 'st-flame', cat: 'sticker', col: 'achieve', name: 'لهب الاستمرارية', emoji: '🔥', requires: { badge: 'streak-7' } },
  { id: 'st-brain', cat: 'sticker', col: 'achieve', name: 'عقل متقن', emoji: '🧠', requires: { badge: 'master-unit' } },
  { id: 'st-shine', cat: 'sticker', col: 'achieve', name: 'نجمة لامعة', emoji: '🌟', requires: { badge: 'perfect' } },
  { id: 'pn-gold', cat: 'pen', col: 'achieve', name: 'قلم ذهبي', color: '#A16207', requires: { badge: 'focus-5' } },
  { id: 'cv-grad', cat: 'cover', col: 'achieve', name: 'غلاف المتخرج', color: '#1E3A8A', requires: { badge: 'subject-done' } },
  // عناصر موسمية: تُشترى في موسمها فقط.
  { id: 'st-snow', cat: 'sticker', col: 'season', name: 'ندفة ثلج', price: 12, emoji: '❄️', season: 'winter' },
  { id: 'cv-winter', cat: 'cover', col: 'season', name: 'غلاف الشتاء', price: 25, color: '#0E7490', season: 'winter' },
  { id: 'st-flower', cat: 'sticker', col: 'season', name: 'زهرة', price: 12, emoji: '🌸', season: 'spring' },
  { id: 'pn-spring', cat: 'pen', col: 'season', name: 'قلم الربيع', price: 12, color: '#BE185D', season: 'spring' },
  { id: 'st-sun', cat: 'sticker', col: 'season', name: 'شمس', price: 12, emoji: '☀️', season: 'summer' },
  { id: 'cv-summer', cat: 'cover', col: 'season', name: 'غلاف الصيف', price: 25, color: '#CA8A04', season: 'summer' },
  { id: 'st-leaf', cat: 'sticker', col: 'season', name: 'ورقة خريف', price: 12, emoji: '🍂', season: 'autumn' },
  { id: 'cv-autumn', cat: 'cover', col: 'season', name: 'غلاف الخريف', price: 25, color: '#9A3412', season: 'autumn' },
];
export const findItem = (id) => STORE_ITEMS.find((i) => i.id === id);
// قيمة العنصر المستخدم (لون أو ملصق) أو القيمة الافتراضية.
export function equippedValue(inv, cat, fallback) {
  const it = findItem(inv && inv.equipped && inv.equipped[cat]);
  return it ? (it.color || it.emoji) : fallback;
}

// حالة العنصر للطالب: ctx = { owned, gems, badges, passedSubjects: [..], month }.
export function itemState(it, ctx) {
  if (ctx.owned.includes(it.id)) return { kind: 'owned', text: 'امتلكته' };
  const r = it.requires || {};
  if (r.badge) {
    const has = !!(ctx.badges && ctx.badges[r.badge]);
    return has ? { kind: 'claim', text: 'استلمه مجاناً، فقد نلت الشارة' } : { kind: 'locked', text: `يُفتح بنيل شارة (${ctx.badgeName ? ctx.badgeName(r.badge) : r.badge})` };
  }
  if (r.subject && !ctx.passedSubjects.includes(r.subject)) return { kind: 'locked', text: `يُفتح بعد النجاح في اختبار من مادة ${r.subject}` };
  if (it.season && currentSeason(ctx.month) !== it.season) return { kind: 'locked', text: `متاح في موسم ${SEASONS[it.season].name} فقط` };
  return ctx.gems >= it.price ? { kind: 'buy', text: `${it.price} جوهرة` } : { kind: 'poor', text: `${it.price} جوهرة، ينقصك ${it.price - ctx.gems}` };
}
