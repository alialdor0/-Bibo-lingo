// متى يظهر بيبو أو يُصدر صوتاً من تلقاء نفسه. منطق صرف يُختبر.
// level: quiet (لا ظهور ولا صوت تلقائي) | normal (للتبويبات الرئيسية ولحظات الإنجاز فقط) | full (كل الشاشات).
// kind: tab (تبويب رئيسي) | sub (شاشة فرعية) | moment (لحظة مهمة: ترحيب، نتيجة، تلميح...).
// مع قارئ الشاشة: لا صوت ولا ظهور تلقائي ولا كلام، إلا إن سمح الطالب صراحة بالصوت مع قارئ الشاشة.
export const LEVELS = ['quiet', 'normal', 'full'];
export const TAB_CONTEXTS = ['home', 'exams', 'library', 'notebook', 'profile'];
export const ctxKind = (ctx) => (TAB_CONTEXTS.includes(ctx) ? 'tab' : 'sub');

export function autoPolicy({ level = 'normal', reader = false, withReader = false, speakOn = false, kind = 'moment' } = {}) {
  if (level === 'quiet') return { sound: false, tip: false, speak: false };
  const allowed = level === 'full' || kind === 'moment' || kind === 'tab';
  return { sound: allowed && (!reader || withReader), tip: allowed && !reader, speak: allowed && speakOn && !reader };
}

// هل تتحرك الشخصية؟ on دائماً | device بحسب «تقليل الحركة» في الجهاز | off متوقفة.
export const motionAllowed = (mode, deviceReduce) => (mode === 'off' ? false : mode === 'device' ? !deviceReduce : true);
