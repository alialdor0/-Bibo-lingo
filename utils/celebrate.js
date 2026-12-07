// مواصفات قصاصات الاحتفال (رموز تتساقط). حتمية بحسب البذرة فلا يتغير شكلها مع كل رسم، وتُختبر خارج الواجهة.
const EMOJIS = ['🎉', '⭐', '✨', '🎊', '🌟', '💚'];
const rnd = (seed) => { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
export function confettiSpec(count = 16, seed = 1) {
  const r = rnd(seed);
  return Array.from({ length: count }, (_, i) => ({
    emoji: EMOJIS[Math.floor(r() * EMOJIS.length)],
    x: r(),                                     // موضع أفقي نسبي 0..1
    size: 18 + Math.round(r() * 14),
    delay: Math.round(r() * 900),
    duration: 2200 + Math.round(r() * 1400),
    drift: Math.round((r() - 0.5) * 90),
    spin: Math.round((r() - 0.5) * 720),
    i,
  }));
}
// هل نحتفل؟ نجاح واضح فقط (80 فأكثر)، حتى لا يفقد الاحتفال معناه.
export const shouldCelebrate = (percent) => Number(percent) >= 80;
