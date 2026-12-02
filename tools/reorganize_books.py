#!/usr/bin/env python3
"""ينظّم data/books في مجلد لكل صف دراسي، ويصلح الاستيرادات النسبية تلقائياً.

القاعدة: كل ملف اسمه يبدأ برمز صف (m2-... أو p5-... أو m1-... أو p6-...) ينتقل إلى data/books/<الرمز>/ ،
وتبقى الملفات المشتركة (index.js وqhelp.js وsample.js) في data/books/ نفسه.
آمن لإعادة التشغيل: لا يفعل شيئاً إن كان كل شيء منظماً. وإن وُجد الملف في مكانه الجديد وفي المكان القديم بمحتويين مختلفين
فلا يمسّه ويبلّغ عن تعارض ليقرر صاحب المشروع أي النسختين يبقى.
"""
import os
import re
import shutil
import sys

ROOT = os.path.join('data', 'books')
SHARED = {'index.js', 'qhelp.js', 'sample.js'}
GRADE = re.compile(r'^([a-z]+\d+)-')
SPEC = re.compile(r"""(\bfrom\s+|\bimport\s+|\brequire\(\s*)(['"])(\.{1,2}/[^'"\n]+)\2""")


def grade_of(name):
    m = GRADE.match(name)
    return m.group(1) if m else None


def move_flat_files(root):
    moved, conflicts = [], []
    for name in sorted(os.listdir(root)):
        p = os.path.join(root, name)
        if not (os.path.isfile(p) and name.endswith('.js')) or name in SHARED:
            continue
        g = grade_of(name)
        if not g:
            continue
        dest = os.path.join(root, g, name)
        if os.path.exists(dest):
            if open(p, 'rb').read() == open(dest, 'rb').read():
                os.remove(p); moved.append((name, 'نسخة مكررة محذوفة'))
            else:
                conflicts.append(name)
            continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        shutil.move(p, dest); moved.append((name, g + '/'))
    return moved, conflicts


def module_map(root):
    mods = {}
    for dp, _, fs in os.walk(root):
        for f in fs:
            if f.endswith('.js'):
                mods.setdefault(f[:-3], []).append(os.path.join(dp, f))
    return mods


def fix_imports(root, mods):
    changed = []
    for stem, paths in mods.items():
        for path in paths:
            text = open(path, encoding='utf-8').read()

            def repl(m):
                spec = m.group(3)
                base = os.path.basename(spec)
                s = base[:-3] if base.endswith('.js') else base
                if s in mods and len(mods[s]) == 1:
                    target = mods[s][0][:-3]
                elif s not in mods and grade_of(s) and grade_of(s) != s:
                    # ملف ناقص الآن (يُرفع لاحقاً): نفترض مكانه الجديد حسب رمز الصف، فلا يلزم إعادة التشغيل بعد رفعه
                    target = os.path.join(root, grade_of(s), s)
                else:
                    return m.group(0)
                rel = os.path.relpath(target, os.path.dirname(path)).replace(os.sep, '/')
                if not rel.startswith('.'):
                    rel = './' + rel
                new = rel + ('.js' if spec.endswith('.js') else '')
                return m.group(0) if new == spec else f"{m.group(1)}{m.group(2)}{new}{m.group(2)}"

            out = SPEC.sub(repl, text)
            if out != text:
                open(path, 'w', encoding='utf-8').write(out); changed.append(path)
    return changed


def main(root=ROOT):
    if not os.path.isdir(root):
        print(f'لا يوجد المجلد {root}. شغّل الأمر من جذر المشروع.'); return 2
    moved, conflicts = move_flat_files(root)
    mods = module_map(root)
    ambiguous = {k: v for k, v in mods.items() if len(v) > 1}
    changed = fix_imports(root, mods)
    for name, to in moved:
        print(f'نُقل  {name}  ←  {to}')
    for path in changed:
        print(f'عُدّلت الاستيرادات في {path}')
    if not moved and not changed:
        print('كل شيء منظم. لا شيء للتغيير.')
    for name in conflicts:
        print(f'تعارض: {name} موجود في مكانين بمحتويين مختلفين، لم أمسّه. احذف النسخة الأقدم ثم أعد التشغيل.')
    for k, v in ambiguous.items():
        print(f'تنبيه: الاسم {k} مكرر في: {", ".join(v)}')
    return 1 if conflicts else 0


if __name__ == '__main__':
    sys.exit(main(*sys.argv[1:2]))
