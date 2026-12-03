// منطق عرض الاختبار الجماعي (ألوان اللاعبين، الترتيب والتعادل، عبارات الحماس). منطق صرف يُختبر خارج الواجهة.
// ألوان اللاعبين تحقق تبايناً كافياً مع الأبيض (4.5 فأكثر)، وهي تحمل النص الأبيض في الشريط العلوي.
export const PLAYER_STYLES = [
  { emoji: '🦁', color: '#B45309', name: 'الأسد' },
  { emoji: '🦊', color: '#1D4ED8', name: 'الثعلب' },
  { emoji: '🐼', color: '#15803D', name: 'الباندا' },
  { emoji: '🦄', color: '#7E22CE', name: 'الحصان الأسطوري' },
];
export const styleFor = (k) => PLAYER_STYLES[((k % PLAYER_STYLES.length) + PLAYER_STYLES.length) % PLAYER_STYLES.length];

const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' };
const PLACES = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع'];
export const placeName = (rank) => PLACES[rank] || String(rank);

// ترتيب بالتعادل: من أصاب العدد نفسه نال المركز نفسه (1، 1، 3).
export function rankPlayers(rows) {
  const sorted = [...rows].sort((a, b) => b.right - a.right || a.k - b.k);
  let rank = 0;
  return sorted.map((r, i) => {
    if (i === 0 || r.right !== sorted[i - 1].right) rank = i + 1;
    return { ...r, rank, medal: MEDALS[rank] || '' };
  });
}

const joinNames = (names) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join('، ')} و${names[names.length - 1]}`);

// سطر الإعلان عن الفائز.
export function winnersLine(ranked, nameOf) {
  if (!ranked.length) return '';
  const top = ranked.filter((r) => r.rank === 1);
  if (ranked.length > 1 && top.length === ranked.length) return top[0].right === 0 ? 'لم يصب أحد هذه المرة، جرّبوا جولة جديدة وستتحسنون!' : 'تعادل بين الجميع! أبطال كلكم 🤝';
  if (top.length === 1) return `الفائز: ${nameOf(top[0].k)} 🏆`;
  return `الفائزون بالتعادل: ${joinNames(top.map((r) => nameOf(r.k)))} 🏆`;
}

// عبارة حماس بحسب موضع اللاعب في أسئلته، لا تكشف شيئاً عن صحة إجاباته.
const MID = ['أنت تتقدم، واصل! 🔥', 'ركّز، أنت تقدر! 💪', 'خطوة بعد خطوة نحو الفوز! ⭐', 'فكّر جيداً قبل أن تجيب 🧠', 'ممتاز، لا تتوقف! 🚀'];
export function cheerFor(i, n) {
  if (n <= 1 || i === n - 1) return 'السؤال الأخير! أنت قريب من خط النهاية 🏁';
  if (i === 0) return 'انطلق بقوة! بالتوفيق 💪';
  if (n >= 4 && i === Math.floor(n / 2)) return 'وصلت إلى المنتصف، استمر! 🎯';
  return MID[i % MID.length];
}
