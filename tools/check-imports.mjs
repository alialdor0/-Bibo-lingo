// يتحقق قبل الاختبارات أن كل ملف يستورده المشروع موجود فعلاً، ويذكر اسم الملف الناقص ومن يطلبه.
// السبب: عند رفع الملفات يدوياً قد ينسى المرء ملفاً جديداً، فتفشل الاختبارات برسالة غامضة.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', '.git', 'assets', '__pycache__', '.github']);
const SKIP_ROOT = new Set(['books']); // مجلد كتب PDF في جذر المشروع فقط، وليس data/books
const EXTS = ['', '.js', '.mjs', '.json', '/index.js'];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || (dir === root && SKIP_ROOT.has(name))) continue;
    const p = join(dir, name); const s = statSync(p);
    if (s.isDirectory()) walk(p, out);
    else if (/\.(js|mjs)$/.test(name)) out.push(p);
  }
  return out;
}

const missing = new Map();
const RE = /(?:^|\n)\s*(?:import\s[^'"\n]*?from\s*|import\s*|export\s[^'"\n]*?from\s*)['"](\.[^'"]+)['"]|require\(\s*['"](\.[^'"]+)['"]\s*\)/g;
for (const file of walk(root)) {
  const src = readFileSync(file, 'utf8'); let m;
  while ((m = RE.exec(src))) {
    const spec = m[1] || m[2]; const base = resolve(dirname(file), spec);
    if (!EXTS.some((e) => existsSync(base + e) && statSync(base + e).isFile())) {
      const need = relative(root, base); if (!missing.has(need)) missing.set(need, new Set());
      missing.get(need).add(relative(root, file));
    }
  }
}
if (missing.size) {
  console.error(`\nملفات ناقصة في المستودع (${missing.size}):`);
  for (const [need, by] of missing) console.error(`  ✖ ${need}   ← مطلوب من: ${[...by].slice(0, 3).join('، ')}`);
  console.error('\nارفع الملفات المذكورة بالمسار نفسه ثم أعد التشغيل.');
  process.exit(1);
}
console.log('كل الملفات المستوردة موجودة.');
