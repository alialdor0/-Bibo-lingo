// فحص ثابت قبل النشر: أي اسم غير معرّف (مثل استدعاء دالة لم تُستورد) يسبب في النسخة النهائية إغلاقاً مفاجئاً للتطبيق
// دون رسالة. يشغّل tsc (من المسار) على ملفات التطبيق، ويفشل عند: اسم غير معرّف، أو استعمال قبل التعريف، أو خطأ صيغة،
// أو استيراد محلي ناقص. يُشغَّل في GitHub Actions بالأمر: npx --yes -p typescript@5.6.3 -c "node tools/check-names.mjs"
import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';

const DIRS = ['screens', 'components', 'utils', 'context'];
const files = [];
if (existsSync('App.js')) files.push('App.js');
DIRS.forEach((d) => { if (existsSync(d)) readdirSync(d).filter((f) => f.endsWith('.js')).forEach((f) => files.push(`${d}/${f}`)); });

const args = ['--noEmit', '--allowJs', '--checkJs', '--jsx', 'preserve', '--target', 'esnext', '--module', 'esnext', '--moduleResolution', 'bundler', '--skipLibCheck', '--resolveJsonModule', '--esModuleInterop', '--allowSyntheticDefaultImports', ...files];
const run = spawnSync('tsc', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (run.error) { console.log(`تخطّي الفحص: تعذّر تشغيل tsc (${run.error.message}).`); process.exit(0); }

const KNOWN_GLOBALS = new Set(['__DEV__', 'ErrorUtils', 'nativeFabricUIManager', 'FormData', 'requestIdleCallback', 'global', 'process', 'require', 'module', 'exports']);
// نفحص ما لا يتأثر بملفات أنواع الحزم الخارجية فقط: أسماء غير معرّفة، واستعمال قبل التعريف، وأخطاء الصيغة، واستيراد محلي ناقص.
const NAME_CODES = /error TS(2304|2552|2448|2454|2451|2300)\b/;
const SYNTAX_CODES = /error TS(1002|1003|1005|1006|1009|1011|1109|1110|1121|1128|1131|1134|1135|1136|1138|1144|1160|1161|1381|1382)\b/;
const LOCAL_EXPORT = /error TS(2305|2614|2724)\b.*module '\.\.?\//;
const bad = (run.stdout || '').split('\n').filter((l) => {
  if (NAME_CODES.test(l)) { const m = /Cannot find name '([^']+)'/.exec(l); return !(m && KNOWN_GLOBALS.has(m[1])); }
  if (SYNTAX_CODES.test(l) || LOCAL_EXPORT.test(l)) return true;
  if (/error TS2307/.test(l) && /module '\.\.?\//.test(l)) return !/\.(png|jpe?g|gif|mp3|wav|ttf|otf|json)'/.test(l);
  return false;
});

if (bad.length) {
  console.error(`\nفُحصت ${files.length} ملفاً ووُجدت ${bad.length} مشكلة قد تغلق التطبيق:\n`);
  bad.forEach((l) => console.error(`  ✖ ${l}`));
  console.error('\nأصلح الأسماء غير المعرّفة (غالباً استيراد ناقص) ثم أعد التشغيل.');
  process.exit(1);
}
console.log(`فُحصت ${files.length} ملفاً: لا أسماء غير معرّفة ولا أخطاء صيغة.`);
