// يسمح لـ Node بتشغيل ملفات المشروع (صيغة ESM بلا امتداد .js في الاستيراد) في الفحوص والاختبارات دون تعديل المشروع نفسه.
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

export async function resolve(spec, ctx, next) {
  if ((spec.startsWith('.') || spec.startsWith('/')) && ctx.parentURL && ctx.parentURL.startsWith('file:')) {
    const p = fileURLToPath(new URL(spec, ctx.parentURL));
    for (const c of [p, `${p}.js`, `${p}/index.js`]) {
      if (existsSync(c) && statSync(c).isFile()) return next(pathToFileURL(c).href, ctx);
    }
  }
  return next(spec, ctx);
}

export async function load(url, ctx, next) {
  if (url.startsWith('file:') && url.endsWith('.js') && !url.includes('/node_modules/')) {
    return { format: 'module', source: await readFile(new URL(url), 'utf8'), shortCircuit: true };
  }
  return next(url, ctx);
}
