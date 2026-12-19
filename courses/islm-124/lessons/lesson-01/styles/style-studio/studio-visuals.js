/* ==========================================================================
   Studio Visuals (Style C — الاستوديو الاستقصائي التفاعلي)
   محاكيات هندسية تفاعلية حية بصيغة SVG بدقة معمارية (Brilliant.org-grade)
   مستقلة تماماً (Zero-dependency) وتدعم الوضعين الفاتح والداكن + لوحة المفاتيح
   ========================================================================== */
(function (global) {
  "use strict";

  const FONT_UI = "IBM Plex Sans Arabic, Segoe UI, sans-serif";
  const FONT_MATN = "Amiri, Traditional Arabic, Georgia, serif";
  const C_ROYAL = "var(--royal, var(--cyan, #0284C7))";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function injectStyles() {
    if (typeof document === "undefined" || !document.head || !document.createElement) return;
    if (document.getElementById && document.getElementById("sv-svg-styles")) return;
    const style = document.createElement("style");
    style.id = "sv-svg-styles";
    style.textContent = [
      "@keyframes sv-wave-shift { from { transform: translateX(0); } to { transform: translateX(-80px); } }",
      "@keyframes sv-rain-fall { 0% { transform: translateY(-8px); opacity: 0; } 20% { opacity: .95; } 85% { opacity: .9; } 100% { transform: translateY(24px); opacity: 0; } }",
      "@keyframes sv-flow-dash { from { stroke-dashoffset: 32; } to { stroke-dashoffset: 0; } }",
      ".sv-root { direction: rtl; font-family: " + FONT_UI + "; color: var(--ink); }",
      ".sv-shell { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 12px; box-shadow: 0 4px 18px rgba(15,23,58,.06); }",
      ".sv-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; margin-bottom: 10px; background: var(--surface-2); border: 1px solid var(--line); border-radius: 12px; }",
      ".sv-group { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }",
      ".sv-lbl { font-size: 12px; font-weight: 700; color: var(--ink-soft); }",
      ".sv-btn { border: 1px solid var(--line); background: var(--surface); color: var(--ink); border-radius: 9px; padding: 5px 11px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }",
      ".sv-btn:hover { border-color: " + C_ROYAL + "; }",
      ".sv-btn.active { background: " + C_ROYAL + "; color: #fff; border-color: " + C_ROYAL + "; }",
      ".sv-btn.teal.active { background: var(--teal); color: #06211B; border-color: var(--teal); }",
      ".sv-btn.amber.active { background: var(--amber); color: #1A1405; border-color: var(--amber); }",
      ".sv-btn.bad.active { background: var(--bad-ink); color: #fff; border-color: var(--bad-ink); }",
      ".sv-svg { display: block; width: 100%; height: auto; }",
      ".sv-svg .wave { animation: sv-wave-shift 3.8s linear infinite; }",
      ".sv-svg .wave.slow { animation-duration: 6.2s; }",
      ".sv-svg .rain { animation: sv-rain-fall 1.8s linear infinite; }",
      ".sv-svg .rain.d2 { animation-delay: .48s; }",
      ".sv-svg .rain.d3 { animation-delay: .96s; }",
      ".sv-svg .rain.d4 { animation-delay: 1.44s; }",
      ".sv-svg .flow { stroke-dasharray: 8 8; animation: sv-flow-dash 1.2s linear infinite; }",
      ".sv-svg .svg-hot { cursor: pointer; outline: none; }",
      ".sv-svg .svg-hot:hover .sv-hot-ring, .sv-svg .svg-hot:focus-visible .sv-hot-ring { stroke: var(--amber); stroke-width: 2.8; }",
      ".sv-svg .svg-hot.is-selected .sv-hot-ring { stroke: var(--teal); stroke-width: 3; stroke-dasharray: none; }",
      ".sv-readout { margin-top: 10px; background: var(--surface-2); border: 1px solid var(--line); border-right: 4px solid " + C_ROYAL + "; border-radius: 12px; padding: 10px 13px; display: grid; gap: 4px; }",
      ".sv-readout-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }",
      ".sv-readout-title { font-size: 14px; font-weight: 700; color: var(--ink); }",
      ".sv-chip { font-size: 11px; font-weight: 700; padding: 2px 10px; border-radius: 999px; background: var(--surface); border: 1px solid var(--line); color: var(--teal); }",
      ".sv-readout-body { font-size: 13px; line-height: 1.65; color: var(--ink); }",
      ".sv-readout-meta { font-size: 11.8px; color: var(--ink-soft); }",
      ".sv-matrix { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 8px; margin-top: 10px; }",
      ".sv-card { background: var(--surface-2); border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; font-size: 12.8px; line-height: 1.6; }",
      ".sv-card.ok { border-top: 3px solid var(--teal); background: var(--ok-bg, var(--surface-2)); }",
      ".sv-card.warn { border-top: 3px solid var(--amber); }",
      ".sv-card.bad { border-top: 3px solid var(--bad-ink); background: var(--bad-bg, var(--surface-2)); }",
      ".sv-card strong { display: block; margin-bottom: 3px; font-size: 12.2px; }",
      ".sv-slider-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 8px; padding: 9px 12px; background: var(--surface-2); border: 1px solid var(--line); border-radius: 12px; }",
      ".sv-slider { flex: 1 1 200px; accent-color: var(--teal); cursor: pointer; }",
      ".sv-num { font-variant-numeric: tabular-nums; font-weight: 700; font-size: 15px; color: var(--teal); }",
      ".sv-subnum { font-variant-numeric: tabular-nums; font-size: 12px; color: var(--ink-soft); }",
      "@media (prefers-reduced-motion: reduce) { .sv-svg .wave, .sv-svg .rain, .sv-svg .flow { animation: none !important; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  let seq = 0;
  function uid(base) {
    seq += 1;
    return base + "-" + seq + "-";
  }

  /* دورة موجة متطابقة 80px */
  function wavePath(clipX, clipW, y, amp, bottomY) {
    const startX = clipX - 80;
    const minEnd = clipX + clipW + 160;
    const cycles = Math.max(4, Math.ceil((minEnd - startX) / 80));
    let d = "M" + startX + " " + y;
    for (let i = 0; i < cycles; i++) {
      d += " q20 " + (-amp) + " 40 0 t40 0";
    }
    if (bottomY !== undefined) {
      d += " L" + (startX + cycles * 80) + " " + bottomY + " L" + startX + " " + bottomY + " Z";
    }
    return d;
  }

  /* شبكة خلفية معمارية دقيقة */
  function archGrid(w, h, step, title, sub) {
    let lines = "";
    const s = step || 40;
    for (let x = s; x < w; x += s) {
      lines += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + h + '" stroke="var(--line)" stroke-width="0.5" stroke-opacity="0.45"/>';
    }
    for (let y = s; y < h; y += s) {
      lines += '<line x1="0" y1="' + y + '" x2="' + w + '" y2="' + y + '" stroke="var(--line)" stroke-width="0.5" stroke-opacity="0.45"/>';
    }
    const pillW = Math.max(290, title.length * 9.8 + 68);
    return (
      '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="1.3"/>' +
      '<g opacity="0.72">' + lines + "</g>" +
      '<rect x="' + ((w - pillW) / 2) + '" y="14" width="' + pillW + '" height="30" rx="15" fill="var(--surface-2)" stroke="' + C_ROYAL + '" stroke-width="1.2"/>' +
      '<text x="' + (w / 2) + '" y="34" text-anchor="middle" fill="var(--ink)" font-size="13.2" font-weight="700" font-family="' + FONT_UI + '">' + esc(title) + "</text>" +
      (sub ? '<text x="' + (w / 2) + '" y="60" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-family="' + FONT_UI + '">' + esc(sub) + "</text>" : "")
    );
  }

  function pill(cx, cy, txt, fill, stroke, ink, fs, pad) {
    const f = fs || 11.2;
    const w = Math.max(78, Math.round(txt.length * (f * 0.56) + (pad || 34)));
    const h = Math.round(f + 12);
    return (
      '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>' +
      '<text x="' + cx + '" y="' + (cy + f * 0.34) + '" text-anchor="middle" fill="' + ink + '" font-size="' + f + '" font-weight="700" font-family="' + FONT_UI + '">' + esc(txt) + "</text>"
    );
  }

  function bindHotspots(root, items, readoutEl, defaultKey, onPick) {
    if (!root || !root.querySelectorAll) return;
    const nodes = Array.prototype.slice.call(root.querySelectorAll(".svg-hot"));
    if (!nodes.length) return;
    let current = defaultKey || nodes[0].getAttribute("data-hot");

    function updateReadout(item) {
      if (!readoutEl || !item) return;
      readoutEl.innerHTML =
        '<div class="sv-readout-head">' +
        '<span class="sv-readout-title">' + esc(item.title) + "</span>" +
        '<span class="sv-chip">' + esc(item.tag || "تحليل تفاعلي") + "</span>" +
        "</div>" +
        '<div class="sv-readout-body">' + esc(item.body) + "</div>" +
        (item.meta ? '<div class="sv-readout-meta">' + esc(item.meta) + "</div>" : "");
    }

    function select(key) {
      current = key;
      nodes.forEach(function (n) {
        const hit = n.getAttribute("data-hot") === key;
        if (n.classList) n.classList.toggle("is-selected", hit);
        n.setAttribute("aria-pressed", hit ? "true" : "false");
      });
      updateReadout(items[key]);
      if (typeof onPick === "function") onPick(key, items[key]);
    }

    nodes.forEach(function (node, idx) {
      node.addEventListener("click", function () { select(node.getAttribute("data-hot")); });
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          if (e.preventDefault) e.preventDefault();
          select(node.getAttribute("data-hot"));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          if (e.preventDefault) e.preventDefault();
          const nxt = nodes[(idx + 1) % nodes.length];
          if (nxt.focus) nxt.focus();
          select(nxt.getAttribute("data-hot"));
        } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          if (e.preventDefault) e.preventDefault();
          const prv = nodes[(idx - 1 + nodes.length) % nodes.length];
          if (prv.focus) prv.focus();
          select(prv.getAttribute("data-hot"));
        }
      });
    });

    select(current);
  }

  /* ========================================================================
     1. renderPuritySimulator(host): دائرة منطقية حية لرفع الحدث وزوال الخبث
     ======================================================================== */
  function renderPuritySimulator(host) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-ps");

    const SCENARIOS = {
      wudu: {
        label: "وضوء",
        input: "غسل أعضاء الوضوء",
        branch: "hadath",
        branchLbl: "طهارة الحدث (الأصغر)",
        niyyahReq: true,
        hasNiyyah: true,
        output: "يرتفع الحدث الأصغر ✓",
        ok: true,
        rule: "الوضوء من باب المأمورات؛ لا يرتفع الحدث الأصغر إلا بالماء الطهور والنية والترتيب.",
        meta: "الدليل: آية المائدة [٦] وحديث «إنما الأعمال بالنيات»"
      },
      ghusl: {
        label: "غسل",
        input: "تعميم البدن بالماء",
        branch: "hadath",
        branchLbl: "طهارة الحدث (الأكبر)",
        niyyahReq: true,
        hasNiyyah: true,
        output: "يرتفع الحدث الأكبر ✓",
        ok: true,
        rule: "الغسل يرفع الحدث الأكبر (كالجنابة) وتشترط فيه النية وتعميم البدن مع المضمضة والاستنشاق.",
        meta: "الدليل: ﴿وَإِن كُنتُمْ جُنُبًا فَاطَّهَّرُوا﴾"
      },
      najasah_intent: {
        label: "إزالة نجاسة بقصد",
        input: "غسل نجاسة بالماء قصداً",
        branch: "khabath",
        branchLbl: "طهارة الخبث (حسية)",
        niyyahReq: false,
        hasNiyyah: true,
        output: "تزول النجاسة (ويُؤجر على القصد) ✓",
        ok: true,
        rule: "إزالة الخبث تحصل بزوال عين النجاسة بالماء الطهور، ونية الإزالة ليست شرطاً للصحة لكنها تجلب الأجر.",
        meta: "القاعدة: طهارة الخبث من باب التروك"
      },
      rain_no_intent: {
        label: "مطر أزال نجاسة بلا قصد",
        input: "مطر غسل ثوباً بلا نية",
        branch: "khabath",
        branchLbl: "طهارة الخبث (حسية)",
        niyyahReq: false,
        hasNiyyah: false,
        output: "تزول النجاسة ويطهر الثوب ✓",
        ok: true,
        rule: "لأن طهارة الخبث من باب التروك، فمتى زالت النجاسة بماء طهور — ولو بمطر بلا قصد — طهر المحل، بخلاف الحدث فلا يرتفع بلا نية.",
        meta: "الفارق الدقيق: هل النية شرط؟ لا في الخبث، نعم في الحدث"
      }
    };

    let active = "wudu";

    function paint() {
      const sc = SCENARIOS[active];
      const isHadath = sc.branch === "hadath";
      const wireTop = isHadath ? "var(--teal)" : "var(--line)";
      const wireBot = !isHadath ? C_ROYAL : "var(--line)";
      const niyyahColor = sc.niyyahReq ? "var(--amber)" : "var(--teal)";

      const HOT = {
        input: { title: "مدخل الدائرة: الفعل / السبب", tag: sc.label, body: "يمثل الواقعة العملية المختارة: " + sc.input + ". تتجه الإشارة نحو مسار طهارة الحدث أو طهارة الخبث.", meta: "جرّب تبديل السيناريوهات أعلاه لمراقبة تغير المسار" },
        gate1: { title: "بوابة التصنيف (حدث / خبث)", tag: isHadath ? "مأمورات" : "تروك", body: "المسار النشط الآن: " + sc.branchLbl + ". طهارة الحدث حكمية معنوية، وطهارة الخبث حسية عينية.", meta: "هذا التقسيم يضبط جميع أحكام النية في كتاب الطهارة" },
        gate2: { title: "بوابة شرط النية", tag: sc.niyyahReq ? "شرط لازم" : "غير مشترطة", body: sc.niyyahReq ? "تُشترط النية لأن رفع الحدث من باب المأمورات التّعبدية؛ فلا يرتفع بغسل للتبرد وحده." : "لا تُشترط النية لأن زوال الخبث من باب التروك؛ فيطهر الثوب أو المكان بمجرد زوال عين النجاسة بماء طهور.", meta: "حالة القصد في هذا المثال: " + (sc.hasNiyyah ? "موجود" : "غير موجود") },
        output: { title: "المخرج الشرعي النهائي", tag: "النتيجة", body: sc.output + " — " + sc.rule, meta: sc.meta }
      };

      const svg =
        '<svg class="sv-svg" viewBox="0 0 860 320" preserveAspectRatio="xMidYMid meet" role="img" aria-label="دائرة منطقية تفاعلية للطهارة والنية">' +
        "<defs>" +
        '<linearGradient id="' + p + 'on" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="var(--teal)"/><stop offset="100%" stop-color="' + C_ROYAL + '"/></linearGradient>' +
        "</defs>" +
        archGrid(860, 320, 36, "الدائرة المنطقية لأثر النية في الحدث والخبث", "يتتبّع المسار النشط كيف يفرق الفقه بين المأمورات (الحدث) والتروك (الخبث)") +
        /* مسارات التوصيل (من اليمين لليسار RTL) */
        '<path class="' + (isHadath ? "flow" : "") + '" d="M684 176 L628 176 L628 134 L570 134" fill="none" stroke="' + wireTop + '" stroke-width="' + (isHadath ? "3.2" : "1.8") + '"/>' +
        '<path class="' + (!isHadath ? "flow" : "") + '" d="M684 176 L628 176 L628 228 L570 228" fill="none" stroke="' + wireBot + '" stroke-width="' + (!isHadath ? "3.2" : "1.8") + '"/>' +
        '<path class="' + (isHadath ? "flow" : "") + '" d="M402 134 L366 134 L366 176 L342 176" fill="none" stroke="' + wireTop + '" stroke-width="' + (isHadath ? "3.2" : "1.8") + '"/>' +
        '<path class="' + (!isHadath ? "flow" : "") + '" d="M402 228 L366 228 L366 176 L342 176" fill="none" stroke="' + wireBot + '" stroke-width="' + (!isHadath ? "3.2" : "1.8") + '"/>' +
        '<path class="flow" d="M210 176 L166 176" fill="none" stroke="var(--teal)" stroke-width="3.2"/>' +
        /* عقدة المدخل */
        '<circle cx="684" cy="176" r="4" fill="' + C_ROYAL + '"/>' +
        '<circle cx="570" cy="134" r="4" fill="' + wireTop + '"/><circle cx="570" cy="228" r="4" fill="' + wireBot + '"/>' +
        '<circle cx="402" cy="134" r="4" fill="' + wireTop + '"/><circle cx="402" cy="228" r="4" fill="' + wireBot + '"/>' +
        '<circle cx="342" cy="176" r="4" fill="' + niyyahColor + '"/><circle cx="210" cy="176" r="4" fill="var(--teal)"/>' +
        '<circle cx="166" cy="176" r="4" fill="var(--teal)"/>' +
        '<g class="svg-hot" data-hot="input" tabindex="0" role="button" aria-label="مدخل السيناريو">' +
        '<rect class="sv-hot-ring" x="684" y="132" width="144" height="88" rx="14" fill="var(--surface-2)" stroke="' + C_ROYAL + '" stroke-width="2"/>' +
        '<circle cx="808" cy="150" r="5" fill="var(--teal)"/>' +
        '<text x="756" y="164" text-anchor="middle" fill="' + C_ROYAL + '" font-size="11" font-weight="700" font-family="' + FONT_UI + '">المدخل</text>' +
        '<text x="756" y="186" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(sc.label) + "</text>" +
        '<text x="756" y="206" text-anchor="middle" fill="var(--ink-soft)" font-size="9.8" font-family="' + FONT_UI + '">' + (sc.hasNiyyah ? "مع قصد" : "بلا قصد") + "</text>" +
        "</g>" +
        /* بوابة التصنيف (حدث / خبث) */
        '<g class="svg-hot" data-hot="gate1" tabindex="0" role="button" aria-label="بوابة نوع الطهارة">' +
        '<rect class="sv-hot-ring" x="402" y="102" width="168" height="62" rx="12" fill="' + (isHadath ? "var(--ok-bg, var(--surface-2))" : "var(--surface)") + '" stroke="' + wireTop + '" stroke-width="' + (isHadath ? "2.4" : "1.4") + '"/>' +
        '<text x="486" y="128" text-anchor="middle" fill="' + (isHadath ? "var(--teal)" : "var(--ink-soft)") + '" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">طهارة الحدث</text>' +
        '<text x="486" y="148" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="' + FONT_UI + '">مأمورات (حكمية)</text>' +
        '<rect x="402" y="196" width="168" height="62" rx="12" fill="' + (!isHadath ? "var(--surface-2)" : "var(--surface)") + '" stroke="' + wireBot + '" stroke-width="' + (!isHadath ? "2.4" : "1.4") + '"/>' +
        '<text x="486" y="222" text-anchor="middle" fill="' + (!isHadath ? C_ROYAL : "var(--ink-soft)") + '" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">طهارة الخبث</text>' +
        '<text x="486" y="242" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="' + FONT_UI + '">تروك (حسية)</text>' +
        "</g>" +
        /* بوابة النية */
        '<g class="svg-hot" data-hot="gate2" tabindex="0" role="button" aria-label="بوابة شرط النية">' +
        '<rect class="sv-hot-ring" x="210" y="128" width="132" height="96" rx="14" fill="var(--surface-2)" stroke="' + niyyahColor + '" stroke-width="2.2"/>' +
        '<text x="276" y="156" text-anchor="middle" fill="' + niyyahColor + '" font-size="11.2" font-weight="700" font-family="' + FONT_UI + '">شرط النية</text>' +
        pill(276, 184, sc.niyyahReq ? "مطلوبة ✓" : "غير مطلوبة", "var(--surface)", niyyahColor, niyyahColor, 11, 26) +
        '<text x="276" y="212" text-anchor="middle" fill="var(--ink-soft)" font-size="10" font-family="' + FONT_UI + '">النية: ' + (sc.hasNiyyah ? "متحققة" : "مفقودة") + "</text>" +
        "</g>" +
        /* المخرج النهائي */
        '<g class="svg-hot" data-hot="output" tabindex="0" role="button" aria-label="المخرج الشرعي">' +
        '<rect class="sv-hot-ring" x="28" y="126" width="138" height="100" rx="14" fill="var(--ok-bg, var(--surface-2))" stroke="var(--teal)" stroke-width="2.5"/>' +
        '<circle cx="97" cy="152" r="11" fill="var(--teal)" fill-opacity="0.2" stroke="var(--teal)" stroke-width="1.6"/>' +
        '<path d="M92 152 l3.5 3.5 l6.5 -7" fill="none" stroke="var(--teal)" stroke-width="2" stroke-linecap="round"/>' +
        '<text x="97" y="182" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">المخرج: صحيح</text>' +
        '<text x="97" y="202" text-anchor="middle" fill="var(--teal)" font-size="10.2" font-weight="700" font-family="' + FONT_UI + '">' + (isHadath ? "يرتفع الحدث" : "تزول النجاسة") + "</text>" +
        "</g>" +
        /* شريط التوضيح السفلي */
        '<rect x="28" y="274" width="800" height="30" rx="15" fill="var(--surface-2)" stroke="var(--line)"/>' +
        '<text x="428" y="294" text-anchor="middle" fill="var(--ink)" font-size="11.8" font-weight="700" font-family="' + FONT_UI + '">' + esc(sc.output + " · " + sc.rule) + "</text>" +
        "</svg>";

      const btns = Object.keys(SCENARIOS).map(function (k) {
        return '<button type="button" class="sv-btn teal ' + (active === k ? "active" : "") + '" data-sc="' + k + '">' + esc(SCENARIOS[k].label) + "</button>";
      }).join("");

      host.innerHTML =
        '<div class="sv-root"><div class="sv-shell">' +
        '<div class="sv-toolbar"><span class="sv-lbl">اختر سيناريو التشغيل:</span><div class="sv-group">' + btns + "</div></div>" +
        svg +
        '<div class="sv-readout" aria-live="polite"></div>' +
        "</div></div>";

      Array.prototype.slice.call(host.querySelectorAll("[data-sc]")).forEach(function (b) {
        b.addEventListener("click", function () { active = b.getAttribute("data-sc"); paint(); });
      });
      bindHotspots(host, HOT, host.querySelector(".sv-readout"), "gate2");
    }

    paint();
  }

  /* ========================================================================
     2. renderHydroCycle(host): دورة المياه الهيدرولوجية التفاعلية (٧ مصادر)
     ======================================================================== */
  function renderHydroCycle(host) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-hc");

    const INFO = {
      rain: { title: "المطر (النازل من السماء)", tag: "طهور مطلق", body: "﴿وَيُنَزِّلُ عَلَيْكُمْ مِنَ السَّمَاءِ مَاءً لِيُطَهِّرَكُمْ بِهِ﴾ — أصل المياه المطهرة النازلة.", meta: "أمثلة معاصرة: مياه الأمطار النظيفة قبل اختلاطها بملوثات مغيِّرة" },
      snow: { title: "الثلج والبَرَد", tag: "طهور بالسنة", body: "حديث الاستفتاح: «اللهم طهرني بالماء والثلج والبرد». ما ذاب منهما ماء مطلق طهور.", meta: "أمثلة معاصرة: ذوبان الثلوج الجبلية وتجمعات البرد النقية" },
      river: { title: "الأنهار الجارية", tag: "طهور · لا ينجس إلا بالتغير", body: "المياه السطحية الجارية تدفع النجاسة بقوة جريانها، فلا تنجس بملاقاة النجاسة إلا إن تغير لون أو طعم أو ريح.", meta: "أمثلة معاصرة: الأنهار الطبيعية وقنوات الري المتدفقة" },
      spring: { title: "العيون والينابيع", tag: "طهور نابع من الأرض", body: "ماء عذب يخرج من باطن الأرض على أصل خلقته، ومن أشرفها ماء زمزم المبارك.", meta: "أمثلة معاصرة: عيون الماء الطبيعية وينابيع الأودية" },
      well: { title: "الآبار الجوفية", tag: "طهور (بئر بضاعة)", body: "ماء جوفي ساكن غالباً؛ يطبق عليه حكم القلتين والجريان. «إن الماء طهور لا ينجسه شيء».", meta: "أمثلة معاصرة: الآبار الارتوازية وآبار المزارع" },
      sea: { title: "البحار والمحيطات", tag: "هو الطهور ماؤه", body: "ملوحته خِلقية لا تخرجه عن الطهورية. وكذا الماء المحلى المقطر منه طهور مطلق.", meta: "أمثلة معاصرة: محطات التحلية والتناضح العكسي (RO)" }
    };

    const svg =
      '<svg class="sv-svg" viewBox="0 0 880 410" preserveAspectRatio="xMidYMid meet" role="img" aria-label="دورة المياه الهيدرولوجية ومصادر الطهور السبعة">' +
      "<defs>" +
      '<clipPath id="' + p + 'well-clip"><rect x="366" y="252" width="76" height="90" rx="4"/></clipPath>' +
      '<clipPath id="' + p + 'sea-clip"><rect x="30" y="250" width="256" height="92" rx="8"/></clipPath>' +
      '<linearGradient id="' + p + 'aq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + C_ROYAL + '" stop-opacity="0.28"/><stop offset="100%" stop-color="var(--teal)" stop-opacity="0.52"/></linearGradient>' +
      "</defs>" +
      archGrid(880, 410, 40, "الدورة الهيدرولوجية التفاعلية ومصادر الماء الطهور السبعة", "انقر على أي مصدر لمعرفة الحكم الشرعي والدليل والأمثلة المعاصرة") +
      /* أسهم تبخر عائدة للسماء */
      '<path class="flow" d="M120 242 C108 190, 146 150, 198 134" fill="none" stroke="var(--ink-soft)" stroke-width="1.4" stroke-opacity="0.65"/>' +
      '<path class="flow" d="M170 242 C164 196, 198 162, 240 144" fill="none" stroke="var(--ink-soft)" stroke-width="1.4" stroke-opacity="0.65"/>' +
      /* المطر */
      '<g class="svg-hot" data-hot="rain" tabindex="0" role="button" aria-label="المطر">' +
      '<rect class="sv-hot-ring" x="288" y="80" width="224" height="96" rx="12" fill="var(--surface-2)" stroke="var(--line)" stroke-dasharray="4 3"/>' +
      '<path d="M350 120 h100 a17 17 0 0 0 -2 -34 a23 23 0 0 0 -46 -6 a19 19 0 0 0 -38 10 a15 15 0 0 0 -14 30 Z" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.8"/>' +
      '<line class="rain" x1="368" y1="126" x2="363" y2="144" stroke="' + C_ROYAL + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="rain d2" x1="392" y1="126" x2="387" y2="144" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="rain d3" x1="416" y1="126" x2="411" y2="144" stroke="' + C_ROYAL + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="rain d4" x1="440" y1="126" x2="435" y2="144" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round"/>' +
      pill(400, 160, "١. المطر", "var(--surface)", C_ROYAL, C_ROYAL, 11, 30) +
      "</g>" +
      /* الثلج والبرد */
      '<g class="svg-hot" data-hot="snow" tabindex="0" role="button" aria-label="الثلج والبرد">' +
      '<rect class="sv-hot-ring" x="548" y="80" width="248" height="96" rx="12" fill="var(--surface-2)" stroke="var(--line)" stroke-dasharray="4 3"/>' +
      '<path d="M620 120 h104 a17 17 0 0 0 -2 -34 a23 23 0 0 0 -46 -6 a19 19 0 0 0 -38 10 a15 15 0 0 0 -18 30 Z" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.8"/>' +
      '<circle class="rain" cx="642" cy="134" r="3.4" fill="var(--amber)"/>' +
      '<circle class="rain d2" cx="668" cy="130" r="3" fill="none" stroke="var(--teal)" stroke-width="1.6"/>' +
      '<circle class="rain d3" cx="692" cy="134" r="3.4" fill="var(--amber)"/>' +
      '<circle class="rain d4" cx="716" cy="131" r="3" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.6"/>' +
      pill(672, 160, "٢–٣. الثلج والبَرَد", "var(--surface)", "var(--teal)", "var(--ink)", 11, 30) +
      "</g>" +
      /* الجبل والعين */
      '<g class="svg-hot" data-hot="spring" tabindex="0" role="button" aria-label="العيون والينابيع">' +
      '<polygon class="sv-hot-ring" points="704,342 778,196 850,342" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.6"/>' +
      '<polygon points="753,245 778,196 803,245 786,238 778,247 768,238" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.2"/>' +
      '<circle cx="728" cy="290" r="7" fill="var(--teal)"/>' +
      pill(776, 368, "٤. العيون", "var(--surface-2)", "var(--teal)", "var(--teal)", 11, 28) +
      "</g>" +
      /* النهر الجاري */
      '<g class="svg-hot" data-hot="river" tabindex="0" role="button" aria-label="الأنهار الجارية">' +
      '<rect class="sv-hot-ring" x="478" y="250" width="218" height="92" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
      '<path d="M686 286 C640 264, 570 318, 488 292" fill="none" stroke="var(--teal)" stroke-width="16" stroke-opacity="0.22" stroke-linecap="round"/>' +
      '<path class="flow" d="M686 286 C640 264, 570 318, 488 292" fill="none" stroke="var(--teal)" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="flow" d="M686 293 C640 271, 570 325, 488 299" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.5" stroke-linecap="round"/>' +
      pill(587, 368, "٥. الأنهار (جارٍ)", "var(--surface-2)", "var(--teal)", "var(--ink)", 11, 28) +
      "</g>" +
      /* البئر الارتوازية */
      '<g class="svg-hot" data-hot="well" tabindex="0" role="button" aria-label="الآبار الجوفية">' +
      '<rect class="sv-hot-ring" x="318" y="218" width="142" height="128" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
      '<rect x="358" y="232" width="92" height="18" rx="4" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.4"/>' +
      '<rect x="366" y="252" width="76" height="90" rx="4" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.8"/>' +
      '<g clip-path="url(#' + p + 'well-clip)">' +
      '<g class="wave"><path d="' + wavePath(366, 76, 288, 5, 346) + '" fill="url(#' + p + 'aq)"/><path d="' + wavePath(366, 76, 288, 5) + '" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.7"/></g>' +
      "</g>" +
      pill(389, 368, "٦. الآبار", "var(--surface-2)", C_ROYAL, C_ROYAL, 11, 28) +
      "</g>" +
      /* البحر والمحيط */
      '<g class="svg-hot" data-hot="sea" tabindex="0" role="button" aria-label="البحار والمحيطات">' +
      '<rect class="sv-hot-ring" x="28" y="246" width="262" height="100" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
      '<rect x="30" y="250" width="256" height="92" rx="8" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.6"/>' +
      '<g clip-path="url(#' + p + 'sea-clip)">' +
      '<g class="wave"><path d="' + wavePath(30, 256, 274, 7, 346) + '" fill="url(#' + p + 'aq)"/><path d="' + wavePath(30, 256, 274, 7) + '" fill="none" stroke="' + C_ROYAL + '" stroke-width="2"/></g>' +
      '<g class="wave slow"><path d="' + wavePath(30, 256, 298, 5, 346) + '" fill="var(--teal)" fill-opacity="0.22"/></g>' +
      "</g>" +
      pill(158, 368, "٧. البحار (مالح خِلقياً · طهور)", "var(--surface-2)", "var(--teal)", "var(--ink)", 10.5, 28) +
      "</g>" +
      /* خط التغذية الجوفية */
      '<path class="flow" d="M442 322 L530 322" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.8" stroke-opacity="0.65"/>' +
      '<path class="flow" d="M286 322 L366 322" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.8" stroke-opacity="0.5"/>' +
      '<circle cx="110" cy="116" r="14" fill="var(--amber)" fill-opacity="0.24" stroke="var(--amber)" stroke-width="1.5"/>' +
      '<text x="110" y="120" text-anchor="middle" fill="var(--amber)" font-size="9.5" font-weight="700" font-family="' + FONT_UI + '">تبخر</text>' +
      "</svg>";

    host.innerHTML = '<div class="sv-root"><div class="sv-shell">' + svg + '<div class="sv-readout" aria-live="polite"></div></div></div>';
    bindHotspots(host, INFO, host.querySelector(".sv-readout"), "rain");
  }

  /* ========================================================================
     3. renderProofCircuit(host): دائرة الاستدلال الأصولي خطوة بخطوة (م٢)
     ======================================================================== */
  function renderProofCircuit(host) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-pc");

    const STEPS = [
      { key: "p1", num: "١", title: "آية المائدة [٦]", sub: "﴿فلم تجدوا ماءً فتيمموا﴾", tag: "نص قرآني", body: "الانتقال من الماء إلى التيمم عند عدم الماء — مع وجود غيره من المائعات كاللبن والخل — دليل قاطع على أنه لا يقوم شيءٌ مقام الماء.", meta: "الاستدلال: دلالة الاقتضاء والمفهوم" },
      { key: "p2", num: "٢", title: "حديث أسماء", sub: "حُتِّيه ثم اقرصيه بالماء", tag: "نص نبوي", body: "سُئل النبي ﷺ عن دم الحيض يصيب الثوب، فأمر بالحت والقرص بالماء ثم النضح ثم الصلاة فيه، مقتصراً على الماء وحده.", meta: "رواه البخاري ومسلم" },
      { key: "p3", num: "٣", title: "دلالة الأمر والتخصيص", sub: "تعيّن الآلة الشرعية", tag: "قاعدة أصولية", body: "الأمر يقتضي الوجوب والامتثال بما عُيّن، والعدول عن الماء إلى غيره من المائعات تفويت للمأمور به.", meta: "القاعدة: الطهارة تعبدية تتوقف على آلَتِها الشرعية" },
      { key: "p4", num: "٤", title: "القياس الفقهي", sub: "إلحاق كل نجاسة بدم الحيض", tag: "النتيجة (م٢)", body: "إلحاق سائر النجاسات بدم الحيض بجامع النجاسة المانعة من الصلاة؛ فتختص إزالتها بالماء المطلق ولا تجزئ المائعات الأخرى.", meta: "متن العمدة: ولا تحصل الطهارة بمائع غيره" }
    ];

    let step = 0; // 0..3
    let showAll = false;

    function paint() {
      const activeIdx = step;
      const s = STEPS[activeIdx];
      const coords = [664, 456, 248, 40];
      const colors = ["var(--teal)", C_ROYAL, "var(--amber)", "var(--bad-ink)"];

      let nodesSvg = "";
      STEPS.forEach(function (st, i) {
        const x = coords[i];
        const lit = showAll || i <= activeIdx;
        const cur = i === activeIdx;
        const c = colors[i];
        nodesSvg +=
          '<g class="svg-hot ' + (cur ? "is-selected" : "") + '" data-hot="' + st.key + '" data-pc-idx="' + i + '" tabindex="0" role="button" aria-label="' + esc(st.title) + '" opacity="' + (lit ? "1" : "0.35") + '">' +
          '<rect class="sv-hot-ring" x="' + x + '" y="106" width="176" height="122" rx="14" fill="' + (cur ? "var(--ok-bg, var(--surface-2))" : "var(--surface-2)") + '" stroke="' + (cur ? c : lit ? c : "var(--line)") + '" stroke-width="' + (cur ? "2.8" : "1.5") + '"/>' +
          '<rect x="' + x + '" y="106" width="176" height="8" rx="4" fill="' + c + '" fill-opacity="' + (lit ? "0.9" : "0.3") + '"/>' +
          '<circle cx="' + (x + 150) + '" cy="134" r="12" fill="var(--surface)" stroke="' + c + '" stroke-width="1.4"/>' +
          '<text x="' + (x + 150) + '" y="138" text-anchor="middle" fill="' + c + '" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">' + st.num + "</text>" +
          '<text x="' + (x + 80) + '" y="164" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">' + esc(st.title) + "</text>" +
          '<text x="' + (x + 88) + '" y="190" text-anchor="middle" fill="' + c + '" font-size="10.6" font-weight="700" font-family="' + FONT_UI + '">' + esc(st.sub) + "</text>" +
          pill(x + 88, 212, st.tag, "var(--surface)", c, c, 9.6, 22) +
          "</g>";

        if (i < 3) {
          const x1 = x - 2;
          const x2 = coords[i + 1] + 178;
          const flowOn = showAll || i < activeIdx;
          nodesSvg +=
            '<path class="' + (flowOn ? "flow" : "") + '" d="M' + x1 + " 167 L" + (x2 + 6) + ' 167" fill="none" stroke="' + (flowOn ? colors[i + 1] : "var(--line)") + '" stroke-width="' + (flowOn ? "3" : "1.6") + '"/>' +
            '<polygon points="' + x2 + ",167 " + (x2 + 9) + ",161 " + (x2 + 9) + ',173" fill="' + (flowOn ? colors[i + 1] : "var(--line)") + '"/>';
        }
      });

      const svg =
        '<svg class="sv-svg" viewBox="0 0 880 286" preserveAspectRatio="xMidYMid meet" role="img" aria-label="دائرة الاستدلال الأصولي للمسألة الثانية">' +
        "<defs>" +
        '<linearGradient id="' + p + 'rail" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="var(--teal)"/><stop offset="100%" stop-color="' + C_ROYAL + '"/></linearGradient>' +
        "</defs>" +
        archGrid(880, 286, 40, "دائرة الاستدلال الأصولي (م٢): لماذا لا يجزئ غير الماء؟", "اتبع تدفّق الحجة من النص القرآني إلى القياس الفقهي") +
        '<line x1="40" y1="252" x2="840" y2="252" stroke="url(#' + p + 'rail)" stroke-width="2" stroke-opacity="0.45"/>' +
        nodesSvg +
        '<text x="440" y="272" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-family="' + FONT_UI + '">الخطوة النشطة: ' + (activeIdx + 1) + " من 4 · اضغط على أي عقدة أو استخدم الأزرار أعلاه</text>" +
        "</svg>";

      host.innerHTML =
        '<div class="sv-root"><div class="sv-shell">' +
        '<div class="sv-toolbar">' +
        '<span class="sv-lbl">التحكم بدائرة البرهان:</span>' +
        '<div class="sv-group">' +
        '<button type="button" class="sv-btn" data-pc-act="prev">السابق</button>' +
        '<button type="button" class="sv-btn active" data-pc-act="next">التالي</button>' +
        '<button type="button" class="sv-btn teal ' + (showAll ? "active" : "") + '" data-pc-act="all">عرض الكل</button>' +
        "</div></div>" +
        svg +
        '<div class="sv-readout" aria-live="polite">' +
        '<div class="sv-readout-head"><span class="sv-readout-title">' + esc(s.title + " — " + s.sub) + '</span><span class="sv-chip">' + esc(s.tag) + "</span></div>" +
        '<div class="sv-readout-body">' + esc(s.body) + "</div>" +
        '<div class="sv-readout-meta">' + esc(s.meta) + "</div>" +
        "</div></div></div>";

      const prevBtn = host.querySelector('[data-pc-act="prev"]');
      const nextBtn = host.querySelector('[data-pc-act="next"]');
      const allBtn = host.querySelector('[data-pc-act="all"]');
      if (prevBtn) prevBtn.addEventListener("click", function () { showAll = false; step = (step + 3) % 4; paint(); });
      if (nextBtn) nextBtn.addEventListener("click", function () { showAll = false; step = (step + 1) % 4; paint(); });
      if (allBtn) allBtn.addEventListener("click", function () { showAll = !showAll; paint(); });

      Array.prototype.slice.call(host.querySelectorAll(".svg-hot")).forEach(function (node) {
        const i = parseInt(node.getAttribute("data-pc-idx"), 10);
        node.addEventListener("click", function () { step = i; paint(); });
        node.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            if (e.preventDefault) e.preventDefault();
            step = i; paint();
          } else if (e.key === "ArrowLeft") {
            if (e.preventDefault) e.preventDefault();
            step = (i + 1) % 4; paint();
          } else if (e.key === "ArrowRight") {
            if (e.preventDefault) e.preventDefault();
            step = (i + 3) % 4; paint();
          }
        });
      });
    }

    paint();
  }

  /* ========================================================================
     4. renderLiveQullataynTank(host): محاكي الخزان المعامل الحيّ للقلتين
     ======================================================================== */
  function renderLiveQullataynTank(host, opts) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-qt");
    const cfg = opts && typeof opts === "object" ? opts : {};

    let liters = typeof cfg.liters === "number" ? Math.max(5, Math.min(500, Math.round(cfg.liters))) : 220;
    let flowing = cfg.flow === "flowing" || cfg.flowing === true;
    const impMap = { none: "clean", clean: "clean", unchanged: "touch", touch: "touch", changed: "changed" };
    let impurity = impMap[cfg.impurity] || "clean"; // clean | touch | changed

    function verdicts() {
      const bottles = (liters / 19).toFixed(1);
      if (impurity === "clean") {
        return {
          bottles: bottles,
          hanbali: { cls: "ok", title: "المذهب (الحنابلة)", text: "طهور مطلق نقي — صالح لرفع الحدث وإزالة الخبث." },
          second: { cls: "ok", title: "الرواية الثانية ومذهب مالك", text: "طهور مطلق نقي لعدم وجود نجاسة." },
          ijma: { cls: "ok", title: "الإجماع", text: "الماء الباقي على أصل خلقته طهور بالإجماع." },
          waterColor: "var(--teal)",
          status: "طهور نقي"
        };
      }
      if (impurity === "changed") {
        return {
          bottles: bottles,
          hanbali: { cls: "bad", title: "المذهب (الحنابلة)", text: "نجس لتغير أحد الأوصاف الثلاثة (لون/طعم/ريح)." },
          second: { cls: "bad", title: "الرواية الثانية ومذهب مالك", text: "نجس؛ لأن مناط النجاسة التغير." },
          ijma: { cls: "bad", title: "الإجماع", text: "نجس بالإجماع قليلاً كان أو كثيراً أو جارياً." },
          waterColor: "var(--bad-ink)",
          status: "نجس بالإجماع"
        };
      }
      // impurity === "touch" (ملاقاة بلا تغير)
      if (flowing || liters >= 270) {
        return {
          bottles: bottles,
          hanbali: { cls: "ok", title: "المذهب (الحنابلة)", text: flowing ? "طهور؛ لأن الماء الجاري لا ينجس إلا بالتغير (م٣)." : "طهور؛ لتجاوز القلتين بأمان (" + liters + " لتر) بلا تغير." },
          second: { cls: "ok", title: "الرواية الثانية ومذهب مالك", text: "طهور؛ لعدم تغيّر اللون أو الطعم أو الريح." },
          ijma: { cls: "ok", title: "الإجماع / موضع الاتفاق", text: "متفق على طهورية الكثير/الجاري غير المتغيّر." },
          waterColor: "var(--teal)",
          status: flowing ? "طهور (جارٍ)" : "طهور (كثير)"
        };
      }
      if (liters >= 160) {
        return {
          bottles: bottles,
          hanbali: { cls: "warn", title: "المذهب (الحنابلة)", text: "منطقة التقريب (١٦٠–٢٧٠ لتر): راجع التحرير المعتمد لمقدار القلتين؛ والأحوط تركه إن تيسّر غيره." },
          second: { cls: "ok", title: "الرواية الثانية ومذهب مالك", text: "طهور يقيناً؛ لأنه لم يتغير أحد أوصافه الثلاثة." },
          ijma: { cls: "warn", title: "التحرير العلمي", text: "لا إجماع على التنجيس بلا تغيّر؛ والرقم " + liters + " لتر يقع داخل نطاق الخلاف في حساب القلتين." },
          waterColor: "var(--amber)",
          status: "منطقة التقريب"
        };
      }
      return {
        bottles: bottles,
        hanbali: { cls: "bad", title: "المذهب (الحنابلة)", text: "نجس بالملاقاة؛ لأنه قليل راكد دون القلتين (" + liters + " لتر < ١٦٠)." },
        second: { cls: "ok", title: "الرواية الثانية ومذهب مالك", text: "طهور؛ لأن العبرة عندهم بتغيّر الوصف لا بالكمية." },
        ijma: { cls: "warn", title: "الإجماع", text: "مسألة خلافية مشهورة؛ ولا ينجس بالإجماع إلا مع التغير." },
        waterColor: "var(--bad-ink)",
        status: "قليل راكد (خلاف)"
      };
    }

    function paint() {
      const v = verdicts();
      /* إحداثيات الخزان: clipX=260, clipY=96, clipW=360, clipH=230 */
      const tankX = 260, tankY = 96, tankW = 360, tankH = 230;
      const maxL = 500;
      const ratio = Math.max(0.05, Math.min(1, liters / maxL));
      const fillTop = Math.round(tankY + tankH - ratio * (tankH - 16));
      /* نطاق 160–270 لتر داخل الخزان */
      const y270 = Math.round(tankY + tankH - (270 / maxL) * (tankH - 16));
      const y160 = Math.round(tankY + tankH - (160 / maxL) * (tankH - 16));

      const HOT = {
        tank: { title: "حجم الماء في الخزان (" + liters + " لتر)", tag: v.bottles + " قارورة ١٩ لتر", body: "يعادل هذا الحجم تقريباً " + v.bottles + " قارورة مياه سعة ١٩ لتراً. حرّك الشريط لملاحظة انتقال الماء بين القليل ومنطقة التقريب والكثير.", meta: "الحد التقريبي للقلتين: ١٦٠ إلى ٢٧٠ لتراً" },
        band: { title: "نطاق القلتين (١٦٠–٢٧٠ لتر)", tag: "م٦ · ما قارب", body: "عبّر المصنف بـ«ما قارب مائة وثمانية أرطال بالدمشقي»؛ وتفاوت تقدير الرطل عند المعاصرين يُظهر هذا النطاق المظلَّل.", meta: "١٠٨ رطل دمشقي ≈ ٥٠٠ رطل عراقي" },
        flow: { title: "وضع الجريان (" + (flowing ? "جارٍ" : "راكد") + ")", tag: flowing ? "م٣" : "م٥", body: flowing ? "الماء الجاري يُلحق بالكثير في المذهب؛ فلا ينجس بمجرد ملاقاة النجاسة ما لم يتغير وصفه." : "الماء الراكد يُفرَّق فيه بين القليل والكثير في المذهب الحنبلي.", meta: "بدّل زر راكد / جارٍ لاختبار الأثر الفقهي" },
        imp: { title: "حالة ملاقاة النجاسة", tag: v.status, body: impurity === "clean" ? "لا توجد نجاسة مخالطة؛ الماء طهور بالإجماع." : impurity === "touch" ? "وقعت نجاسة لكن لم يتغير لون أو طعم أو ريح." : "تغيّر أحد الأوصاف الثلاثة بالنجاسة؛ وهو موجب النجاسة بالإجماع.", meta: "م٤: إلا ما غيّر لونه أو طعمه أو ريحه" }
      };

      const svg =
        '<svg class="sv-svg" viewBox="0 0 880 390" preserveAspectRatio="xMidYMid meet" role="img" aria-label="محاكي خزان القلتين الحيّ">' +
        "<defs>" +
        '<clipPath id="' + p + 'tank-clip"><rect x="' + tankX + '" y="' + tankY + '" width="' + tankW + '" height="' + tankH + '" rx="10"/></clipPath>' +
        '<linearGradient id="' + p + 'liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + v.waterColor + '" stop-opacity="0.34"/><stop offset="100%" stop-color="' + v.waterColor + '" stop-opacity="0.62"/></linearGradient>' +
        "</defs>" +
        archGrid(880, 390, 40, "محاكي خزان القلتين المعامل (٥–٥٠٠ لتر)", "اضبط الحجم والجريان والنجاسة لمشاهدة الحكم الشرعي على المذهب والرواية الثانية والإجماع") +
        /* أنبوب الدخول (جارٍ) */
        '<g class="svg-hot" data-hot="flow" tabindex="0" role="button" aria-label="وضع الجريان">' +
        '<rect class="sv-hot-ring" x="638" y="168" width="212" height="58" rx="10" fill="var(--surface-2)" stroke="' + (flowing ? "var(--teal)" : "var(--line)") + '" stroke-width="' + (flowing ? "2.4" : "1.4") + '"/>' +
        '<path d="M620 197 h30" stroke="' + (flowing ? "var(--teal)" : "var(--line)") + '" stroke-width="10"/>' +
        '<path class="' + (flowing ? "flow" : "") + '" d="M820 197 L632 197" fill="none" stroke="' + (flowing ? "var(--teal)" : "var(--ink-soft)") + '" stroke-width="3" stroke-opacity="' + (flowing ? "1" : "0.35") + '"/>' +
        '<text x="744" y="185" text-anchor="middle" fill="' + (flowing ? "var(--teal)" : "var(--ink-soft)") + '" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">' + (flowing ? "تدفق نشط: ماء جارٍ" : "تدفق متوقف: ماء راكد") + "</text>" +
        '<text x="744" y="214" text-anchor="middle" fill="var(--ink-soft)" font-size="10.2" font-family="' + FONT_UI + '">أنبوب التغذية</text>' +
        "</g>" +
        /* جسم الخزان */
        '<g class="svg-hot" data-hot="tank" tabindex="0" role="button" aria-label="حجم الماء في الخزان">' +
        '<rect class="sv-hot-ring" x="' + tankX + '" y="' + tankY + '" width="' + tankW + '" height="' + tankH + '" rx="10" fill="var(--surface-2)" stroke="var(--ink-soft)" stroke-width="2.2"/>' +
        /* نطاق القلتين المظلّل */
        '<rect x="' + (tankX + 2) + '" y="' + y270 + '" width="' + (tankW - 4) + '" height="' + (y160 - y270) + '" fill="var(--amber)" fill-opacity="0.14"/>' +
        /* الماء المقصوص بدقة */
        '<g clip-path="url(#' + p + 'tank-clip)">' +
        '<g class="wave">' +
        '<path d="' + wavePath(tankX, tankW, fillTop, flowing ? 7 : 4, tankY + tankH + 10) + '" fill="url(#' + p + 'liq)"/>' +
        '<path d="' + wavePath(tankX, tankW, fillTop, flowing ? 7 : 4) + '" fill="none" stroke="' + v.waterColor + '" stroke-width="2.2"/>' +
        "</g>" +
        '<g class="wave slow">' +
        '<path d="' + wavePath(tankX, tankW, Math.min(tankY + tankH - 8, fillTop + 26), 4, tankY + tankH + 10) + '" fill="' + v.waterColor + '" fill-opacity="0.14"/>' +
        "</g>" +
        "</g>" +
        /* إعادة رسم الإطار الزجاجي */
        '<rect x="' + tankX + '" y="' + tankY + '" width="' + tankW + '" height="' + tankH + '" rx="10" fill="none" stroke="var(--ink)" stroke-width="2" stroke-opacity="0.45"/>' +
        /* مسطرة السعة يمين الخزان */
        '<line x1="242" y1="' + tankY + '" x2="242" y2="' + (tankY + tankH) + '" stroke="var(--line)" stroke-width="1.5"/>' +
        '<line x1="238" y1="' + tankY + '" x2="252" y2="' + tankY + '" stroke="var(--ink-soft)" stroke-width="1.3"/>' +
        '<line x1="240" y1="' + Math.round(tankY + tankH - (400 / maxL) * (tankH - 16)) + '" x2="252" y2="' + Math.round(tankY + tankH - (400 / maxL) * (tankH - 16)) + '" stroke="var(--line)" stroke-width="1.1"/>' +
        '<line x1="240" y1="' + Math.round(tankY + tankH - (300 / maxL) * (tankH - 16)) + '" x2="252" y2="' + Math.round(tankY + tankH - (300 / maxL) * (tankH - 16)) + '" stroke="var(--line)" stroke-width="1.1"/>' +
        '<line x1="238" y1="' + y270 + '" x2="254" y2="' + y270 + '" stroke="var(--amber)" stroke-width="1.6"/>' +
        '<line x1="240" y1="' + Math.round(tankY + tankH - (200 / maxL) * (tankH - 16)) + '" x2="252" y2="' + Math.round(tankY + tankH - (200 / maxL) * (tankH - 16)) + '" stroke="var(--amber)" stroke-width="1.1"/>' +
        '<line x1="238" y1="' + y160 + '" x2="254" y2="' + y160 + '" stroke="var(--amber)" stroke-width="1.6"/>' +
        '<line x1="240" y1="' + Math.round(tankY + tankH - (100 / maxL) * (tankH - 16)) + '" x2="252" y2="' + Math.round(tankY + tankH - (100 / maxL) * (tankH - 16)) + '" stroke="var(--line)" stroke-width="1.1"/>' +
        '<line x1="238" y1="' + (tankY + tankH) + '" x2="252" y2="' + (tankY + tankH) + '" stroke="var(--ink-soft)" stroke-width="1.3"/>' +
        '<text x="234" y="' + (tankY + 12) + '" text-anchor="end" fill="var(--ink-soft)" font-size="10" font-family="' + FONT_UI + '">500L</text>' +
        '<text x="234" y="' + (y270 + 4) + '" text-anchor="end" fill="var(--amber)" font-size="10" font-weight="700" font-family="' + FONT_UI + '">270L</text>' +
        '<text x="234" y="' + (y160 + 4) + '" text-anchor="end" fill="var(--amber)" font-size="10" font-weight="700" font-family="' + FONT_UI + '">160L</text>' +
        '<text x="234" y="' + (tankY + tankH) + '" text-anchor="end" fill="var(--ink-soft)" font-size="10" font-family="' + FONT_UI + '">0L</text>' +
        "</g>" +
        /* خط نطاق القلتين */
        '<g class="svg-hot" data-hot="band" tabindex="0" role="button" aria-label="نطاق القلتين">' +
        '<line x1="' + tankX + '" y1="' + y270 + '" x2="' + (tankX + tankW) + '" y2="' + y270 + '" stroke="var(--amber)" stroke-width="1.6" stroke-dasharray="6 4"/>' +
        '<line x1="' + tankX + '" y1="' + y160 + '" x2="' + (tankX + tankW) + '" y2="' + y160 + '" stroke="var(--amber)" stroke-width="1.6" stroke-dasharray="6 4"/>' +
        pill(tankX + tankW / 2, Math.round((y160 + y270) / 2), "نطاق القلتين (١٦٠–٢٧٠ لتر)", "var(--surface)", "var(--amber)", "var(--ink)", 10.2, 26) +
        "</g>" +
        /* لوحة القراءة اليسرى (النجاسة والحجم) */
        '<g class="svg-hot" data-hot="imp" tabindex="0" role="button" aria-label="مؤشر النجاسة والأوصاف">' +
        '<rect class="sv-hot-ring" x="30" y="106" width="164" height="170" rx="12" fill="var(--surface-2)" stroke="' + v.waterColor + '" stroke-width="2"/>' +
        '<text x="112" y="134" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-weight="700" font-family="' + FONT_UI + '">القراءة الحية</text>' +
        '<text x="112" y="168" text-anchor="middle" fill="' + v.waterColor + '" font-size="24" font-weight="700" font-family="' + FONT_UI + '">' + liters + 'L</text>' +
        '<text x="112" y="190" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-family="' + FONT_UI + '">≈ ' + v.bottles + " قارورة (١٩ لتر)</text>" +
        pill(112, 224, v.status, "var(--surface)", v.waterColor, v.waterColor, 10.5, 24) +
        (impurity !== "clean"
          ? '<path class="rain" d="M112 242 c4 5 6 8 6 10 a6 6 0 1 1 -12 0 c0 -2 2 -5 6 -10 Z" fill="' + (impurity === "changed" ? "var(--bad-ink)" : "var(--amber)") + '"/>'
          : '<text x="112" y="256" text-anchor="middle" fill="var(--teal)" font-size="11" font-weight="700" font-family="' + FONT_UI + '">لا مخالطة</text>') +
        "</g>" +
        /* شريط سفلي */
        '<rect x="30" y="344" width="820" height="32" rx="16" fill="var(--surface-2)" stroke="var(--line)"/>' +
        '<text x="440" y="365" text-anchor="middle" fill="var(--ink)" font-size="11.8" font-weight="700" font-family="' + FONT_UI + '">الوضع الحالي: ' + liters + " لتر · " + (flowing ? "جارٍ" : "راكد") + " · " + (impurity === "clean" ? "نقي" : impurity === "touch" ? "ملاقاة بلا تغيّر" : "تغيّر وصف") + " — " + esc(v.status) + "</text>" +
        "</svg>";

      const presets = [50, 160, 220, 270, 450].map(function (val) {
        return '<button type="button" class="sv-btn ' + (liters === val ? "active" : "") + '" data-qt-pre="' + val + '">' + val + "L</button>";
      }).join("");

      host.innerHTML =
        '<div class="sv-root"><div class="sv-shell">' +
        '<div class="sv-slider-row">' +
        '<span class="sv-lbl">السعة (لتر):</span>' +
        '<input class="sv-slider" type="range" min="5" max="500" value="' + liters + '" data-qt-range aria-label="حجم الماء باللتر"/>' +
        '<span class="sv-num"><bdi dir="ltr">' + liters + ' L</bdi></span>' +
        '<span class="sv-subnum">(≈ ' + v.bottles + ' قارورة <bdi dir="ltr">19L</bdi>)</span>' +
        '<div class="sv-group">' + presets + "</div>" +
        "</div>" +
        '<div class="sv-toolbar">' +
        '<div class="sv-group"><span class="sv-lbl">الجريان:</span>' +
        '<button type="button" class="sv-btn ' + (!flowing ? "active" : "") + '" data-qt-flow="0">راكد</button>' +
        '<button type="button" class="sv-btn teal ' + (flowing ? "active" : "") + '" data-qt-flow="1">جارٍ</button></div>' +
        '<div class="sv-group"><span class="sv-lbl">النجاسة:</span>' +
        '<button type="button" class="sv-btn teal ' + (impurity === "clean" ? "active" : "") + '" data-qt-imp="clean">نقي</button>' +
        '<button type="button" class="sv-btn amber ' + (impurity === "touch" ? "active" : "") + '" data-qt-imp="touch">ملاقاة بلا تغيّر</button>' +
        '<button type="button" class="sv-btn bad ' + (impurity === "changed" ? "active" : "") + '" data-qt-imp="changed">تغيّر وصف</button></div>' +
        "</div>" +
        svg +
        '<div class="sv-matrix">' +
        '<div class="sv-card ' + v.hanbali.cls + '"><strong>' + esc(v.hanbali.title) + "</strong>" + esc(v.hanbali.text) + "</div>" +
        '<div class="sv-card ' + v.second.cls + '"><strong>' + esc(v.second.title) + "</strong>" + esc(v.second.text) + "</div>" +
        '<div class="sv-card ' + v.ijma.cls + '"><strong>' + esc(v.ijma.title) + "</strong>" + esc(v.ijma.text) + "</div>" +
        "</div>" +
        '<div class="sv-readout" aria-live="polite"></div>' +
        "</div></div>";

      const rangeEl = host.querySelector("[data-qt-range]");
      if (rangeEl) rangeEl.addEventListener("input", function () {
        liters = Math.max(5, Math.min(500, parseInt(rangeEl.value, 10) || 220));
        paint();
      });
      Array.prototype.slice.call(host.querySelectorAll("[data-qt-pre]")).forEach(function (b) {
        b.addEventListener("click", function () { liters = parseInt(b.getAttribute("data-qt-pre"), 10); paint(); });
      });
      Array.prototype.slice.call(host.querySelectorAll("[data-qt-flow]")).forEach(function (b) {
        b.addEventListener("click", function () { flowing = b.getAttribute("data-qt-flow") === "1"; paint(); });
      });
      Array.prototype.slice.call(host.querySelectorAll("[data-qt-imp]")).forEach(function (b) {
        b.addEventListener("click", function () { impurity = b.getAttribute("data-qt-imp"); paint(); });
      });

      bindHotspots(host, HOT, host.querySelector(".sv-readout"), "tank");
    }

    paint();
  }

  /* ========================================================================
     5. renderLiveVesselLab(host): مختبر مزج الأواني الحيّ (المسألة ٧)
     ======================================================================== */
  function renderLiveVesselLab(host, opts) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-vl");
    const cfg = opts && typeof opts === "object" ? opts : {};

    const SUBSTANCES = {
      pure: { label: "ماء مطلق", status: "طهور ✓", meter: 100, color: "var(--teal)", dots: 0, amp: 5, cls: "ok", rule: "باقٍ على أصل خلقته، طاهر في نفسه مطهّر لغيره، يرفع الحدث ويزيل الخبث.", meta: "م١: خلق الماء طهوراً" },
      tea: { label: "شاي مطبوخ", status: "طاهر غير مطهر", meter: 42, color: "var(--amber)", dots: 4, amp: 4, cls: "warn", rule: "طُبخ فيه ما ليس بطهور فخرج عن مسمى الماء المطلق؛ طاهر للشرب لكنه لا يرفع الحدث.", meta: "م٧: وإن طبخ في الماء ما ليس بطهور سلب طهوريته" },
      ink: { label: "حبر غالب", status: "طاهر غير مطهر", meter: 22, color: "var(--bad-ink)", dots: 7, amp: 3, cls: "warn", rule: "خالطه طاهر فغلب على اسمه حتى لم يعد ماءً مطلقاً؛ يُعدّ طاهراً غير مطهّر.", meta: "م٧: وكذلك ما خالطه فغلب على اسمه" },
      used: { label: "ماء مستعمل", status: "طاهر غير مطهر (المذهب)", meter: 55, color: C_ROYAL, dots: 2, amp: 4, cls: "warn", rule: "المستعمل في رفع حدث قليلٍ يسلب طهوريته عند الحنابلة. وفي الرواية الثانية يبقى طهوراً.", meta: "م٧: أو استعمل في رفع حدث سلب طهوريته" },
      chlorine: { label: "كلور تعقيم يسير", status: "طهور ✓ (إصلاح لا سلب)", meter: 94, color: "var(--teal)", dots: 1, amp: 5, cls: "ok", rule: "نسبة يسيرة لإصلاح الماء وتعقيمه لا تغلب على اسمه ولا تغيّر حقيقته؛ فيبقى طهوراً.", meta: "قاعدة فقهية: ما أُضيف لصلاح الماء ولم يغلب على اسمه لا يسلبه" },
      triple: { label: "معالجة ثلاثية", status: "طهور بزوال الأوصاف", meter: 90, color: "var(--teal)", dots: 1, amp: 6, cls: "ok", rule: "تُعدّ المياه المعالجة ثلاثياً طهوراً إذا نُقيت تماماً وزال تغيّر اللون والطعم والريح؛ مع التحرز الصحي.", meta: "قرار هيئة كبار العلماء بشأن المياه المعالجة" }
    };

    let active = (cfg.substance && SUBSTANCES[cfg.substance]) ? cfg.substance : "pure";

    function paint() {
      const sub = SUBSTANCES[active];
      const dotsCoords = [
        [360, 224], [412, 240], [456, 218], [386, 256], [434, 260], [478, 248], [344, 252]
      ];
      let dotsSvg = "";
      for (let i = 0; i < sub.dots; i++) {
        dotsSvg += '<circle cx="' + dotsCoords[i][0] + '" cy="' + dotsCoords[i][1] + '" r="' + (3.2 + (i % 2)) + '" fill="' + sub.color + '" fill-opacity="0.58"/>';
      }

      const HOT = {
        pipette: { title: "أنبوب الإضافة: " + sub.label, tag: "المادة المختارة", body: "يُضاف هذا العنصر إلى الماء المطلق لبيان أثره على الطهورية: هل يبقى الاسم المطلق أم ينسلب؟", meta: "جرّب كل زر أعلاه لمراقبة التغير اللحظي" },
        beaker: { title: "إناء المزج المعايَر", tag: sub.status, body: sub.rule, meta: sub.meta },
        meter: { title: "مؤشر الطهورية (" + sub.meter + "%)", tag: sub.meter >= 85 ? "طهور" : "مسلوب الطهورية", body: "تمثيل بصري تقريبي لبقاء وصف الماء المطلق (ليس قياساً كيميائياً حرفياً، بل أداة توضيحية لمناط الحكم الشرعي).", meta: "الضابط الشرعي: بقاء الاسم والأوصاف" },
        stamp: { title: "الخلاصة الفقهية", tag: sub.status, body: sub.rule, meta: sub.meta }
      };

      const svg =
        '<svg class="sv-svg" viewBox="0 0 860 360" preserveAspectRatio="xMidYMid meet" role="img" aria-label="مختبر مزج الأواني الحي للمسألة السابعة">' +
        "<defs>" +
        '<clipPath id="' + p + 'beaker-clip"><rect x="314" y="156" width="212" height="148" rx="14"/></clipPath>' +
        '<linearGradient id="' + p + 'mix" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + sub.color + '" stop-opacity="0.34"/><stop offset="100%" stop-color="' + sub.color + '" stop-opacity="0.62"/></linearGradient>' +
        "</defs>" +
        archGrid(860, 360, 40, "مختبر مزج السوائل (المسألة ٧): ما يسلب الطهورية؟", "اختر المادة المضافة وشاهد تحوّل الإناء والمؤشر والحكم الفقهي فوراً") +
        /* أنبوب الإضافة العلوي */
        '<g class="svg-hot" data-hot="pipette" tabindex="0" role="button" aria-label="أنبوب الإضافة">' +
        '<rect class="sv-hot-ring" x="394" y="74" width="52" height="44" rx="8" fill="var(--surface-2)" stroke="' + sub.color + '" stroke-width="1.8"/>' +
        '<polygon points="410,118 430,118 424,132 416,132" fill="' + sub.color + '" fill-opacity="0.65"/>' +
        '<line class="flow" x1="420" y1="132" x2="420" y2="206" stroke="' + sub.color + '" stroke-width="3.6"/>' +
        pill(548, 96, sub.label, "var(--surface)", sub.color, "var(--ink)", 11.2, 28) +
        "</g>" +
        /* الإناء الزجاجي المعايَر */
        '<g class="svg-hot" data-hot="beaker" tabindex="0" role="button" aria-label="إناء المزج">' +
        '<rect class="sv-hot-ring" x="314" y="156" width="212" height="148" rx="14" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="2.2" stroke-opacity="0.5"/>' +
        '<g clip-path="url(#' + p + 'beaker-clip)">' +
        '<g class="wave">' +
        '<path d="' + wavePath(314, 212, 198, sub.amp, 312) + '" fill="url(#' + p + 'mix)"/>' +
        '<path d="' + wavePath(314, 212, 198, sub.amp) + '" fill="none" stroke="' + sub.color + '" stroke-width="2.2"/>' +
        "</g>" +
        dotsSvg +
        "</g>" +
        '<rect x="314" y="156" width="212" height="148" rx="14" fill="none" stroke="var(--ink)" stroke-width="2" stroke-opacity="0.45"/>' +
        /* خطوط تدرج */
        '<line x1="318" y1="186" x2="334" y2="186" stroke="var(--ink-soft)" stroke-width="1.2"/>' +
        '<line x1="318" y1="226" x2="334" y2="226" stroke="var(--ink-soft)" stroke-width="1.2"/>' +
        '<line x1="318" y1="266" x2="334" y2="266" stroke="var(--ink-soft)" stroke-width="1.2"/>' +
        "</g>" +
        /* مؤشر الطهورية يمين الإناء */
        '<g class="svg-hot" data-hot="meter" tabindex="0" role="button" aria-label="مؤشر بقاء الطهورية">' +
        '<rect class="sv-hot-ring" x="598" y="138" width="222" height="166" rx="12" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
        '<text x="709" y="168" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">مؤشر بقاء الاسم المطلق</text>' +
        '<rect x="626" y="190" width="166" height="22" rx="11" fill="var(--surface)" stroke="var(--line)"/>' +
        '<rect x="628" y="192" width="' + Math.round(1.62 * sub.meter) + '" height="18" rx="9" fill="' + sub.color + '" fill-opacity="0.82"/>' +
        '<text x="709" y="242" text-anchor="middle" fill="' + sub.color + '" font-size="22" font-weight="700" font-family="' + FONT_UI + '">' + sub.meter + '%</text>' +
        '<text x="709" y="274" text-anchor="middle" fill="var(--ink-soft)" font-size="10.8" font-family="' + FONT_UI + '">(مؤشر تعليمي توضيحي)</text>' +
        "</g>" +
        /* بطاقة الحكم يسار الإناء */
        '<g class="svg-hot" data-hot="stamp" tabindex="0" role="button" aria-label="بطاقة الحكم الشرعي">' +
        '<rect class="sv-hot-ring" x="40" y="138" width="224" height="166" rx="12" fill="var(--surface-2)" stroke="' + sub.color + '" stroke-width="2"/>' +
        '<text x="152" y="172" text-anchor="middle" fill="var(--ink-soft)" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">الحكم الشرعي</text>' +
        pill(152, 208, sub.status, "var(--surface)", sub.color, sub.color, 11, 24) +
        '<text x="152" y="250" text-anchor="middle" fill="var(--ink)" font-size="11.2" font-weight="700" font-family="' + FONT_UI + '">المادة: ' + esc(sub.label) + "</text>" +
        '<text x="152" y="276" text-anchor="middle" fill="var(--ink-soft)" font-size="10" font-family="' + FONT_UI + '">الضابط: بقاء الاسم المطلق</text>' +
        "</g>" +
        '<rect x="40" y="318" width="780" height="28" rx="14" fill="var(--surface-2)" stroke="var(--line)"/>' +
        '<text x="430" y="337" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(sub.meta) + "</text>" +
        "</svg>";

      const btns = Object.keys(SUBSTANCES).map(function (k) {
        const s = SUBSTANCES[k];
        const cls = s.cls === "ok" ? "teal" : "amber";
        return '<button type="button" class="sv-btn ' + cls + " " + (active === k ? "active" : "") + '" data-vl-sub="' + k + '">' + esc(s.label) + "</button>";
      }).join("");

      host.innerHTML =
        '<div class="sv-root"><div class="sv-shell">' +
        '<div class="sv-toolbar"><span class="sv-lbl">أضف مادةً للماء:</span><div class="sv-group">' + btns + "</div></div>" +
        svg +
        '<div class="sv-readout" aria-live="polite"></div>' +
        "</div></div>";

      Array.prototype.slice.call(host.querySelectorAll("[data-vl-sub]")).forEach(function (b) {
        b.addEventListener("click", function () { active = b.getAttribute("data-vl-sub"); paint(); });
      });
      bindHotspots(host, HOT, host.querySelector(".sv-readout"), "beaker");
    }

    paint();
  }

  /* ========================================================================
     6. renderDoubtGarmentEngine(host): محرك الشك وحاسبة الثياب (م٨–م١٢)
     ======================================================================== */
  function renderDoubtGarmentEngine(host, opts) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-dg");
    const cfg = opts && typeof opts === "object" ? opts : {};

    const MODES = {
      m8: { tab: "م٨ الشك", title: "الشك في الطهارة والبناء على اليقين", rule: "اليقين لا يزول بالشك", body: "إذا شك في طهارة الماء أو الثوب ونجاسته، بنى على اليقين السابق؛ والأصل بقاء ما كان على ما كان.", meta: "متن العمدة (م٨): بنى على اليقين" },
      m9: { tab: "م٩ خفاء الموضع", title: "خفاء موضع النجاسة", rule: "يغسل ما يتيقن به غسلها", body: "إن علم نجاسة جزء من الثوب وخفي موضعه، غسل ما يتيقن به إزالتها ولو عمَّ الغسلُ الثوبَ كله.", meta: "متن العمدة (م٩): غسل ما يتيقن به غسلها" },
      m10: { tab: "م١٠ طهور بنجس", title: "اشتباه طهور بنجس عند عدم غيرهما", rule: "يتركهما ويتيمم", body: "لا يجوز التحري على المذهب إذا اشتبه ماء طهور بنجس؛ بل يتركهما وينتقل للتيمم لعدم التيقن من طهارة أحدهما.", meta: "تنبيه: تجيز رواية أخرى التحري عند غلبة الظن" },
      m11: { tab: "م١١ طهور بطاهر", title: "اشتباه طهور بطاهر غير مطهر", rule: "يتوضأ من كل واحدٍ منهما", body: "يتوضأ وضوءاً كاملاً من الإناء الأول ثم من الثاني؛ لأنه لا نجاسة هنا، فيحصل اليقين بالوضوء بالطهور.", meta: "متن العمدة (م١١): توضأ من كل واحد منهما" },
      m12: { tab: "م١٢ اشتباه الثياب", title: "اشتباه الثياب الطاهرة بالنجسة", rule: "صلاة بعدد النجس + ١", body: "يصلي في كل ثوب صلاةً بعدد النجس ويزيد صلاةً واحدةً ليوقن أن إحدى صلواته في ثوب طاهر.", meta: "اختيار الجمهور وابن تيمية: التحري إن أمكن وغلب على الظن" }
    };

    let mode = (cfg.initialMode && MODES[cfg.initialMode]) ? cfg.initialMode : "m12";
    let totalG = typeof cfg.total === "number" ? Math.max(2, Math.min(6, Math.round(cfg.total))) : 4;
    let impureG = typeof cfg.impure === "number" ? Math.max(1, Math.min(Math.max(1, totalG - 1), Math.round(cfg.impure))) : 1;

    function paint() {
      if (impureG >= totalG) impureG = totalG - 1;
      if (impureG < 1) impureG = 1;
      const prayers = impureG + 1;
      const m = MODES[mode];

      /* شريط المسائل الخمس العلوي */
      const modeKeys = ["m8", "m9", "m10", "m11", "m12"];
      let topRail = "";
      modeKeys.forEach(function (mk, idx) {
        const x = 708 - idx * 168;
        const sel = mk === mode;
        const c = mk === "m10" ? "var(--bad-ink)" : mk === "m11" ? C_ROYAL : mk === "m12" ? "var(--amber)" : "var(--teal)";
        topRail +=
          '<g class="svg-hot ' + (sel ? "is-selected" : "") + '" data-hot="' + mk + '" data-dg-key="' + mk + '" tabindex="0" role="button" aria-label="' + esc(MODES[mk].tab) + '">' +
          '<rect class="sv-hot-ring" x="' + x + '" y="76" width="152" height="58" rx="10" fill="' + (sel ? "var(--ok-bg, var(--surface-2))" : "var(--surface-2)") + '" stroke="' + (sel ? c : "var(--line)") + '" stroke-width="' + (sel ? "2.6" : "1.3") + '"/>' +
          '<text x="' + (x + 76) + '" y="101" text-anchor="middle" fill="' + c + '" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(MODES[mk].tab) + "</text>" +
          '<text x="' + (x + 76) + '" y="121" text-anchor="middle" fill="var(--ink-soft)" font-size="9.8" font-family="' + FONT_UI + '">' + esc(MODES[mk].rule) + "</text>" +
          "</g>";
      });

      /* لوحة العرض الديناميكية حسب المسألة */
      let stageSvg = "";
      if (mode === "m12") {
        const gap = 18;
        const wG = 86;
        const rowW = totalG * wG + (totalG - 1) * gap;
        const sx = (880 - rowW) / 2;
        stageSvg +=
          '<rect x="34" y="154" width="812" height="196" rx="14" fill="var(--surface-2)" stroke="var(--amber)" stroke-width="1.6"/>' +
          '<text x="440" y="182" text-anchor="middle" fill="var(--ink)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">الصلوات المطلوبة (نجس + ١): ' + impureG + " + 1 = " + prayers + " صلوات</text>" +
          '<line x1="76" y1="202" x2="804" y2="202" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 4"/>' +
          '<circle cx="76" cy="202" r="4" fill="var(--amber)"/><circle cx="804" cy="202" r="4" fill="var(--amber)"/>' +
          '<line x1="76" y1="194" x2="76" y2="210" stroke="var(--amber)" stroke-width="1.5"/><line x1="804" y1="194" x2="804" y2="210" stroke="var(--amber)" stroke-width="1.5"/>';
        for (let i = 0; i < totalG; i++) {
          const gx = sx + i * (wG + gap);
          const req = i < prayers;
          const gc = req ? "var(--teal)" : "var(--ink-soft)";
          const gf = req ? "var(--ok-bg, var(--surface))" : "var(--surface)";
          stageSvg +=
            '<g transform="translate(' + gx + ',208)">' +
            '<path d="M43 0 a4 4 0 0 1 0 8" fill="none" stroke="var(--amber)" stroke-width="1.5"/>' +
            '<path d="M24 14 l10 -8 h18 l10 8 l14 16 l-11 9 l-8 -9 v48 h-28 v-48 l-8 9 l-11 -9 Z" fill="' + gf + '" stroke="' + gc + '" stroke-width="2"/>' +
            '<circle cx="43" cy="68" r="2.4" fill="' + gc + '" fill-opacity="0.5"/>' +
            '<text x="43" y="50" text-anchor="middle" fill="' + gc + '" font-size="15" font-weight="700" font-family="' + FONT_UI + '">' + (i + 1) + "</text>" +
            pill(43, 102, req ? "صلِّ فيه ✓" : "غير لازم", "var(--surface)", gc, gc, 10.2, 20) +
            "</g>";
        }
      } else if (mode === "m8") {
        stageSvg +=
          '<rect x="34" y="154" width="812" height="196" rx="14" fill="var(--surface-2)" stroke="var(--teal)" stroke-width="1.6"/>' +
          '<rect x="412" y="294" width="56" height="12" rx="4" fill="var(--teal)" fill-opacity="0.25" stroke="var(--teal)" stroke-width="1.4"/>' +
          '<line x1="440" y1="184" x2="440" y2="294" stroke="var(--teal)" stroke-width="3"/>' +
          '<circle cx="440" cy="184" r="6" fill="var(--surface)" stroke="var(--teal)" stroke-width="2"/>' +
          '<line x1="250" y1="216" x2="630" y2="216" stroke="var(--ink)" stroke-width="3"/>' +
          '<circle cx="250" cy="216" r="4" fill="var(--amber)"/><circle cx="630" cy="216" r="4" fill="var(--teal)"/>' +
          '<line x1="250" y1="216" x2="250" y2="232" stroke="var(--amber)" stroke-width="1.8"/>' +
          '<line x1="630" y1="216" x2="630" y2="220" stroke="var(--teal)" stroke-width="1.8"/>' +
          '<line x1="80" y1="196" x2="140" y2="196" stroke="var(--line)" stroke-dasharray="4 3"/>' +
          '<line x1="740" y1="196" x2="800" y2="196" stroke="var(--line)" stroke-dasharray="4 3"/>' +
          '<rect x="550" y="220" width="160" height="70" rx="12" fill="var(--ok-bg, var(--surface))" stroke="var(--teal)" stroke-width="2"/>' +
          '<text x="630" y="248" text-anchor="middle" fill="var(--teal)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">اليقين (ثابت)</text>' +
          '<text x="630" y="272" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-family="' + FONT_UI + '">يُبنى عليه الحكم</text>' +
          '<rect x="170" y="232" width="160" height="60" rx="12" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.6" stroke-dasharray="5 3"/>' +
          '<text x="250" y="258" text-anchor="middle" fill="var(--amber)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">الشك (طارئ)</text>' +
          '<text x="250" y="278" text-anchor="middle" fill="var(--ink-soft)" font-size="10.8" font-family="' + FONT_UI + '">لا يرفع اليقين</text>' +
          pill(440, 326, "القاعدة: اليقين لا يزول بالشك", "var(--surface)", "var(--teal)", "var(--teal)", 11.5, 34);
      } else if (mode === "m9") {
        stageSvg +=
          '<rect x="34" y="154" width="812" height="196" rx="14" fill="var(--surface-2)" stroke="var(--amber)" stroke-width="1.6"/>' +
          '<rect x="330" y="176" width="220" height="128" rx="10" fill="var(--surface)" stroke="var(--amber)" stroke-width="2"/>' +
          '<rect x="334" y="242" width="104" height="58" rx="6" fill="var(--bad-ink)" fill-opacity="0.12" stroke="var(--bad-ink)" stroke-dasharray="3 2"/>' +
          '<line x1="440" y1="176" x2="440" y2="304" stroke="var(--amber)" stroke-width="1.5" stroke-dasharray="6 4"/>' +
          '<line x1="330" y1="240" x2="550" y2="240" stroke="var(--amber)" stroke-width="1.5" stroke-dasharray="6 4"/>' +
          '<circle cx="170" cy="236" r="24" fill="var(--surface)" stroke="var(--amber)" stroke-width="2"/>' +
          '<circle cx="170" cy="236" r="10" fill="none" stroke="var(--amber)" stroke-dasharray="3 2"/>' +
          '<line x1="188" y1="254" x2="206" y2="272" stroke="var(--amber)" stroke-width="3" stroke-linecap="round"/>' +
          '<path class="flow" d="M214 236 L326 236" fill="none" stroke="var(--amber)" stroke-width="2.2"/>' +
          '<circle cx="696" cy="236" r="24" fill="var(--ok-bg, var(--surface))" stroke="var(--teal)" stroke-width="2"/>' +
          '<path d="M686 236 l7 7 l14 -14" fill="none" stroke="var(--teal)" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path class="flow" d="M554 236 L666 236" fill="none" stroke="var(--teal)" stroke-width="2.2"/>' +
          '<text x="495" y="212" text-anchor="middle" fill="var(--teal)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">مربع ١</text>' +
          '<text x="385" y="212" text-anchor="middle" fill="var(--teal)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">مربع ٢</text>' +
          '<text x="495" y="276" text-anchor="middle" fill="var(--teal)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">مربع ٣</text>' +
          '<text x="385" y="276" text-anchor="middle" fill="var(--bad-ink)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">؟ موضع محتمل</text>' +
          pill(440, 326, "يغسل ما يتيقن به غسل النجاسة (ولو الثوب كله)", "var(--surface)", "var(--amber)", "var(--ink)", 11, 30);
      } else if (mode === "m10") {
        stageSvg +=
          '<rect x="34" y="154" width="812" height="196" rx="14" fill="var(--surface-2)" stroke="var(--bad-ink)" stroke-width="1.6"/>' +
          '<rect x="560" y="190" width="120" height="92" rx="10" fill="var(--surface)" stroke="var(--teal)" stroke-width="2"/>' +
          '<line x1="572" y1="184" x2="668" y2="184" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="566" y1="226" x2="674" y2="226" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="4 3"/>' +
          '<text x="620" y="246" text-anchor="middle" fill="var(--teal)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">إناء أ (؟)</text>' +
          '<rect x="380" y="190" width="120" height="92" rx="10" fill="var(--surface)" stroke="var(--bad-ink)" stroke-width="2"/>' +
          '<line x1="392" y1="184" x2="488" y2="184" stroke="var(--bad-ink)" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="386" y1="226" x2="494" y2="226" stroke="var(--bad-ink)" stroke-width="1.4" stroke-dasharray="4 3"/>' +
          '<text x="440" y="246" text-anchor="middle" fill="var(--bad-ink)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">إناء ب (؟)</text>' +
          '<circle cx="530" cy="236" r="14" fill="var(--surface)" stroke="var(--bad-ink)" stroke-width="1.4"/>' +
          '<text x="530" y="241" text-anchor="middle" fill="var(--bad-ink)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">≠</text>' +
          '<path class="flow" d="M372 236 L264 236" fill="none" stroke="var(--bad-ink)" stroke-width="3"/>' +
          '<polygon points="260,236 270,230 270,242" fill="var(--bad-ink)"/>' +
          '<rect x="116" y="190" width="144" height="92" rx="12" fill="var(--surface)" stroke="var(--amber)" stroke-width="2"/>' +
          '<line x1="142" y1="268" x2="234" y2="268" stroke="var(--amber)" stroke-width="2" stroke-dasharray="3 3"/>' +
          '<text x="188" y="232" text-anchor="middle" fill="var(--amber)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">التيمم</text>' +
          '<text x="188" y="256" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-family="' + FONT_UI + '">ترك الإناءين معاً</text>' +
          pill(440, 326, "المذهب: يتركهما ويتيمم لعدم التيقن", "var(--surface)", "var(--bad-ink)", "var(--bad-ink)", 11.2, 30);
      } else {
        stageSvg +=
          '<rect x="34" y="154" width="812" height="196" rx="14" fill="var(--surface-2)" stroke="' + C_ROYAL + '" stroke-width="1.6"/>' +
          '<rect x="576" y="190" width="126" height="92" rx="10" fill="var(--surface)" stroke="var(--teal)" stroke-width="2"/>' +
          '<line x1="588" y1="184" x2="690" y2="184" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="582" y1="216" x2="696" y2="216" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="4 3"/>' +
          '<text x="639" y="238" text-anchor="middle" fill="var(--teal)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">إناء ١</text>' +
          '<text x="639" y="258" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="' + FONT_UI + '">يتوضأ منه أولاً</text>' +
          '<circle cx="541" cy="236" r="14" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.4"/>' +
          '<text x="541" y="241" text-anchor="middle" fill="var(--teal)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">+</text>' +
          '<rect x="380" y="190" width="126" height="92" rx="10" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="2"/>' +
          '<line x1="392" y1="184" x2="494" y2="184" stroke="' + C_ROYAL + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="386" y1="216" x2="500" y2="216" stroke="' + C_ROYAL + '" stroke-width="1.4" stroke-dasharray="4 3"/>' +
          '<text x="443" y="238" text-anchor="middle" fill="' + C_ROYAL + '" font-size="13" font-weight="700" font-family="' + FONT_UI + '">إناء ٢</text>' +
          '<text x="443" y="258" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="' + FONT_UI + '">يتوضأ منه ثانياً</text>' +
          '<path class="flow" d="M372 236 L264 236" fill="none" stroke="var(--teal)" stroke-width="3"/>' +
          '<polygon points="260,236 270,230 270,242" fill="var(--teal)"/>' +
          '<rect x="116" y="190" width="144" height="92" rx="12" fill="var(--ok-bg, var(--surface))" stroke="var(--teal)" stroke-width="2"/>' +
          '<circle cx="188" cy="212" r="9" fill="var(--teal)" fill-opacity="0.2" stroke="var(--teal)" stroke-width="1.4"/>' +
          '<text x="188" y="242" text-anchor="middle" fill="var(--teal)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">وضوء بيقين ✓</text>' +
          '<text x="188" y="264" text-anchor="middle" fill="var(--ink-soft)" font-size="10.5" font-family="' + FONT_UI + '">لا نجاسة هنا</text>' +
          pill(440, 326, "لا يتيمم: بل يتوضأ من كل واحد منهما", "var(--surface)", C_ROYAL, C_ROYAL, 11.2, 30);
      }

      const svg =
        '<svg class="sv-svg" viewBox="0 0 880 374" preserveAspectRatio="xMidYMid meet" role="img" aria-label="محرك الشك والاشتباه وحاسبة الثياب">' +
        "<defs>" +
        '<linearGradient id="' + p + 'top" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="var(--teal)"/><stop offset="100%" stop-color="' + C_ROYAL + '"/></linearGradient>' +
        "</defs>" +
        archGrid(880, 374, 40, "محرك الشك والاشتباه وحاسبة الثياب (المسائل ٨–١٢)") +
        topRail +
        stageSvg +
        "</svg>";

      const tabBtns = modeKeys.map(function (mk) {
        return '<button type="button" class="sv-btn ' + (mk === mode ? "active" : "") + '" data-dg-tab="' + mk + '">' + esc(MODES[mk].tab) + "</button>";
      }).join("");

      const calcControls = mode === "m12"
        ? '<div class="sv-slider-row">' +
          '<span class="sv-lbl">إجمالي الثياب (2–6):</span>' +
          '<input class="sv-slider" type="range" min="2" max="6" value="' + totalG + '" data-dg-tot aria-label="إجمالي الثياب"/>' +
          '<span class="sv-num">' + totalG + "</span>" +
          '<span class="sv-lbl" style="margin-inline-start:12px">النجسة (1–' + Math.max(1, totalG - 1) + '):</span>' +
          '<input class="sv-slider" type="range" min="1" max="' + Math.max(1, totalG - 1) + '" value="' + impureG + '" data-dg-imp aria-label="عدد الثياب النجسة"/>' +
          '<span class="sv-num">' + impureG + "</span>" +
          '<span class="sv-chip">الصلوات: ' + prayers + " (نجس + ١)</span>" +
          "</div>"
        : "";

      host.innerHTML =
        '<div class="sv-root"><div class="sv-shell">' +
        '<div class="sv-toolbar"><span class="sv-lbl">مسائل الشك والاشتباه:</span><div class="sv-group">' + tabBtns + "</div></div>" +
        calcControls +
        svg +
        '<div class="sv-readout" aria-live="polite">' +
        '<div class="sv-readout-head"><span class="sv-readout-title">' + esc(m.title) + '</span><span class="sv-chip">' + esc(m.rule) + "</span></div>" +
        '<div class="sv-readout-body">' + esc(m.body) + "</div>" +
        '<div class="sv-readout-meta">' + esc(m.meta) + "</div>" +
        "</div></div></div>";

      Array.prototype.slice.call(host.querySelectorAll("[data-dg-tab]")).forEach(function (b) {
        b.addEventListener("click", function () { mode = b.getAttribute("data-dg-tab"); paint(); });
      });
      const totEl = host.querySelector("[data-dg-tot]");
      if (totEl) totEl.addEventListener("input", function () {
        totalG = Math.max(2, Math.min(6, parseInt(totEl.value, 10) || 4));
        if (impureG >= totalG) impureG = totalG - 1;
        paint();
      });
      const impEl = host.querySelector("[data-dg-imp]");
      if (impEl) impEl.addEventListener("input", function () {
        impureG = Math.max(1, Math.min(Math.max(1, totalG - 1), parseInt(impEl.value, 10) || 1));
        paint();
      });

      Array.prototype.slice.call(host.querySelectorAll(".svg-hot")).forEach(function (node, idx) {
        const k = node.getAttribute("data-dg-key");
        node.addEventListener("click", function () { mode = k; paint(); });
        node.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            if (e.preventDefault) e.preventDefault();
            mode = k; paint();
          } else if (e.key === "ArrowLeft") {
            if (e.preventDefault) e.preventDefault();
            mode = modeKeys[(idx + 1) % modeKeys.length]; paint();
          } else if (e.key === "ArrowRight") {
            if (e.preventDefault) e.preventDefault();
            mode = modeKeys[(idx - 1 + modeKeys.length) % modeKeys.length]; paint();
          }
        });
      });
    }

    paint();
  }

  global.StudioVisuals = {
    renderPuritySimulator: renderPuritySimulator,
    renderHydroCycle: renderHydroCycle,
    renderProofCircuit: renderProofCircuit,
    renderLiveQullataynTank: renderLiveQullataynTank,
    renderLiveVesselLab: renderLiveVesselLab,
    renderDoubtGarmentEngine: renderDoubtGarmentEngine
  };
})(typeof window !== "undefined" ? window : globalThis);
