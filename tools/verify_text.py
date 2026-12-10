"""يتحقق آليًّا من مطابقة متن العمدة وشرح العدة في جميع ملفات text.json داخل courses/ مع الكتاب الأصلي."""
import json, pathlib, re, sys, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent


def docx_paragraphs(path: pathlib.Path):
    with zipfile.ZipFile(path) as z:
        xml = z.read("word/document.xml").decode("utf8")
    out = []
    for p in re.findall(r"<w:p[ >].*?</w:p>", xml, flags=re.S):
        t = "".join(re.findall(r"<w:t[^>]*>(.*?)</w:t>", p, flags=re.S))
        t = t.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"')
        out.append(t.strip())
    return out


def verify_all(book_path: pathlib.Path):
    paras = docx_paragraphs(book_path)
    joined = "\n".join(paras)
    ok = True
    for tf in sorted(ROOT.glob("courses/**/lessons/**/text.json")):
        data = json.loads(tf.read_text(encoding="utf-8"))
        for n, m in data["masail"].items():
            matn_line = f"({m['num']}) {m['matn']}"
            hit = any(p.startswith(matn_line) or matn_line in p for p in paras)
            if not hit:
                words = matn_line.split(" ")
                for k in range(1, len(words)):
                    if " ".join(words[:k]) in paras and " ".join(words[k:]) in paras:
                        hit = True
                        break
            print(f"[{tf.parent.name}] المسألة {n} — المتن: {'مطابق' if hit else 'غير مطابق!'}")
            ok &= hit
            for i, segs in enumerate(m["sharh"], 1):
                txt = "".join(s[1] for s in segs)
                h = txt in joined
                print(f"[{tf.parent.name}] المسألة {n} — الشرح {i}: {'مطابق' if h else 'غير مطابق!'}")
                ok &= h
    return ok


if __name__ == "__main__":
    book = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "العدة شرح العمدة النصي.docx"
    if not book.exists():
        print(f"لم يُعثر على ملف الكتاب المرجعي: {book}")
        sys.exit(2)
    sys.exit(0 if verify_all(book) else 1)
