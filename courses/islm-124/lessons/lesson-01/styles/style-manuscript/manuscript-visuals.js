/* ==========================================================================
   Manuscript Visuals (Style B — المخطوط التحقيقي المعاصر)
   لوحات هندسية متحفية تفاعلية بصيغة SVG لمقرر فقه الطهارة والصلاة (ISLM 124)
   مستقلة تماماً (Zero-dependency) وتدعم الوضعين الفاتح والداكن + لوحة المفاتيح
   ========================================================================== */
(function (global) {
  "use strict";

  const FONT_UI = "IBM Plex Sans Arabic, Segoe UI, sans-serif";
  const FONT_MATN = "Amiri, Traditional Arabic, Georgia, serif";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function injectStyles() {
    if (typeof document === "undefined" || !document.head || !document.createElement) return;
    if (document.getElementById && document.getElementById("mv-svg-styles")) return;
    const style = document.createElement("style");
    style.id = "mv-svg-styles";
    style.textContent = [
      "@keyframes mv-wave-shift { from { transform: translateX(0); } to { transform: translateX(-80px); } }",
      "@keyframes mv-rain-fall { 0% { transform: translateY(-10px); opacity: 0; } 18% { opacity: .95; } 85% { opacity: .9; } 100% { transform: translateY(22px); opacity: 0; } }",
      "@keyframes mv-flow-dash { from { stroke-dashoffset: 32; } to { stroke-dashoffset: 0; } }",
      ".mv-root { direction: rtl; font-family: " + FONT_UI + "; color: var(--ink); }",
      ".mv-stage { background: var(--surface); border: 1.5px solid var(--line); border-radius: 14px; padding: 10px; box-shadow: 0 4px 18px rgba(30,26,22,.05); }",
      ".mv-svg { display: block; width: 100%; height: auto; }",
      ".mv-svg .wave { animation: mv-wave-shift 4.2s linear infinite; }",
      ".mv-svg .wave.slow { animation-duration: 6.4s; }",
      ".mv-svg .rain { animation: mv-rain-fall 1.9s linear infinite; }",
      ".mv-svg .rain.d2 { animation-delay: .55s; }",
      ".mv-svg .rain.d3 { animation-delay: 1.15s; }",
      ".mv-svg .rain.d4 { animation-delay: 1.55s; }",
      ".mv-svg .flow { stroke-dasharray: 8 8; animation: mv-flow-dash 1.35s linear infinite; }",
      ".mv-svg .svg-hot { cursor: pointer; outline: none; transition: opacity .18s ease; }",
      ".mv-svg .svg-hot:hover .mv-hot-ring, .mv-svg .svg-hot:focus-visible .mv-hot-ring { stroke: var(--copper); stroke-width: 2.8; }",
      ".mv-svg .svg-hot.is-selected .mv-hot-ring { stroke: var(--emerald); stroke-width: 3; stroke-dasharray: none; }",
      ".mv-svg .svg-hot.is-selected { opacity: 1; }",
      ".mv-info { margin-top: 10px; background: var(--surface-2); border: 1px solid var(--line); border-right: 4px solid var(--emerald); border-radius: 10px; padding: 10px 13px; display: grid; gap: 4px; }",
      ".mv-info-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }",
      ".mv-info-title { font-family: " + FONT_MATN + "; font-size: 1.12rem; font-weight: 700; color: var(--emerald); }",
      ".mv-info-tag { font-size: 11px; font-weight: 700; padding: 2px 10px; border-radius: 999px; background: var(--surface); border: 1px solid var(--copper); color: var(--copper); }",
      ".mv-info-body { font-size: 13.5px; line-height: 1.72; color: var(--ink); }",
      ".mv-info-meta { font-size: 12px; color: var(--ink-soft); }",
      ".mv-ctrl-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; padding: 8px 10px; background: var(--surface-2); border: 1px solid var(--line); border-radius: 10px; }",
      ".mv-btn-group { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }",
      ".mv-ctrl-lbl { font-size: 12px; font-weight: 700; color: var(--ink-soft); }",
      ".mv-btn { border: 1px solid var(--line); background: var(--surface); color: var(--ink); border-radius: 8px; padding: 5px 11px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }",
      ".mv-btn:hover { border-color: var(--copper); }",
      ".mv-btn.active { background: var(--emerald); color: #fff; border-color: var(--emerald); }",
      ".mv-btn.warn.active { background: var(--burgundy); color: #fff; border-color: var(--burgundy); }",
      ".mv-btn.copper { background: var(--copper); color: #1E1A16; border-color: var(--copper); }",
      ".mv-verdict { margin-top: 8px; padding: 9px 12px; border-radius: 10px; border: 1.5px solid var(--line); background: var(--surface-2); font-size: 13.5px; line-height: 1.68; }",
      ".mv-verdict.ok { border-color: var(--emerald); background: var(--ok-bg, var(--surface-2)); }",
      ".mv-verdict.bad { border-color: var(--burgundy); background: var(--bad-bg, var(--surface-2)); }",
      ".mv-verdict.caution { border-color: var(--copper); }",
      ".mv-calc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px; margin-top: 8px; }",
      ".mv-calc-box { background: var(--surface-2); border: 1px solid var(--line); border-radius: 10px; padding: 9px 12px; font-size: 13px; }",
      ".mv-stepper { display: inline-flex; align-items: center; gap: 6px; margin-inline-start: 6px; }",
      ".mv-stepper button { width: 28px; height: 28px; border-radius: 7px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font-weight: 700; font-size: 15px; cursor: pointer; }",
      ".mv-stepper output { min-width: 24px; text-align: center; font-weight: 700; color: var(--emerald); }",
      ".mv-range { accent-color: var(--emerald); width: 120px; }",
      ".mv-tracks { display: grid; gap: 10px; margin-top: 8px; }",
      ".mv-track-card { background: var(--surface-2); border: 1.5px solid var(--line); border-radius: 12px; padding: 10px; }",
      ".mv-track-title { font-family: " + FONT_MATN + "; font-size: 1rem; font-weight: 700; color: var(--burgundy); margin-bottom: 6px; }",
      ".mv-step-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 7px; }",
      ".mv-step-btn { text-align: right; border: 1.5px solid var(--line); background: var(--surface); color: var(--ink); border-radius: 10px; padding: 8px 10px; cursor: pointer; opacity: .45; transition: opacity .2s, border-color .2s; }",
      ".mv-step-btn.revealed { opacity: 1; border-color: var(--copper); }",
      ".mv-step-btn.current { opacity: 1; border-color: var(--emerald); background: var(--ok-bg, var(--surface)); }",
      ".mv-step-num { display: inline-block; font-size: 11px; font-weight: 700; color: var(--copper); margin-bottom: 2px; }",
      ".mv-step-lbl { display: block; font-size: 13px; font-weight: 700; color: var(--ink); }",
      ".mv-step-sub { display: block; font-size: 11.5px; color: var(--ink-soft); margin-top: 2px; }",
      "@media (prefers-reduced-motion: reduce) { .mv-svg .wave, .mv-svg .rain, .mv-svg .flow { animation: none !important; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  let renderSeq = 0;
  function uniquePrefix(base) {
    renderSeq += 1;
    return base + "-" + renderSeq + "-";
  }

  /* يبني مسار موجة متكرر بدورة أفقية ثابتة 80px (q20 -h 40 0 t40 0) */
  function wavePath(clipX, clipW, y, amp, bottomY) {
    const startX = clipX - 80;
    const minEnd = clipX + clipW + 160;
    const cycles = Math.max(4, Math.ceil((minEnd - startX) / 80));
    let d = "M" + startX + " " + y;
    for (let i = 0; i < cycles; i++) {
      d += " q20 " + (-amp) + " 40 0 t40 0";
    }
    if (bottomY !== undefined) {
      const endX = startX + cycles * 80;
      d += " L" + endX + " " + bottomY + " L" + startX + " " + bottomY + " Z";
    }
    return d;
  }

  /* زخرفة إطار المخطوط الثماني والزوايا الهندسية */
  function manuscriptFrame(w, h, title, subtitle) {
    const r = 10;
    const corner = function (cx, cy, sx, sy) {
      return (
        '<g transform="translate(' + cx + "," + cy + ") scale(" + sx + "," + sy + ')">' +
        '<path d="M0 0 L26 0 L20 6 L6 6 L6 20 L0 26 Z" fill="var(--copper)" fill-opacity="0.28" stroke="var(--copper)" stroke-width="1"/>' +
        '<polygon points="10,4 13,7 10,10 7,7" fill="var(--emerald)" fill-opacity="0.65"/>' +
        '<circle cx="4" cy="4" r="1.7" fill="var(--burgundy)"/>' +
        "</g>"
      );
    };
    const pillW = Math.max(280, title.length * 10.5 + 70);
    const pillX = (w - pillW) / 2;
    return (
      '<rect x="6" y="6" width="' + (w - 12) + '" height="' + (h - 12) + '" rx="' + r + '" fill="var(--surface)" stroke="var(--copper)" stroke-width="1.6"/>' +
      '<rect x="13" y="13" width="' + (w - 26) + '" height="' + (h - 26) + '" rx="6" fill="none" stroke="var(--line)" stroke-width="1.1"/>' +
      corner(14, 14, 1, 1) +
      corner(w - 14, 14, -1, 1) +
      corner(14, h - 14, 1, -1) +
      corner(w - 14, h - 14, -1, -1) +
      '<rect x="' + pillX + '" y="20" width="' + pillW + '" height="34" rx="17" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="1.3"/>' +
      '<circle cx="' + (pillX + 16) + '" cy="37" r="3.2" fill="var(--copper)"/>' +
      '<circle cx="' + (pillX + pillW - 16) + '" cy="37" r="3.2" fill="var(--copper)"/>' +
      '<text x="' + (w / 2) + '" y="42" text-anchor="middle" fill="var(--emerald)" font-size="14.5" font-weight="700" font-family="' + FONT_MATN + '">' + esc(title) + "</text>" +
      (subtitle
        ? '<text x="' + (w / 2) + '" y="68" text-anchor="middle" fill="var(--ink-soft)" font-size="11.2" font-family="' + FONT_UI + '">' + esc(subtitle) + "</text>"
        : "")
    );
  }

  /* شارة مستطيلة لنص عربي بهامش أفقي واسع يمنع القص */
  function pillBadge(cx, cy, label, fill, stroke, textColor, fontSize, extraPad) {
    const fs = fontSize || 11.5;
    const pad = extraPad || 34;
    const w = Math.max(76, Math.round(label.length * (fs * 0.56) + pad));
    const h = Math.round(fs + 12);
    return (
      '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>' +
      '<text x="' + cx + '" y="' + (cy + fs * 0.34) + '" text-anchor="middle" fill="' + textColor + '" font-size="' + fs + '" font-weight="700" font-family="' + FONT_UI + '">' + esc(label) + "</text>"
    );
  }

  /* نجمة إسلامية ثمانية هندسية */
  function rubElHizb(cx, cy, size, stroke, fill) {
    const half = size / 2;
    return (
      '<g transform="translate(' + cx + "," + cy + ')">' +
      '<rect x="' + (-half) + '" y="' + (-half) + '" width="' + size + '" height="' + size + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>' +
      '<rect x="' + (-half) + '" y="' + (-half) + '" width="' + size + '" height="' + size + '" transform="rotate(45)" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>' +
      '<circle cx="0" cy="0" r="' + (size * 0.22) + '" fill="' + stroke + '" fill-opacity="0.75"/>' +
      "</g>"
    );
  }

  /* ربط النقاط التفاعلية .svg-hot بالفأرة ولوحة المفاتيح مع اختيار افتراضي */
  function bindHotspots(root, items, infoEl, defaultKey, onSelect) {
    if (!root || !root.querySelectorAll) return;
    const nodes = Array.prototype.slice.call(root.querySelectorAll(".svg-hot"));
    if (!nodes.length) return;
    let activeKey = defaultKey || (nodes[0].getAttribute && nodes[0].getAttribute("data-hot"));

    function renderInfo(item) {
      if (!infoEl || !item) return;
      infoEl.innerHTML =
        '<div class="mv-info-head">' +
        '<span class="mv-info-title">' + esc(item.title) + "</span>" +
        '<span class="mv-info-tag">' + esc(item.tag || "بيان فقهي") + "</span>" +
        "</div>" +
        '<div class="mv-info-body">' + esc(item.body) + "</div>" +
        (item.meta ? '<div class="mv-info-meta">' + esc(item.meta) + "</div>" : "");
    }

    function activate(key) {
      activeKey = key;
      nodes.forEach(function (n) {
        const match = n.getAttribute("data-hot") === key;
        if (n.classList) n.classList.toggle("is-selected", match);
        n.setAttribute("aria-pressed", match ? "true" : "false");
      });
      const item = items[key];
      renderInfo(item);
      if (typeof onSelect === "function") onSelect(key, item);
    }

    nodes.forEach(function (node, idx) {
      node.addEventListener("click", function () {
        activate(node.getAttribute("data-hot"));
      });
      node.addEventListener("keydown", function (e) {
        const k = e.key;
        if (k === "Enter" || k === " ") {
          if (e.preventDefault) e.preventDefault();
          activate(node.getAttribute("data-hot"));
        } else if (k === "ArrowLeft" || k === "ArrowDown") {
          if (e.preventDefault) e.preventDefault();
          const next = nodes[(idx + 1) % nodes.length];
          if (next.focus) next.focus();
          activate(next.getAttribute("data-hot"));
        } else if (k === "ArrowRight" || k === "ArrowUp") {
          if (e.preventDefault) e.preventDefault();
          const prev = nodes[(idx - 1 + nodes.length) % nodes.length];
          if (prev.focus) prev.focus();
          activate(prev.getAttribute("data-hot"));
        }
      });
    });

    activate(activeKey);
  }

  /* ========================================================================
     1. renderPurityTree(host): شجرة الطهارة والحدث والخبث بطابع المخطوط
     ======================================================================== */
  function renderPurityTree(host) {
    if (!host) return;
    injectStyles();
    const p = uniquePrefix("mv-pt");

    const INFO = {
      root: {
        title: "الطهارة — مفتاح الصلاة",
        tag: "أصل الباب",
        body: "الطهارة لغةً: النظافة والنزاهة عن الأقذار. واصطلاحاً: ارتفاع الحدث وما في معناه، وزوال الخبث. وهي شرط أساس لصحة الصلاة، قال ﷺ: «مِفْتَاحُ الصَّلَاةِ الطُّهُورُ».",
        meta: "المصدر: العدة شرح العمدة · تمهيد كتاب الطهارة"
      },
      hadath: {
        title: "طهارة الحَدَث (حكمية معنوية)",
        tag: "تشترط النية",
        body: "وصف حكمي يقوم بالبدن يمنع من الصلاة ونحوها مما تُشترط له الطهارة. وهي من باب المأمورات؛ لذا لا بد فيها من النية لقوله ﷺ: «إنما الأعمال بالنيات».",
        meta: "القاعدة: ما كان من باب المأمورات افتقر إلى نية"
      },
      asghar: {
        title: "الحدث الأصغر — يرفعه الوضوء",
        tag: "فعل مأمور",
        body: "ما يوجب الوضوء (كخروج شيء من السبيلين أو النوم المستغرق). يرتفع بغسل الأعضاء الأربعة مع النية والترتيب والموالاة، أو التيمم عند العجز.",
        meta: "الدليل: آية المائدة [٦] «يا أيها الذين آمنوا إذا قمتم إلى الصلاة...»"
      },
      akbar: {
        title: "الحدث الأكبر — يرفعه الغسل",
        tag: "فعل مأمور",
        body: "ما يوجب الغسل (كالجنابة والحيض والنفاس). يرتفع بتعميم البدن بالماء الطهور مع المضمضة والاستنشاق والنية.",
        meta: "الدليل: قوله تعالى ﴿وَإِن كُنتُمْ جُنُبًا فَاطَّهَّرُوا﴾ [المائدة: ٦]"
      },
      khabath: {
        title: "طهارة الخَبَث (حسية عينية)",
        tag: "من باب التروك",
        body: "زوال عين النجاسة الحسية عن البدن والثوب والمكان بالماء الطهور. وهي من باب التروك (الامتناع عن ملابسة النجاسة)؛ فإذا أزالها المطر بلا قصد طَهُرت.",
        meta: "الفرق الجوهري: لا تُشترط لها النية في المذهب والجمهور"
      },
      places: {
        title: "محال إزالة النجاسة الثلاثة",
        tag: "بدن · ثوب · مكان",
        body: "يشترط لصحة الصلاة خلو البدن والثوب وموضع الصلاة من النجاسة غير المعفو عنها، بدليل أمر الله تعالى: ﴿وَثِيَابَكَ فَطَهِّرْ﴾ وحديث الأعرابي وحديث أسماء.",
        meta: "المرجع: شروط الصلاة وباب إزالة النجاسة"
      }
    };

    const svg =
      '<svg class="mv-svg" viewBox="0 0 820 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="شجرة الطهارة والحدث والخبث بطابع المخطوط">' +
      "<defs>" +
      '<linearGradient id="' + p + 'gold" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="var(--copper)" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="var(--surface-2)"/>' +
      "</linearGradient>" +
      '<linearGradient id="' + p + 'em" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--emerald)" stop-opacity="0.20"/>' +
      '<stop offset="100%" stop-color="var(--surface)"/>' +
      "</linearGradient>" +
      '<linearGradient id="' + p + 'bg" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--burgundy)" stop-opacity="0.16"/>' +
      '<stop offset="100%" stop-color="var(--surface)"/>' +
      "</linearGradient>" +
      '<clipPath id="' + p + 'base-clip"><rect x="130" y="348" width="560" height="44" rx="10"/></clipPath>' +
      "</defs>" +
      manuscriptFrame(820, 430, "مشجَّرة أقسام الطهارة وأحكامها", "انقر على أي عقدة أو استخدم الأسهم لاستعراض الضابط الفقهي والدليل") +
      /* خطوط شبكة مخطوطية خفيفة */
      '<line x1="410" y1="84" x2="410" y2="346" stroke="var(--line)" stroke-width="0.9" stroke-dasharray="3 5"/>' +
      '<line x1="40" y1="210" x2="780" y2="210" stroke="var(--line)" stroke-width="0.6" stroke-dasharray="2 6"/>' +
      /* فروع الشجرة المزخرفة */
      '<path d="M410 136 L410 160 L600 160 L600 176" fill="none" stroke="var(--emerald)" stroke-width="2.4"/>' +
      '<path d="M410 136 L410 160 L220 160 L220 176" fill="none" stroke="var(--burgundy)" stroke-width="2.4"/>' +
      '<path d="M600 236 L600 258 L690 258 L690 272" fill="none" stroke="var(--emerald)" stroke-width="1.8"/>' +
      '<path d="M600 236 L600 258 L510 258 L510 272" fill="none" stroke="var(--emerald)" stroke-width="1.8"/>' +
      '<path d="M220 236 L220 258 L220 272" fill="none" stroke="var(--burgundy)" stroke-width="1.8"/>' +
      '<path d="M510 330 L510 348 M690 330 L690 348 M220 330 L220 348" fill="none" stroke="var(--copper)" stroke-width="1.5" stroke-dasharray="4 4"/>' +
      rubElHizb(410, 160, 12, "var(--copper)", "var(--surface)") +
      rubElHizb(600, 258, 9, "var(--emerald)", "var(--surface)") +
      /* العقدة الجذر: الطهارة */
      '<g class="svg-hot" data-hot="root" tabindex="0" role="button" aria-label="الطهارة مفتاح الصلاة">' +
      '<rect class="mv-hot-ring" x="285" y="84" width="250" height="52" rx="14" fill="url(#' + p + 'gold)" stroke="var(--copper)" stroke-width="2"/>' +
      '<text x="410" y="108" text-anchor="middle" fill="var(--emerald)" font-size="17" font-weight="700" font-family="' + FONT_MATN + '">الطَّهَارَةُ</text>' +
      '<text x="410" y="127" text-anchor="middle" fill="var(--ink-soft)" font-size="11.2" font-family="' + FONT_UI + '">مفتاح الصلاة · ارتفاع الحدث وزوال الخبث</text>' +
      '<circle cx="304" cy="110" r="5" fill="var(--copper)" fill-opacity="0.7"/>' +
      '<circle cx="516" cy="110" r="5" fill="var(--copper)" fill-opacity="0.7"/>' +
      "</g>" +
      /* الفرع الأيمن: طهارة الحدث */
      '<g class="svg-hot" data-hot="hadath" tabindex="0" role="button" aria-label="طهارة الحدث تشترط النية">' +
      '<rect class="mv-hot-ring" x="455" y="176" width="290" height="60" rx="12" fill="url(#' + p + 'em)" stroke="var(--emerald)" stroke-width="1.8"/>' +
      '<text x="600" y="201" text-anchor="middle" fill="var(--emerald)" font-size="15.5" font-weight="700" font-family="' + FONT_MATN + '">طهارة الحَدَث (حُكميَّة)</text>' +
      pillBadge(600, 222, "مأمورات · تشترط النية", "var(--surface)", "var(--emerald)", "var(--emerald)", 10.5, 28) +
      "</g>" +
      /* الفرع الأيسر: طهارة الخبث */
      '<g class="svg-hot" data-hot="khabath" tabindex="0" role="button" aria-label="طهارة الخبث من باب التروك">' +
      '<rect class="mv-hot-ring" x="75" y="176" width="290" height="60" rx="12" fill="url(#' + p + 'bg)" stroke="var(--burgundy)" stroke-width="1.8"/>' +
      '<text x="220" y="201" text-anchor="middle" fill="var(--burgundy)" font-size="15.5" font-weight="700" font-family="' + FONT_MATN + '">طهارة الخَبَث (حِسِّيَّة)</text>' +
      pillBadge(220, 222, "تروك · لا تشترط النية", "var(--surface)", "var(--burgundy)", "var(--burgundy)", 10.5, 28) +
      "</g>" +
      /* حدث أصغر */
      '<g class="svg-hot" data-hot="asghar" tabindex="0" role="button" aria-label="الحدث الأصغر يرفعه الوضوء">' +
      '<rect class="mv-hot-ring" x="615" y="272" width="150" height="58" rx="10" fill="var(--surface-2)" stroke="var(--emerald)" stroke-width="1.4"/>' +
      '<circle cx="640" cy="301" r="13" fill="var(--surface)" stroke="var(--emerald)" stroke-width="1.2"/>' +
      '<path d="M640 293 c4 5 6 8 6 11 a6 6 0 1 1 -12 0 c0 -3 2 -6 6 -11 Z" fill="var(--emerald)" fill-opacity="0.72"/>' +
      '<text x="706" y="297" text-anchor="middle" fill="var(--emerald)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">حدث أصغر</text>' +
      '<text x="706" y="317" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-family="' + FONT_UI + '">يرفعه الوضوء</text>' +
      "</g>" +
      /* حدث أكبر */
      '<g class="svg-hot" data-hot="akbar" tabindex="0" role="button" aria-label="الحدث الأكبر يرفعه الغسل">' +
      '<rect class="mv-hot-ring" x="435" y="272" width="150" height="58" rx="10" fill="var(--surface-2)" stroke="var(--emerald)" stroke-width="1.4"/>' +
      '<circle cx="460" cy="301" r="13" fill="var(--surface)" stroke="var(--emerald)" stroke-width="1.2"/>' +
      '<path d="M454 295 h12 M453 301 c3 0 3 5 7 5 s4 -5 7 -5 M455 309 c2 -2 8 -2 10 0" fill="none" stroke="var(--emerald)" stroke-width="1.5" stroke-linecap="round"/>' +
      '<text x="526" y="297" text-anchor="middle" fill="var(--emerald)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">حدث أكبر</text>' +
      '<text x="526" y="317" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-family="' + FONT_UI + '">يرفعه الغسل</text>' +
      "</g>" +
      /* محال النجاسة الثلاثة */
      '<g class="svg-hot" data-hot="places" tabindex="0" role="button" aria-label="محال إزالة النجاسة البدن والثوب والمكان">' +
      '<rect class="mv-hot-ring" x="62" y="272" width="316" height="58" rx="10" fill="var(--surface-2)" stroke="var(--burgundy)" stroke-width="1.4"/>' +
      /* بدن */
      '<rect x="280" y="280" width="84" height="42" rx="8" fill="var(--surface)" stroke="var(--line)" stroke-width="1"/>' +
      '<circle cx="322" cy="292" r="4.5" fill="none" stroke="var(--burgundy)" stroke-width="1.3"/>' +
      '<text x="322" y="314" text-anchor="middle" fill="var(--burgundy)" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">البدن</text>' +
      /* ثوب */
      '<rect x="178" y="280" width="84" height="42" rx="8" fill="var(--surface)" stroke="var(--line)" stroke-width="1"/>' +
      '<path d="M213 288 l4 -3 h6 l4 3 l3 5 h-4 v8 h-12 v-8 h-4 Z" fill="none" stroke="var(--burgundy)" stroke-width="1.2"/>' +
      '<text x="220" y="314" text-anchor="middle" fill="var(--burgundy)" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">الثوب</text>' +
      /* مكان */
      '<rect x="76" y="280" width="84" height="42" rx="8" fill="var(--surface)" stroke="var(--line)" stroke-width="1"/>' +
      '<path d="M107 298 h22 l-4 -7 h-14 Z" fill="none" stroke="var(--burgundy)" stroke-width="1.2"/>' +
      '<text x="118" y="314" text-anchor="middle" fill="var(--burgundy)" font-size="11.5" font-weight="700" font-family="' + FONT_UI + '">المكان</text>' +
      "</g>" +
      /* قاعدة الماء الطهور مع موجة مقصوصة بدقة */
      '<rect x="130" y="348" width="560" height="44" rx="10" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="1.6"/>' +
      '<g clip-path="url(#' + p + 'base-clip)">' +
      '<g class="wave slow">' +
      '<path d="' + wavePath(130, 560, 368, 4, 396) + '" fill="var(--emerald)" fill-opacity="0.16"/>' +
      '<path d="' + wavePath(130, 560, 368, 4) + '" fill="none" stroke="var(--emerald)" stroke-width="1.2" stroke-opacity="0.45"/>' +
      "</g>" +
      "</g>" +
      '<text x="410" y="375" text-anchor="middle" fill="var(--ink)" font-size="13.2" font-weight="700" font-family="' + FONT_MATN + '">آلة التطهير الأصلية: الماء الطهور — خُلِقَ طَهوراً يرفع الأحداث ويزيل النجاسات</text>' +
      "</svg>";

    host.innerHTML = '<div class="mv-root"><div class="mv-stage">' + svg + '<div class="mv-info" aria-live="polite"></div></div></div>';
    bindHotspots(host, INFO, host.querySelector(".mv-info"), "hadath");
  }

  /* ========================================================================
     2. renderSourcesAndWater(host): مصادر المياه السبعة والأوصاف الثلاثة
     ======================================================================== */
  function renderSourcesAndWater(host) {
    if (!host) return;
    injectStyles();
    const p = uniquePrefix("mv-sw");

    const INFO = {
      rain: {
        title: "المطر — النازل من السماء",
        tag: "ماء طهور بالإجماع",
        body: "أصل المياه النازلة من السماء، قال تعالى: ﴿وَيُنَزِّلُ عَلَيْكُمْ مِنَ السَّمَاءِ مَاءً لِيُطَهِّرَكُمْ بِهِ﴾ [الأنفال: ١١]. يرفع الحدث ويزيل الخبث ما بقي على أصل خلقته.",
        meta: "مثال معاصر: مياه الأمطار المجموعة في خزانات نظيفة قبل تغير أوصافها"
      },
      snow: {
        title: "الثلج والبَرَد — صوَر الماء النازل",
        tag: "طهور بدليل السنة",
        body: "ثبتت طهوريتهما بدعاء النبي ﷺ في الاستفتاح: «اللهم اغسل خطاياي بالماء والثلج والبرد» (متفق عليه). يستعملان بعد ذوبانهما أو بالمسح بما يسيل منهما.",
        meta: "القاعدة: ما ذاب منهما ماء مطلق باقٍ على أصل خلقته"
      },
      river: {
        title: "الأنهار والعيون — النابع الجاري",
        tag: "طهور · لا ينجس إلا بالتغير",
        body: "مياه جارية نابعة من الأرض، باقية على أصل خلقتها، ومنها ماء زمزم والينابيع الطبيعية والأنهار. وحكم الجاري ألا ينجس بملاقاة النجاسة إلا إن تغير وصفه.",
        meta: "مثال معاصر: ينابيع العيون العذبة ومياه الأودية الجارية"
      },
      well: {
        title: "الآبار — النابع الجوفي",
        tag: "ماء طهور",
        body: "قال ﷺ في بئر بضاعة: «إن الماء طهور لا ينجسه شيء». ويُعتبَر حجم الماء في البئر؛ فما زاد على القلتين لا ينجس إلا بتغير أحد الأوصاف.",
        meta: "مثال معاصر: الآبار الارتوازية ومياه الآبار الجوفية المحفورة"
      },
      sea: {
        title: "البحار — الماء المالح الطبيعي",
        tag: "طهور رغم الملوحة",
        body: "قال ﷺ عن البحر: «هو الطَّهور ماؤه، الحِلُّ ميتته» (رواه أصحاب السنن). فملوحته الخِلقية لا تسلبه الطهورية لأنها من أصل خلقته.",
        meta: "مثال معاصر: ماء البحر المباشر، وكذا المحلّى بعد التنقية"
      },
      props: {
        title: "الأوصاف الثلاثة للماء (اللون · الطعم · الريح)",
        tag: "معيار التغيّر والنجاسة",
        body: "يبقى الماء طهوراً ما لم يتغير أحد أوصافه الثلاثة: اللون أو الطعم أو الريح. فإذا غيرتها نجاسةٌ صار نجساً بالإجماع قليلاً كان أو كثيراً أو جارياً.",
        meta: "القاعدة: العبرة بالتغيّر في أحد الأوصاف الثلاثة"
      }
    };

    const svg =
      '<svg class="mv-svg" viewBox="0 0 860 440" preserveAspectRatio="xMidYMid meet" role="img" aria-label="مصادر المياه السبعة والأوصاف الثلاثة">' +
      "<defs>" +
      '<linearGradient id="' + p + 'sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--surface-2)"/>' +
      '<stop offset="100%" stop-color="var(--surface)"/>' +
      "</linearGradient>" +
      '<linearGradient id="' + p + 'sea" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--emerald)" stop-opacity="0.34"/>' +
      '<stop offset="100%" stop-color="var(--emerald)" stop-opacity="0.58"/>' +
      "</linearGradient>" +
      '<clipPath id="' + p + 'well-clip"><rect x="358" y="256" width="84" height="72" rx="4"/></clipPath>' +
      '<clipPath id="' + p + 'sea-clip"><rect x="32" y="246" width="248" height="82" rx="8"/></clipPath>' +
      "</defs>" +
      manuscriptFrame(860, 440, "مصادر الماء الطهور السبعة ومعيار أوصافه الثلاثة", "ثلاثة نازلة من السماء · أربعة نابعة من الأرض · ثلاثة أوصاف حاكمة") +
      /* شريط السماء */
      '<rect x="30" y="82" width="800" height="114" rx="10" fill="url(#' + p + 'sky)" stroke="var(--line)" stroke-width="1"/>' +
      /* سحابة المطر */
      '<g class="svg-hot" data-hot="rain" tabindex="0" role="button" aria-label="المطر">' +
      '<rect class="mv-hot-ring" x="572" y="90" width="234" height="98" rx="10" fill="var(--surface)" stroke="var(--line)" stroke-dasharray="4 3"/>' +
      '<path d="M642 128 h96 a18 18 0 0 0 -2 -36 a24 24 0 0 0 -46 -6 a20 20 0 0 0 -36 10 a16 16 0 0 0 -12 32 Z" fill="var(--surface-2)" stroke="var(--emerald)" stroke-width="1.5"/>' +
      '<line class="rain" x1="658" y1="134" x2="653" y2="149" stroke="var(--emerald)" stroke-width="2" stroke-linecap="round"/>' +
      '<line class="rain d2" x1="680" y1="134" x2="675" y2="149" stroke="var(--emerald)" stroke-width="2" stroke-linecap="round"/>' +
      '<line class="rain d3" x1="702" y1="134" x2="697" y2="149" stroke="var(--emerald)" stroke-width="2" stroke-linecap="round"/>' +
      '<line class="rain d4" x1="724" y1="134" x2="719" y2="149" stroke="var(--emerald)" stroke-width="2" stroke-linecap="round"/>' +
      pillBadge(689, 173, "١. المطر", "var(--surface-2)", "var(--emerald)", "var(--emerald)", 11.5, 32) +
      "</g>" +
      /* سحابة الثلج والبرد */
      '<g class="svg-hot" data-hot="snow" tabindex="0" role="button" aria-label="الثلج والبرد">' +
      '<rect class="mv-hot-ring" x="308" y="90" width="244" height="98" rx="10" fill="var(--surface)" stroke="var(--line)" stroke-dasharray="4 3"/>' +
      '<path d="M380 128 h100 a17 17 0 0 0 -2 -34 a23 23 0 0 0 -44 -7 a19 19 0 0 0 -39 9 a16 16 0 0 0 -15 32 Z" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="1.5"/>' +
      '<circle class="rain" cx="400" cy="140" r="3.4" fill="var(--copper)"/>' +
      '<circle class="rain d2" cx="422" cy="138" r="2.8" fill="none" stroke="var(--emerald)" stroke-width="1.5"/>' +
      '<circle class="rain d3" cx="444" cy="141" r="3.5" fill="var(--copper)"/>' +
      '<circle class="rain d4" cx="464" cy="137" r="2.8" fill="none" stroke="var(--emerald)" stroke-width="1.5"/>' +
      pillBadge(430, 173, "٢–٣. الثلج والبَرَد", "var(--surface-2)", "var(--copper)", "var(--ink)", 11.5, 34) +
      "</g>" +
      /* شارة الدليل القرآني */
      '<rect x="44" y="96" width="244" height="86" rx="10" fill="var(--surface)" stroke="var(--copper)" stroke-width="1.2"/>' +
      '<text x="166" y="121" text-anchor="middle" fill="var(--emerald)" font-size="12.5" font-weight="700" font-family="' + FONT_MATN + '">﴿وَيُنَزِّلُ عَلَيْكُمْ مِنَ السَّمَاءِ مَاءً﴾</text>' +
      '<text x="166" y="143" text-anchor="middle" fill="var(--burgundy)" font-size="12" font-weight="700" font-family="' + FONT_MATN + '">«اللهم طهرني بالماء والثلج والبرد»</text>' +
      '<text x="166" y="166" text-anchor="middle" fill="var(--ink-soft)" font-size="10.8" font-family="' + FONT_UI + '">الأنفال: ١١ · متفق عليه</text>' +
      /* شريط الأرض: الأنهار والعيون */
      '<g class="svg-hot" data-hot="river" tabindex="0" role="button" aria-label="الأنهار والعيون">' +
      '<rect class="mv-hot-ring" x="520" y="210" width="310" height="126" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.3"/>' +
      '<polygon points="738,295 782,226 822,295" fill="var(--surface)" stroke="var(--copper)" stroke-width="1.4"/>' +
      '<polygon points="766,251 782,226 798,251 788,247 782,253 774,247" fill="var(--surface-2)" stroke="var(--emerald)" stroke-width="1"/>' +
      '<path d="M748 274 C700 264, 650 296, 540 288" fill="none" stroke="var(--emerald)" stroke-width="12" stroke-opacity="0.22" stroke-linecap="round"/>' +
      '<path class="flow" d="M748 274 C700 264, 650 296, 540 288" fill="none" stroke="var(--emerald)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path class="flow" d="M742 280 C695 270, 646 302, 540 294" fill="none" stroke="var(--copper)" stroke-width="1.4" stroke-linecap="round"/>' +
      '<circle cx="748" cy="274" r="5" fill="var(--emerald)"/>' +
      pillBadge(640, 316, "٤–٥. الأنهار والعيون", "var(--surface)", "var(--emerald)", "var(--emerald)", 11.5, 34) +
      "</g>" +
      /* البئر */
      '<g class="svg-hot" data-hot="well" tabindex="0" role="button" aria-label="الآبار">' +
      '<rect class="mv-hot-ring" x="302" y="210" width="196" height="126" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.3"/>' +
      '<line x1="354" y1="224" x2="354" y2="254" stroke="var(--copper)" stroke-width="3"/>' +
      '<line x1="446" y1="224" x2="446" y2="254" stroke="var(--copper)" stroke-width="3"/>' +
      '<path d="M342 224 h116" stroke="var(--burgundy)" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="400" y1="226" x2="400" y2="274" stroke="var(--ink-soft)" stroke-width="1.5" stroke-dasharray="3 2"/>' +
      '<rect x="358" y="256" width="84" height="72" rx="4" fill="var(--surface)" stroke="var(--copper)" stroke-width="2"/>' +
      '<g clip-path="url(#' + p + 'well-clip)">' +
      '<g class="wave">' +
      '<path d="' + wavePath(358, 84, 286, 5, 334) + '" fill="url(#' + p + 'sea)"/>' +
      '<path d="' + wavePath(358, 84, 286, 5) + '" fill="none" stroke="var(--emerald)" stroke-width="1.6"/>' +
      "</g>" +
      "</g>" +
      '<line x1="358" y1="270" x2="372" y2="270" stroke="var(--line)" stroke-width="1"/>' +
      '<line x1="428" y1="270" x2="442" y2="270" stroke="var(--line)" stroke-width="1"/>' +
      pillBadge(400, 316, "٦. الآبار", "var(--surface)", "var(--copper)", "var(--ink)", 11.5, 32) +
      "</g>" +
      /* البحر */
      '<g class="svg-hot" data-hot="sea" tabindex="0" role="button" aria-label="البحار">' +
      '<rect class="mv-hot-ring" x="30" y="210" width="252" height="126" rx="10" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.3"/>' +
      '<circle cx="90" cy="236" r="11" fill="var(--copper)" fill-opacity="0.32" stroke="var(--copper)" stroke-width="1.2"/>' +
      '<rect x="32" y="246" width="248" height="82" rx="8" fill="var(--surface)" stroke="var(--emerald)" stroke-width="1.2"/>' +
      '<g clip-path="url(#' + p + 'sea-clip)">' +
      '<g class="wave">' +
      '<path d="' + wavePath(32, 248, 268, 7, 332) + '" fill="url(#' + p + 'sea)"/>' +
      '<path d="' + wavePath(32, 248, 268, 7) + '" fill="none" stroke="var(--emerald)" stroke-width="1.8"/>' +
      "</g>" +
      '<g class="wave slow">' +
      '<path d="' + wavePath(32, 248, 286, 5, 332) + '" fill="var(--emerald)" fill-opacity="0.18"/>' +
      "</g>" +
      "</g>" +
      pillBadge(156, 316, "٧. البحار (هو الطهور ماؤه)", "var(--surface)", "var(--emerald)", "var(--emerald)", 11, 30) +
      "</g>" +
      /* شريط الأوصاف الثلاثة */
      '<g class="svg-hot" data-hot="props" tabindex="0" role="button" aria-label="الأوصاف الثلاثة اللون والطعم والريح">' +
      '<rect class="mv-hot-ring" x="30" y="352" width="800" height="62" rx="12" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="1.5"/>' +
      '<text x="720" y="388" text-anchor="middle" fill="var(--burgundy)" font-size="13.5" font-weight="700" font-family="' + FONT_MATN + '">الأوصاف الثلاثة:</text>' +
      /* اللون */
      '<rect x="448" y="363" width="166" height="40" rx="10" fill="var(--surface)" stroke="var(--emerald)" stroke-width="1.2"/>' +
      '<circle cx="592" cy="383" r="9" fill="var(--emerald)" fill-opacity="0.35" stroke="var(--emerald)"/>' +
      '<text x="518" y="388" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">اللَّون</text>' +
      /* الطعم */
      '<rect x="252" y="363" width="166" height="40" rx="10" fill="var(--surface)" stroke="var(--copper)" stroke-width="1.2"/>' +
      '<path d="M396 374 c5 7 7 11 7 14 a7 7 0 1 1 -14 0 c0 -3 2 -7 7 -14 Z" fill="var(--copper)" fill-opacity="0.45" stroke="var(--copper)"/>' +
      '<text x="322" y="388" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">الطَّعم</text>' +
      /* الريح */
      '<rect x="56" y="363" width="166" height="40" rx="10" fill="var(--surface)" stroke="var(--burgundy)" stroke-width="1.2"/>' +
      '<path d="M190 379 h16 a4 4 0 1 0 -4 -4 M186 387 h22 a4 4 0 1 1 -4 4" fill="none" stroke="var(--burgundy)" stroke-width="1.6" stroke-linecap="round"/>' +
      '<text x="122" y="388" text-anchor="middle" fill="var(--ink)" font-size="12.5" font-weight="700" font-family="' + FONT_UI + '">الرِّيح</text>' +
      "</g>" +
      "</svg>";

    host.innerHTML = '<div class="mv-root"><div class="mv-stage">' + svg + '<div class="mv-info" aria-live="polite"></div></div></div>';
    bindHotspots(host, INFO, host.querySelector(".mv-info"), "rain");
  }

  /* ========================================================================
     3. renderAsmaQiyas(host): مساران متدرجان لحديث أسماء والقياس الفقهي
     ======================================================================== */
  function renderAsmaQiyas(host) {
    if (!host) return;
    injectStyles();
    const p = uniquePrefix("mv-aq");

    const STEPS = [
      { key: "a1", track: "asma", num: "١", title: "حُتِّيه", sub: "إزالة الجرم اليابس", tag: "حديث أسماء (١/٣)", body: "الحتّ: حكّ الدم اليابس بظفر أو نحوه لإزالة جرمه قبل الغسل حتى لا يتعسر زواله أو ينتشر.", meta: "متفق عليه من حديث أسماء بنت أبي بكر رضي الله عنهما" },
      { key: "a2", track: "asma", num: "٢", title: "اقرصيه بالماء", sub: "الدلك بأطراف الأصابع مع الماء", tag: "حديث أسماء (٢/٣)", body: "القرص: دلكه بأطراف الأصابع مع الماء ليخرج ما تشربه الثوب من أثر الدم، ولم يذكر النبي ﷺ غير الماء.", meta: "موضع الدلالة: التخصيص بالماء دون غيره من المائعات" },
      { key: "a3", track: "asma", num: "٣", title: "انضحيه ثم صلّي فيه", sub: "صب الماء وتعميم الموضع", tag: "حديث أسماء (٣/٣)", body: "النضح هنا: غسل الموضع بالماء وتتبعه ثم الصلاة فيه، فيدل على كفاية الماء واختصاصه بالتطهير.", meta: "القاعدة: لا يجزئ الخل أو ماء الورد أو الكحول عن الماء" },
      { key: "q1", track: "qiyas", num: "٤", title: "الأصل", sub: "دم الحيض", tag: "أركان القياس (١/٤)", body: "المقيس عليه المنصوص عليه في حديث أسماء رضي الله عنها، حيث نص الشرع على تطهيره بالماء.", meta: "المصطلح الأصولي: المقيس عليه" },
      { key: "q2", track: "qiyas", num: "٥", title: "الفرع", sub: "سائر النجاسات", tag: "أركان القياس (٢/٤)", body: "المقيس غير المنصوص على عينه بلفظ الحديث، كالبول والغائط وسائر الأعيان النجسة.", meta: "المصطلح الأصولي: المقيس" },
      { key: "q3", track: "qiyas", num: "٦", title: "العلة", sub: "النجاسة المانعة من الصلاة", tag: "أركان القياس (٣/٤)", body: "الوصف الجامع بين الأصل والفرع: كون كلٍّ منهما نجاسةً حسيةً يلزم إزالتها لصحة الصلاة.", meta: "الجامع: علة متفق على معناها الشرعي" },
      { key: "q4", track: "qiyas", num: "٧", title: "الحكم", sub: "اختصاص الماء بالتطهير", tag: "أركان القياس (٤/٤)", body: "ثبوت حكم الأصل للفرع: عدم إجزاء المائعات الأخرى عن الماء المطلق في إزالة النجاسة ورفع الحدث.", meta: "متن العمدة (م٢): ولا تحصل الطهارة بمائع غيره" }
    ];

    let revealed = 1;
    let activeIdx = 0;

    function buildSvg(curRevealed, curActive) {
      const nodeBox = function (idx, x, y, w, h, color) {
        const s = STEPS[idx];
        const isRev = idx < curRevealed;
        const isCur = idx === curActive;
        const op = isRev ? "1" : "0.34";
        return (
          '<g class="svg-hot ' + (isCur ? "is-selected" : "") + '" data-hot="' + s.key + '" data-step-idx="' + idx + '" tabindex="0" role="button" aria-label="' + esc(s.title) + '" opacity="' + op + '">' +
          '<rect class="mv-hot-ring" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="11" fill="' + (isCur ? "var(--ok-bg, var(--surface-2))" : "var(--surface-2)") + '" stroke="' + (isCur ? color : "var(--line)") + '" stroke-width="' + (isCur ? "2.6" : "1.5") + '"/>' +
          '<circle cx="' + (x + w - 18) + '" cy="' + (y + 18) + '" r="10" fill="' + color + '" fill-opacity="0.18" stroke="' + color + '" stroke-width="1"/>' +
          '<text x="' + (x + w - 18) + '" y="' + (y + 22) + '" text-anchor="middle" fill="' + color + '" font-size="10.5" font-weight="700" font-family="' + FONT_UI + '">' + s.num + "</text>" +
          '<text x="' + (x + w / 2 - 6) + '" y="' + (y + 30) + '" text-anchor="middle" fill="' + color + '" font-size="13.5" font-weight="700" font-family="' + FONT_MATN + '">' + esc(s.title) + "</text>" +
          '<text x="' + (x + w / 2) + '" y="' + (y + 52) + '" text-anchor="middle" fill="var(--ink-soft)" font-size="10.8" font-family="' + FONT_UI + '">' + esc(s.sub) + "</text>" +
          "</g>"
        );
      };

      const arrowLeft = function (x1, x2, y, active, color) {
        return (
          '<path class="' + (active ? "flow" : "") + '" d="M' + x1 + " " + y + " L" + (x2 + 6) + " " + y + '" stroke="' + color + '" stroke-width="2.2" fill="none" stroke-opacity="' + (active ? "0.95" : "0.3") + '"/>' +
          '<polygon points="' + x2 + "," + y + " " + (x2 + 8) + "," + (y - 5) + " " + (x2 + 8) + "," + (y + 5) + '" fill="' + color + '" fill-opacity="' + (active ? "0.95" : "0.3") + '"/>'
        );
      };

      return (
        '<svg class="mv-svg" viewBox="0 0 860 286" preserveAspectRatio="xMidYMid meet" role="img" aria-label="مخطط حديث أسماء والقياس الفقهي">' +
        "<defs>" +
        '<linearGradient id="' + p + 'band" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0%" stop-color="var(--surface-2)"/><stop offset="100%" stop-color="var(--surface)"/>' +
        "</linearGradient>" +
        "</defs>" +
        manuscriptFrame(860, 286, "الدليل النبوي والقياس الفقهي (المسألة ٢)") +
        /* مسار ١: حديث أسماء */
        pillBadge(738, 86, "المسار ١ · حديث أسماء", "var(--surface)", "var(--burgundy)", "var(--burgundy)", 11, 28) +
        nodeBox(0, 578, 102, 224, 68, "var(--burgundy)") +
        arrowLeft(576, 540, 136, curRevealed > 1, "var(--burgundy)") +
        nodeBox(1, 314, 102, 224, 68, "var(--emerald)") +
        arrowLeft(312, 276, 136, curRevealed > 2, "var(--emerald)") +
        nodeBox(2, 50, 102, 224, 68, "var(--emerald)") +
        /* خط ربط بين المسارين */
        '<path class="' + (curRevealed > 3 ? "flow" : "") + '" d="M426 172 L426 196 L732 196 L732 204" stroke="var(--copper)" stroke-width="1.8" fill="none" stroke-opacity="' + (curRevealed > 3 ? "0.95" : "0.3") + '"/>' +
        rubElHizb(426, 196, 8, "var(--copper)", "var(--surface)") +
        /* مسار ٢: القياس الفقهي */
        pillBadge(138, 86, "لا يجزئ غير الماء", "var(--surface)", "var(--copper)", "var(--ink)", 11, 28) +
        nodeBox(3, 646, 206, 174, 62, "var(--copper)") +
        arrowLeft(644, 618, 237, curRevealed > 4, "var(--copper)") +
        nodeBox(4, 442, 206, 174, 62, "var(--copper)") +
        arrowLeft(440, 414, 237, curRevealed > 5, "var(--emerald)") +
        nodeBox(5, 238, 206, 174, 62, "var(--emerald)") +
        arrowLeft(236, 210, 237, curRevealed > 6, "var(--burgundy)") +
        nodeBox(6, 34, 206, 174, 62, "var(--burgundy)") +
        "</svg>"
      );
    }

    function paint() {
      const s = STEPS[activeIdx];
      const tracksHtml =
        '<div class="mv-tracks">' +
        '<div class="mv-track-card"><div class="mv-track-title">حديث أسماء بنت أبي بكر رضي الله عنهما (التدرج العملي)</div><div class="mv-step-row">' +
        STEPS.slice(0, 3).map(function (st, i) {
          const cls = "mv-step-btn" + (i < revealed ? " revealed" : "") + (i === activeIdx ? " current" : "");
          return '<button type="button" class="' + cls + '" data-card-idx="' + i + '"><span class="mv-step-num">خطوة ' + st.num + '</span><span class="mv-step-lbl">' + esc(st.title) + '</span><span class="mv-step-sub">' + esc(st.sub) + "</span></button>";
        }).join("") +
        "</div></div>" +
        '<div class="mv-track-card"><div class="mv-track-title">أركان القياس الفقهي الأربعة (تعميم الحكم على سائر النجاسات)</div><div class="mv-step-row">' +
        STEPS.slice(3).map(function (st, j) {
          const i = j + 3;
          const cls = "mv-step-btn" + (i < revealed ? " revealed" : "") + (i === activeIdx ? " current" : "");
          return '<button type="button" class="' + cls + '" data-card-idx="' + i + '"><span class="mv-step-num">ركن ' + st.num + '</span><span class="mv-step-lbl">' + esc(st.title) + '</span><span class="mv-step-sub">' + esc(st.sub) + "</span></button>";
        }).join("") +
        "</div></div></div>";

      host.innerHTML =
        '<div class="mv-root"><div class="mv-stage">' +
        '<div class="mv-ctrl-bar">' +
        '<span class="mv-ctrl-lbl">عرض متدرّج: الخطوة ' + (activeIdx + 1) + " من " + STEPS.length + "</span>" +
        '<div class="mv-btn-group">' +
        '<button type="button" class="mv-btn active" data-aq-act="next">التالي</button>' +
        '<button type="button" class="mv-btn copper" data-aq-act="all">عرض الكل</button>' +
        '<button type="button" class="mv-btn" data-aq-act="reset">إعادة</button>' +
        "</div></div>" +
        buildSvg(revealed, activeIdx) +
        tracksHtml +
        '<div class="mv-info" aria-live="polite">' +
        '<div class="mv-info-head"><span class="mv-info-title">' + esc(s.title) + ' — ' + esc(s.sub) + '</span><span class="mv-info-tag">' + esc(s.tag) + "</span></div>" +
        '<div class="mv-info-body">' + esc(s.body) + "</div>" +
        '<div class="mv-info-meta">' + esc(s.meta) + "</div>" +
        "</div></div></div>";

      const nextBtn = host.querySelector('[data-aq-act="next"]');
      const allBtn = host.querySelector('[data-aq-act="all"]');
      const resetBtn = host.querySelector('[data-aq-act="reset"]');
      if (nextBtn) nextBtn.addEventListener("click", function () {
        if (revealed < STEPS.length) {
          revealed += 1;
          activeIdx = revealed - 1;
        } else {
          activeIdx = (activeIdx + 1) % STEPS.length;
        }
        paint();
      });
      if (allBtn) allBtn.addEventListener("click", function () {
        revealed = STEPS.length;
        paint();
      });
      if (resetBtn) resetBtn.addEventListener("click", function () {
        revealed = 1;
        activeIdx = 0;
        paint();
      });

      Array.prototype.slice.call(host.querySelectorAll("[data-card-idx]")).forEach(function (btn) {
        btn.addEventListener("click", function () {
          const i = parseInt(btn.getAttribute("data-card-idx"), 10);
          activeIdx = i;
          if (revealed < i + 1) revealed = i + 1;
          paint();
        });
      });

      Array.prototype.slice.call(host.querySelectorAll(".svg-hot")).forEach(function (node) {
        const idx = parseInt(node.getAttribute("data-step-idx"), 10);
        node.addEventListener("click", function () {
          activeIdx = idx;
          if (revealed < idx + 1) revealed = idx + 1;
          paint();
        });
        node.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            if (e.preventDefault) e.preventDefault();
            activeIdx = idx;
            if (revealed < idx + 1) revealed = idx + 1;
            paint();
          } else if (e.key === "ArrowLeft") {
            if (e.preventDefault) e.preventDefault();
            activeIdx = (idx + 1) % STEPS.length;
            if (revealed < activeIdx + 1) revealed = activeIdx + 1;
            paint();
          } else if (e.key === "ArrowRight") {
            if (e.preventDefault) e.preventDefault();
            activeIdx = (idx - 1 + STEPS.length) % STEPS.length;
            if (revealed < activeIdx + 1) revealed = activeIdx + 1;
            paint();
          }
        });
      });
    }

    paint();
  }

  /* ========================================================================
     4. renderQullatayn(host): القلتان والمجرى الجاري والإناء القليل + محاكي فوري
     ======================================================================== */
  function renderQullatayn(host) {
    if (!host) return;
    injectStyles();
    const p = uniquePrefix("mv-qt");

    const INFO = {
      big: {
        title: "الخزان الكثير (فوق القلتين)",
        tag: "م٣ · ١٦٠–٢٧٠ لتر",
        body: "الماء إذا بلغ قلتين فأكثر لم ينجسه شيء من النجاسات إلا إذا غيّر أحد أوصافه الثلاثة (اللون أو الطعم أو الريح)، لحديث ابن عمر رضي الله عنهما: «إذا بلغ الماء قلتين لم يحمل الخبث».",
        meta: "المقادير الحديثة: نحو ١٦٠ إلى ٢٧٠ لتراً (خلاف يسير في تحرير الرطل الدمشقي والعراقي)"
      },
      threshold: {
        title: "حدّ القلتين (١٠٨ أرطال بالدمشقي)",
        tag: "م٦ · التحرير العددي",
        body: "القلتان ما قارب ١٠٨ أرطال بالدمشقي ≈ ٥٠٠ رطل بالعراقي. ولتنوع تحرير الرطل بين العلماء والمعاصرين يُعبّر عنه بنطاق تقريبي ١٦٠–٢٧٠ لتراً (٨–١٤ قارورة ماء ١٩ لتر).",
        meta: "تنبيه: العدة ذكر «ما قارب» لأن التقريب معتبر في المقادير"
      },
      stream: {
        title: "المجرى الجاري (النهر والجدول)",
        tag: "م٣ · كالكثير",
        body: "الماء الجاري يعامل معاملة الكثير في المذهب؛ فلا ينجس بملاقاة النجاسة ما لم يتغير لونه أو طعمه أو ريحه، لأن قوة الجريان تدفع النجاسة عنه غالباً.",
        meta: "مثال معاصر: قنوات الري الجارية ومياه الأنهار والأودية"
      },
      small: {
        title: "الإناء القليل الراكد (دون القلتين)",
        tag: "م٥ · المذهب",
        body: "في المذهب الحنبلي: ما كان دون القلتين راكداً ينجس بمجرد ملاقاة النجاسة وإن لم يتغير وصفه. وفي الرواية الثانية (مذهب مالك وشيخ الإسلام ابن تيمية): لا ينجس إلا بالتغير.",
        meta: "فائدة: يُستحب التحرز من القليل الراكد خروجاً من الخلاف"
      },
      drop: {
        title: "قطرة النجاسة والتغيّر في الأوصاف",
        tag: "م٤ · إجماع العلماء",
        body: "إذا غيّرت النجاسة لون الماء أو طعمه أو ريحه صار نجساً بالإجماع، سواء أكان قليلاً أم كثيراً أم جارياً. ولا يعود طهوراً إلا بزوال التغيّر بنفسه أو بإضافة طهور.",
        meta: "مناط الإجماع: التغيّر الحسي بأحد الأوصاف الثلاثة"
      }
    };

    let stateKind = "small"; // small | big | stream | near
    let changeKind = "none"; // none | changed

    function getVerdict() {
      if (changeKind === "changed") {
        return {
          cls: "bad",
          label: "نجس بالإجماع — لا يصح التطهير به",
          detail: "تغيّر أحد أوصاف الماء الثلاثة (اللون أو الطعم أو الريح) بالنجاسة يسلبه الطهورية بإجماع العلماء؛ سواء كان قليلاً أم كثيراً أم جارياً."
        };
      }
      if (stateKind === "big") {
        return {
          cls: "ok",
          label: "طهور باقٍ على طهوريته",
          detail: "بلغ القلتين فأكثر ولم يتغير وصفه، فحكمه الطهورية في المذهب (م٣) وفي الرواية الثانية معاً."
        };
      }
      if (stateKind === "stream") {
        return {
          cls: "ok",
          label: "طهور باقٍ على طهوريته (حكم الجاري)",
          detail: "لأنه ماء جارٍ لم يتغير أحد أوصافه الثلاثة بالنجاسة، فـ«لم ينجسه شيء» (م٣)."
        };
      }
      if (stateKind === "near") {
        return {
          cls: "caution",
          label: "منطقة التقريب (١٦٠–٢٧٠ لتر) — يُتحرّز في الحد الفاصل",
          detail: "قول المصنف «ما قارب» يدل على التسامح باليسير. والأحوط في منطقة الخلاف الحسابي اعتباره قليلاً إن كان دون ١٦٠، وكثيراً إن جاوز ٢٧٠."
        };
      }
      return {
        cls: "bad",
        label: "المذهب: نجس بملاقاة النجاسة | الرواية الثانية: طهور ما لم يتغير",
        detail: "لأنه قليل راكد دون القلتين فينجس عند الحنابلة بالملاقاة (م٥). وتختار الرواية الثانية ومذهب مالك وابن تيمية أنه طهور ما لم يتغير وصفه."
      };
    }

    function paint() {
      const v = getVerdict();
      const tint = changeKind === "changed" ? "var(--burgundy)" : stateKind === "small" ? "var(--copper)" : "var(--emerald)";
      const smallColor = changeKind === "changed" || stateKind === "small" ? "var(--burgundy)" : "var(--emerald)";
      const bigColor = changeKind === "changed" ? "var(--burgundy)" : "var(--emerald)";
      const streamColor = changeKind === "changed" ? "var(--burgundy)" : "var(--emerald)";

      const svg =
        '<svg class="mv-svg" viewBox="0 0 880 420" preserveAspectRatio="xMidYMid meet" role="img" aria-label="لوحة القلتين والماء الجاري والقليل الراكد">' +
        "<defs>" +
        '<clipPath id="' + p + 'big-clip"><rect x="598" y="132" width="218" height="196" rx="8"/></clipPath>' +
        '<clipPath id="' + p + 'stream-clip"><rect x="318" y="218" width="242" height="58" rx="6"/></clipPath>' +
        '<clipPath id="' + p + 'small-clip"><rect x="88" y="216" width="152" height="112" rx="10"/></clipPath>' +
        '<linearGradient id="' + p + 'w-ok" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--emerald)" stop-opacity="0.28"/><stop offset="100%" stop-color="var(--emerald)" stop-opacity="0.52"/></linearGradient>' +
        '<linearGradient id="' + p + 'w-bad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--burgundy)" stop-opacity="0.30"/><stop offset="100%" stop-color="var(--burgundy)" stop-opacity="0.55"/></linearGradient>' +
        "</defs>" +
        manuscriptFrame(880, 420, "أحكام الماء باعتبار القلتين والجريان (المسائل ٣–٦)") +
        /* ١. الخزان الكثير */
        '<g class="svg-hot ' + (stateKind === "big" || stateKind === "near" ? "is-selected" : "") + '" data-hot="big" tabindex="0" role="button" aria-label="الخزان الكثير فوق القلتين">' +
        '<rect class="mv-hot-ring" x="580" y="92" width="268" height="266" rx="12" fill="var(--surface-2)" stroke="' + (stateKind === "big" || stateKind === "near" ? bigColor : "var(--line)") + '" stroke-width="' + (stateKind === "big" || stateKind === "near" ? "2.6" : "1.3") + '"/>' +
        pillBadge(714, 114, "كثير (فوق القلتين)", "var(--surface)", bigColor, bigColor, 11.5, 30) +
        '<rect x="598" y="132" width="218" height="196" rx="8" fill="var(--surface)" stroke="var(--copper)" stroke-width="2"/>' +
        '<g clip-path="url(#' + p + 'big-clip)">' +
        '<g class="wave">' +
        '<path d="' + wavePath(598, 218, 168, 6, 332) + '" fill="url(#' + p + (changeKind === "changed" ? "w-bad" : "w-ok") + ')"/>' +
        '<path d="' + wavePath(598, 218, 168, 6) + '" fill="none" stroke="' + bigColor + '" stroke-width="1.8"/>' +
        "</g>" +
        '<g class="wave slow">' +
        '<path d="' + wavePath(598, 218, 208, 4, 332) + '" fill="' + bigColor + '" fill-opacity="0.14"/>' +
        "</g>" +
        "</g>" +
        /* مسطرة التدرج النحاسية */
        '<line x1="826" y1="136" x2="826" y2="324" stroke="var(--copper)" stroke-width="1.4"/>' +
        '<line x1="821" y1="156" x2="831" y2="156" stroke="var(--copper)" stroke-width="1.4"/>' +
        '<line x1="822" y1="176" x2="830" y2="176" stroke="var(--line)" stroke-width="1"/>' +
        '<line x1="821" y1="196" x2="831" y2="196" stroke="var(--copper)" stroke-width="1.4"/>' +
        '<line x1="822" y1="216" x2="830" y2="216" stroke="var(--line)" stroke-width="1"/>' +
        '<line x1="821" y1="236" x2="831" y2="236" stroke="var(--copper)" stroke-width="1.4"/>' +
        '<line x1="822" y1="256" x2="830" y2="256" stroke="var(--line)" stroke-width="1"/>' +
        '<line x1="821" y1="276" x2="831" y2="276" stroke="var(--copper)" stroke-width="1.4"/>' +
        '<line x1="822" y1="296" x2="830" y2="296" stroke="var(--line)" stroke-width="1"/>' +
        '<line x1="821" y1="316" x2="831" y2="316" stroke="var(--copper)" stroke-width="1.4"/>' +
        /* نقوش حجارة الخزان الجانبية */
        '<line x1="598" y1="168" x2="608" y2="168" stroke="var(--copper)" stroke-opacity="0.45" stroke-width="1"/>' +
        '<line x1="598" y1="204" x2="608" y2="204" stroke="var(--copper)" stroke-opacity="0.45" stroke-width="1"/>' +
        '<line x1="598" y1="264" x2="608" y2="264" stroke="var(--copper)" stroke-opacity="0.45" stroke-width="1"/>' +
        '<line x1="598" y1="296" x2="608" y2="296" stroke="var(--copper)" stroke-opacity="0.45" stroke-width="1"/>' +
        '<text x="714" y="346" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-weight="700" font-family="' + FONT_UI + '">١٦٠ – ٢٧٠ لتر تقريباً</text>' +
        "</g>" +
        /* علامة حد القلتين التفاعلية */
        '<g class="svg-hot" data-hot="threshold" tabindex="0" role="button" aria-label="حد القلتين مائة وثمانية أرطال بالدمشقي">' +
        '<line x1="598" y1="226" x2="816" y2="226" stroke="var(--copper)" stroke-width="2" stroke-dasharray="6 4"/>' +
        pillBadge(707, 226, "حدّ القلتين", "var(--surface)", "var(--copper)", "var(--ink)", 10.5, 28) +
        "</g>" +
        /* ٢. المجرى الجاري */
        '<g class="svg-hot ' + (stateKind === "stream" ? "is-selected" : "") + '" data-hot="stream" tabindex="0" role="button" aria-label="المجرى الجاري">' +
        '<rect class="mv-hot-ring" x="304" y="92" width="266" height="266" rx="12" fill="var(--surface-2)" stroke="' + (stateKind === "stream" ? streamColor : "var(--line)") + '" stroke-width="' + (stateKind === "stream" ? "2.6" : "1.3") + '"/>' +
        pillBadge(437, 114, "مجرى جارٍ", "var(--surface)", streamColor, streamColor, 11.5, 34) +
        /* قناة حجرية */
        '<rect x="318" y="218" width="242" height="58" rx="6" fill="var(--surface)" stroke="var(--copper)" stroke-width="1.8"/>' +
        '<g clip-path="url(#' + p + 'stream-clip)">' +
        '<g class="wave">' +
        '<path d="' + wavePath(318, 242, 238, 5, 282) + '" fill="url(#' + p + (changeKind === "changed" ? "w-bad" : "w-ok") + ')"/>' +
        '<path d="' + wavePath(318, 242, 238, 5) + '" fill="none" stroke="' + streamColor + '" stroke-width="1.6"/>' +
        "</g>" +
        "</g>" +
        '<path class="flow" d="M548 254 L330 254" stroke="' + streamColor + '" stroke-width="2.2" fill="none"/>' +
        '<path class="flow" d="M548 266 L330 266" stroke="var(--copper)" stroke-width="1.4" fill="none"/>' +
        '<polygon points="326,254 338,248 338,260" fill="' + streamColor + '"/>' +
        '<text x="437" y="182" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">قوة الجريان تدفع النجاسة</text>' +
        '<text x="437" y="302" text-anchor="middle" fill="var(--ink-soft)" font-size="11.2" font-family="' + FONT_UI + '">يعامل معاملة الكثير</text>' +
        '<text x="437" y="346" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-weight="700" font-family="' + FONT_UI + '">لا ينجس إلا بتغيّر وصف</text>' +
        "</g>" +
        /* ٣. الإناء القليل الراكد */
        '<g class="svg-hot ' + (stateKind === "small" ? "is-selected" : "") + '" data-hot="small" tabindex="0" role="button" aria-label="الإناء القليل الراكد دون القلتين">' +
        '<rect class="mv-hot-ring" x="32" y="92" width="262" height="266" rx="12" fill="var(--surface-2)" stroke="' + (stateKind === "small" ? smallColor : "var(--line)") + '" stroke-width="' + (stateKind === "small" ? "2.6" : "1.3") + '"/>' +
        pillBadge(163, 114, "قليل راكد (دون القلتين)", "var(--surface)", smallColor, smallColor, 11, 28) +
        '<rect x="88" y="216" width="152" height="112" rx="10" fill="var(--surface)" stroke="var(--copper)" stroke-width="2"/>' +
        '<g clip-path="url(#' + p + 'small-clip)">' +
        '<g class="wave slow">' +
        '<path d="' + wavePath(88, 152, 254, 4, 332) + '" fill="url(#' + p + (changeKind === "changed" || stateKind === "small" ? "w-bad" : "w-ok") + ')"/>' +
        '<path d="' + wavePath(88, 152, 254, 4) + '" fill="none" stroke="' + smallColor + '" stroke-width="1.6"/>' +
        "</g>" +
        "</g>" +
        /* مسطرة معايرة الإناء الصغير */
        '<line x1="76" y1="226" x2="76" y2="318" stroke="var(--copper)" stroke-width="1.2"/>' +
        '<line x1="72" y1="240" x2="80" y2="240" stroke="var(--copper)" stroke-width="1.2"/>' +
        '<line x1="72" y1="266" x2="80" y2="266" stroke="var(--copper)" stroke-width="1.2"/>' +
        '<line x1="72" y1="292" x2="80" y2="292" stroke="var(--copper)" stroke-width="1.2"/>' +
        '<line x1="72" y1="314" x2="80" y2="314" stroke="var(--copper)" stroke-width="1.2"/>' +
        /* حلقات تموج أثر القطرة */
        '<ellipse cx="164" cy="254" rx="16" ry="3.5" fill="none" stroke="var(--burgundy)" stroke-width="1.1" stroke-opacity="0.7"/>' +
        '<ellipse cx="164" cy="254" rx="30" ry="6" fill="none" stroke="var(--burgundy)" stroke-width="0.9" stroke-opacity="0.45"/>' +
        '<text x="163" y="346" text-anchor="middle" fill="var(--ink-soft)" font-size="11" font-weight="700" font-family="' + FONT_UI + '">م٥: ينجس بالملاقاة على المذهب</text>' +
        "</g>" +
        /* قطرة نجاسة متحركة */
        '<g class="svg-hot" data-hot="drop" tabindex="0" role="button" aria-label="قطرة نجاسة وأثر التغير">' +
        '<rect class="mv-hot-ring" x="130" y="138" width="68" height="66" rx="10" fill="var(--surface)" stroke="var(--burgundy)" stroke-dasharray="3 3" stroke-width="1.2"/>' +
        '<path class="rain" d="M164 152 c6 8 9 13 9 17 a9 9 0 1 1 -18 0 c0 -4 3 -9 9 -17 Z" fill="var(--burgundy)" fill-opacity="0.82"/>' +
        '<text x="164" y="198" text-anchor="middle" fill="var(--burgundy)" font-size="10.2" font-weight="700" font-family="' + FONT_UI + '">قطرة نجاسة</text>' +
        "</g>" +
        /* شريط المقياس السفلي */
        '<rect x="32" y="368" width="816" height="32" rx="16" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="1.2"/>' +
        '<text x="440" y="389" text-anchor="middle" fill="' + tint + '" font-size="12" font-weight="700" font-family="' + FONT_UI + '">م٦: ١٠٨ أرطال بالدمشقي ≈ ٥٠٠ رطل بالعراقي ≈ ١٦٠–٢٧٠ لتر (قرابة ٨–١٤ قارورة ماء ١٩ لتر)</text>' +
        "</svg>";

      const stateBtns = [
        ["small", "قليل راكد"],
        ["big", "كثير"],
        ["stream", "جارٍ"],
        ["near", "مقارب للقلتين"]
      ].map(function (it) {
        return '<button type="button" class="mv-btn ' + (stateKind === it[0] ? "active" : "") + '" data-qt-state="' + it[0] + '">' + it[1] + "</button>";
      }).join("");

      const changeBtns = [
        ["none", "بلا تغيّر"],
        ["changed", "تغيّر وصف"]
      ].map(function (it) {
        return '<button type="button" class="mv-btn ' + (it[0] === "changed" ? "warn " : "") + (changeKind === it[0] ? "active" : "") + '" data-qt-chg="' + it[0] + '">' + it[1] + "</button>";
      }).join("");

      host.innerHTML =
        '<div class="mv-root"><div class="mv-stage">' +
        '<div class="mv-ctrl-bar">' +
        '<div class="mv-btn-group"><span class="mv-ctrl-lbl">حالة الماء:</span>' + stateBtns + "</div>" +
        '<div class="mv-btn-group"><span class="mv-ctrl-lbl">الأثر:</span>' + changeBtns + "</div>" +
        "</div>" +
        svg +
        '<div class="mv-verdict ' + v.cls + '"><strong>الحكم الفوري:</strong> ' + esc(v.label) + '<div style="margin-top:3px;font-size:12.5px;color:var(--ink-soft)">' + esc(v.detail) + "</div></div>" +
        '<div class="mv-info" aria-live="polite"></div>' +
        "</div></div>";

      Array.prototype.slice.call(host.querySelectorAll("[data-qt-state]")).forEach(function (b) {
        b.addEventListener("click", function () { stateKind = b.getAttribute("data-qt-state"); paint(); });
      });
      Array.prototype.slice.call(host.querySelectorAll("[data-qt-chg]")).forEach(function (b) {
        b.addEventListener("click", function () { changeKind = b.getAttribute("data-qt-chg"); paint(); });
      });
      bindHotspots(host, INFO, host.querySelector(".mv-info"), stateKind === "stream" ? "stream" : stateKind === "big" ? "big" : stateKind === "near" ? "threshold" : "small");
    }

    paint();
  }

  /* ========================================================================
     5. renderSalb(host): الأواني الأربعة لسلب الطهورية (المسألة ٧)
     ======================================================================== */
  function renderSalb(host) {
    if (!host) return;
    injectStyles();
    const p = uniquePrefix("mv-sb");

    const INFO = {
      cook: {
        title: "١. الطبخ بما ليس بطهور",
        tag: "سلب الطهورية",
        body: "إذا طُبخ في الماء شيء ليس بطهور (كالحمص أو اللحم أو الشاي والزعفران) فتغيّر به سُلب طهوريته وصار طاهراً في نفسه غير مطهّر لغيره.",
        meta: "تنبيه: أما ما يُقصد به إصلاح الماء كالكلور اليسير للتعقيم فلا يسلبه الطهورية ما بقي اسمه ماءً مطلقاً"
      },
      mix: {
        title: "٢. المخالطة الغالبة على الاسم",
        tag: "سلب الطهورية",
        body: "كل طاهر خالط الماء فغلب على اسمه حتى لم يعد يُطلق عليه «ماء مطلقاً» (كالحبر أو الصابون المركز أو ماء الورد الغالب) يصير طاهراً غير مطهّر.",
        meta: "الضابط: بقاء الاسم المطلق أو زواله"
      },
      used: {
        title: "٣. المستعمل في رفع حدث",
        tag: "طاهر غير مطهّر (المذهب)",
        body: "الماء القليل المنفصل عن أعضاء المتوضئ أو المغتسل في رفع حدث: في المذهب الحنبلي طاهر غير مطهّر لغيره، لئلا يُرفع الحدث مرتين بماء واحد.",
        meta: "الرواية الثانية: يبقى طهوراً لأن النبي ﷺ توضأ من فضل ميمونة رضي الله عنها"
      },
      treated: {
        title: "٤. المياه المحلاة والمعالجة ثلاثياً",
        tag: "نازلة معاصرة",
        body: "المياه المحلاة من البحر طهور بلا إشكال. أما المعالجة ثلاثياً فتأخذ حكم الماء الطهور إذا نُقيت تنقية تامة وزال تغيّر اللون والطعم والريح؛ مع مراعاة التحرز الصحي.",
        meta: "قرار هيئة كبار العلماء: يرجع الحكم إلى زوال التغيّر بالأوصاف الثلاثة"
      }
    };

    const niche = function (x, y, w, h, key, title, badge, color, inner) {
      return (
        '<g class="svg-hot" data-hot="' + key + '" tabindex="0" role="button" aria-label="' + esc(title) + '">' +
        '<path class="mv-hot-ring" d="M' + x + " " + (y + h) + " L" + x + " " + (y + 38) + " Q" + (x + w / 2) + " " + (y - 6) + " " + (x + w) + " " + (y + 38) + " L" + (x + w) + " " + (y + h) + ' Z" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
        '<path d="M' + (x + 8) + " " + (y + h - 8) + " L" + (x + 8) + " " + (y + 42) + " Q" + (x + w / 2) + " " + (y + 6) + " " + (x + w - 8) + " " + (y + 42) + " L" + (x + w - 8) + " " + (y + h - 8) + ' Z" fill="var(--surface)" stroke="var(--copper)" stroke-width="0.9" stroke-opacity="0.6"/>' +
        inner +
        '<text x="' + (x + w / 2) + '" y="' + (y + h - 42) + '" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700" font-family="' + FONT_UI + '">' + esc(title) + "</text>" +
        pillBadge(x + w / 2, y + h - 22, badge, "var(--surface-2)", color, color, 10.2, 26) +
        "</g>"
      );
    };

    const svg =
      '<svg class="mv-svg" viewBox="0 0 880 390" preserveAspectRatio="xMidYMid meet" role="img" aria-label="الأواني الأربعة لسلب الطهورية">' +
      "<defs>" +
      '<clipPath id="' + p + 'v1-clip"><rect x="698" y="176" width="110" height="82" rx="14"/></clipPath>' +
      '<clipPath id="' + p + 'v2-clip"><rect x="488" y="176" width="110" height="82" rx="12"/></clipPath>' +
      '<clipPath id="' + p + 'v3-clip"><rect x="278" y="206" width="110" height="52" rx="10"/></clipPath>' +
      '<clipPath id="' + p + 'v4-clip"><rect x="68" y="182" width="110" height="76" rx="8"/></clipPath>' +
      "</defs>" +
      manuscriptFrame(880, 390, "محاريب الأواني: ما يسلب الماء طهوريته (المسألة ٧)", "مقارنة بين السوالب الثلاثة والنازلة المعاصرة للمياه المحلاة والمعالجة") +
      /* ١. الطبخ */
      niche(656, 92, 194, 272, "cook", "الطبخ بغير الطهور", "طاهر غير مطهر", "var(--copper)",
        '<path class="flow" d="M735 162 q-4 -14 0 -24 M753 160 q4 -14 0 -24 M771 162 q-4 -14 0 -24" fill="none" stroke="var(--copper)" stroke-width="1.6"/>' +
        '<rect x="698" y="176" width="110" height="82" rx="14" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="2"/>' +
        '<g clip-path="url(#' + p + 'v1-clip)"><g class="wave"><path d="' + wavePath(698, 110, 210, 5, 264) + '" fill="var(--copper)" fill-opacity="0.38"/><path d="' + wavePath(698, 110, 210, 5) + '" fill="none" stroke="var(--copper)" stroke-width="1.6"/></g></g>' +
        '<path d="M726 274 q4 -11 8 0 q4 -13 10 0 q4 -10 8 0" fill="none" stroke="var(--burgundy)" stroke-width="2" stroke-linecap="round"/>'
      ) +
      /* ٢. المخالطة الغالبة */
      niche(446, 92, 194, 272, "mix", "المخالطة الغالبة", "طاهر غير مطهر", "var(--burgundy)",
        '<line class="flow" x1="543" y1="130" x2="543" y2="206" stroke="var(--burgundy)" stroke-width="3"/>' +
        '<rect x="488" y="176" width="110" height="82" rx="12" fill="var(--surface-2)" stroke="var(--burgundy)" stroke-width="2"/>' +
        '<g clip-path="url(#' + p + 'v2-clip)"><g class="wave"><path d="' + wavePath(488, 110, 206, 6, 264) + '" fill="var(--burgundy)" fill-opacity="0.34"/><path d="' + wavePath(488, 110, 206, 6) + '" fill="none" stroke="var(--burgundy)" stroke-width="1.6"/></g></g>' +
        '<circle cx="526" cy="232" r="5" fill="var(--burgundy)" fill-opacity="0.45"/><circle cx="556" cy="242" r="4" fill="var(--burgundy)" fill-opacity="0.5"/>'
      ) +
      /* ٣. المستعمل */
      niche(236, 92, 194, 272, "used", "المستعمل في رفع حدث", "خلاف · المذهب: طاهر", "var(--copper)",
        '<path d="M312 142 h32 l12 20 h-32 Z" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="1.8"/>' +
        '<path class="flow" d="M324 162 C314 182, 326 196, 333 216" fill="none" stroke="var(--emerald)" stroke-width="2.4"/>' +
        '<rect x="278" y="206" width="110" height="52" rx="10" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="2"/>' +
        '<g clip-path="url(#' + p + 'v3-clip)"><g class="wave slow"><path d="' + wavePath(278, 110, 224, 4, 262) + '" fill="var(--copper)" fill-opacity="0.28"/><path d="' + wavePath(278, 110, 224, 4) + '" fill="none" stroke="var(--copper)" stroke-width="1.4"/></g></g>'
      ) +
      /* ٤. المحلاة والمعالجة */
      niche(26, 92, 194, 272, "treated", "المحلاة والمعالجة ثلاثياً", "طهور بزوال الأوصاف", "var(--emerald)",
        '<rect x="68" y="138" width="28" height="36" rx="4" fill="var(--surface-2)" stroke="var(--emerald)" stroke-width="1.4"/>' +
        '<rect x="109" y="138" width="28" height="36" rx="4" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="1.4"/>' +
        '<rect x="150" y="138" width="28" height="36" rx="4" fill="var(--surface-2)" stroke="var(--emerald)" stroke-width="1.4"/>' +
        '<path class="flow" d="M82 174 v14 M123 174 v14 M164 174 v14" fill="none" stroke="var(--emerald)" stroke-width="2"/>' +
        '<rect x="68" y="182" width="110" height="76" rx="8" fill="var(--surface-2)" stroke="var(--emerald)" stroke-width="2"/>' +
        '<g clip-path="url(#' + p + 'v4-clip)"><g class="wave"><path d="' + wavePath(68, 110, 206, 5, 264) + '" fill="var(--emerald)" fill-opacity="0.30"/><path d="' + wavePath(68, 110, 206, 5) + '" fill="none" stroke="var(--emerald)" stroke-width="1.6"/></g></g>'
      ) +
      "</svg>";

    host.innerHTML = '<div class="mv-root"><div class="mv-stage">' + svg + '<div class="mv-info" aria-live="polite"></div></div></div>';
    bindHotspots(host, INFO, host.querySelector(".mv-info"), "cook");
  }

  /* ========================================================================
     6. renderDoubtMatrix(host): مصفوفة الشك والاشتباه + حاسبة الثياب (نجس + ١)
     ======================================================================== */
  function renderDoubtMatrix(host) {
    if (!host) return;
    injectStyles();
    const p = uniquePrefix("mv-dm");

    const INFO = {
      m8: {
        title: "م٨: الشك في الطهارة والبناء على اليقين",
        tag: "قاعدة فقهية كبرى",
        body: "إذا شك في طهارة الماء أو الثوب أو البقعة ونجاستها، بنى على اليقين السابق؛ لأن «اليقين لا يزول بالشك» والأصل الطهارة حتى يُعلم خلافها.",
        meta: "متن العمدة: وإذا شك في طهارة الماء أو غيره ونجاسته بنى على اليقين"
      },
      m9: {
        title: "م٩: خفاء موضع النجاسة",
        tag: "تحصيل اليقين",
        body: "إن علم وجود النجاسة في ثوب أو مكان وخفي موضعها، غسل ما يتيقن به غسلها (وإن اضطر لغسل الثوب كله غسله).",
        meta: "العلة: لا تبرأ الذمة من اليقين إلا بيقين مثله"
      },
      m10: {
        title: "م١٠: اشتباه طهور بنجس",
        tag: "يتركهما ويتيمم",
        body: "إذا اشتبه ماء طهور بماء نجس ولم يجد غيرهما، لا يتحرى على المذهب بل يتركهما ويتيمم؛ لأن أحدهما نجس يقيناً.",
        meta: "وفي رواية أخرى وقول جماعة: يتحرى إن غلب على ظنه أحدهما"
      },
      m11: {
        title: "م١١: اشتباه طهور بطاهر غير مطهّر",
        tag: "يتوضأ من كل واحد",
        body: "إذا اشتبه ماء طهور بطاهر (كماء مستعمل أو مخالط غير نجس) توضأ من كل واحدٍ منهما وضوءاً كاملاً؛ لئلا يضيع الطهور، وتصح صلاته بيقين.",
        meta: "الفرق عن م١٠: لا نجاسة هنا فلا يتيمم"
      },
      m12: {
        title: "م١٢: اشتباه الثياب الطاهرة بالنجسة",
        tag: "نجس + ١ صلوات",
        body: "في المذهب الحنبلي: يصلي في كل ثوب صلاةً بعدد النجس ويزيد صلاةً واحدةً (نجس + ١) ليوقن أن إحدى صلواته وقعت في ثوب طاهر. وتجيز رواية أخرى التحري.",
        meta: "استعمل حاسبة الثياب أدناه لتجربة العدد وتوزيع الصلوات"
      }
    };

    let totalGarments = 4;
    let impureCount = 1;

    function paint() {
      if (impureCount >= totalGarments) impureCount = totalGarments - 1;
      if (impureCount < 1) impureCount = 1;
      const requiredPrayers = impureCount + 1;

      const card = function (x, y, w, h, key, num, title, rule, color, icon) {
        return (
          '<g class="svg-hot" data-hot="' + key + '" tabindex="0" role="button" aria-label="' + esc(num + " " + title) + '">' +
          '<rect class="mv-hot-ring" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.4"/>' +
          '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="6" rx="3" fill="' + color + '" fill-opacity="0.78"/>' +
          pillBadge(x + w / 2, y + 26, num, "var(--surface)", color, color, 10.5, 24) +
          icon +
          '<text x="' + (x + w / 2) + '" y="' + (y + 112) + '" text-anchor="middle" fill="var(--ink)" font-size="11.6" font-weight="700" font-family="' + FONT_UI + '">' + esc(title) + "</text>" +
          '<text x="' + (x + w / 2) + '" y="' + (y + 132) + '" text-anchor="middle" fill="' + color + '" font-size="10.8" font-weight="700" font-family="' + FONT_UI + '">' + esc(rule) + "</text>" +
          "</g>"
        );
      };

      /* رسم صف الثياب داخل SVG للحاسبة */
      const rackGap = 16;
      const gW = 68;
      const totalRowW = totalGarments * gW + (totalGarments - 1) * rackGap;
      const startX = (880 - totalRowW) / 2;
      let garmentSvg = "";
      for (let i = 0; i < totalGarments; i++) {
        const gx = startX + i * (gW + rackGap);
        const prayed = i < requiredPrayers;
        const gColor = prayed ? "var(--emerald)" : "var(--ink-soft)";
        const gFill = prayed ? "var(--ok-bg, var(--surface))" : "var(--surface)";
        garmentSvg +=
          '<g transform="translate(' + gx + ',270)">' +
          '<path d="M34 2 a3.5 3.5 0 0 1 0 7" fill="none" stroke="var(--copper)" stroke-width="1.3"/>' +
          '<path d="M18 14 l8 -6 h16 l8 6 l12 14 l-10 8 l-6 -8 v40 h-28 v-40 l-6 8 l-10 -8 Z" fill="' + gFill + '" stroke="' + gColor + '" stroke-width="1.8"/>' +
          '<circle cx="34" cy="61" r="2.2" fill="' + gColor + '" fill-opacity="0.5"/>' +
          '<text x="34" y="45" text-anchor="middle" fill="' + gColor + '" font-size="12" font-weight="700" font-family="' + FONT_UI + '">' + (i + 1) + "</text>" +
          '<text x="34" y="84" text-anchor="middle" fill="' + (prayed ? "var(--emerald)" : "var(--ink-soft)") + '" font-size="10.5" font-weight="700" font-family="' + FONT_UI + '">' + (prayed ? "صلاة ✓" : "مستغنى") + "</text>" +
          "</g>";
      }

      const svg =
        '<svg class="mv-svg" viewBox="0 0 880 390" preserveAspectRatio="xMidYMid meet" role="img" aria-label="مصفوفة الشك والاشتباه وحاسبة الثياب">' +
        "<defs>" +
        '<linearGradient id="' + p + 'hdr" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="var(--surface-2)"/><stop offset="100%" stop-color="var(--surface)"/></linearGradient>' +
        "</defs>" +
        manuscriptFrame(880, 390, "مصفوفة الشك والاشتباه وحاسبة الثياب (المسائل ٨–١٢)") +
        /* نجوم فاصلة زخرفية بين بطاقات المسائل */
        rubElHizb(696, 162, 6, "var(--copper)", "var(--surface)") +
        rubElHizb(528, 162, 6, "var(--copper)", "var(--surface)") +
        rubElHizb(360, 162, 6, "var(--copper)", "var(--surface)") +
        rubElHizb(192, 162, 6, "var(--copper)", "var(--surface)") +
        /* 5 بطاقات المسائل 8–12 */
        card(704, 88, 152, 148, "m8", "م٨", "الشك", "البناء على اليقين", "var(--emerald)",
          '<circle cx="780" cy="144" r="3" fill="var(--emerald)"/>' +
          '<path d="M780 147 v31 M756 156 h48 M756 156 l-6 14 h12 Z M804 156 l-6 14 h12 Z M768 178 h24" fill="none" stroke="var(--emerald)" stroke-width="1.6"/>' +
          '<circle cx="756" cy="172" r="2" fill="var(--copper)"/><circle cx="804" cy="172" r="2" fill="var(--copper)"/>'
        ) +
        card(536, 88, 152, 148, "m9", "م٩", "خفاء الموضع", "غسل ما يتيقن به", "var(--copper)",
          '<rect x="594" y="144" width="36" height="36" rx="4" fill="var(--surface)" stroke="var(--copper)" stroke-width="1.5"/>' +
          '<line x1="612" y1="144" x2="612" y2="180" stroke="var(--copper)" stroke-dasharray="3 2"/><line x1="594" y1="162" x2="630" y2="162" stroke="var(--copper)" stroke-dasharray="3 2"/>'
        ) +
        card(368, 88, 152, 148, "m10", "م١٠", "طهور بنجس", "يتركهما ويتيمم", "var(--burgundy)",
          '<rect x="410" y="148" width="22" height="30" rx="4" fill="var(--surface)" stroke="var(--emerald)" stroke-width="1.4"/>' +
          '<rect x="456" y="148" width="22" height="30" rx="4" fill="var(--surface)" stroke="var(--burgundy)" stroke-width="1.4"/>' +
          '<text x="444" y="168" text-anchor="middle" fill="var(--burgundy)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">?</text>'
        ) +
        card(200, 88, 152, 148, "m11", "م١١", "طهور بطاهر", "يتوضأ من كل واحد", "var(--emerald)",
          '<rect x="242" y="148" width="22" height="30" rx="4" fill="var(--surface)" stroke="var(--emerald)" stroke-width="1.4"/>' +
          '<rect x="288" y="148" width="22" height="30" rx="4" fill="var(--surface)" stroke="var(--copper)" stroke-width="1.4"/>' +
          '<text x="276" y="168" text-anchor="middle" fill="var(--emerald)" font-size="13" font-weight="700" font-family="' + FONT_UI + '">+</text>'
        ) +
        card(32, 88, 152, 148, "m12", "م١٢", "اشتباه الثياب", "عدد النجس + ١", "var(--copper)",
          '<path d="M90 154 l6 -6 h24 l6 6 l8 9 l-7 5 l-4 -5 v20 h-26 v-20 l-4 5 l-7 -5 Z" fill="var(--surface)" stroke="var(--copper)" stroke-width="1.5"/>'
        ) +
        /* لوحة حاسبة الثياب السفلية */
        '<rect x="32" y="248" width="824" height="122" rx="12" fill="var(--surface-2)" stroke="var(--copper)" stroke-width="1.3"/>' +
        '<text x="440" y="266" text-anchor="middle" fill="var(--burgundy)" font-size="12" font-weight="700" font-family="' + FONT_MATN + '">معاينة حية لمسألة اشتباه الثياب: صلاة بعدد النجس + ١ = ' + requiredPrayers + " صلوات</text>" +
        '<line x1="80" y1="276" x2="800" y2="276" stroke="var(--copper)" stroke-width="1.6" stroke-dasharray="6 4"/>' +
        garmentSvg +
        "</svg>";

      host.innerHTML =
        '<div class="mv-root"><div class="mv-stage">' +
        svg +
        '<div class="mv-calc-grid">' +
        '<div class="mv-calc-box"><strong>إجمالي الثياب:</strong>' +
        '<span class="mv-stepper"><button type="button" data-dm-t="-1" aria-label="إنقاص الثياب">−</button><output>' + totalGarments + '</output><button type="button" data-dm-t="1" aria-label="زيادة الثياب">+</button></span>' +
        ' <input class="mv-range" type="range" min="2" max="6" value="' + totalGarments + '" data-dm-tr aria-label="إجمالي الثياب"/></div>' +
        '<div class="mv-calc-box"><strong>عدد النجس منها:</strong>' +
        '<span class="mv-stepper"><button type="button" data-dm-n="-1" aria-label="إنقاص النجس">−</button><output>' + impureCount + '</output><button type="button" data-dm-n="1" aria-label="زيادة النجس">+</button></span>' +
        ' <input class="mv-range" type="range" min="1" max="' + Math.max(1, totalGarments - 1) + '" value="' + impureCount + '" data-dm-nr aria-label="عدد النجس"/></div>' +
        '<div class="mv-calc-box" style="border-right:4px solid var(--emerald)"><strong>الصلوات المطلوبة (المذهب): ' + requiredPrayers + " صلوات</strong>" +
        '<div style="font-size:12px;color:var(--ink-soft)">المعادلة: ' + impureCount + " (نجس) + ١ = " + requiredPrayers + " صلاة. <em>مقابل التحري:</em> صلاة واحدة فيما يغلب على الظن طهارته عند الجمهور وابن تيمية.</div></div>" +
        "</div>" +
        '<div class="mv-info" aria-live="polite"></div>' +
        "</div></div>";

      const clamp = function (val, lo, hi) { return Math.max(lo, Math.min(hi, val)); };
      Array.prototype.slice.call(host.querySelectorAll("[data-dm-t]")).forEach(function (b) {
        b.addEventListener("click", function () {
          totalGarments = clamp(totalGarments + parseInt(b.getAttribute("data-dm-t"), 10), 2, 6);
          if (impureCount >= totalGarments) impureCount = totalGarments - 1;
          paint();
        });
      });
      Array.prototype.slice.call(host.querySelectorAll("[data-dm-n]")).forEach(function (b) {
        b.addEventListener("click", function () {
          impureCount = clamp(impureCount + parseInt(b.getAttribute("data-dm-n"), 10), 1, Math.max(1, totalGarments - 1));
          paint();
        });
      });
      const tr = host.querySelector("[data-dm-tr]");
      if (tr) tr.addEventListener("input", function () {
        totalGarments = clamp(parseInt(tr.value, 10) || 2, 2, 6);
        if (impureCount >= totalGarments) impureCount = totalGarments - 1;
        paint();
      });
      const nr = host.querySelector("[data-dm-nr]");
      if (nr) nr.addEventListener("input", function () {
        impureCount = clamp(parseInt(nr.value, 10) || 1, 1, Math.max(1, totalGarments - 1));
        paint();
      });

      bindHotspots(host, INFO, host.querySelector(".mv-info"), "m12");
    }

    paint();
  }

  global.ManuscriptVisuals = {
    renderPurityTree: renderPurityTree,
    renderSourcesAndWater: renderSourcesAndWater,
    renderAsmaQiyas: renderAsmaQiyas,
    renderQullatayn: renderQullatayn,
    renderSalb: renderSalb,
    renderDoubtMatrix: renderDoubtMatrix
  };
})(typeof window !== "undefined" ? window : globalThis);
