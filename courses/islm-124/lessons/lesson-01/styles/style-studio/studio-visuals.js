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
      ".sv-stage-wrap { flex: 1 1 0; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }",
      ".sv-stage-wrap .sv-svg { max-width: 100%; max-height: 100%; width: 100%; height: auto; }",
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
    const pillW = Math.min(w - 36, Math.max(320, Math.round(title.length * 10.6 + 76)));
    return (
      '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="1.3"/>' +
      '<g opacity="0.62">' + lines + "</g>" +
      '<rect x="' + ((w - pillW) / 2) + '" y="14" width="' + pillW + '" height="34" rx="17" fill="var(--surface-2)" stroke="' + C_ROYAL + '" stroke-width="1.4"/>' +
      '<text x="' + (w / 2) + '" y="36" text-anchor="middle" fill="var(--ink)" font-size="15.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(title) + "</text>" +
      (sub ? '<text x="' + (w / 2) + '" y="68" text-anchor="middle" fill="var(--ink-soft)" font-size="12.5" font-family="' + FONT_UI + '">' + esc(sub) + "</text>" : "")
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
        '<svg class="sv-svg" viewBox="0 0 820 380" preserveAspectRatio="xMidYMid meet" role="img" aria-label="دائرة منطقية تفاعلية للطهارة والنية">' +
        "<defs>" +
        '<linearGradient id="' + p + 'on" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="var(--teal)"/><stop offset="100%" stop-color="' + C_ROYAL + '"/></linearGradient>' +
        "</defs>" +
        archGrid(820, 380, 40, "الدائرة المنطقية لأثر النية في الحدث والخبث", "يتتبّع المسار النشط كيف يفرق الفقه بين المأمورات (الحدث) والتروك (الخبث)") +
        /* مسارات التوصيل (من اليمين لليسار RTL) */
        '<path class="' + (isHadath ? "flow" : "") + '" d="M648 208 L602 208 L602 152 L556 152" fill="none" stroke="' + wireTop + '" stroke-width="' + (isHadath ? "3.6" : "2") + '"/>' +
        '<path class="' + (!isHadath ? "flow" : "") + '" d="M648 208 L602 208 L602 264 L556 264" fill="none" stroke="' + wireBot + '" stroke-width="' + (!isHadath ? "3.6" : "2") + '"/>' +
        '<path class="' + (isHadath ? "flow" : "") + '" d="M380 152 L352 152 L352 208 L328 208" fill="none" stroke="' + wireTop + '" stroke-width="' + (isHadath ? "3.6" : "2") + '"/>' +
        '<path class="' + (!isHadath ? "flow" : "") + '" d="M380 264 L352 264 L352 208 L328 208" fill="none" stroke="' + wireBot + '" stroke-width="' + (!isHadath ? "3.6" : "2") + '"/>' +
        '<path class="flow" d="M188 208 L156 208" fill="none" stroke="var(--teal)" stroke-width="3.6"/>' +
        /* عقدة المدخل */
        '<circle cx="648" cy="208" r="5" fill="' + C_ROYAL + '"/>' +
        '<circle cx="556" cy="152" r="5" fill="' + wireTop + '"/><circle cx="556" cy="264" r="5" fill="' + wireBot + '"/>' +
        '<circle cx="380" cy="152" r="5" fill="' + wireTop + '"/><circle cx="380" cy="264" r="5" fill="' + wireBot + '"/>' +
        '<circle cx="328" cy="208" r="5" fill="' + niyyahColor + '"/><circle cx="188" cy="208" r="5" fill="var(--teal)"/>' +
        '<circle cx="156" cy="208" r="5" fill="var(--teal)"/>' +
        '<g class="svg-hot" data-hot="input" tabindex="0" role="button" aria-label="مدخل السيناريو">' +
        '<rect class="sv-hot-ring" x="648" y="148" width="146" height="120" rx="14" fill="var(--surface-2)" stroke="' + C_ROYAL + '" stroke-width="2.2"/>' +
        '<circle cx="774" cy="168" r="6" fill="var(--teal)"/>' +
        '<text x="721" y="182" text-anchor="middle" fill="' + C_ROYAL + '" font-size="13" font-weight="700" font-family="' + FONT_UI + '">المدخل</text>' +
        '<text x="721" y="212" text-anchor="middle" fill="var(--ink)" font-size="14.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(sc.label) + "</text>" +
        '<text x="721" y="242" text-anchor="middle" fill="var(--ink-soft)" font-size="12.5" font-family="' + FONT_UI + '">' + (sc.hasNiyyah ? "مع قصد" : "بلا قصد") + "</text>" +
        "</g>" +
        /* بوابة التصنيف (حدث / خبث) */
        '<g class="svg-hot" data-hot="gate1" tabindex="0" role="button" aria-label="بوابة نوع الطهارة">' +
        '<rect class="sv-hot-ring" x="380" y="108" width="176" height="84" rx="14" fill="' + (isHadath ? "var(--ok-bg, var(--surface-2))" : "var(--surface)") + '" stroke="' + wireTop + '" stroke-width="' + (isHadath ? "2.6" : "1.5") + '"/>' +
        '<text x="468" y="145" text-anchor="middle" fill="' + (isHadath ? "var(--teal)" : "var(--ink-soft)") + '" font-size="15.5" font-weight="700" font-family="' + FONT_UI + '">طهارة الحدث</text>' +
        '<text x="468" y="172" text-anchor="middle" fill="var(--ink-soft)" font-size="12.8" font-family="' + FONT_UI + '">مأمورات (حكمية)</text>' +
        '<rect class="sv-hot-ring" x="380" y="220" width="176" height="84" rx="14" fill="' + (!isHadath ? "var(--surface-2)" : "var(--surface)") + '" stroke="' + wireBot + '" stroke-width="' + (!isHadath ? "2.6" : "1.5") + '"/>' +
        '<text x="468" y="257" text-anchor="middle" fill="' + (!isHadath ? C_ROYAL : "var(--ink-soft)") + '" font-size="15.5" font-weight="700" font-family="' + FONT_UI + '">طهارة الخبث</text>' +
        '<text x="468" y="284" text-anchor="middle" fill="var(--ink-soft)" font-size="12.8" font-family="' + FONT_UI + '">تروك (حسية)</text>' +
        "</g>" +
        /* بوابة النية */
        '<g class="svg-hot" data-hot="gate2" tabindex="0" role="button" aria-label="بوابة شرط النية">' +
        '<rect class="sv-hot-ring" x="188" y="144" width="140" height="128" rx="14" fill="var(--surface-2)" stroke="' + niyyahColor + '" stroke-width="2.4"/>' +
        '<text x="258" y="176" text-anchor="middle" fill="' + niyyahColor + '" font-size="13.8" font-weight="700" font-family="' + FONT_UI + '">شرط النية</text>' +
        pill(258, 212, sc.niyyahReq ? "مطلوبة ✓" : "غير مطلوبة", "var(--surface)", niyyahColor, niyyahColor, 12.8, 28) +
        '<text x="258" y="248" text-anchor="middle" fill="var(--ink-soft)" font-size="12.5" font-family="' + FONT_UI + '">النية: ' + (sc.hasNiyyah ? "متحققة" : "مفقودة") + "</text>" +
        "</g>" +
        /* المخرج النهائي */
        '<g class="svg-hot" data-hot="output" tabindex="0" role="button" aria-label="المخرج الشرعي">' +
        '<rect class="sv-hot-ring" x="26" y="142" width="130" height="132" rx="14" fill="var(--ok-bg, var(--surface-2))" stroke="var(--teal)" stroke-width="2.6"/>' +
        '<circle cx="91" cy="176" r="14" fill="var(--teal)" fill-opacity="0.2" stroke="var(--teal)" stroke-width="2"/>' +
        '<path d="M84 176 l5 5 l9 -10" fill="none" stroke="var(--teal)" stroke-width="2.4" stroke-linecap="round"/>' +
        '<text x="91" y="216" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">المخرج: صحيح</text>' +
        '<text x="91" y="244" text-anchor="middle" fill="var(--teal)" font-size="12.8" font-weight="700" font-family="' + FONT_UI + '">' + (isHadath ? "يرتفع الحدث" : "تزول النجاسة") + "</text>" +
        "</g>" +
        /* شريط التوضيح السفلي */
        '<rect x="26" y="324" width="768" height="38" rx="19" fill="var(--surface-2)" stroke="var(--line)"/>' +
        '<text x="410" y="348" text-anchor="middle" fill="var(--ink)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(sc.output + " · " + sc.rule) + "</text>" +
        "</svg>";

      const btns = Object.keys(SCENARIOS).map(function (k) {
        return '<button type="button" class="sv-btn teal ' + (active === k ? "active" : "") + '" data-sc="' + k + '">' + esc(SCENARIOS[k].label) + "</button>";
      }).join("");

      host.innerHTML =
        '<div class="sv-root"><div class="sv-shell">' +
        '<div class="sv-toolbar"><span class="sv-lbl">اختر سيناريو التشغيل:</span><div class="sv-group">' + btns + "</div></div>" +
        '<div class="sv-stage-wrap">' + svg + "</div>" +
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
     2. renderHydroCycle(host): مصادر الماء الطهور السبعة في النصوص الشرعية
     ======================================================================== */
  function renderHydroCycle(host) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-hc");

    const INFO = {
      rain: { title: "١. المطر (النازل من السماء)", tag: "طهور مطلق", body: "﴿وَيُنَزِّلُ عَلَيْكُمْ مِنَ السَّمَاءِ مَاءً لِيُطَهِّرَكُمْ بِهِ﴾ — أصل المياه المطهرة النازلة.", meta: "أمثلة معاصرة: مياه الأمطار النظيفة قبل اختلاطها بملوثات مغيِّرة" },
      snow: { title: "٢–٣. الثلج والبَرَد", tag: "طهور بالسنة", body: "حديث الاستفتاح: «اللهم طهرني بالماء والثلج والبرد». ما ذاب منهما ماء مطلق طهور.", meta: "أمثلة معاصرة: ذوبان الثلوج الجبلية وتجمعات البرد النقية" },
      spring: { title: "٤. العيون والينابيع", tag: "طهور نابع من الأرض", body: "ماء عذب يتدفق من باطن الأرض على أصل خلقته، ومن أشرفها ماء زمزم المبارك.", meta: "أمثلة معاصرة: عيون الماء الطبيعية وينابيع الأودية" },
      river: { title: "٥. الأنهار الجارية", tag: "طهور · لا ينجس إلا بالتغير", body: "المياه السطحية الجارية تدفع النجاسة بقوة جريانها، فلا تنجس بملاقاة النجاسة إلا إن تغير لون أو طعم أو ريح.", meta: "أمثلة معاصرة: الأنهار الطبيعية وقنوات الري المتدفقة" },
      well: { title: "٦. الآبار الجوفية", tag: "طهور (بئر بضاعة)", body: "ماء جوفي ساكن غالباً؛ يطبق عليه حكم القلتين والجريان. «إن الماء طهور لا ينجسه شيء».", meta: "أمثلة معاصرة: الآبار الارتوازية وآبار المزارع" },
      sea: { title: "٧. البحار والمحيطات", tag: "هو الطهور ماؤه", body: "ملوحته خِلقية لا تخرجه عن الطهورية. وكذا الماء المحلى المقطر منه طهور مطلق.", meta: "أمثلة معاصرة: محطات التحلية والتناضح العكسي (RO)" }
    };

    const svg =
      '<svg class="sv-svg" viewBox="0 0 880 468" preserveAspectRatio="xMidYMid meet" role="img" aria-label="مصادر الماء الطهور السبعة في النصوص الشرعية">' +
      "<defs>" +
      '<clipPath id="' + p + 'rain-clip"><rect x="464" y="114" width="384" height="108" rx="10"/></clipPath>' +
      '<clipPath id="' + p + 'snow-clip"><rect x="32" y="114" width="384" height="108" rx="10"/></clipPath>' +
      '<clipPath id="' + p + 'spring-clip"><rect x="674" y="354" width="160" height="48" rx="20"/></clipPath>' +
      '<clipPath id="' + p + 'well-clip"><rect x="296" y="328" width="80" height="78" rx="4"/></clipPath>' +
      '<clipPath id="' + p + 'sea-clip"><rect x="40" y="312" width="172" height="92" rx="8"/></clipPath>' +
      '<linearGradient id="' + p + 'aq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + C_ROYAL + '" stop-opacity="0.3"/><stop offset="100%" stop-color="var(--teal)" stop-opacity="0.56"/></linearGradient>' +
      "</defs>" +
      archGrid(880, 468, 40, "مصادر الماء الطهور السبعة في النصوص الشرعية", "انقر على أي مصدر لمعرفة الحكم الشرعي والدليل والأمثلة المعاصرة") +
      /* فاصل القسم الأول: النازل من السماء */
      '<line x1="30" y1="93" x2="626" y2="93" stroke="var(--line)" stroke-width="1.2" stroke-dasharray="4 4"/>' +
      pill(740, 93, "أولاً: النازل من السماء (٣)", "var(--surface-2)", C_ROYAL, C_ROYAL, 11.8, 28) +
      /* ١. المطر (يمين الصف الأول) */
      '<g class="svg-hot" data-hot="rain" tabindex="0" role="button" aria-label="المطر">' +
      '<rect class="sv-hot-ring" x="462" y="112" width="388" height="112" rx="12" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      '<path d="M598 176 h116 a16 16 0 0 0 -2 -32 a24 24 0 0 0 -46 -8 a20 20 0 0 0 -42 6 a16 16 0 0 0 -26 34 Z" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="2"/>' +
      '<g clip-path="url(#' + p + 'rain-clip)">' +
      '<line class="rain" x1="618" y1="181" x2="613" y2="196" stroke="' + C_ROYAL + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line class="rain d2" x1="644" y1="181" x2="639" y2="197" stroke="var(--teal)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line class="rain d3" x1="670" y1="181" x2="665" y2="196" stroke="' + C_ROYAL + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line class="rain d4" x1="696" y1="181" x2="691" y2="197" stroke="var(--teal)" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>' +
      pill(656, 244, "١. المطر", "var(--surface)", C_ROYAL, C_ROYAL, 13.2, 34) +
      "</g>" +
      /* ٢–٣. الثلج والبَرَد (يسار الصف الأول) */
      '<g class="svg-hot" data-hot="snow" tabindex="0" role="button" aria-label="الثلج والبرد">' +
      '<rect class="sv-hot-ring" x="30" y="112" width="388" height="112" rx="12" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      '<path d="M166 176 h116 a16 16 0 0 0 -2 -32 a24 24 0 0 0 -46 -8 a20 20 0 0 0 -42 6 a16 16 0 0 0 -26 34 Z" fill="var(--surface)" stroke="var(--teal)" stroke-width="2"/>' +
      '<g clip-path="url(#' + p + 'snow-clip)">' +
      '<g class="rain" transform="translate(184 189)"><line x1="-5" y1="0" x2="5" y2="0" stroke="var(--teal)" stroke-width="1.8"/><line x1="0" y1="-5" x2="0" y2="5" stroke="var(--teal)" stroke-width="1.8"/></g>' +
      '<circle class="rain d2" cx="212" cy="191" r="3.6" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.8"/>' +
      '<g class="rain d3" transform="translate(238 189)"><line x1="-5" y1="0" x2="5" y2="0" stroke="var(--amber)" stroke-width="1.8"/><line x1="0" y1="-5" x2="0" y2="5" stroke="var(--amber)" stroke-width="1.8"/></g>' +
      '<circle class="rain d4" cx="264" cy="191" r="3.6" fill="var(--amber)"/>' +
      '</g>' +
      pill(224, 244, "٢–٣. الثلج والبَرَد", "var(--surface)", "var(--teal)", "var(--ink)", 13, 36) +
      "</g>" +
      /* فاصل القسم الثاني: النابع من الأرض */
      '<line x1="30" y1="278" x2="626" y2="278" stroke="var(--line)" stroke-width="1.2" stroke-dasharray="4 4"/>' +
      pill(740, 278, "ثانياً: النابع من الأرض (٤)", "var(--surface-2)", "var(--teal)", "var(--teal)", 11.8, 28) +
      /* ٤. العيون والينابيع — نبع ماء فوار حقيقي بلا جبل مثلثي */
      '<g class="svg-hot" data-hot="spring" tabindex="0" role="button" aria-label="العيون والينابيع">' +
      '<rect class="sv-hot-ring" x="658" y="298" width="192" height="116" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
      /* حواف صخرية طبيعية تحيط بحوض العين */
      '<ellipse cx="690" cy="364" rx="18" ry="8" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.3"/>' +
      '<ellipse cx="818" cy="364" rx="18" ry="8" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.3"/>' +
      '<ellipse cx="702" cy="356" rx="10" ry="6" fill="var(--surface)" stroke="var(--line)" stroke-width="1.2"/>' +
      '<ellipse cx="806" cy="356" rx="10" ry="6" fill="var(--surface)" stroke="var(--line)" stroke-width="1.2"/>' +
      /* حوض ماء العين النابع */
      '<rect x="674" y="354" width="160" height="48" rx="20" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.7"/>' +
      '<g clip-path="url(#' + p + 'spring-clip)">' +
      '<g class="wave"><path d="' + wavePath(674, 160, 368, 4, 406) + '" fill="url(#' + p + 'aq)"/><path d="' + wavePath(674, 160, 368, 4) + '" fill="none" stroke="var(--teal)" stroke-width="1.8"/></g>' +
      '</g>' +
      /* حلقات تموّج على سطح العين */
      '<ellipse cx="754" cy="378" rx="22" ry="5" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.2" stroke-opacity="0.7"/>' +
      '<ellipse cx="754" cy="378" rx="40" ry="8.5" fill="none" stroke="var(--teal)" stroke-width="1" stroke-opacity="0.5"/>' +
      /* فوران الماء الصاعد من العين وتدفقه قوسياً يميناً ويساراً */
      '<path class="flow" d="M754 366 Q754 318 724 342 Q710 353 704 366" fill="none" stroke="' + C_ROYAL + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path class="flow" d="M754 366 Q754 318 784 342 Q798 353 804 366" fill="none" stroke="' + C_ROYAL + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path class="flow" d="M754 366 L754 320" fill="none" stroke="var(--teal)" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="754" cy="316" r="3.4" fill="' + C_ROYAL + '"/>' +
      '<circle cx="732" cy="328" r="2.6" fill="var(--teal)"/>' +
      '<circle cx="776" cy="328" r="2.6" fill="var(--teal)"/>' +
      '<ellipse cx="754" cy="364" rx="11" ry="3.8" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.2" fill-opacity="0.7"/>' +
      pill(754, 438, "٤. العيون", "var(--surface-2)", "var(--teal)", "var(--teal)", 13, 30) +
      "</g>" +
      /* ٥. الأنهار الجارية */
      '<g class="svg-hot" data-hot="river" tabindex="0" role="button" aria-label="الأنهار الجارية">' +
      '<rect class="sv-hot-ring" x="449" y="298" width="192" height="116" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
      '<path d="M626 336 C588 312, 514 388, 464 360" fill="none" stroke="var(--teal)" stroke-width="24" stroke-opacity="0.2" stroke-linecap="round"/>' +
      '<path class="flow" d="M626 336 C588 312, 514 388, 464 360" fill="none" stroke="var(--teal)" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path class="flow" d="M626 344 C588 320, 514 396, 464 368" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.8" stroke-linecap="round"/>' +
      pill(545, 438, "٥. الأنهار (جارٍ)", "var(--surface-2)", "var(--teal)", "var(--ink)", 12.6, 28) +
      "</g>" +
      /* ٦. الآبار الجوفية — معزولة تماماً دون خطوط شاردة */
      '<g class="svg-hot" data-hot="well" tabindex="0" role="button" aria-label="الآبار الجوفية">' +
      '<rect class="sv-hot-ring" x="240" y="298" width="192" height="116" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
      '<rect x="286" y="310" width="100" height="16" rx="4" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.6"/>' +
      '<rect x="296" y="328" width="80" height="78" rx="4" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.8"/>' +
      '<g clip-path="url(#' + p + 'well-clip)">' +
      '<g class="wave"><path d="' + wavePath(296, 80, 362, 4.5, 410) + '" fill="url(#' + p + 'aq)"/><path d="' + wavePath(296, 80, 362, 4.5) + '" fill="none" stroke="' + C_ROYAL + '" stroke-width="1.8"/></g>' +
      "</g>" +
      '<line x1="296" y1="346" x2="310" y2="346" stroke="var(--line)" stroke-width="1"/>' +
      '<line x1="362" y1="346" x2="376" y2="346" stroke="var(--line)" stroke-width="1"/>' +
      pill(336, 438, "٦. الآبار", "var(--surface-2)", C_ROYAL, C_ROYAL, 13, 30) +
      "</g>" +
      /* ٧. البحار والمحيطات — معزولة تماماً دون خطوط شاردة */
      '<g class="svg-hot" data-hot="sea" tabindex="0" role="button" aria-label="البحار والمحيطات">' +
      '<rect class="sv-hot-ring" x="30" y="298" width="192" height="116" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
      '<rect x="40" y="312" width="172" height="92" rx="8" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.8"/>' +
      '<g clip-path="url(#' + p + 'sea-clip)">' +
      '<g class="wave"><path d="' + wavePath(40, 172, 344, 6, 408) + '" fill="url(#' + p + 'aq)"/><path d="' + wavePath(40, 172, 344, 6) + '" fill="none" stroke="' + C_ROYAL + '" stroke-width="2"/></g>' +
      '<g class="wave slow"><path d="' + wavePath(40, 172, 368, 4.5, 408) + '" fill="var(--teal)" fill-opacity="0.24"/></g>' +
      "</g>" +
      pill(126, 438, "٧. البحار (طهور)", "var(--surface-2)", "var(--teal)", "var(--ink)", 12.6, 28) +
      "</g>" +
      "</svg>";

    host.innerHTML = '<div class="sv-root"><div class="sv-shell"><div class="sv-stage-wrap">' + svg + '</div><div class="sv-readout" aria-live="polite"></div></div></div>';
    bindHotspots(host, INFO, host.querySelector(".sv-readout"), "rain");
  }

  /* ========================================================================
     2b. renderPurityTree(host): خريطة أقسام الطهارة الشرعية التفاعلية (٨ عقد)
     ======================================================================== */
  function renderPurityTree(host) {
    if (!host) return;
    injectStyles();

    const INFO = {
      root: { title: "الطهارة الشرعية وحكمها", tag: "شرط لصحة الصلاة", body: "في الاصطلاح: ارتفاع الحدث، وزوال الخبث. ورفع الحدث واجبٌ لصحة الصلاة والطواف ومسّ المصحف، وإزالة النجاسة واجبة عن بدن المصلي وثوبه وبقعته.", meta: "الطهارة لغةً: النظافة والنزاهة عن الأقذار" },
      hadath: { title: "الطهارة من الحَدَث (حكمية معنوية)", tag: "تُشترط لها النية", body: "الحدث وصفٌ حكمي يقوم بالبدن يمنع من الصلاة ونحوها، ولا يُرى بالعين؛ ولذلك كانت طهارته تعبّدية محضة تُشترط لها النية ولا تحصل إلا بالماء الطهور (أو التيمم عند العجز).", meta: "من باب المأمورات" },
      khabath: { title: "الطهارة من الخَبَث / النجاسة (حسية)", tag: "من باب التروك", body: "الخبث عينٌ مستقذرة شرعاً كالبول والدم المسفوح، والمقصود التخلّي عنها وإزالتها؛ ولذلك لو زالت بمطرٍ أو غسلِ غيرِ نيةٍ طَهُر المحل.", meta: "النية غير شرط في صحتها لكنها تجلب الأجر" },
      asghar: { title: "الحدث الأصغر", tag: "يرفعه الوضوء", body: "ما أوجب الوضوء؛ كالخارج من السبيلين والنوم المستغرق. يمنع من الصلاة والطواف ومسّ المصحف حتى يتوضأ بالماء الطهور.", meta: "يرتفع بالوضوء بنية" },
      akbar: { title: "الحدث الأكبر", tag: "يرفعه الغسل", body: "ما أوجب الغسل الكامل؛ كالجنابة والحيض والنفاس. يمنع مما يمنع منه الحدث الأصغر، ويزيد المنع من قراءة القرآن واللبث في المسجد.", meta: "يرتفع بالغسل بنية وتعميم البدن" },
      badan: { title: "طهارة البدن من النجاسة", tag: "المحل الأول", body: "تطهير جسد المصلي مما قد يصيبه من بول أو دم مسفوح أو غيرهما بالماء الطهور.", meta: "تُزال بالماء الطهور" },
      thawb: { title: "طهارة الثوب من النجاسة", tag: "المحل الثاني", body: "تطهير ملبوس المصلي لقوله تعالى: ﴿وَثِيَابَكَ فَطَهِّرْ﴾، وحديث أسماء في غسل دم الحيض بالماء.", meta: "الدليل: آية المدثر وحديث أسماء" },
      makan: { title: "طهارة المكان (البقعة)", tag: "المحل الثالث", body: "تطهير موضع صلاة المسلم؛ كصبّ الذَّنوب من الماء على بول الأعرابي في المسجد.", meta: "سيأتي تفصيلها في باب إزالة النجاسة" }
    };

    const svg =
      '<svg class="sv-svg" viewBox="0 0 820 390" preserveAspectRatio="xMidYMid meet" role="img" aria-label="خريطة أقسام الطهارة الشرعية">' +
      archGrid(820, 390, 40, "خريطة أقسام الطهارة الشرعية", "انقر على أي فرع لمعرفة تعريفه وحكمه وأثر النية فيه") +
      /* مسارات التوصيل */
      '<g fill="none" stroke-width="2.6" stroke-linecap="round">' +
      '<path class="flow" d="M410 146 V174 H610 V198" stroke="var(--teal)"/>' +
      '<path class="flow" d="M410 146 V174 H210 V198" stroke="' + C_ROYAL + '"/>' +
      '<path class="flow" d="M610 258 V284 H696 V304" stroke="var(--teal)"/>' +
      '<path class="flow" d="M610 258 V284 H524 V304" stroke="var(--teal)"/>' +
      '<path class="flow" d="M210 258 V284 H336 V304" stroke="' + C_ROYAL + '"/>' +
      '<path class="flow" d="M210 258 V304" stroke="' + C_ROYAL + '"/>' +
      '<path class="flow" d="M210 258 V284 H84 V304" stroke="' + C_ROYAL + '"/>' +
      "</g>" +
      /* الجذر */
      '<g class="svg-hot" data-hot="root" tabindex="0" role="button" aria-label="الطهارة الشرعية">' +
      '<rect class="sv-hot-ring" x="285" y="88" width="250" height="58" rx="14" fill="var(--teal)" fill-opacity="0.14" stroke="var(--teal)" stroke-width="2.2"/>' +
      '<text x="410" y="116" text-anchor="middle" fill="var(--ink)" font-size="17.5" font-weight="700" font-family="' + FONT_UI + '">الطهارة الشرعية</text>' +
      '<text x="410" y="136" text-anchor="middle" fill="var(--ink-soft)" font-size="12" font-family="' + FONT_UI + '">ارتفاع الحدث وزوال الخبث</text>' +
      "</g>" +
      /* المستوى الثاني: الحدث والخبث */
      '<g class="svg-hot" data-hot="hadath" tabindex="0" role="button" aria-label="طهارة من الحدث">' +
      '<rect class="sv-hot-ring" x="480" y="198" width="260" height="60" rx="12" fill="var(--surface-2)" stroke="var(--teal)" stroke-width="2"/>' +
      '<text x="610" y="226" text-anchor="middle" fill="var(--teal)" font-size="15.5" font-weight="700" font-family="' + FONT_UI + '">طهارة من الحَدَث (حكمية)</text>' +
      '<text x="610" y="246" text-anchor="middle" fill="var(--ink-soft)" font-size="12" font-family="' + FONT_UI + '">تُشترط لها النية · مأمورات</text>' +
      "</g>" +
      '<g class="svg-hot" data-hot="khabath" tabindex="0" role="button" aria-label="طهارة من الخبث">' +
      '<rect class="sv-hot-ring" x="80" y="198" width="260" height="60" rx="12" fill="var(--surface-2)" stroke="' + C_ROYAL + '" stroke-width="2"/>' +
      '<text x="210" y="226" text-anchor="middle" fill="' + C_ROYAL + '" font-size="15.5" font-weight="700" font-family="' + FONT_UI + '">طهارة من الخَبَث (حسّية)</text>' +
      '<text x="210" y="246" text-anchor="middle" fill="var(--ink-soft)" font-size="12" font-family="' + FONT_UI + '">لا تُشترط النية · تروك</text>' +
      "</g>" +
      /* المستوى الثالث: فروع الحدث */
      '<g class="svg-hot" data-hot="asghar" tabindex="0" role="button" aria-label="حدث أصغر">' +
      '<rect class="sv-hot-ring" x="624" y="304" width="144" height="62" rx="12" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.6"/>' +
      '<text x="696" y="331" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700" font-family="' + FONT_UI + '">حدث أصغر</text>' +
      '<text x="696" y="352" text-anchor="middle" fill="var(--teal)" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">يرفعه الوضوء</text>' +
      "</g>" +
      '<g class="svg-hot" data-hot="akbar" tabindex="0" role="button" aria-label="حدث أكبر">' +
      '<rect class="sv-hot-ring" x="452" y="304" width="144" height="62" rx="12" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.6"/>' +
      '<text x="524" y="331" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700" font-family="' + FONT_UI + '">حدث أكبر</text>' +
      '<text x="524" y="352" text-anchor="middle" fill="var(--teal)" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">يرفعه الغسل</text>' +
      "</g>" +
      /* المستوى الثالث: محال النجاسة */
      '<g class="svg-hot" data-hot="badan" tabindex="0" role="button" aria-label="في البدن">' +
      '<rect class="sv-hot-ring" x="282" y="304" width="108" height="62" rx="12" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.6"/>' +
      '<text x="336" y="340" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700" font-family="' + FONT_UI + '">في البدن</text>' +
      "</g>" +
      '<g class="svg-hot" data-hot="thawb" tabindex="0" role="button" aria-label="في الثوب">' +
      '<rect class="sv-hot-ring" x="156" y="304" width="108" height="62" rx="12" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.6"/>' +
      '<text x="210" y="340" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700" font-family="' + FONT_UI + '">في الثوب</text>' +
      "</g>" +
      '<g class="svg-hot" data-hot="makan" tabindex="0" role="button" aria-label="في المكان">' +
      '<rect class="sv-hot-ring" x="30" y="304" width="108" height="62" rx="12" fill="var(--surface)" stroke="' + C_ROYAL + '" stroke-width="1.6"/>' +
      '<text x="84" y="340" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="700" font-family="' + FONT_UI + '">في المكان</text>' +
      "</g>" +
      "</svg>";

    host.innerHTML = '<div class="sv-root"><div class="sv-shell"><div class="sv-stage-wrap">' + svg + '</div><div class="sv-readout" aria-live="polite"></div></div></div>';
    bindHotspots(host, INFO, host.querySelector(".sv-readout"), "root");
  }

  /* ========================================================================
     3. renderProofCircuit(host): دائرة الاستدلال الأصولي خطوة بخطوة (م٢)
     ======================================================================== */
  function renderProofCircuit(host) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-pc");

    const STEPS = [
      { key: "p1", num: "١", title: "آية النساء [٤٣]", sub: "﴿فلم تجدوا ماءً فتيمموا﴾", tag: "نص قرآني", body: "الانتقال من الماء إلى التيمم عند عدم الماء — مع وجود غيره من المائعات كاللبن والخل — دليل قاطع على أنه لا يقوم شيءٌ مقام الماء.", meta: "الاستدلال: دلالة الاقتضاء والمفهوم" },
      { key: "p2", num: "٢", title: "حديث أسماء", sub: "حتيه ثم اقرصيه ثم اغسليه بالماء", tag: "نص نبوي", body: "سُئل النبي ﷺ عن دم الحيض يصيب الثوب، فأمر بحتّه ثم قرصه ثم غسله بالماء وحده، مقتصراً على الماء.", meta: "متفق عليه (البخاري ومسلم)" },
      { key: "p3", num: "٣", title: "دلالة الأمر والتخصيص", sub: "تعيّن الآلة الشرعية", tag: "قاعدة أصولية", body: "الأمر يقتضي الوجوب والامتثال بما عُيّن، والعدول عن الماء إلى غيره من المائعات تفويت للمأمور به.", meta: "القاعدة: الطهارة تعبدية تتوقف على آلَتِها الشرعية" },
      { key: "p4", num: "٤", title: "القياس الفقهي", sub: "إلحاق كل نجاسة بدم الحيض", tag: "النتيجة (م٢)", body: "إلحاق سائر النجاسات بدم الحيض بجامع النجاسة المانعة من الصلاة؛ فتختص إزالتها بالماء المطلق ولا تجزئ المائعات الأخرى.", meta: "متن العمدة: ولا تحصل الطهارة بمائع غيره" }
    ];

    let step = 0; // 0..3
    let showAll = false;

    function paint() {
      const activeIdx = step;
      const s = STEPS[activeIdx];
      const coords = [618, 424, 230, 36];
      const colors = ["var(--teal)", C_ROYAL, "var(--amber)", "var(--bad-ink)"];

      let nodesSvg = "";
      STEPS.forEach(function (st, i) {
        const x = coords[i];
        const lit = showAll || i <= activeIdx;
        const cur = i === activeIdx;
        const c = colors[i];
        nodesSvg +=
          '<g class="svg-hot ' + (cur ? "is-selected" : "") + '" data-hot="' + st.key + '" data-pc-idx="' + i + '" tabindex="0" role="button" aria-label="' + esc(st.title) + '" opacity="' + (lit ? "1" : "0.35") + '">' +
          '<rect class="sv-hot-ring" x="' + x + '" y="106" width="166" height="170" rx="14" fill="' + (cur ? "var(--ok-bg, var(--surface-2))" : "var(--surface-2)") + '" stroke="' + (cur ? c : lit ? c : "var(--line)") + '" stroke-width="' + (cur ? "2.8" : "1.6") + '"/>' +
          '<rect x="' + x + '" y="106" width="166" height="10" rx="4" fill="' + c + '" fill-opacity="' + (lit ? "0.9" : "0.3") + '"/>' +
          '<circle cx="' + (x + 138) + '" cy="140" r="14" fill="var(--surface)" stroke="' + c + '" stroke-width="1.8"/>' +
          '<text x="' + (x + 138) + '" y="145" text-anchor="middle" fill="' + c + '" font-size="14" font-weight="700" font-family="' + FONT_UI + '">' + st.num + "</text>" +
          '<text x="' + (x + 74) + '" y="180" text-anchor="middle" fill="var(--ink)" font-size="14.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(st.title) + "</text>" +
          '<text x="' + (x + 83) + '" y="212" text-anchor="middle" fill="' + c + '" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(st.sub) + "</text>" +
          pill(x + 83, 248, st.tag, "var(--surface)", c, c, 12, 24) +
          "</g>";

        if (i < 3) {
          const x1 = x - 2;
          const x2 = coords[i + 1] + 168;
          const flowOn = showAll || i < activeIdx;
          nodesSvg +=
            '<path class="' + (flowOn ? "flow" : "") + '" d="M' + x1 + " 191 L" + (x2 + 6) + ' 191" fill="none" stroke="' + (flowOn ? colors[i + 1] : "var(--line)") + '" stroke-width="' + (flowOn ? "3.4" : "1.8") + '"/>' +
            '<polygon points="' + x2 + ",191 " + (x2 + 10) + ",184 " + (x2 + 10) + ',198" fill="' + (flowOn ? colors[i + 1] : "var(--line)") + '"/>';
        }
      });

      const svg =
        '<svg class="sv-svg" viewBox="0 0 820 350" preserveAspectRatio="xMidYMid meet" role="img" aria-label="دائرة الاستدلال الأصولي للمسألة الثانية">' +
        "<defs>" +
        '<linearGradient id="' + p + 'rail" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="var(--teal)"/><stop offset="100%" stop-color="' + C_ROYAL + '"/></linearGradient>' +
        "</defs>" +
        archGrid(820, 350, 40, "دائرة الاستدلال الأصولي (م٢): لماذا لا يجزئ غير الماء؟", "اتبع تدفّق الحجة من النص القرآني إلى القياس الفقهي") +
        '<line x1="36" y1="302" x2="784" y2="302" stroke="url(#' + p + 'rail)" stroke-width="2.4" stroke-opacity="0.5"/>' +
        nodesSvg +
        '<text x="410" y="328" text-anchor="middle" fill="var(--ink-soft)" font-size="13" font-family="' + FONT_UI + '">الخطوة النشطة: ' + (activeIdx + 1) + " من 4 · اضغط على أي عقدة أو استخدم الأزرار أعلاه</text>" +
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
        '<div class="sv-stage-wrap">' + svg + "</div>" +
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
        '<text x="744" y="185" text-anchor="middle" fill="' + (flowing ? "var(--teal)" : "var(--ink-soft)") + '" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">' + (flowing ? "تدفق نشط: ماء جارٍ" : "تدفق متوقف: ماء راكد") + "</text>" +
        '<text x="744" y="216" text-anchor="middle" fill="var(--ink-soft)" font-size="12.2" font-family="' + FONT_UI + '">أنبوب التغذية</text>' +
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
        '<text x="232" y="' + (tankY + 12) + '" direction="ltr" text-anchor="end" fill="var(--ink-soft)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">500L</text>' +
        '<text x="232" y="' + (y270 + 4) + '" direction="ltr" text-anchor="end" fill="var(--amber)" font-size="12.2" font-weight="700" font-family="' + FONT_UI + '">270L</text>' +
        '<text x="232" y="' + (y160 + 4) + '" direction="ltr" text-anchor="end" fill="var(--amber)" font-size="12.2" font-weight="700" font-family="' + FONT_UI + '">160L</text>' +
        '<text x="232" y="' + (tankY + tankH) + '" direction="ltr" text-anchor="end" fill="var(--ink-soft)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">0L</text>' +
        "</g>" +
        /* خط نطاق القلتين */
        '<g class="svg-hot" data-hot="band" tabindex="0" role="button" aria-label="نطاق القلتين">' +
        '<line x1="' + tankX + '" y1="' + y270 + '" x2="' + (tankX + tankW) + '" y2="' + y270 + '" stroke="var(--amber)" stroke-width="1.6" stroke-dasharray="6 4"/>' +
        '<line x1="' + tankX + '" y1="' + y160 + '" x2="' + (tankX + tankW) + '" y2="' + y160 + '" stroke="var(--amber)" stroke-width="1.6" stroke-dasharray="6 4"/>' +
        pill(tankX + tankW / 2, Math.round((y160 + y270) / 2), "نطاق القلتين (١٦٠–٢٧٠ لتر)", "var(--surface)", "var(--amber)", "var(--ink)", 12.2, 28) +
        "</g>" +
        /* لوحة القراءة اليسرى (النجاسة والحجم) */
        '<g class="svg-hot" data-hot="imp" tabindex="0" role="button" aria-label="مؤشر النجاسة والأوصاف">' +
        '<rect class="sv-hot-ring" x="30" y="106" width="164" height="170" rx="12" fill="var(--surface-2)" stroke="' + v.waterColor + '" stroke-width="2"/>' +
        '<text x="112" y="134" text-anchor="middle" fill="var(--ink-soft)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">القراءة الحية</text>' +
        '<text x="112" y="168" text-anchor="middle" fill="' + v.waterColor + '" font-size="28" font-weight="700" font-family="' + FONT_UI + '">' + liters + 'L</text>' +
        '<text x="112" y="192" text-anchor="middle" fill="var(--ink-soft)" font-size="12" font-family="' + FONT_UI + '">≈ ' + v.bottles + " قارورة</text>" +
        pill(112, 224, v.status, "var(--surface)", v.waterColor, v.waterColor, 12, 24) +
        (impurity !== "clean"
          ? '<path class="rain" d="M112 242 c4 5 6 8 6 10 a6 6 0 1 1 -12 0 c0 -2 2 -5 6 -10 Z" fill="' + (impurity === "changed" ? "var(--bad-ink)" : "var(--amber)") + '"/>'
          : '<text x="112" y="256" text-anchor="middle" fill="var(--teal)" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">لا مخالطة</text>') +
        "</g>" +
        /* شريط سفلي */
        '<rect x="30" y="344" width="820" height="34" rx="17" fill="var(--surface-2)" stroke="var(--line)"/>' +
        '<text x="440" y="366" text-anchor="middle" fill="var(--ink)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">الوضع الحالي: ' + liters + " لتر · " + (flowing ? "جارٍ" : "راكد") + " · " + (impurity === "clean" ? "نقي" : impurity === "touch" ? "ملاقاة بلا تغيّر" : "تغيّر وصف") + " — " + esc(v.status) + "</text>" +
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
        '<div class="sv-stage-wrap">' + svg + "</div>" +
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
        [330, 244], [382, 260], [426, 238], [356, 276], [404, 280], [448, 268], [314, 272]
      ];
      let dotsSvg = "";
      for (let i = 0; i < sub.dots; i++) {
        dotsSvg += '<circle cx="' + dotsCoords[i][0] + '" cy="' + dotsCoords[i][1] + '" r="' + (3.8 + (i % 2)) + '" fill="' + sub.color + '" fill-opacity="0.62"/>';
      }

      const HOT = {
        pipette: { title: "أنبوب الإضافة: " + sub.label, tag: "المادة المختارة", body: "يُضاف هذا العنصر إلى الماء المطلق لبيان أثره على الطهورية: هل يبقى الاسم المطلق أم ينسلب؟", meta: "جرّب كل زر أعلاه لمراقبة التغير اللحظي" },
        beaker: { title: "إناء المزج المعايَر", tag: sub.status, body: sub.rule, meta: sub.meta },
        meter: { title: "مؤشر الطهورية (" + sub.meter + "%)", tag: sub.meter >= 85 ? "طهور" : "مسلوب الطهورية", body: "تمثيل بصري تقريبي لبقاء وصف الماء المطلق (ليس قياساً كيميائياً حرفياً، بل أداة توضيحية لمناط الحكم الشرعي).", meta: "الضابط الشرعي: بقاء الاسم والأوصاف" },
        stamp: { title: "الخلاصة الفقهية", tag: sub.status, body: sub.rule, meta: sub.meta }
      };

      const svg =
        '<svg class="sv-svg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label="مختبر مزج الأواني الحي للمسألة السابعة">' +
        "<defs>" +
        '<clipPath id="' + p + 'beaker-clip"><rect x="284" y="168" width="212" height="162" rx="14"/></clipPath>' +
        '<linearGradient id="' + p + 'mix" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + sub.color + '" stop-opacity="0.34"/><stop offset="100%" stop-color="' + sub.color + '" stop-opacity="0.64"/></linearGradient>' +
        "</defs>" +
        archGrid(800, 400, 40, "مختبر مزج السوائل (المسألة ٧): ما يسلب الطهورية؟", "اختر المادة المضافة وشاهد تحوّل الإناء والمؤشر والحكم الفقهي فوراً") +
        /* أنبوب الإضافة العلوي */
        '<g class="svg-hot" data-hot="pipette" tabindex="0" role="button" aria-label="أنبوب الإضافة">' +
        '<rect class="sv-hot-ring" x="364" y="84" width="52" height="46" rx="8" fill="var(--surface-2)" stroke="' + sub.color + '" stroke-width="2"/>' +
        '<polygon points="380,130 400,130 394,144 386,144" fill="' + sub.color + '" fill-opacity="0.7"/>' +
        '<line class="flow" x1="390" y1="144" x2="390" y2="218" stroke="' + sub.color + '" stroke-width="4"/>' +
        pill(526, 108, sub.label, "var(--surface)", sub.color, "var(--ink)", 13.2, 30) +
        "</g>" +
        /* الإناء الزجاجي المعايَر */
        '<g class="svg-hot" data-hot="beaker" tabindex="0" role="button" aria-label="إناء المزج">' +
        '<rect class="sv-hot-ring" x="284" y="168" width="212" height="162" rx="14" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="2.4" stroke-opacity="0.5"/>' +
        '<g clip-path="url(#' + p + 'beaker-clip)">' +
        '<g class="wave">' +
        '<path d="' + wavePath(284, 212, 218, sub.amp, 338) + '" fill="url(#' + p + 'mix)"/>' +
        '<path d="' + wavePath(284, 212, 218, sub.amp) + '" fill="none" stroke="' + sub.color + '" stroke-width="2.4"/>' +
        "</g>" +
        dotsSvg +
        "</g>" +
        '<rect x="284" y="168" width="212" height="162" rx="14" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-opacity="0.45"/>' +
        /* خطوط تدرج */
        '<line x1="288" y1="202" x2="306" y2="202" stroke="var(--ink-soft)" stroke-width="1.4"/>' +
        '<line x1="288" y1="244" x2="306" y2="244" stroke="var(--ink-soft)" stroke-width="1.4"/>' +
        '<line x1="288" y1="286" x2="306" y2="286" stroke="var(--ink-soft)" stroke-width="1.4"/>' +
        "</g>" +
        /* مؤشر الطهورية يمين الإناء */
        '<g class="svg-hot" data-hot="meter" tabindex="0" role="button" aria-label="مؤشر بقاء الطهورية">' +
        '<rect class="sv-hot-ring" x="536" y="150" width="234" height="180" rx="12" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.5"/>' +
        '<text x="653" y="186" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">مؤشر بقاء الاسم المطلق</text>' +
        '<rect x="564" y="210" width="178" height="24" rx="12" fill="var(--surface)" stroke="var(--line)"/>' +
        '<rect x="566" y="212" width="' + Math.round(1.74 * sub.meter) + '" height="20" rx="10" fill="' + sub.color + '" fill-opacity="0.86"/>' +
        '<text x="653" y="272" text-anchor="middle" fill="' + sub.color + '" font-size="28" font-weight="700" font-family="' + FONT_UI + '">' + sub.meter + '%</text>' +
        '<text x="653" y="304" text-anchor="middle" fill="var(--ink-soft)" font-size="12.5" font-family="' + FONT_UI + '">(مؤشر تعليمي توضيحي)</text>' +
        "</g>" +
        /* بطاقة الحكم يسار الإناء */
        '<g class="svg-hot" data-hot="stamp" tabindex="0" role="button" aria-label="بطاقة الحكم الشرعي">' +
        '<rect class="sv-hot-ring" x="30" y="150" width="222" height="180" rx="12" fill="var(--surface-2)" stroke="' + sub.color + '" stroke-width="2.2"/>' +
        '<text x="141" y="186" text-anchor="middle" fill="var(--ink-soft)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">الحكم الشرعي</text>' +
        pill(141, 226, sub.status, "var(--surface)", sub.color, sub.color, 13, 28) +
        '<text x="141" y="274" text-anchor="middle" fill="var(--ink)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">المادة: ' + esc(sub.label) + "</text>" +
        '<text x="141" y="302" text-anchor="middle" fill="var(--ink-soft)" font-size="12.2" font-family="' + FONT_UI + '">الضابط: بقاء الاسم المطلق</text>' +
        "</g>" +
        '<rect x="30" y="346" width="740" height="36" rx="18" fill="var(--surface-2)" stroke="var(--line)"/>' +
        '<text x="400" y="370" text-anchor="middle" fill="var(--ink)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(sub.meta) + "</text>" +
        "</svg>";

      const btns = Object.keys(SUBSTANCES).map(function (k) {
        const s = SUBSTANCES[k];
        const cls = s.cls === "ok" ? "teal" : "amber";
        return '<button type="button" class="sv-btn ' + cls + " " + (active === k ? "active" : "") + '" data-vl-sub="' + k + '">' + esc(s.label) + "</button>";
      }).join("");

      host.innerHTML =
        '<div class="sv-root"><div class="sv-shell">' +
        '<div class="sv-toolbar"><span class="sv-lbl">أضف مادةً للماء:</span><div class="sv-group">' + btns + "</div></div>" +
        '<div class="sv-stage-wrap">' + svg + "</div>" +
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
     6. renderDoubtGarmentEngine(host, opts): محرك الشك وحاسبة الثياب (م٨–م١٢)
        v16.0: لوحات متجهة كاملة بنسبة 640×440 واضحة للبروجكتر من آخر القاعة
        مع دعم opts.embedded لإزالة التبويبات المكررة داخل شاشة العرض
     ======================================================================== */
  function renderDoubtGarmentEngine(host, opts) {
    if (!host) return;
    injectStyles();
    const p = uid("sv-dg");
    const cfg = opts && typeof opts === "object" ? opts : {};
    const embedded = Boolean(cfg.embedded);

    const MODES = {
      m8: { tab: "م٨ الشك", title: "م٨: الشك في الطهارة والبناء على اليقين", rule: "اليقين لا يزول بالشك", body: "إذا شك في طهارة الماء أو الثوب ونجاسته، بنى على اليقين السابق؛ والأصل بقاء ما كان على ما كان.", meta: "متن العمدة (م٨): بنى على اليقين" },
      m9: { tab: "م٩ خفاء الموضع", title: "م٩: خفاء موضع النجاسة في الثوب", rule: "يغسل ما يتيقن به غسلها", body: "إن علم نجاسة جزء من الثوب وخفي موضعه، غسل ما يتيقن به إزالتها ولو عمَّ الغسلُ الثوبَ كله.", meta: "متن العمدة (م٩): غسل ما يتيقن به غسلها" },
      m10: { tab: "م١٠ طهور بنجس", title: "م١٠: اشتباه طهور بنجس عند عدم غيرهما", rule: "يتركهما ويتيمم", body: "لا يجوز التحري على المذهب إذا اشتبه ماء طهور بنجس؛ بل يتركهما وينتقل للتيمم لعدم التيقن من طهارة أحدهما.", meta: "تنبيه: تجيز رواية أخرى التحري عند غلبة الظن" },
      m11: { tab: "م١١ طهور بطاهر", title: "م١١: اشتباه طهور بطاهر غير مطهر", rule: "يتوضأ من كل واحدٍ منهما", body: "يتوضأ وضوءاً كاملاً من الإناء الأول ثم من الثاني؛ لأنه لا نجاسة هنا، فيحصل اليقين بالوضوء بالطهور.", meta: "متن العمدة (م١١): توضأ من كل واحد منهما" },
      m12: { tab: "م١٢ اشتباه الثياب", title: "م١٢: اشتباه الثياب الطاهرة بالنجسة", rule: "صلاة بعدد النجس + ١", body: "يصلي في كل ثوب صلاةً بعدد النجس ويزيد صلاةً واحدةً ليوقن أن إحدى صلواته في ثوب طاهر.", meta: "اختيار الشافعية والحنفية وابن تيمية: التحري إن أمكن وغلب على الظن" }
    };

    const modeKeys = ["m8", "m9", "m10", "m11", "m12"];
    let mode = (cfg.initialMode && MODES[cfg.initialMode]) ? cfg.initialMode : "m12";
    let totalG = typeof cfg.total === "number" ? Math.max(2, Math.min(6, Math.round(cfg.total))) : 4;
    let impureG = typeof cfg.impure === "number" ? Math.max(1, Math.min(Math.max(1, totalG - 1), Math.round(cfg.impure))) : 1;

    /* Helper: sculpted water vessel with clipped 80px-cycle animated wave */
    function drawVessel(x, y, w, h, clipId, strokeC, gradId, labelTop, labelSub, badgeTxt, badgeC) {
      const innerX = x + 6, innerY = y + Math.round(h * 0.34), innerW = w - 12, innerH = Math.round(h * 0.61);
      const waveY = innerY + 12;
      const cx = x + w / 2;
      return (
        '<defs>' +
        '<clipPath id="' + clipId + '"><rect x="' + innerX + '" y="' + innerY + '" width="' + innerW + '" height="' + innerH + '" rx="14"/></clipPath>' +
        '<linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="' + strokeC + '" stop-opacity="0.34"/>' +
        '<stop offset="100%" stop-color="' + strokeC + '" stop-opacity="0.72"/>' +
        '</linearGradient>' +
        '</defs>' +
        /* عنق الإناء وفوهته */
        '<path d="M' + (cx - 28) + ' ' + y + ' h56 v14 l18 16 v12 h-92 v-12 l18 -16 Z" fill="var(--surface-2)" stroke="' + strokeC + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<ellipse cx="' + cx + '" cy="' + y + '" rx="28" ry="6" fill="var(--surface)" stroke="' + strokeC + '" stroke-width="2.2"/>' +
        /* جسم الإناء الزجاجي */
        '<rect x="' + x + '" y="' + (y + 34) + '" width="' + w + '" height="' + (h - 34) + '" rx="22" fill="var(--surface)" stroke="' + strokeC + '" stroke-width="2.8"/>' +
        /* لمعة الزجاج */
        '<path d="M' + (x + 14) + ' ' + (y + 58) + ' v' + (h - 88) + '" stroke="var(--surface)" stroke-width="4" stroke-opacity="0.45" stroke-linecap="round"/>' +
        /* السائل المتحرك المقصوص بدقة داخل الإناء */
        '<g clip-path="url(#' + clipId + ')">' +
        '<g class="wave">' +
        '<path d="' + wavePath(innerX, innerW, waveY, 6, innerY + innerH + 14) + '" fill="url(#' + gradId + ')"/>' +
        '<path d="' + wavePath(innerX, innerW, waveY, 6) + '" fill="none" stroke="' + strokeC + '" stroke-width="2.4"/>' +
        '</g>' +
        '<g class="wave slow">' +
        '<path d="' + wavePath(innerX, innerW, waveY + 26, 4, innerY + innerH + 14) + '" fill="' + strokeC + '" fill-opacity="0.2"/>' +
        '</g>' +
        '</g>' +
        /* خطوط المعايرة */
        '<line x1="' + (x + 8) + '" y1="' + (innerY + 34) + '" x2="' + (x + 22) + '" y2="' + (innerY + 34) + '" stroke="' + strokeC + '" stroke-width="1.6" stroke-opacity="0.55"/>' +
        '<line x1="' + (x + 8) + '" y1="' + (innerY + 62) + '" x2="' + (x + 18) + '" y2="' + (innerY + 62) + '" stroke="' + strokeC + '" stroke-width="1.4" stroke-opacity="0.45"/>' +
        /* إعادة رسم الإطار الأنيق */
        '<rect x="' + x + '" y="' + (y + 34) + '" width="' + w + '" height="' + (h - 34) + '" rx="22" fill="none" stroke="' + strokeC + '" stroke-width="2.6"/>' +
        /* شارة الاستفهام أو الرقم فوق الفوهة بمسافة مريحة */
        '<circle cx="' + cx + '" cy="' + (y - 24) + '" r="16" fill="var(--surface)" stroke="' + badgeC + '" stroke-width="2.5"/>' +
        '<text x="' + cx + '" y="' + (y - 18) + '" text-anchor="middle" fill="' + badgeC + '" font-size="17" font-weight="700" font-family="' + FONT_UI + '">' + esc(badgeTxt) + '</text>' +
        /* نصوص عالية الوضوح داخل الإناء */
        '<text x="' + cx + '" y="' + (innerY + Math.round(innerH * 0.56)) + '" text-anchor="middle" fill="var(--ink)" font-size="17" font-weight="700" font-family="' + FONT_UI + '">' + esc(labelTop) + '</text>' +
        '<text x="' + cx + '" y="' + (innerY + Math.round(innerH * 0.78)) + '" text-anchor="middle" fill="var(--ink-soft)" font-size="13.2" font-weight="600" font-family="' + FONT_UI + '">' + esc(labelSub) + '</text>'
      );
    }

    /* Helper: sculpted Arabic thobe (robe silhouette) */
    function drawThobe(cx, topY, scale, fillC, strokeC, centerText, subBadge, isAlert) {
      const s = scale || 1;
      const wCol = 28 * s;
      const x = cx;
      return (
        '<g transform="translate(' + x + ',' + topY + ')">' +
        /* علّاقة */
        '<path d="M0 0 a7 7 0 0 1 7 -7 a7 7 0 0 1 7 7" fill="none" stroke="var(--amber)" stroke-width="2.2" transform="translate(-7,2)"/>' +
        '<path d="M-' + (22 * s) + ' ' + (18 * s) + ' L0 ' + (4 * s) + ' L' + (22 * s) + ' ' + (18 * s) + '" fill="none" stroke="var(--amber)" stroke-width="2.4" stroke-linecap="round"/>' +
        /* جسم الثوب العربي */
        '<path d="M-' + (wCol * 0.55) + ' ' + (16 * s) +
        ' Q0 ' + (27 * s) + ' ' + (wCol * 0.55) + ' ' + (16 * s) +
        ' L' + (34 * s) + ' ' + (24 * s) +
        ' L' + (56 * s) + ' ' + (54 * s) +
        ' L' + (40 * s) + ' ' + (68 * s) +
        ' L' + (26 * s) + ' ' + (50 * s) +
        ' L' + (32 * s) + ' ' + (142 * s) +
        ' Q0 ' + (150 * s) + ' -' + (32 * s) + ' ' + (142 * s) +
        ' L-' + (26 * s) + ' ' + (50 * s) +
        ' L-' + (40 * s) + ' ' + (68 * s) +
        ' L-' + (56 * s) + ' ' + (54 * s) +
        ' L-' + (34 * s) + ' ' + (24 * s) + ' Z" fill="' + fillC + '" stroke="' + strokeC + '" stroke-width="2.8" stroke-linejoin="round"/>' +
        /* الياقة وجيب الصدر */
        '<line x1="0" y1="' + (24 * s) + '" x2="0" y2="' + (56 * s) + '" stroke="' + strokeC + '" stroke-width="2" stroke-opacity="0.7"/>' +
        '<path d="M-' + (16 * s) + ' ' + (140 * s) + ' Q-' + (14 * s) + ' ' + (108 * s) + ' -' + (16 * s) + ' ' + (92 * s) + '" fill="none" stroke="' + strokeC + '" stroke-width="1.2" stroke-opacity="0.3"/>' +
        '<path d="M' + (16 * s) + ' ' + (140 * s) + ' Q' + (14 * s) + ' ' + (108 * s) + ' ' + (16 * s) + ' ' + (92 * s) + '" fill="none" stroke="' + strokeC + '" stroke-width="1.2" stroke-opacity="0.3"/>' +
        (centerText
          ? '<text x="0" y="' + (96 * s) + '" text-anchor="middle" fill="' + (isAlert ? "var(--bad-ink)" : strokeC) + '" font-size="' + Math.round(28 * s) + '" font-weight="700" font-family="' + FONT_UI + '">' + esc(centerText) + '</text>'
          : '') +
        (subBadge ? pill(0, Math.round(168 * s), subBadge, "var(--surface)", strokeC, strokeC, 13, 22) : '') +
        '</g>'
      );
    }

    function paint() {
      if (impureG >= totalG) impureG = totalG - 1;
      if (impureG < 1) impureG = 1;
      const prayers = impureG + 1;
      const m = MODES[mode];

      let sceneSvg = "";
      let bannerText = "";
      let bannerColor = "var(--teal)";

      if (mode === "m8") {
        /* م٨: ميزان معماري منحوت (اليقين ثابت أثقل vs الشك طارئ أخف) */
        bannerText = "القاعدة: اليقين لا يزول بالشك — يُبنى على اليقين السابق";
        bannerColor = "var(--teal)";
        sceneSvg =
          /* قاعدة الميزان وعموده */
          '<ellipse cx="320" cy="340" rx="108" ry="14" fill="var(--teal)" fill-opacity="0.14"/>' +
          '<path d="M250 338 L272 316 H368 L390 338 Z" fill="var(--surface-2)" stroke="var(--teal)" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<rect x="309" y="138" width="22" height="178" rx="6" fill="var(--surface-2)" stroke="var(--teal)" stroke-width="2.6"/>' +
          '<circle cx="320" cy="138" r="16" fill="var(--surface)" stroke="var(--teal)" stroke-width="3"/>' +
          '<circle cx="320" cy="138" r="6" fill="var(--teal)"/>' +
          /* ذراع الميزان المائلة نحو اليقين (اليمين أثقل وأنزل) */
          '<line x1="146" y1="126" x2="494" y2="176" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="146" cy="126" r="8" fill="var(--surface)" stroke="var(--amber)" stroke-width="2.8"/>' +
          '<circle cx="494" cy="176" r="8" fill="var(--surface)" stroke="var(--teal)" stroke-width="2.8"/>' +
          /* سلاسل الكفة اليمنى (اليقين) */
          '<line x1="494" y1="176" x2="424" y2="234" stroke="var(--teal)" stroke-width="2.4"/>' +
          '<line x1="494" y1="176" x2="564" y2="234" stroke="var(--teal)" stroke-width="2.4"/>' +
          /* كتلة اليقين الثقيلة الثابتة مع درع ✓ */
          '<path d="M402 234 h184 a14 14 0 0 1 14 14 v62 a14 14 0 0 1 -14 14 h-184 a14 14 0 0 1 -14 -14 v-62 a14 14 0 0 1 14 -14 Z" fill="var(--ok-bg, var(--surface-2))" stroke="var(--teal)" stroke-width="3"/>' +
          '<path d="M494 202 l20 8 v14 c0 12 -9 21 -20 25 c-11 -4 -20 -13 -20 -25 v-14 Z" fill="var(--teal)" stroke="var(--surface)" stroke-width="2"/>' +
          '<path d="M486 223 l6 6 l11 -12" fill="none" stroke="var(--surface)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<text x="494" y="274" text-anchor="middle" fill="var(--teal)" font-size="18" font-weight="700" font-family="' + FONT_UI + '">اليقين (ثابت)</text>' +
          '<text x="494" y="302" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="600" font-family="' + FONT_UI + '">الأصل الذي يُبنى عليه</text>' +
          /* سلاسل الكفة اليسرى (الشك) مرسومة خلف السحابة */
          '<line x1="146" y1="126" x2="86" y2="196" stroke="var(--amber)" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<line x1="146" y1="126" x2="206" y2="196" stroke="var(--amber)" stroke-width="2" stroke-dasharray="5 4"/>' +
          /* سحابة الشك الطارئ الخفيفة */
          '<path d="M72 246 h148 a26 26 0 0 0 2 -52 a34 34 0 0 0 -64 -10 a28 28 0 0 0 -54 14 a24 24 0 0 0 -32 48 Z" fill="var(--surface)" stroke="var(--amber)" stroke-width="2.6" stroke-dasharray="7 4"/>' +
          '<circle cx="146" cy="154" r="15" fill="var(--surface)" stroke="var(--amber)" stroke-width="2.4"/>' +
          '<text x="146" y="161" text-anchor="middle" fill="var(--amber)" font-size="18" font-weight="700" font-family="' + FONT_UI + '">؟</text>' +
          '<text x="146" y="209" text-anchor="middle" fill="var(--amber)" font-size="17" font-weight="700" font-family="' + FONT_UI + '">الشك (طارئ)</text>' +
          '<text x="146" y="233" text-anchor="middle" fill="var(--ink-soft)" font-size="13.2" font-weight="600" font-family="' + FONT_UI + '">لا يرفع اليقين</text>' +
          /* سهم منع الانزياح من الشك إلى اليقين */
          '<path class="flow" d="M236 226 Q320 264 388 264" fill="none" stroke="var(--bad-ink)" stroke-width="2.6" stroke-opacity="0.7"/>' +
          '<circle cx="298" cy="248" r="15" fill="var(--surface)" stroke="var(--bad-ink)" stroke-width="2.4"/>' +
          '<path d="M291 241 l14 14 M305 241 l-14 14" stroke="var(--bad-ink)" stroke-width="2.6" stroke-linecap="round"/>';
      } else if (mode === "m9") {
        /* م٩: ثوب عربي مفصّل + شبكة فحص + عدسة مكبّرة + تيار ماء طهور */
        bannerText = "الحكم: يغسل ما يتيقن به غسل النجاسة (ولو عمَّ الثوب كله)";
        bannerColor = "var(--amber)";
        sceneSvg =
          /* تيار ماء طهور على اليسار مع قطرات متحركة .rain */
          '<g>' +
          '<path d="M40 120 h110 a18 18 0 0 0 -2 -34 a22 22 0 0 0 -46 -4 a18 18 0 0 0 -36 10 a14 14 0 0 0 -26 28 Z" fill="var(--surface-2)" stroke="var(--teal)" stroke-width="2.4"/>' +
          '<line class="rain" x1="68" y1="130" x2="62" y2="162" stroke="var(--teal)" stroke-width="3" stroke-linecap="round"/>' +
          '<line class="rain d2" x1="94" y1="128" x2="88" y2="164" stroke="' + C_ROYAL + '" stroke-width="3" stroke-linecap="round"/>' +
          '<line class="rain d3" x1="120" y1="130" x2="114" y2="162" stroke="var(--teal)" stroke-width="3" stroke-linecap="round"/>' +
          '<text x="95" y="109" text-anchor="middle" fill="var(--teal)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">ماء طهور</text>' +
          '<path class="flow" d="M142 198 L242 224" fill="none" stroke="var(--teal)" stroke-width="3.6"/>' +
          '<polygon points="246,225 232,216 230,229" fill="var(--teal)"/>' +
          '<circle cx="95" cy="264" r="38" fill="var(--ok-bg, var(--surface-2))" stroke="var(--teal)" stroke-width="2.8"/>' +
          '<path d="M80 264 l11 11 l20 -22" fill="none" stroke="var(--teal)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<text x="95" y="324" text-anchor="middle" fill="var(--teal)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">طهارة بيقين</text>' +
          '</g>' +
          /* الثوب العربي الكبير في المنتصف */
          drawThobe(320, 96, 1.55, "var(--surface)", "var(--amber)", "", "") +
          /* شبكة الفحص فوق بدن الثوب */
          '<rect x="272" y="190" width="96" height="114" rx="8" fill="var(--surface)" fill-opacity="0.35" stroke="var(--amber)" stroke-width="2" stroke-dasharray="5 3"/>' +
          '<line x1="320" y1="190" x2="320" y2="304" stroke="var(--amber)" stroke-width="1.8" stroke-dasharray="5 3"/>' +
          '<line x1="272" y1="247" x2="368" y2="247" stroke="var(--amber)" stroke-width="1.8" stroke-dasharray="5 3"/>' +
          /* البقعة المشتبهة */
          '<rect x="275" y="250" width="42" height="51" rx="5" fill="var(--bad-ink)" fill-opacity="0.22" stroke="var(--bad-ink)" stroke-width="2"/>' +
          '<text x="296" y="282" text-anchor="middle" fill="var(--bad-ink)" font-size="22" font-weight="700" font-family="' + FONT_UI + '">؟</text>' +
          '<text x="344" y="224" text-anchor="middle" fill="var(--teal)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">✓</text>' +
          '<text x="296" y="224" text-anchor="middle" fill="var(--teal)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">✓</text>' +
          '<text x="344" y="281" text-anchor="middle" fill="var(--teal)" font-size="14" font-weight="700" font-family="' + FONT_UI + '">✓</text>' +
          pill(320, 354, "موضع النجاسة خفيّ ومحتمل", "var(--surface)", "var(--bad-ink)", "var(--bad-ink)", 13.5, 28) +
          /* عدسة الفحص الكبيرة على اليمين */
          '<g>' +
          '<path class="flow" d="M472 224 L376 250" fill="none" stroke="var(--amber)" stroke-width="3.2"/>' +
          '<polygon points="370,252 384,242 387,255" fill="var(--amber)"/>' +
          '<circle cx="526" cy="202" r="46" fill="var(--surface-2)" stroke="var(--amber)" stroke-width="3.5"/>' +
          '<circle cx="526" cy="202" r="34" fill="var(--surface)" stroke="var(--bad-ink)" stroke-width="2" stroke-dasharray="4 3"/>' +
          '<circle cx="526" cy="202" r="14" fill="var(--bad-ink)" fill-opacity="0.24"/>' +
          '<text x="526" y="209" text-anchor="middle" fill="var(--bad-ink)" font-size="22" font-weight="700" font-family="' + FONT_UI + '">؟</text>' +
          '<line x1="559" y1="236" x2="594" y2="274" stroke="var(--amber)" stroke-width="10" stroke-linecap="round"/>' +
          '<text x="526" y="302" text-anchor="middle" fill="var(--amber)" font-size="14.5" font-weight="700" font-family="' + FONT_UI + '">فحص الموضع</text>' +
          '<text x="526" y="324" text-anchor="middle" fill="var(--ink-soft)" font-size="12.8" font-family="' + FONT_UI + '">لا يُجزئ الشك</text>' +
          '</g>';
      } else if (mode === "m10") {
        /* م١٠: إناءان منحوتان بمياه متحركة مقصوصة + علامة ≠ + صحن الصعيد الطيب للتيمم */
        bannerText = "المذهب: يترك الإناءين معاً ويتيمم لعدم التيقن من طهارة أحدهما";
        bannerColor = "var(--bad-ink)";
        sceneSvg =
          drawVessel(446, 122, 148, 178, p + "m10a", "var(--teal)", p + "m10ga", "إناء أ", "طهور أو نجس", "؟", "var(--teal)") +
          drawVessel(258, 122, 148, 178, p + "m10b", "var(--bad-ink)", p + "m10gb", "إناء ب", "طهور أو نجس", "؟", "var(--bad-ink)") +
          /* علامة ≠ بين الإناءين */
          '<circle cx="426" cy="228" r="21" fill="var(--surface)" stroke="var(--bad-ink)" stroke-width="2.6"/>' +
          '<text x="426" y="236" text-anchor="middle" fill="var(--bad-ink)" font-size="22" font-weight="700" font-family="' + FONT_UI + '">≠</text>' +
          /* قوس ترك الإناءين */
          '<path d="M268 318 Q426 350 584 318" fill="none" stroke="var(--bad-ink)" stroke-width="2.4" stroke-dasharray="6 4"/>' +
          pill(426, 336, "لا يجوز التحري على المذهب", "var(--surface)", "var(--bad-ink)", "var(--bad-ink)", 13.5, 28) +
          /* سهم متحرك إلى التيمم */
          '<path class="flow" d="M248 228 L194 228" fill="none" stroke="var(--bad-ink)" stroke-width="4"/>' +
          '<polygon points="186,228 202,218 202,238" fill="var(--bad-ink)"/>' +
          /* صحن الصعيد الطيب / التيمم المنحوت */
          '<g>' +
          '<rect x="28" y="132" width="152" height="196" rx="18" fill="var(--surface-2)" stroke="var(--amber)" stroke-width="2.8"/>' +
          '<ellipse cx="104" cy="224" rx="54" ry="18" fill="var(--amber)" fill-opacity="0.2" stroke="var(--amber)" stroke-width="2.2"/>' +
          '<path d="M52 224 Q104 170 156 224 Z" fill="var(--amber)" fill-opacity="0.32" stroke="var(--amber)" stroke-width="2.2"/>' +
          '<circle cx="88" cy="212" r="2.8" fill="var(--amber)"/><circle cx="106" cy="204" r="2.5" fill="var(--amber)"/>' +
          '<circle cx="122" cy="214" r="2.8" fill="var(--amber)"/><circle cx="98" cy="220" r="2.2" fill="var(--amber)"/>' +
          '<circle cx="114" cy="222" r="2.2" fill="var(--amber)"/><circle cx="78" cy="222" r="2" fill="var(--amber)"/>' +
          '<path class="rain" d="M90 162 l0 14 M104 156 l0 16 M118 162 l0 14" stroke="var(--amber)" stroke-width="2.2" stroke-linecap="round"/>' +
          '<text x="104" y="274" text-anchor="middle" fill="var(--ink)" font-size="18" font-weight="700" font-family="' + FONT_UI + '">التيمم</text>' +
          '<text x="104" y="300" text-anchor="middle" fill="var(--amber)" font-size="13.5" font-weight="700" font-family="' + FONT_UI + '">بصعيد طيب</text>' +
          '</g>';
      } else if (mode === "m11") {
        /* م١١: إناءان طاهران بمياه متحركة → مسارا وضوء متتابعان → وضوء بيقين ✓ */
        bannerText = "الحكم: لا يتيمم — بل يتوضأ من كل واحدٍ منهما ليوقن بالطهارة";
        bannerColor = C_ROYAL;
        sceneSvg =
          drawVessel(446, 122, 148, 178, p + "m11a", "var(--teal)", p + "m11ga", "إناء ١", "وضوء كامل أولاً", "١", "var(--teal)") +
          drawVessel(258, 122, 148, 178, p + "m11b", C_ROYAL, p + "m11gb", "إناء ٢", "وضوء كامل ثانياً", "٢", C_ROYAL) +
          /* علامة + بين الإناءين */
          '<circle cx="426" cy="228" r="21" fill="var(--surface)" stroke="var(--teal)" stroke-width="2.6"/>' +
          '<text x="426" y="236" text-anchor="middle" fill="var(--teal)" font-size="24" font-weight="700" font-family="' + FONT_UI + '">+</text>' +
          /* قوس تأكيد عدم النجاسة */
          '<path d="M268 318 Q426 350 584 318" fill="none" stroke="var(--teal)" stroke-width="2.4" stroke-dasharray="6 4"/>' +
          pill(426, 336, "لا نجاسة هنا — كلاهما طاهر", "var(--surface)", "var(--teal)", "var(--teal)", 13.5, 28) +
          /* سهم متحرك إلى النتيجة */
          '<path class="flow" d="M248 228 L194 228" fill="none" stroke="var(--teal)" stroke-width="4"/>' +
          '<polygon points="186,228 202,218 202,238" fill="var(--teal)"/>' +
          /* شارة وضوء صحيح بيقين ✓ */
          '<g>' +
          '<rect x="28" y="132" width="152" height="196" rx="18" fill="var(--ok-bg, var(--surface-2))" stroke="var(--teal)" stroke-width="2.8"/>' +
          '<circle cx="104" cy="198" r="36" fill="var(--teal)" fill-opacity="0.18" stroke="var(--teal)" stroke-width="3"/>' +
          '<path d="M88 198 l12 12 l22 -24" fill="none" stroke="var(--teal)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<text x="104" y="266" text-anchor="middle" fill="var(--teal)" font-size="17.5" font-weight="700" font-family="' + FONT_UI + '">وضوء بيقين</text>' +
          '<text x="104" y="294" text-anchor="middle" fill="var(--ink-soft)" font-size="13" font-weight="600" font-family="' + FONT_UI + '">طهور محقق ✓</text>' +
          '</g>';
      } else {
        /* م١٢: حبل غسيل منحوت بثياب عربية كبيرة قابلة للتغيير */
        const prayersWord = prayers === 2 ? "صلاتان" : prayers + " صلوات";
        bannerText = "المذهب: صلاة بعدد النجس + ١  (" + impureG + " + 1 = " + prayersWord + ")";
        bannerColor = "var(--amber)";
        const gap = totalG >= 6 ? 6 : totalG === 5 ? 10 : 18;
        const sc = totalG >= 6 ? 0.80 : totalG === 5 ? 0.90 : totalG === 4 ? 1.02 : totalG === 3 ? 1.15 : 1.25;
        const stepW = Math.round(112 * sc) + gap;
        const rowW = (totalG - 1) * stepW;
        const startX = Math.round(320 - rowW / 2);
        let thobesSvg = "";
        for (let i = 0; i < totalG; i++) {
          const cx = startX + i * stepW;
          const req = i < prayers;
          const fc = req ? "var(--ok-bg, var(--surface))" : "var(--surface)";
          const scC = req ? "var(--teal)" : "var(--ink-soft)";
          thobesSvg += drawThobe(cx, 126, sc, fc, scC, String(i + 1), req ? "صلِّ فيه ✓" : "غير لازم", false);
        }
        sceneSvg =
          '<text x="320" y="96" text-anchor="middle" fill="var(--ink)" font-size="16.5" font-weight="700" font-family="' + FONT_UI + '">الصلوات المطلوبة: ' + impureG + " (نجس) + ١ = " + prayersWord + '</text>' +
          '<line x1="36" y1="122" x2="604" y2="122" stroke="var(--amber)" stroke-width="3.2" stroke-dasharray="10 6"/>' +
          '<circle cx="36" cy="122" r="6" fill="var(--amber)"/><circle cx="604" cy="122" r="6" fill="var(--amber)"/>' +
          thobesSvg;
      }

      const svg =
        '<svg class="sv-svg" viewBox="0 0 640 440" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + esc(m.title) + '">' +
        archGrid(640, 440, 40, m.title) +
        sceneSvg +
        /* شريط الخلاصة العريض السفلي */
        '<rect x="24" y="382" width="592" height="40" rx="20" fill="var(--surface-2)" stroke="' + bannerColor + '" stroke-width="2"/>' +
        '<text x="320" y="408" text-anchor="middle" fill="' + bannerColor + '" font-size="14.5" font-weight="700" font-family="' + FONT_UI + '">' + esc(bannerText) + '</text>' +
        '</svg>';

      const tabBtns = modeKeys.map(function (mk) {
        return '<button type="button" class="sv-btn ' + (mk === mode ? "active" : "") + '" data-dg-tab="' + mk + '">' + esc(MODES[mk].tab) + "</button>";
      }).join("");

      const toolbarHtml = embedded
        ? ""
        : '<div class="sv-toolbar"><span class="sv-lbl">مسائل الشك والاشتباه:</span><div class="sv-group">' + tabBtns + "</div></div>";

      const calcControls = mode === "m12"
        ? '<div class="sv-slider-row">' +
          '<span class="sv-lbl">إجمالي الثياب:</span>' +
          '<input class="sv-slider" type="range" min="2" max="6" value="' + totalG + '" data-dg-tot aria-label="إجمالي الثياب"/>' +
          '<span class="sv-num">' + totalG + "</span>" +
          '<span class="sv-lbl" style="margin-inline-start:10px">النجسة:</span>' +
          '<input class="sv-slider" type="range" min="1" max="' + Math.max(1, totalG - 1) + '" value="' + impureG + '" data-dg-imp aria-label="عدد الثياب النجسة"/>' +
          '<span class="sv-num">' + impureG + "</span>" +
          '<span class="sv-chip">الصلوات: ' + prayers + " (نجس + ١)</span>" +
          "</div>"
        : "";

      host.innerHTML =
        '<div class="sv-root"><div class="sv-shell">' +
        toolbarHtml +
        calcControls +
        '<div class="sv-stage-wrap">' + svg + "</div>" +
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
    }

    paint();
  }

  global.StudioVisuals = {
    renderPuritySimulator: renderPuritySimulator,
    renderPurityTree: renderPurityTree,
    renderHydroCycle: renderHydroCycle,
    renderSevenSources: renderHydroCycle,
    renderProofCircuit: renderProofCircuit,
    renderLiveQullataynTank: renderLiveQullataynTank,
    renderLiveVesselLab: renderLiveVesselLab,
    renderDoubtGarmentEngine: renderDoubtGarmentEngine
  };
})(typeof window !== "undefined" ? window : globalThis);
