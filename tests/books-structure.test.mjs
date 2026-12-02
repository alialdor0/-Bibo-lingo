import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'data/books';
const SHARED = new Set(['index.js', 'qhelp.js', 'sample.js', 'README.md']);
const GRADE = /^([a-z]+\d+)-/;
const dirs = readdirSync(ROOT).filter((n) => statSync(join(ROOT, n)).isDirectory());

test('كل صف في مجلد باسم رمزه، ولا ملفات مسطحة بادئتها رمز صف', () => {
  assert.ok(dirs.length >= 2);
  readdirSync(ROOT).filter((n) => statSync(join(ROOT, n)).isFile() && n.endsWith('.js')).forEach((n) => {
    assert.ok(SHARED.has(n) || !GRADE.test(n), `الملف ${n} يجب أن يكون في مجلد صفه (شغّل Reorganize books by grade)`);
  });
});

test('ملفات كل مجلد تبدأ برمز مجلدها', () => {
  dirs.forEach((d) => readdirSync(join(ROOT, d)).filter((n) => n.endsWith('.js')).forEach((n) => {
    assert.ok(n.startsWith(`${d}-`), `${d}/${n}`);
  }));
});

test('استيراد الأدوات المشتركة من داخل مجلد الصف نسبي صحيح', () => {
  dirs.forEach((d) => readdirSync(join(ROOT, d)).filter((n) => n.endsWith('.js')).forEach((n) => {
    const src = readFileSync(join(ROOT, d, n), 'utf8');
    assert.ok(!/from\s+['"]\.\/(qhelp|sample)(\.js)?['"]/.test(src), `${d}/${n} يستورد qhelp من ./ بدل ../`);
  }));
});

test('index.js يستورد كتب الصفوف من مجلداتها', () => {
  const src = readFileSync(join(ROOT, 'index.js'), 'utf8');
  const specs = [...src.matchAll(/from\s+'(\.\/[^']+)'/g)].map((m) => m[1]);
  specs.filter((s) => GRADE.test(s.split('/').pop())).forEach((s) => {
    const g = s.split('/').pop().match(GRADE)[1];
    assert.equal(s.startsWith(`./${g}/`), true, `${s} يجب أن يكون داخل ./${g}/`);
  });
});
