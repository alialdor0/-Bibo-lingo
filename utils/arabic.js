// أدوات النص العربي والإنجليزي المستخدمة في التحقق من الإجابات والملاحظات.

/**
 * تقسيم النص إلى كلمات مع تجاهل المسافات الزائدة.
 * تُستخدم للتحقق من الحد الأدنى لعدد كلمات ملاحظة الطالب.
 */
export function wordsOf(value = '') {
  return String(value ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * التحقق مما إذا كان النص إنجليزيًا/لاتينيًا أساسًا.
 */
export function isLatin(value = '') {
  const text = String(value ?? '');
  return /[A-Za-z]/.test(text) && !/[\u0600-\u06FF]/.test(text);
}

/**
 * حساب نسبة تطابق نصين، وتُرجع قيمة بين 0 و1.
 */
export function copyAccuracy(expected = '', actual = '') {
  const a = String(expected ?? '').trim();
  const b = String(actual ?? '').trim();

  if (!a && !b) return 1;
  if (!a || !b) return 0;
  if (a === b) return 1;

  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }

  return Math.max(0, 1 - dp[a.length][b.length] / Math.max(a.length, b.length));
}
