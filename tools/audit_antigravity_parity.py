#!/usr/bin/env python3
"""
Strict Antigravity Parity Audit Gate for Fiqh Interactive Platform.
Fails with non-zero exit code if ANY slide violates Antigravity's visual,
CSS, SVG depth/clipping, live-ID wiring, SW caching, or 100vh non-overcrowding standards.
"""
import json
import pathlib
import re
import sys
from bs4 import BeautifulSoup

REPO = pathlib.Path(__file__).resolve().parent.parent
PRES = REPO / "presenter.html"
CSS = REPO / "courses/islm-124/lessons/lesson-01/style.css"
LESSON_JS = REPO / "courses/islm-124/lessons/lesson-01/lesson.js"
SW_JS = REPO / "sw.js"

FORBIDDEN_CLASSES = {"live-box", "live-box-head", "live-count", "live-bars", "drop", "flow-line", "sec", "sec-head", "kicker"}
ALLOWED_DYNAMIC_CLASSES = {"slide", "active", "on", "open", "flash", "right", "wrong", "ok", "no", "mid", "masala-tab-panel", "quiz-stage-wrap"}

def main():
    html = PRES.read_text(encoding="utf-8")
    css = CSS.read_text(encoding="utf-8")
    inline_css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", html, re.S))
    all_css = css + "\n" + inline_css

    soup = BeautifulSoup(html, "html.parser")
    sections = soup.select("#main > section")
    errors = []

    print(f"Auditing {len(sections)} direct <section> slides in presenter.html...")

    # 1. Check every class in every section
    for sec in sections:
        sid = sec.get("id", "<no-id>")
        if "slide" not in (sec.get("class") or []):
            errors.append(f"[{sid}] Missing 'slide' class on <section>")

        sec_classes = sorted(set(c for el in sec.find_all(True) for c in (el.get("class") or [])))
        for c in sec_classes:
            if c in FORBIDDEN_CLASSES:
                errors.append(f"[{sid}] Uses FORBIDDEN/non-Antigravity class '.{c}'")
            elif c not in ALLOWED_DYNAMIC_CLASSES and f".{c}" not in all_css:
                errors.append(f"[{sid}] Uses UNDEFINED CSS class '.{c}' (not found in style.css or presenter.html)")

        # 2. Check 100vh overcrowding rules
        has_matn = bool(sec.find(class_="matn"))
        has_sharh = bool(sec.find("details", class_="sharh"))
        has_tafkik = bool(sec.find(class_="tafkik"))
        has_viz = bool(sec.find("figure", class_="viz"))
        has_steps = bool(sec.find(class_="steps"))
        has_live = bool(sec.find(class_="live-agg-card"))

        if has_matn and has_sharh and has_tafkik:
            errors.append(f"[{sid}] OVERCROWDED 100vh: combines .matn + .sharh + .tafkik on one slide")
        if has_tafkik and has_viz and has_steps:
            errors.append(f"[{sid}] OVERCROWDED 100vh: combines .tafkik + .viz + .steps on one slide")
        if has_tafkik and has_viz and has_live:
            errors.append(f"[{sid}] OVERCROWDED 100vh: combines .tafkik + .viz + .live-agg-card on one slide")

    # 3. Check Artistic SVG depth, dark-mode safety, and wave clipping
    required_svgs = {
        "qullaSvg": 35,
        "salbSvg": 35,
        "doubtSvg": 35,
    }
    for svg_id, min_shapes in required_svgs.items():
        svg = soup.find("svg", id=svg_id)
        if not svg:
            errors.append(f"[SVG] Missing required artistic SVG '#{svg_id}'")
            continue
        shapes = svg.find_all(["path", "circle", "rect", "line", "polygon", "ellipse", "g", "polyline"])
        if len(shapes) < min_shapes:
            errors.append(f"[#{svg_id}] Too sparse: {len(shapes)} SVG primitives (minimum required: {min_shapes})")
        hots = svg.find_all(class_="svg-hot")
        if len(hots) < 3:
            errors.append(f"[#{svg_id}] Too few interactive .svg-hot hotspots: {len(hots)} (minimum: 3)")
        svg_str = str(svg)
        if "IBM Plex Sans Arabic" not in svg_str:
            errors.append(f"[#{svg_id}] Missing 'IBM Plex Sans Arabic' font-family")
        if "var(--" not in svg_str:
            errors.append(f"[#{svg_id}] Missing theme CSS variables (var(--...)) for dark-mode parity")

    # Enforce every <g class="wave"> across ALL SVGs in presenter.html is clipped by a valid <clipPath>
    for svg in soup.find_all("svg"):
        svg_id = svg.get("id", "<unnamed-svg>")
        clip_ids = {cp.get("id") for cp in svg.find_all(["clippath", "clipPath"]) if cp.get("id")}
        for w in svg.find_all(class_="wave"):
            clipped = False
            parent = w.parent
            while parent and parent.name != "svg":
                cp_attr = parent.get("clip-path") or ""
                m = re.search(r"url\(#([^)]+)\)", cp_attr)
                if m and m.group(1) in clip_ids:
                    clipped = True
                    break
                parent = parent.parent
            if not clipped:
                errors.append(f"[#{svg_id}] Unclipped .wave element found (must be wrapped in clip-path referencing a valid <clipPath>)")

    # 4. Check all .seg-* types used in lesson.js exist in style.css
    ljs_raw = LESSON_JS.read_text(encoding="utf-8")
    ldata = json.loads(re.sub(r"^\s*window\.LESSON_01_DATA\s*=\s*", "", ljs_raw).rstrip(";\r\n "))
    seg_types = set()
    for mid, mobj in ldata.get("text", {}).get("masail", {}).items():
        for par in mobj.get("sharh", []):
            if isinstance(par, list):
                for seg in par:
                    if seg[0] != "txt":
                        seg_types.add(seg[0])
    for st in sorted(seg_types):
        if f".seg-{st}" not in css:
            errors.append(f"[lesson.js] Segment type '{st}' renders '.seg-{st}' which is missing in style.css")

    # 5. Check presence of required Antigravity pedagogical components
    labs = soup.select("#main .lab")
    if len(labs) < 3:
        errors.append(f"[Pedagogy] Expected >= 3 interactive .lab simulators (M2 + Qullatayn + Doubt), found {len(labs)}")

    enriches = soup.select("#main .enrich")
    if len(enriches) < 4:
        errors.append(f"[Pedagogy] Expected >= 4 .enrich comparative Fiqh cards across the deck, found {len(enriches)}")

    steps_blocks = soup.select("#main .steps[id]")
    if len(steps_blocks) < 3:
        errors.append(f"[Pedagogy] Expected >= 3 interactive .steps blocks, found {len(steps_blocks)}")

    # 6. Check all live voting panels & live counter/bar IDs exist and match JS
    for live_id in ("liveWarmupBox", "liveLabBox", "liveQullaBox", "liveDoubtBox"):
        el = soup.find(id=live_id)
        if not el or "live-agg-card" not in (el.get("class") or []):
            errors.append(f"[#{live_id}] Must exist and use '.live-agg-card' class")
    for req_id in ("liveWarmCount", "liveWarmBars", "liveLabCount", "liveLabBars", "liveQullaCount", "liveQullaBars", "liveDoubtCount", "liveDoubtBars"):
        if not soup.find(id=req_id):
            errors.append(f"[Live Sync] Missing required live voting element '#{req_id}' in presenter.html")

    # 7. Check sw.js caches tracks.js
    sw_text = SW_JS.read_text(encoding="utf-8")
    if "tracks.js" not in sw_text:
        errors.append("[sw.js] Missing 'tracks.js' in ASSETS cache list")

    if errors:
        print(f"\nANTIGRAVITY PARITY AUDIT FAILED ({len(errors)} violation(s)):")
        for e in errors:
            print("  FAIL:", e)
        sys.exit(1)

    print("PASS: Antigravity Parity Audit — 0 undefined CSS classes, 0 unclipped waves, all .seg-* styled, all live IDs wired, sw.js complete, 0 overcrowded slides!")

if __name__ == "__main__":
    main()
