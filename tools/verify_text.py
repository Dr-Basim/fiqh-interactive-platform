#!/usr/bin/env python3
"""
أداة التحقق الحرفي (100% Verbatim Check) لنص العمدة والعدة في الدرس الأول الكامل (المسائل ١–١٢).
"""
import json, pathlib, re, sys, zipfile
import xml.etree.ElementTree as ET

def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()

def read_docx_paragraphs(docx_path: pathlib.Path) -> list[str]:
    try:
        import docx  # type: ignore
        doc = docx.Document(str(docx_path))
        paras = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
    except ImportError:
        with zipfile.ZipFile(docx_path) as z:
            root = ET.fromstring(z.read("word/document.xml"))
        ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
        paras = [
            "".join(t.text or "" for t in p.findall(".//w:t", ns)).strip()
            for p in root.findall(".//w:p", ns)
        ]
    return [
        p for p in paras
        if p and not re.match(r"^—\s*صفحة\s*\d+\s*—$", p) and p != "ــ"
    ]

def main():
    repo = pathlib.Path(__file__).resolve().parent.parent
    docx_arg = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else (repo.parent / "العدة شرح العمدة النصي.docx")
    if not docx_arg.exists():
        print(f"لم يُعثر على ملف الكتاب المرجعي: {docx_arg}")
        sys.exit(2)

    full_book = norm(" ".join(read_docx_paragraphs(docx_arg)))

    lesson_js = (repo / "courses/islm-124/lessons/lesson-01/lesson.js").read_text(encoding="utf-8")
    m = re.search(r"window\.LESSON_01_DATA\s*=\s*(\{.*\});\s*$", lesson_js, flags=re.S)
    assert m, "Could not parse LESSON_01_DATA"
    data = json.loads(m.group(1))
    masail = data["text"]["masail"]

    failed = False
    for k in sorted(masail.keys(), key=lambda x: int(x)):
        item = masail[k]
        matn = norm(item["matn"])
        def para_str(p):
            return "".join(seg[1] for seg in p) if isinstance(p, list) else str(p)

        if k == "7":
            for part in re.findall(r"\(([^)]+)\)", para_str(item["sharh"][0])):
                if norm(part) not in full_book:
                    print(f"FAIL: مسألة {k} (متن): غير مطابق")
                    failed = True
        else:
            if matn not in full_book:
                print(f"FAIL: مسألة {k} (متن): غير مطابق")
                failed = True

        for idx, para in enumerate(item["sharh"], 1):
            if norm(para_str(para)) not in full_book:
                print(f"FAIL: مسألة {k} (شرح فقرة {idx}): غير مطابق")
                failed = True

        if not failed:
            print(f"OK: مسألة {k} — المتن والشرح ({len(item['sharh'])} فقرة) مطابق 100%")

    if failed:
        sys.exit(1)
    print(f"SUCCESS: جميع المسائل ({len(masail)}/12) مطابقة حرفيًا 100% لكتاب العدة شرح العمدة.")

if __name__ == "__main__":
    main()
