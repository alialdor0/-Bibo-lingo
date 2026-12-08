# محفوظ للرجوع إليه: نسخة «تعرف ضوئي لكل الصفحات» من build_books.py.
# غير مفعّلة: مخرجاتها (book_pages/ و data/pdfbooks/<id>.json و index.json) تختلف عن الشكل الذي تقرؤه المكتبة في التطبيق
# (مجلد لكل كتاب فيه book.json وdata.yml وأوراق الصور). المفعّل هو tools/build_books.py وقد نُقلت إليه إعدادات التعرف الضوئي منها.
#!/usr/bin/env python3
"""يعمل داخل GitHub Actions قبل نشر التحديث.
يقرأ كل ملف books/<الصف>/<اسم الكتاب>.pdf، ويحوّله إلى أوراق صور + نص للبحث، ويولّد data/pdfbooks.
لا يعيد تحويل كتاب لم يتغير (يقارن بصمة الملف)، ويحذف ما حُذف مصدره.
ملف اختياري بجانب الكتاب: <اسم الكتاب>.json مثل {"offset": 0, "toc": [{"title": "...", "page": 3}]}"""
import argparse, glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOKS_SRC = os.path.join(ROOT, "books")
OUT_PAGES = os.path.join(ROOT, "book_pages")
OUT_JSON = os.path.join(ROOT, "data", "pdfbooks")
MANIFEST = os.path.join(OUT_JSON, "_manifest.json")

DPI = 300
MIN_PAGE_TEXT_CHARS = 35
OCR_LANGS = "ara+eng"

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

def slugify(text):
    text = text.strip().lower()
    text = re.sub(r"[^\w\u0600-\u06FF-]+", "-", text)
    text = re.sub(r"-+", "-", text).strip("-")
    return text or "book"

def _run_ocr_image(img_path, langs=OCR_LANGS):
    # إعدادات صارمة لتحليل الصفحة ككتلة متماسكة وتقليل تداخل اللغات والأخطاء الإملائية
    cmd = [
        "tesseract",
        img_path,
        "stdout",
        "-l", langs,
        "--oem", "1",
        "--psm", "6",
        "-c", "preserve_interword_spaces=1",
        "-c", "textord_heavy_nr=1",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        return ""
    return _clean_arabic_ocr(res.stdout)

def _clean_arabic_ocr(text):
    if not text:
        return ""
    # إزالة الرموز العشوائية والمسافات الزائدة مع الحفاظ على التشكيل وعلامات الترقيم
    text = re.sub(r"[|\~`^_]+", "", text)
    text = re.sub(r"[ \t]+", " ", text)
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    return "\n".join(lines)

def extract_pages_via_ocr(pdf_path, out_img_dir):
    os.makedirs(out_img_dir, exist_ok=True)
    prefix = os.path.join(out_img_dir, "page")
    subprocess.run(
        ["pdftoppm", "-png", "-r", str(DPI), pdf_path, prefix],
        check=True
    )
    images = sorted(glob.glob(f"{prefix}-*.png"))
    pages_data = []
    for idx, img in enumerate(images, start=1):
        new_name = os.path.join(out_img_dir, f"{idx}.png")
        os.replace(img, new_name)
        txt = _run_ocr_image(new_name)
        pages_data.append({
            "page": idx,
            "image": os.path.basename(new_name),
            "text": txt
        })
    return pages_data

def process_book(pdf_path, grade_name, manifest):
    base_name = os.path.splitext(os.path.basename(pdf_path))[0]
    book_id = f"{slugify(grade_name)}_{slugify(base_name)}"
    file_hash = sha256(pdf_path)

    if manifest.get(book_id, {}).get("hash") == file_hash:
        return manifest[book_id]

    out_img_dir = os.path.join(OUT_PAGES, book_id)
    if os.path.exists(out_img_dir):
        shutil.rmtree(out_img_dir)

    pages = extract_pages_via_ocr(pdf_path, out_img_dir)

    meta_path = os.path.splitext(pdf_path)[0] + ".json"
    meta = {"offset": 0, "toc": []}
    if os.path.exists(meta_path):
        with open(meta_path, "r", encoding="utf-8") as f:
            meta.update(json.load(f))

    book_json = {
        "id": book_id,
        "title": base_name,
        "grade": grade_name,
        "offset": meta["offset"],
        "toc": meta["toc"],
        "pages": pages,
    }

    os.makedirs(OUT_JSON, exist_ok=True)
    json_out_path = os.path.join(OUT_JSON, f"{book_id}.json")
    with open(json_out_path, "w", encoding="utf-8") as f:
        json.dump(book_json, f, ensure_ascii=False, indent=2)

    entry = {
        "id": book_id,
        "title": base_name,
        "grade": grade_name,
        "hash": file_hash,
        "page_count": len(pages),
    }
    manifest[book_id] = entry
    return entry

def main():
    os.makedirs(OUT_PAGES, exist_ok=True)
    os.makedirs(OUT_JSON, exist_ok=True)

    manifest = {}
    if os.path.exists(MANIFEST):
        with open(MANIFEST, "r", encoding="utf-8") as f:
            manifest = json.load(f)

    seen_ids = set()
    index_list = []

    if os.path.exists(BOOKS_SRC):
        for pdf_path in sorted(glob.glob(os.path.join(BOOKS_SRC, "*", "*.pdf"))):
            grade_name = os.path.basename(os.path.dirname(pdf_path))
            entry = process_book(pdf_path, grade_name, manifest)
            seen_ids.add(entry["id"])
            index_list.append(entry)

    # حذف الكتب المحذوفة من المصدر
    for stale_id in list(manifest.keys()):
        if stale_id not in seen_ids:
            del manifest[stale_id]
            stale_img_dir = os.path.join(OUT_PAGES, stale_id)
            if os.path.exists(stale_img_dir):
                shutil.rmtree(stale_img_dir)
            stale_json = os.path.join(OUT_JSON, f"{stale_id}.json")
            if os.path.exists(stale_json):
                os.remove(stale_json)

    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    with open(os.path.join(OUT_JSON, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index_list, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    main()
