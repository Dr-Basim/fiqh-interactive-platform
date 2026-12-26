/* ==========================================================================
   Unified Classroom & Study Engine (v21.0)
   يشغّل الصفحات الثلاث الرسمية:
     - صفحة العرض الصفي (presenter.html): ٩ محطات ١٠٠vh، تبادل فوري بين اللوحة وهامش الدرس والشرح، رادار الفهم المغلوط
     - صفحة التفاعل الصفي (student.html): تفاعلات فقط بلا أي تشتيت، يدعم ?code=XXXX و ?demo=1
     - الصفحة الدراسية الشاملة (study.html): عرض قراءة ١٠٠٪ بلا أعمدة محجوزة + درج فهرس الدرس + درج/ورقة هامش الدرس والشرح
   يقرأ النصوص الحرفية حصراً من window.ACTIVE_LESSON_DATA || window.LESSON_01_DATA
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.ACTIVE_LESSON_DATA || window.LESSON_01_DATA;
  const pageType = (document.body && document.body.dataset && document.body.dataset.page) || "";
  const ROOT_PREFIX = (document.body && document.body.dataset && document.body.dataset.root) || "../../../../../../";
  const LESSON_ID = (function () {
    try {
      const sp = new URLSearchParams((typeof location !== "undefined" && location.search) || "");
      return (sp.get("lesson") || (DATA && DATA._lessonId) || "lesson-01").trim() || "lesson-01";
    } catch {
      return "lesson-01";
    }
  })();
  const COURSE_ID = (function () {
    try {
      const sp = new URLSearchParams((typeof location !== "undefined" && location.search) || "");
      return (sp.get("course") || (DATA && DATA._courseId) || "islm-124").trim() || "islm-124";
    } catch {
      return "islm-124";
    }
  })();
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  }[c]));

  const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const toAr = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

  // Liquid SVG icons faithfully ported from original app.js ICON map
  const _liqGlass = (fill, extra = "") => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 10h36l-4 46a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".55"/><path d="M16.6 26h30.8l-2.6 30a2.5 2.5 0 0 1-2.5 2.3H21.7a2.5 2.5 0 0 1-2.5-2.3z" fill="${fill}"/>${extra}</svg>`;
  const _liqBottle = (fill, cap = "#4056E3", extra = "") => `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="26" y="4" width="12" height="7" rx="2" fill="${cap}"/><path d="M24 11h16v6l5 6v33a4 4 0 0 1-4 4H23a4 4 0 0 1-4-4V23l5-6z" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".55"/><path d="M21.5 30h21v26a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2z" fill="${fill}"/>${extra}</svg>`;
  const LIQUID_ICONS = {
    rain: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#B9C6F5"><circle cx="22" cy="24" r="10"/><circle cx="34" cy="18" r="13"/><circle cx="45" cy="25" r="9"/><rect x="14" y="24" width="40" height="11" rx="5.5"/></g><g stroke="#00AEDA" stroke-width="3" stroke-linecap="round"><line x1="22" y1="42" x2="19" y2="52"/><line x1="33" y1="42" x2="30" y2="54"/><line x1="44" y1="42" x2="41" y2="52"/></g></svg>`,
    sea: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="46" cy="16" r="8" fill="#FFC94D"/><path d="M4 36q7-5 14 0t14 0 14 0 14 0v22H4z" fill="#1E7FD6"/><path d="M4 46q7-5 14 0t14 0 14 0 14 0" stroke="#9BE7FF" stroke-width="2.5" fill="none"/></svg>`,
    tap: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 18h26a8 8 0 0 1 8 8v6h-8v-4H10z" fill="#7C86A8"/><rect x="18" y="10" width="10" height="8" rx="2" fill="#4056E3"/><path d="M40 38c0 0-5 7-5 10a5 5 0 0 0 10 0c0-3-5-10-5-10z" fill="#00AEDA"/></svg>`,
    snow: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#00AEDA" stroke-width="3.5" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="56"/><line x1="11" y1="20" x2="53" y2="44"/><line x1="11" y1="44" x2="53" y2="20"/><path d="M26 12l6 5 6-5M26 52l6-5 6 5" fill="none"/></g></svg>`,
    zamzam: _liqBottle("#7FD8F2", "#0A8E6E"),
    rose: _liqBottle("#F7A8C4", "#C2185B", `<circle cx="32" cy="43" r="6" fill="#C2185B"/>`),
    sanitizer: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M28 4h14v4H34v6h-6z" fill="#4056E3"/><rect x="26" y="14" width="12" height="6" fill="#4056E3"/><rect x="18" y="20" width="28" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".55"/><rect x="20.5" y="30" width="23" height="27.5" rx="4" fill="#BDEBFF"/><path d="M28 42h8M32 38v8" stroke="#4056E3" stroke-width="3" stroke-linecap="round"/></svg>`,
    juice: _liqGlass("#FFA726", `<circle cx="44" cy="14" r="8" fill="#FB8C00" stroke="#fff" stroke-width="2"/>`),
    tea: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24h36v14a16 16 0 0 1-16 16h-4a16 16 0 0 1-16-16z" fill="#9C5B2E"/><path d="M46 28h4a6 6 0 0 1 0 12h-5" fill="none" stroke="#9C5B2E" stroke-width="4"/><path d="M20 8q4 5 0 10M30 6q4 5 0 10" stroke="#B4B8DA" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
    vinegar: _liqBottle("#E8D9A0", "#8A6D1F"),
    milk: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4h24v8l6 10v34a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V22l6-10z" fill="#FFFFFF" stroke="#7C86A8" stroke-width="2.5"/><path d="M14 30h36v12H14z" fill="#4056E3"/></svg>`,
    solvent: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="14" width="32" height="46" rx="5" fill="#E5E7F0" stroke="#7C86A8" stroke-width="2.5"/><rect x="26" y="6" width="12" height="8" rx="2" fill="#C2312F"/><path d="M24 34h16l-8 14z" fill="#FFB300" stroke="#8A4B0F" stroke-width="1.5"/></svg>`
  };
  LIQUID_ICONS.desal = LIQUID_ICONS.tap;
  LIQUID_ICONS.alcohol = LIQUID_ICONS.sanitizer;
  const renderLiquidIcon = (id) => LIQUID_ICONS[id] || "";

  function withDirTransition(dir, fn) {
    if (typeof document.startViewTransition === "function") {
      try {
        document.startViewTransition({ update: fn, types: [dir || "forward"] });
        return;
      } catch {
        try {
          document.startViewTransition(fn);
          return;
        } catch {}
      }
    }
    fn();
  }

  function toast(msg) {
    const el = document.getElementById("msToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  // Theme switcher (light-dark())
  const themeBtn = document.getElementById("btnTheme");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const meta = document.querySelector('meta[name="color-scheme"]');
      const next = meta && meta.content === "dark" ? "light" : "dark";
      if (meta) meta.content = next;
      try { localStorage.setItem("fiqh01:ms-color-scheme", next); } catch {}
    });
  }

  // Hybrid Palette Switcher (taibah default <-> heritage)
  function getCurrentPalette() {
    const attr = document.documentElement && document.documentElement.dataset && document.documentElement.dataset.palette;
    return attr === "heritage" ? "heritage" : "taibah";
  }

  function isLocalModeUrl() {
    try {
      return typeof location !== "undefined" && location.search && new URLSearchParams(location.search).get("mode") === "local";
    } catch { return false; }
  }

  function syncPaletteLinks(pal) {
    const palBtn = document.getElementById("btnPalette");
    if (palBtn) {
      palBtn.textContent = pal === "taibah" ? "الألوان التراثية" : "ألوان جامعة طيبة";
      palBtn.setAttribute("aria-pressed", String(pal === "taibah"));
    }
    const modeSuffix = isLocalModeUrl() ? "&mode=local" : "";
    const palSuffix = pal === "heritage" ? "&palette=heritage" : "&palette=taibah";
    const courseSuffix = COURSE_ID !== "islm-124" ? `&course=${encodeURIComponent(COURSE_ID)}` : "";
    const lessonSuffix = LESSON_ID !== "lesson-01" ? `&lesson=${encodeURIComponent(LESSON_ID)}` : "";
    const prevStudent = document.getElementById("btnPreviewStudent");
    if (prevStudent) prevStudent.setAttribute("href", `./student.html?demo=1${palSuffix}${courseSuffix}${lessonSuffix}${modeSuffix}`);
    const navPresenter = document.getElementById("btnNavPresenter");
    if (navPresenter) {
      const pq = [];
      pq.push(`palette=${pal}`);
      if (COURSE_ID !== "islm-124") pq.push(`course=${encodeURIComponent(COURSE_ID)}`);
      if (LESSON_ID !== "lesson-01") pq.push(`lesson=${encodeURIComponent(LESSON_ID)}`);
      if (isLocalModeUrl()) pq.push("mode=local");
      navPresenter.setAttribute("href", `./presenter.html${pq.length ? `?${pq.join("&")}` : ""}`);
    }
    const navStudent = document.getElementById("btnNavStudent");
    if (navStudent) navStudent.setAttribute("href", `./student.html?demo=1${palSuffix}${courseSuffix}${lessonSuffix}${modeSuffix}`);
  }

  function applyPalette(pal, persist = true) {
    const next = pal === "heritage" ? "heritage" : "taibah";
    if (document.documentElement && document.documentElement.dataset) {
      document.documentElement.dataset.palette = next;
    }
    if (persist) {
      try { localStorage.setItem("fiqh01:ms-palette", next); } catch {}
    }
    syncPaletteLinks(next);
  }

  let onPaletteChange = null;
  const paletteBtn = document.getElementById("btnPalette");
  syncPaletteLinks(getCurrentPalette());
  if (paletteBtn) {
    paletteBtn.addEventListener("click", () => {
      const next = getCurrentPalette() === "taibah" ? "heritage" : "taibah";
      applyPalette(next, true);
      toast(next === "taibah" ? "تم التبديل إلى ألوان جامعة طيبة" : "تم التبديل إلى الألوان التراثية");
      if (typeof onPaletteChange === "function") onPaletteChange(next);
    });
  }

  // Safe FiqhCore compatibility helpers (works with real fiqh-core.js and test mocks)
  async function toggleSessionLock() {
    if (typeof FiqhCore === "undefined") return false;
    if (typeof FiqhCore.toggleLock === "function") {
      await FiqhCore.toggleLock();
      return Boolean(FiqhCore.getState().isLocked);
    }
    const nextLock = !FiqhCore.getState().isLocked;
    if (typeof FiqhCore.setLockAndReveal === "function") {
      await FiqhCore.setLockAndReveal(nextLock, nextLock);
    }
    return nextLock;
  }

  async function startNewRoom(code) {
    if (typeof FiqhCore === "undefined") return;
    if (typeof FiqhCore.initInstructorSession === "function") {
      await FiqhCore.initInstructorSession(code, LESSON_ID);
    } else if (typeof FiqhCore.startSession === "function") {
      await FiqhCore.startSession(code, LESSON_ID, []);
    }
  }

  // Safe StudioVisuals mount helper (live parameterized SVGs styled with Manuscript palette)
  function mountVisual(host, methodName, captionFallback, visualOpts) {
    if (!host) return false;
    const sv = window.StudioVisuals;
    if (sv && typeof sv[methodName] === "function") {
      host.innerHTML = "";
      if (visualOpts !== undefined) {
        sv[methodName](host, visualOpts);
      } else {
        sv[methodName](host);
      }
      host.scrollTop = 0;
      return true;
    }
    host.innerHTML = `<div style="padding:1.25rem;text-align:center;font-size:0.8rem;color:var(--ink-muted)">${esc(captionFallback || "اللوحة البصرية قيد التحميل...")}</div>`;
    return false;
  }

  function openVisualZoom(title, methodName, visualOpts) {
    const dlg = document.getElementById("visualZoomDialog");
    const ttl = document.getElementById("zoomDlgTitle");
    const host = document.getElementById("visualZoomHost");
    if (!dlg || !host) return false;
    if (ttl) ttl.textContent = title || "معاينة مكبّرة للرسم التفاعلي";
    const optsCopy = visualOpts && typeof visualOpts === "object"
      ? Object.assign({}, visualOpts, { embedded: false })
      : undefined;
    mountVisual(host, methodName, title, optsCopy);
    if (typeof dlg.showModal === "function") {
      try { dlg.showModal(); } catch {}
    } else {
      dlg.open = true;
    }
    return true;
  }

  function buildPlateMarkup(plateNum, title, hostId, zoomBtnId) {
    return `
      <figure class="ms-figure-plate" style="margin:0;height:100%">
        <figcaption class="ms-figure-meta">
          <span><span class="ms-figure-num">${esc(plateNum)}</span> · ${esc(title)}</span>
          ${zoomBtnId ? `<button type="button" class="rail-zoom-btn" id="${esc(zoomBtnId)}" title="تكبير الرسم لملء الشاشة">تكبير ⛶</button>` : ""}
        </figcaption>
        <div class="ms-figure-host" id="${esc(hostId)}"></div>
      </figure>`;
  }

  // Structured Rich Gloss rendering
  function renderRichGlossBody(n) {
    if (!n) return "";
    if (!n.lead && !Array.isArray(n.points)) {
      return `<div class="gloss-lead">${esc(n.body || "")}</div>`;
    }
    const lead = n.lead ? `<div class="gloss-lead">${esc(n.lead)}</div>` : "";
    const pts = Array.isArray(n.points) && n.points.length
      ? `<div class="gloss-list">${n.points.map((pt) =>
          `<div class="gloss-item tone-${esc(pt.tone || "royal")}"><span class="gloss-item-lbl">${esc(pt.label)}</span><div>${esc(pt.text)}</div></div>`
        ).join("")}</div>`
      : "";
    const exLabel = n.exampleLabel || "مثال وتطبيق";
    const ex = n.example ? `<div class="gloss-example"><strong>${esc(exLabel)}:</strong> ${esc(n.example)}</div>` : "";
    const src = n.source ? `<div class="gloss-src">المصدر المعتمد: ${esc(n.source)}</div>` : "";
    return `${lead}${pts}${ex}${src}`;
  }

  // Student-facing pedagogical goals (preserves official CLO codes without raw academic phrasing)
  function renderStudentOutcomes(clos, introLine, compact = false) {
    const list = Array.isArray(clos) ? clos : [];
    const knowledge = list.filter((c) => c.domain === "المعرفة والفهم");
    const skills = list.filter((c) => c.domain === "المهارات");
    const others = list.filter((c) => c.domain !== "المعرفة والفهم" && c.domain !== "المهارات");
    const renderRows = (items) => items.map((c) => `
      <div class="cover-clo-row">
        <span class="cover-clo-code tabular">${esc(c.code)}</span>
        <span class="cover-clo-body">${c.studentLabel ? `<strong>${esc(c.studentLabel)}:</strong> ` : ""}${esc(c.studentText || c.text)}</span>
      </div>`).join("");

    return `
      <div class="ms-outcomes-box ${compact ? "is-compact" : ""}">
        <div class="ms-outcomes-head">ماذا ستتقن بنهاية هذا الدرس؟</div>
        <p class="ms-outcomes-lead">${esc(introLine || "يُتوقع منك عند نهاية هذا الدرس أن تكون قادراً على تحقيق ما يلي:")}</p>
        ${knowledge.length ? `<div class="ms-outcomes-group-lbl">أولاً: المعارف والمفاهيم</div><div class="cover-clo-list">${renderRows(knowledge)}</div>` : ""}
        ${skills.length ? `<div class="ms-outcomes-group-lbl">ثانياً: المهارات التطبيقية</div><div class="cover-clo-list">${renderRows(skills)}</div>` : ""}
        ${others.length ? `<div class="ms-outcomes-group-lbl">أهداف إضافية</div><div class="cover-clo-list">${renderRows(others)}</div>` : ""}
      </div>`;
  }

  function renderIntroPillarsMarkup(intro) {
    if (!intro) return "";
    return `
      <div class="ms-intro-tag">${esc(intro.tag || "")}</div>
      <div class="ms-pillars-grid">
        ${(intro.pillars || []).map((pl) => `
          <div class="ms-pillar-card">
            <h4>${esc(pl.title)}</h4>
            <p>${esc(pl.body)}</p>
          </div>`).join("")}
      </div>
      ${intro.ref ? `<div class="ms-intro-ref">${esc(intro.ref)}</div>` : ""}`;
  }

  function renderIntroTermsMarkup(intro) {
    if (!intro) return "";
    return `
      <div class="ms-intro-tag">${esc(intro.tag || "")}</div>
      ${intro.purityDef ? `<div class="ms-intro-def"><strong>تعريف الطهارة:</strong> ${esc(intro.purityDef)}</div>` : ""}
      <div class="ms-terms-list">
        ${(intro.terms || []).map((t) => `
          <div class="ms-term-row">
            <strong>${esc(t.term)}</strong>
            <span>${esc(t.def)}</span>
          </div>`).join("")}
      </div>
      ${intro.ref ? `<div class="ms-intro-ref">${esc(intro.ref)}</div>` : ""}`;
  }

  // Verbatim Matn + Sharh with Analytical Lens & Dotted Gloss Triggers
  function renderSharhMarkup(mid, lens = "all") {
    const m = DATA.text.masail[mid];
    if (!m) return "";
    const sharhHtml = (m.sharh || []).map((par) => {
      if (!Array.isArray(par)) return `<p>${esc(par)}</p>`;
      return `<p>` + par.map(([type, text, noteId]) => {
        const mapped = type === "usul" ? "key" : type;
        const cls = [mapped !== "txt" ? `seg-${mapped}` : "", noteId ? "has-note" : ""].filter(Boolean).join(" ");
        const attrs = noteId
          ? ` tabindex="0" role="button" data-mid="${esc(mid)}" data-note="${esc(noteId)}" aria-label="عرض هامش الدرس والشرح"`
          : "";
        return cls ? `<span class="${cls}"${attrs}>${esc(text)}</span>` : esc(text);
      }).join("") + `</p>`;
    }).join("");

    return `
      <div class="ms-matn">
        <span class="ms-matn-tag">متن العمدة · مسألة ${esc(m.num)} — ${esc(m.title)}</span>
        <div class="ms-matn-text">(${esc(m.num)}) ${esc(m.matn)}</div>
      </div>
      <div class="ms-sharh" data-lens="${esc(lens)}">
        <div class="ms-sharh-tools">
          <strong>شرح العدة (ص${esc(m.page || "—")}) — نص حرفي ١٠٠٪</strong>
          <div class="ms-lens-group" role="group" aria-label="عدسة التحليل">
            ${[["all", "كل الدلالات"], ["dalil", "الأدلة"], ["usul", "الضوابط"], ["plain", "مجرد"]].map(([id, lbl]) =>
              `<button type="button" class="ms-lens-btn ${lens === id ? "active" : ""}" data-lens="${id}">${lbl}</button>`
            ).join("")}
          </div>
        </div>
        <div class="ms-sharh-body">${sharhHtml}</div>
      </div>`;
  }

  function renderLedgerSummary(mid) {
    const sum = DATA.masalaSummaries[mid];
    if (!sum) return "";
    return `
      <div class="ms-ledger">
        <div class="ms-ledger-col"><span class="ms-ledger-lbl">الحكم الفقهي</span>${esc(sum.hukm)}</div>
        <div class="ms-ledger-col"><span class="ms-ledger-lbl">الدليل</span>${esc(sum.dalil)}</div>
        <div class="ms-ledger-col"><span class="ms-ledger-lbl">الضابط</span>${esc(sum.dabit)}</div>
      </div>`;
  }

  // Misconception Radar helper
  function renderRadarBox(titleText, showAns, topWrong, hintText) {
    if (!showAns) {
      return `
        <div class="ms-radar neutral">
          <div class="ms-radar-title"><span>رادار الفهم المغلوط</span><span>مخفي حتى الكشف</span></div>
          <div>يُفعَّل تلقائياً عند قفل الإجابات وكشف الصواب لرصد أكثر الأخطاء شيوعاً في القاعة.</div>
        </div>`;
    }
    if (!topWrong || topWrong.count === 0) {
      return `
        <div class="ms-radar neutral">
          <div class="ms-radar-title"><span>رادار الفهم المغلوط</span><span>٠ أخطاء</span></div>
          <div>لا توجد إجابات خاطئة مرصودة في هذه الجولة حتى الآن.</div>
        </div>`;
    }
    return `
      <div class="ms-radar">
        <div class="ms-radar-title">
          <span>رادار الفهم المغلوط</span>
          <span class="tabular">${toAr(topWrong.pct)}٪ (${toAr(topWrong.count)} مشاركة)</span>
        </div>
        <div><strong>${esc(titleText || "الأكثر شيوعاً من الخطأ")}:</strong> «${esc(topWrong.label)}»${hintText ? ` — ${esc(hintText)}` : ""}</div>
      </div>`;
  }

  function bindGlossAndLens(container, onNoteSelect, onLensChange) {
    if (!container) return;
    container.querySelectorAll("[data-note]").forEach((sp) => {
      const open = () => {
        const mid = sp.dataset.mid;
        const nid = sp.dataset.note;
        const n = DATA.text.masail[mid] && DATA.text.masail[mid].notes && DATA.text.masail[mid].notes[nid];
        if (!n) return;
        document.querySelectorAll("[data-note].active-note").forEach((x) => x.classList.remove("active-note"));
        sp.classList.add("active-note");
        if (onNoteSelect) onNoteSelect(n, mid, nid);
      };
      sp.addEventListener("click", open);
      sp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    container.querySelectorAll(".ms-lens-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const nextLens = b.dataset.lens;
        const sh = container.querySelector(".ms-sharh");
        if (sh) sh.dataset.lens = nextLens;
        container.querySelectorAll(".ms-lens-btn").forEach((x) => x.classList.toggle("active", x === b));
        if (onLensChange) onLensChange(nextLens);
      });
    });
  }

  /* ========================================================================
     ١. وضع البروجكتر (Strict 100vh Zero-Scroll Stage — ٩ أوراق)
     ======================================================================== */
  if (pageType === "presenter") {
    const FOLIOS = [
      { id: "folio-0", station: 0 }, // الغلاف + أهداف الطالب + التمهيد + renderPuritySimulator/renderPurityTree
      { id: "folio-1", station: 1 }, // التهيئة القبلية
      { id: "folio-2", station: 2 }, // م١ + renderSourcesAndWater
      { id: "folio-3", station: 2 }, // م٢ + renderAsmaQiyas
      { id: "folio-4", station: 3 }, // مختبر السوائل بمحورين
      { id: "folio-5", station: 4 }, // م٣–م٧ (4 لم٣–م٦، 6 لم٧) + renderQullatayn/renderSalb
      { id: "folio-6", station: 5 }, // تطبيقات القلتين (٤ حالات)
      { id: "folio-7", station: 7 }, // م٨–م١٢ + تطبيق حي (8) + renderDoubtMatrix
      { id: "folio-8", station: 9 }  // التقويم الختامي + المتميزون
    ];

    let activeFolio = 0;
    let activeLens = "all";
    let f0Tab = "overview"; // "overview" | "ibadah" | "terms"
    let f5Mid = "3";
    let f7Mode = "8"; // "8","9","10","11","12","cases"
    let spotlightOn = false;

    // Remember left-rail active tab per folio ("visual" | "gloss")
    const railTabState = { f2: "visual", f3: "visual", f5: "visual", f7: "visual" };

    function getJoinUrl(code) {
      const base = new URL("./student.html", window.location.href);
      const lanOrigin = (typeof FiqhCore !== "undefined" && typeof FiqhCore.getLanOrigin === "function")
        ? FiqhCore.getLanOrigin()
        : null;
      if (lanOrigin && (base.hostname === "127.0.0.1" || base.hostname === "localhost" || base.hostname === "::1")) {
        try {
          const lanBase = new URL(lanOrigin);
          base.protocol = lanBase.protocol;
          base.hostname = lanBase.hostname;
          base.port = lanBase.port;
        } catch {}
      }
      base.searchParams.set("code", code);
      if (COURSE_ID !== "islm-124") base.searchParams.set("course", COURSE_ID);
      if (LESSON_ID !== "lesson-01") base.searchParams.set("lesson", LESSON_ID);
      if (getCurrentPalette() === "taibah") {
        base.searchParams.set("palette", "taibah");
      } else {
        base.searchParams.set("palette", "heritage");
      }
      if (isLocalModeUrl()) {
        base.searchParams.set("mode", "local");
      }
      return base.toString();
    }

    function getRemoteUrl(code, remoteToken) {
      const relRemote = `${ROOT_PREFIX}app/remote.html`;
      const base = new URL(relRemote, window.location.href);
      const lanOrigin = (typeof FiqhCore !== "undefined" && typeof FiqhCore.getLanOrigin === "function")
        ? FiqhCore.getLanOrigin()
        : null;
      if (lanOrigin && (base.hostname === "127.0.0.1" || base.hostname === "localhost" || base.hostname === "::1")) {
        try {
          const lanBase = new URL(lanOrigin);
          base.protocol = lanBase.protocol;
          base.hostname = lanBase.hostname;
          base.port = lanBase.port;
        } catch {}
      }
      base.searchParams.set("code", code);
      if (remoteToken) base.searchParams.set("rt", remoteToken);
      if (LESSON_ID !== "lesson-01") base.searchParams.set("lesson", LESSON_ID);
      if (isLocalModeUrl()) base.searchParams.set("mode", "local");
      return base.toString();
    }

    function updateLiveStatusUI(modeKind, text, needsAuth) {
      const badge = document.getElementById("btnLiveBadge");
      const dot = document.getElementById("hudLiveDot");
      const qrBox = document.getElementById("qrSyncStatus");
      const qrText = document.getElementById("qrSyncText");
      const authBtn = document.getElementById("btnOpenAuthFromQR");

      if (badge) badge.classList.toggle("is-warn", Boolean(needsAuth));
      if (dot) {
        dot.classList.toggle("is-warn", Boolean(needsAuth));
        dot.classList.toggle("is-local", modeKind === "local");
      }
      if (qrBox) {
        qrBox.classList.toggle("is-ok", modeKind === "connected");
        qrBox.classList.toggle("is-warn", Boolean(needsAuth));
      }
      if (qrText && text) qrText.textContent = text;
      if (authBtn) authBtn.hidden = !needsAuth;
    }

    function renderQR(code) {
      const codeEl = document.getElementById("qrCodeText");
      const urlEl = document.getElementById("qrUrlText");
      const inRoom = document.getElementById("inRoomCode");
      const dash = document.getElementById("lnkDashboard");
      const box = document.getElementById("qrBox");
      const url = getJoinUrl(code);
      if (codeEl) codeEl.textContent = code;
      if (urlEl) urlEl.textContent = url;
      if (inRoom && !inRoom.value) inRoom.value = code;
      if (dash) dash.setAttribute("href", `${ROOT_PREFIX}dashboard.html?code=${encodeURIComponent(code)}`);
      if (box && typeof window.qrcode === "function") {
        const qr = window.qrcode(0, "M");
        qr.addData(url);
        qr.make();
        box.innerHTML = qr.createSvgTag(5, 2);
      }

      // Remote Control QR for Instructor Phone
      const rBox = document.getElementById("remoteQrBox");
      const rUrlEl = document.getElementById("remoteUrlText");
      const rLink = document.getElementById("lnkOpenRemote");
      const rToken = (typeof FiqhCore !== "undefined" && typeof FiqhCore.getRemoteToken === "function")
        ? FiqhCore.getRemoteToken()
        : "";
      const rUrl = getRemoteUrl(code, rToken);
      if (rUrlEl) rUrlEl.textContent = rUrl;
      if (rLink) rLink.setAttribute("href", rUrl);
      if (rBox && typeof window.qrcode === "function") {
        const rqr = window.qrcode(0, "M");
        rqr.addData(rUrl);
        rqr.make();
        rBox.innerHTML = rqr.createSvgTag(5, 2);
      }
    }

    onPaletteChange = () => {
      if (typeof FiqhCore !== "undefined") {
        try { renderQR(FiqhCore.getState().sessionCode); } catch {}
      }
    };

    // Build dual-tab left rail: [اللوحة البصرية المتحركة] | [هامش التحقيق والحاشية] + زر تكبير ⛶
    function renderToggleableRail(railKey, railId, opts) {
      const rail = document.getElementById(railId);
      if (!rail) return;
      const mode = railTabState[railKey] || "visual";
      const sum = DATA.masalaSummaries[opts.mid];
      const hostId = `${railId}SvgHost`;
      const zoomBtnId = `${railId}ZoomBtn`;

      rail.innerHTML = `
        <div class="rail-switch" role="tablist" aria-label="تبديل اللوحة وهامش الدرس والشرح">
          <button type="button" class="rail-switch-btn" role="tab" data-rail-tab="gloss" aria-selected="${mode === "gloss"}">هامش الدرس والشرح</button>
          <button type="button" class="rail-switch-btn" role="tab" data-rail-tab="visual" aria-selected="${mode === "visual"}">${esc(opts.visualTabLabel)}</button>
          <button type="button" class="rail-zoom-btn" id="${esc(zoomBtnId)}" title="تكبير الرسم لملء الشاشة">تكبير ⛶</button>
        </div>
        <div class="rail-panel ${mode === "gloss" ? "is-active" : ""}" data-rail-panel="gloss">
          <div id="${railId}GlossBody">
            <div class="marginalia-head">
              <strong>هامش الدرس والشرح (م${esc(DATA.text.masail[opts.mid].num)})</strong>
              <span class="ms-stamp">اضغط عبارة منقّطة</span>
            </div>
            <p style="font-size:0.84rem;color:var(--ink-soft);line-height:1.65;margin-bottom:0.65rem">اختر أي لفظ منقّط في شرح العدة بالعمود الأيمن ليتحوّل هذا الهامش تلقائياً إلى شرحه اللغوي والأصولي وفائدته الموثّقة.</p>
          </div>
          ${sum && sum.enrich ? `
            <div class="ms-rail-enrich" id="${railId}EnrichBox">
              <details class="ms-acc" open>
                <summary>إثراء مقارن: ${esc(sum.enrichTitle || "فائدة فقهية")}</summary>
                <div class="ms-acc-body">${esc(sum.enrich)}</div>
              </details>
            </div>` : ""}
        </div>
        <div class="rail-panel ${mode === "visual" ? "is-active" : ""}" data-rail-panel="visual">
          ${buildPlateMarkup(opts.plateNum, opts.plateTitle, hostId)}
        </div>`;

      mountVisual(document.getElementById(hostId), opts.visualMethod, opts.plateTitle, opts.visualOpts);
      const zBtn = document.getElementById(zoomBtnId);
      if (zBtn) {
        zBtn.addEventListener("click", () => {
          openVisualZoom(opts.plateTitle, opts.visualMethod, opts.visualOpts);
        });
      }
      rail.scrollTop = 0;
      rail.querySelectorAll(".rail-panel").forEach((p) => { p.scrollTop = 0; });

      rail.querySelectorAll("[data-rail-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          setRailTab(railKey, railId, btn.dataset.railTab);
        });
      });
    }

    function setRailTab(railKey, railId, tab) {
      railTabState[railKey] = tab;
      const rail = document.getElementById(railId);
      if (!rail) return;
      rail.querySelectorAll("[data-rail-tab]").forEach((btn) => {
        btn.setAttribute("aria-selected", String(btn.dataset.railTab === tab));
      });
      rail.querySelectorAll("[data-rail-panel]").forEach((panel) => {
        const active = panel.dataset.railPanel === tab;
        panel.classList.toggle("is-active", active);
        if (active) panel.scrollTop = 0;
      });
    }

    function showNoteInRail(railKey, railId, note) {
      setRailTab(railKey, railId, "gloss");
      const glossBody = document.getElementById(`${railId}GlossBody`);
      if (glossBody) {
        glossBody.innerHTML = `
          <div class="gloss-head">
            <strong>${esc(note.title)}</strong>
            <span class="ms-stamp">${esc(note.kind || "حاشية")}</span>
          </div>
          ${renderRichGlossBody(note)}`;
      }
    }

    function renderMasalaSpread(railKey, leafId, railId, mid, plateOpts) {
      const leaf = document.getElementById(leafId);
      if (!leaf) return;
      const sum = DATA.masalaSummaries[mid];
      const enrichChip = sum && sum.enrich
        ? `<button type="button" class="ms-enrich-chip" data-open-enrich="${esc(railId)}"><span>✦ إثراء مقارن: ${esc(sum.enrichTitle || "فائدة فقهية")}</span><span>عرض في الهامش ←</span></button>`
        : "";
      leaf.innerHTML = `${renderSharhMarkup(mid, activeLens)}${renderLedgerSummary(mid)}${enrichChip}`;
      renderToggleableRail(railKey, railId, {
        mid,
        visualTabLabel: plateOpts.tabLabel,
        plateNum: plateOpts.plateNum,
        plateTitle: plateOpts.plateTitle,
        visualMethod: plateOpts.method,
        visualOpts: plateOpts.opts
      });
      const chipBtn = leaf.querySelector("[data-open-enrich]");
      if (chipBtn) {
        chipBtn.addEventListener("click", () => {
          setRailTab(railKey, railId, "gloss");
          const eBox = document.getElementById(`${railId}EnrichBox`);
          if (eBox) {
            const det = eBox.querySelector("details");
            if (det) det.open = true;
            if (eBox.classList) {
              eBox.classList.add("is-flash");
              clearTimeout(eBox._flashT);
              eBox._flashT = setTimeout(() => eBox.classList.remove("is-flash"), 1400);
            }
            if (typeof eBox.scrollIntoView === "function") {
              eBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
          }
        });
      }
      bindGlossAndLens(
        leaf,
        (note) => showNoteInRail(railKey, railId, note),
        (l) => { activeLens = l; }
      );
    }

    // Live Cases Panel (used in Folio 6 & Folio 7 cases mode)
    function renderLiveCasesPanel(railId, cases, st, titleHeading) {
      const rail = document.getElementById(railId);
      if (!rail) return;
      const showAns = Boolean(st.isLocked || st.revealAnswer);
      const allResp = Object.values(st.responses || {});
      const ids = cases.map((c) => c.id);
      const relevant = allResp.filter((r) => ids.includes(r.activity_id));
      const participants = new Set(relevant.map((r) => r.student_id)).size;

      // Misconception radar across all 4 cases
      let topWrong = null;
      cases.forEach((c, ci) => {
        const resp = relevant.filter((r) => r.activity_id === c.id);
        c.o.forEach((opt, oi) => {
          if (oi === c.a) return;
          const cnt = resp.filter((r) => r.payload === oi).length;
          if (cnt > 0 && (!topWrong || cnt > topWrong.count)) {
            topWrong = {
              count: cnt,
              pct: Math.round((cnt / Math.max(1, resp.length)) * 100),
              label: `ح${toAr(ci + 1)}: ${opt}`
            };
          }
        });
      });

      rail.innerHTML = `
        <div class="marginalia-head">
          <strong>${esc(titleHeading || "نتائج التصويت الحي")}</strong>
          <span class="ms-stamp tabular">${toAr(participants)} مشارك</span>
        </div>
        <div class="rail-scroll">
          ${cases.map((c, ci) => {
            const resp = relevant.filter((r) => r.activity_id === c.id);
            const total = Math.max(1, resp.length);
            const right = resp.filter((r) => r.payload === c.a).length;
            const pct = resp.length ? Math.round((right / total) * 100) : 0;
            return `
              <div class="ms-case-item">
                <div style="font-size:0.78rem;font-weight:700;margin-bottom:0.28rem">${toAr(ci + 1)}) ${esc(c.title)}</div>
                <div class="live-bar-lbl">
                  <span>المجيبون: ${toAr(resp.length)}</span>
                  <span>${showAns ? `الصواب: ${toAr(pct)}٪` : "بانتظار الكشف"}</span>
                </div>
                <div class="live-bar-track">
                  <div class="live-bar-fill ${showAns ? "ok" : ""}" style="width:${showAns ? pct : Math.min(100, resp.length * 14)}%"></div>
                </div>
                ${showAns ? `<div style="font-size:0.75rem;color:var(--emerald);font-weight:700;margin-top:0.22rem">✓ ${esc(c.o[c.a])}</div>` : ""}
              </div>`;
          }).join("")}
          ${renderRadarBox("أبرز اختيار خاطئ", showAns, topWrong, "ناقش الضابط مع الطلاب قبل الانتقال")}
        </div>`;
    }

    function renderLiveCasesLeaf(leafId, cases, heading, st) {
      const leaf = document.getElementById(leafId);
      if (!leaf) return;
      const showAns = Boolean(st.isLocked || st.revealAnswer);
      leaf.innerHTML = `
        <div style="font-size:0.8rem;color:var(--copper-strong);font-weight:700;margin-bottom:0.45rem">${esc(heading)}</div>
        ${cases.map((c, i) => `
          <div class="ms-case-item">
            <div class="ms-case-title">حالة ${toAr(i + 1)}: ${esc(c.title)}</div>
            <div class="ms-case-opts">
              ${c.o.map((o, oi) => `<div class="${showAns && oi === c.a ? "is-correct" : ""}">${toAr(oi + 1)}) ${esc(o)}${showAns && oi === c.a ? " ✓" : ""}</div>`).join("")}
            </div>
            ${showAns && c.f ? `<div style="margin-top:0.24rem;font-size:0.76rem;color:var(--emerald)"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
          </div>`).join("")}`;
    }

    // Dynamic live-sync panels (Warmup, Lab, Qullatayn cases, Doubt cases, Quiz)
    function renderLiveDynamicPanels(st) {
      const showAns = Boolean(st.isLocked || st.revealAnswer);
      const allResp = Object.values(st.responses || {});

      // Folio 1: Warmup
      const warmLeaf = document.getElementById("msWarmLeaf");
      const warmRail = document.getElementById("msWarmRail");
      if (warmLeaf && warmRail) {
        warmLeaf.innerHTML = `
          <p style="margin:0 0 0.65rem;font-size:0.86rem;color:var(--ink-soft)">أيّ هذه السوائل يصحّ به الوضوء أو إزالة النجاسة؟ (نشاط تمهيدي قبل الشرح)</p>
          <div class="ms-hairline-grid">
            ${DATA.warmup.map((w) => `
              <div class="ms-hairline-cell ${showAns ? (w.ok ? "is-ok" : "is-bad") : ""}">
                <div class="ms-liq-cell-head">
                  <span class="ms-liq-icon">${renderLiquidIcon(w.id)}</span>
                  <div class="ms-liq-cell-copy">
                    <strong>${esc(w.lbl)} ${showAns ? (w.ok ? "✓" : "✗") : ""}</strong>
                    <div class="ms-liq-cell-sub">${showAns ? esc(w.why) : "بانتظار إجابات الطلاب…"}</div>
                  </div>
                </div>
              </div>`).join("")}
          </div>`;

        const wResp = allResp.filter((r) => r.activity_id === "warmup");
        const wTotal = Math.max(1, wResp.length);
        const exactOk = wResp.filter((r) => r.is_correct).length;
        const okPct = wResp.length ? Math.round((exactOk / wTotal) * 100) : 0;

        let wTopWrong = null;
        DATA.warmup.forEach((w) => {
          if (w.ok) return;
          const cnt = wResp.filter((r) => Array.isArray(r.payload) && r.payload.includes(w.id)).length;
          if (cnt > 0 && (!wTopWrong || cnt > wTopWrong.count)) {
            wTopWrong = { count: cnt, pct: Math.round((cnt / wTotal) * 100), label: w.lbl };
          }
        });

        warmRail.innerHTML = `
          <div class="marginalia-head">
            <strong>نتائج القاعة الحية</strong>
            <span class="ms-stamp tabular">${toAr(wResp.length)} مشارك</span>
          </div>
          <div class="rail-scroll">
            ${showAns ? `<div class="rw-summary"><span class="rw-chip ok">صواب تام: ${toAr(okPct)}٪</span><span class="rw-chip bad">أخطاء جزئية: ${toAr(100 - okPct)}٪</span></div>` : ""}
            ${DATA.warmup.map((w) => {
              const cnt = wResp.filter((r) => Array.isArray(r.payload) && r.payload.includes(w.id)).length;
              const pct = wResp.length ? Math.round((cnt / wTotal) * 100) : 0;
              return `
                <div class="live-bar-row">
                  <div class="live-bar-lbl"><span>${esc(w.lbl)}</span><span>${toAr(pct)}٪ (${toAr(cnt)})</span></div>
                  <div class="live-bar-track"><div class="live-bar-fill ${showAns ? (w.ok ? "ok" : "bad") : ""}" style="width:${pct}%"></div></div>
                </div>`;
            }).join("")}
            ${renderRadarBox("سائل ظنّه الطلاب طهوراً خطأً", showAns, wTopWrong, "نبّه إلى الفرق بين الطهارة الحسية والطهورية الشرعية")}
          </div>`;
      }

      // Folio 4: Contemporary Liquids Lab
      const labLeaf = document.getElementById("msLabLeaf");
      const labRail = document.getElementById("msLabRail");
      if (labLeaf && labRail) {
        labLeaf.innerHTML = `
          <p style="margin:0 0 0.65rem;font-size:0.86rem;color:var(--ink-soft)">التحقق الفقهي في محورين مستقلين: <strong>رفع الحدث</strong> و<strong>إزالة النجس</strong>.</p>
          <div class="ms-hairline-grid cols-2">
            ${DATA.labLiquids.map((l) => `
              <div class="ms-hairline-cell ${showAns ? (l.water ? "is-ok" : "is-bad") : ""}">
                <div class="ms-liq-cell-head">
                  <span class="ms-liq-icon is-sm">${renderLiquidIcon(l.id)}</span>
                  <div class="ms-liq-cell-copy">
                    <strong>${esc(l.lbl)}</strong>
                    <div class="ms-liq-cell-sub">${showAns ? (l.water ? "✓ ماء طهور (يرفع الحدث ويزيل النجس)" : "✗ مائع غير الماء (لا يرفع ولا يزيل)") : "بانتظار تصويت المحورين…"}</div>
                  </div>
                </div>
              </div>`).join("")}
          </div>`;

        const lResp = allResp.filter((r) => r.activity_id === "lab");
        const lTotal = Math.max(1, lResp.length);

        let lTopWrong = null;
        DATA.labLiquids.forEach((l) => {
          const wrongVal = l.water ? "no" : "yes";
          const wrongCnt = lResp.filter((r) => r.payload && r.payload[l.id] && (r.payload[l.id].hadath === wrongVal || r.payload[l.id].khabath === wrongVal)).length;
          if (wrongCnt > 0 && (!lTopWrong || wrongCnt > lTopWrong.count)) {
            lTopWrong = { count: wrongCnt, pct: Math.round((wrongCnt / lTotal) * 100), label: l.lbl };
          }
        });

        labRail.innerHTML = `
          <div class="marginalia-head">
            <strong>نسب المحورين في المختبر</strong>
            <span class="ms-stamp tabular">${toAr(lResp.length)} مشارك</span>
          </div>
          <div class="rail-scroll">
            ${DATA.labLiquids.map((l) => {
              const hYes = lResp.filter((r) => r.payload && r.payload[l.id] && r.payload[l.id].hadath === "yes").length;
              const kYes = lResp.filter((r) => r.payload && r.payload[l.id] && r.payload[l.id].khabath === "yes").length;
              const hPct = lResp.length ? Math.round((hYes / lTotal) * 100) : 0;
              const kPct = lResp.length ? Math.round((kYes / lTotal) * 100) : 0;
              return `
                <div class="live-bar-row">
                  <div class="live-bar-lbl"><span>${esc(l.lbl)}</span><span>حدث ${toAr(hPct)}٪ · نجس ${toAr(kPct)}٪</span></div>
                  <div class="live-bar-track"><div class="live-bar-fill ${showAns ? (l.water ? "ok" : "bad") : ""}" style="width:${Math.round((hPct + kPct) / 2)}%"></div></div>
                </div>`;
            }).join("")}
            ${renderRadarBox("أكثر مائع التبس حكمه", showAns, lTopWrong, "اربط الجواب بآية التيمم وحديث أسماء")}
          </div>`;
      }

      // Folio 6: Qullatayn Cases (always live)
      renderLiveCasesLeaf("msQCasesLeaf", DATA.qullataynCases, "تطبيق تفاعلي حي على جوالات الطلاب (المحطة ٥)", st);
      renderLiveCasesPanel("msQCasesRail", DATA.qullataynCases, st, "تصويت حالات القلتين");

      // Folio 7: Doubt Cases if in "cases" tab
      if (f7Mode === "cases") {
        renderLiveCasesLeaf("msF7Leaf", DATA.doubtCases, "تطبيق تفاعلي حي على جوالات الطلاب (المحطة ٨)", st);
        renderLiveCasesPanel("msF7Rail", DATA.doubtCases, st, "تصويت حالات الاشتباه");
      }

      // Folio 8: Final Review Quiz — ALL 10 questions together on right + live all-10 dashboard & top mistakes on left
      const quizLeaf = document.getElementById("msQuizLeaf");
      const quizRail = document.getElementById("msQuizRail");
      if (quizLeaf && quizRail) {
        const prevLeafScroll = quizLeaf.scrollTop || 0;
        const prevRailScrollEl = quizRail.querySelector ? quizRail.querySelector(".rail-scroll") : null;
        const prevRailScroll = prevRailScrollEl ? (prevRailScrollEl.scrollTop || 0) : 0;

        const honors = typeof BlackboardBridge !== "undefined" ? BlackboardBridge.getHonorRoll(st, DATA.quiz.length) : [];
        const quizIds = new Set(DATA.quiz.map((q) => q.id));
        const quizRespAll = allResp.filter((r) => quizIds.has(r.activity_id));
        const studentCounts = {};
        quizRespAll.forEach((r) => {
          studentCounts[r.student_id] = (studentCounts[r.student_id] || 0) + 1;
        });
        const participants = Object.keys(studentCounts).length;
        const finishedAll = Object.values(studentCounts).filter((c) => c >= DATA.quiz.length).length;

        let overallRight = 0;
        const qStats = DATA.quiz.map((q, idx) => {
          const qResp = quizRespAll.filter((r) => r.activity_id === q.id);
          const count = qResp.length;
          const right = qResp.filter((r) => r.payload === q.a).length;
          const wrong = count - right;
          overallRight += right;
          const pct = count ? Math.round((right / count) * 100) : 0;
          const wrongPct = count ? 100 - pct : 0;
          const optCounts = q.o.map((opt, oi) => qResp.filter((r) => r.payload === oi).length);
          let topWrongOpt = null;
          q.o.forEach((opt, oi) => {
            if (oi === q.a) return;
            const c = optCounts[oi];
            if (c > 0 && (!topWrongOpt || c > topWrongOpt.count)) {
              topWrongOpt = { idx: oi, count: c, label: opt };
            }
          });
          const tone = pct >= 70 ? "ok" : pct >= 40 ? "warn" : "bad";
          return { q, idx, count, right, wrong, pct, wrongPct, optCounts, topWrongOpt, tone };
        });

        const overallPct = quizRespAll.length ? Math.round((overallRight / quizRespAll.length) * 100) : 0;
        const topMistakes = qStats
          .filter((s) => s.wrong > 0)
          .sort((a, b) => (b.wrong - a.wrong) || (a.pct - b.pct))
          .slice(0, 3);

        const shortStem = (txt, max = 42) => {
          const t = String(txt || "").trim();
          return t.length > max ? `${t.slice(0, max - 1)}…` : t;
        };

        quizLeaf.innerHTML = `
          <div class="ms-quiz-jump-bar" role="navigation" aria-label="انتقال سريع بين الأسئلة العشرة">
            <span class="ms-quiz-jump-lbl">الأسئلة (${toAr(DATA.quiz.length)}):</span>
            ${qStats.map((s) => {
              const cls = showAns ? (s.count ? s.tone : "") : (s.count > 0 ? "has-votes" : "");
              return `<button type="button" class="ms-quiz-pill ${cls}" data-qjump="${s.idx}">س${toAr(s.idx + 1)}${s.count ? ` <small>(${showAns ? `${toAr(s.pct)}٪` : toAr(s.count)})</small>` : ""}</button>`;
            }).join("")}
          </div>
          <div class="ms-quiz-list">
            ${qStats.map((s) => `
              <article class="ms-quiz-card" id="msQuizQ-${s.idx}">
                <div class="ms-quiz-card-head">
                  <div class="ms-quiz-card-meta">
                    <strong class="ms-quiz-card-num">س${toAr(s.idx + 1)}</strong>
                    <span class="ms-stamp">${esc(s.q.lo)}</span>
                  </div>
                  <span class="ms-stamp tabular ${showAns && s.count ? (s.tone === "ok" ? "live" : "is-warn") : ""}">
                    ${showAns
                      ? (s.count ? `صح ${toAr(s.right)} (${toAr(s.pct)}٪) · خطأ ${toAr(s.wrong)}` : "لا توجد إجابات")
                      : `${toAr(s.count)} إجابة`}
                  </span>
                </div>
                <div class="ms-quiz-q-list">${esc(s.q.q)}</div>
                <div class="ms-quiz-opts-grid">
                  ${s.q.o.map((opt, oi) => {
                    const isAns = showAns && oi === s.q.a;
                    const oc = s.optCounts[oi];
                    const isTopBad = showAns && oi !== s.q.a && s.topWrongOpt && s.topWrongOpt.idx === oi;
                    return `
                      <div class="ms-quiz-opt ${isAns ? "is-correct" : (isTopBad ? "is-top-wrong" : "")}">
                        <span>${toAr(oi + 1)}) ${esc(opt)}${isAns ? " ✓" : ""}</span>
                        ${showAns && s.count > 0 ? `<span class="ms-quiz-opt-cnt tabular">(${toAr(oc)})</span>` : ""}
                      </div>`;
                  }).join("")}
                </div>
                ${showAns ? `<div class="gloss-example ms-quiz-just"><strong>التعليل:</strong> ${esc(s.q.f)}</div>` : ""}
              </article>`).join("")}
          </div>`;

        quizRail.innerHTML = `
          <div class="marginalia-head">
            <strong>تجاوبات القاعة الحية (${toAr(DATA.quiz.length)} أسئلة)</strong>
            <span class="ms-stamp tabular">${toAr(participants)} مشارك</span>
          </div>
          <div class="rail-scroll">
            <div class="rw-summary">
              ${showAns
                ? `<span class="rw-chip ok">متوسط الصواب: ${toAr(overallPct)}٪</span><span class="rw-chip ok">أتمّوا ١٠/١٠: ${toAr(honors.length)}</span><span class="rw-chip">المشاركون: ${toAr(participants)}</span>`
                : `<span class="rw-chip">المشاركون: ${toAr(participants)}</span><span class="rw-chip">أتمّوا الـ١٠: ${toAr(finishedAll)}</span><span class="rw-chip">الإجابات: ${toAr(quizRespAll.length)}</span>`}
            </div>
            <div class="ms-quiz-dash-list">
              ${qStats.map((s) => {
                const barW = showAns
                  ? (s.count ? s.pct : 0)
                  : (participants ? Math.min(100, Math.round((s.count / participants) * 100)) : 0);
                const fillCls = showAns ? (s.count ? s.tone : "") : "";
                return `
                  <button type="button" class="ms-quiz-dash-row" data-qjump="${s.idx}">
                    <div class="live-bar-lbl">
                      <span class="ms-quiz-dash-title"><strong>س${toAr(s.idx + 1)}</strong> ${esc(shortStem(s.q.q, 32))}</span>
                      <span class="ms-quiz-dash-stat">${showAns
                        ? (s.count ? `صح ${toAr(s.right)} (${toAr(s.pct)}٪) · خطأ ${toAr(s.wrong)}` : "٠ إجابة")
                        : `${toAr(s.count)} إجابة`}</span>
                    </div>
                    <div class="live-bar-track"><div class="live-bar-fill ${fillCls}" style="width:${barW}%"></div></div>
                    ${showAns ? `<div class="ms-quiz-dash-ans">✓ ${esc(s.q.o[s.q.a])}</div>` : ""}
                  </button>`;
              }).join("")}
            </div>
            <div class="ms-mistakes-box ${!showAns || !topMistakes.length ? "neutral" : ""}">
              <div class="ms-radar-title">
                <span>أكثر الأخطاء شيوعاً للمراجعة</span>
                <span>${showAns ? (topMistakes.length ? `أعلى ${toAr(topMistakes.length)}` : "٠ أخطاء") : "مخفي حتى القفل"}</span>
              </div>
              ${!showAns
                ? `<div>يُفعَّل التحليل تلقائياً عند قفل الإجابات وكشف الصواب لترتيب أكثر الأسئلة التي أخطأ فيها الطلاب.</div>`
                : (!topMistakes.length
                  ? `<div>لا توجد إجابات خاطئة مرصودة حتى الآن. أحسنتم!</div>`
                  : `<div class="ms-mistakes-list">
                      ${topMistakes.map((m, mi) => `
                        <button type="button" class="ms-mistake-row" data-qjump="${m.idx}">
                          <div class="ms-mistake-head">
                            <strong>${toAr(mi + 1)}. س${toAr(m.idx + 1)}: ${esc(shortStem(m.q.q, 38))}</strong>
                            <span class="tabular">خطأ ${toAr(m.wrong)} (${toAr(m.wrongPct)}٪)</span>
                          </div>
                          ${m.topWrongOpt ? `<div class="ms-mistake-opt">أكثر اختيار خاطئ: «${esc(m.topWrongOpt.label)}» (${toAr(m.topWrongOpt.count)})</div>` : ""}
                        </button>`).join("")}
                    </div>`)}
            </div>
            <div class="ms-honor-box">
              <strong style="font-size:0.82rem;color:var(--emerald)">لوحة المتميزين (١٠٠٪ في التقويم الختامي)</strong>
              <div class="ms-honor-list">
                ${showAns && honors.length
                  ? honors.map((h) => `<span class="ms-stamp live">${esc(h.name)}</span>`).join("")
                  : `<span style="font-size:0.76rem;color:var(--ink-soft)">تُكشَف تلقائياً بعد إتمام الأسئلة العشرة وضغط «قفل الإجابات وكشف الصواب».</span>`}
              </div>
            </div>
          </div>`;

        const bindJump = (scope) => {
          if (!scope || !scope.querySelectorAll) return;
          scope.querySelectorAll("[data-qjump]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const target = document.getElementById(`msQuizQ-${btn.dataset.qjump}`);
              if (target) {
                if (typeof target.scrollIntoView === "function") {
                  target.scrollIntoView({ behavior: "smooth", block: "start" });
                }
                if (target.classList) {
                  target.classList.add("is-flash");
                  clearTimeout(target._flashT);
                  target._flashT = setTimeout(() => target.classList.remove("is-flash"), 1400);
                }
              }
            });
          });
        };
        bindJump(quizLeaf);
        bindJump(quizRail);

        // Preserve instructor scroll position across live updates
        quizLeaf.scrollTop = prevLeafScroll;
        const nextRailScrollEl = quizRail.querySelector ? quizRail.querySelector(".rail-scroll") : null;
        if (nextRailScrollEl) nextRailScrollEl.scrollTop = prevRailScroll;
      }
    }

    function showFolio(idx, sync = true) {
      const prev = activeFolio;
      activeFolio = Math.max(0, Math.min(FOLIOS.length - 1, idx));
      const dir = activeFolio >= prev ? "forward" : "backward";

      const updateDOM = () => {
        document.querySelectorAll("#main > section.folio").forEach((s, i) => {
          s.classList.toggle("slide-active", i === activeFolio);
        });
        document.querySelectorAll(".folio-dot[data-folio]").forEach((d) => {
          d.classList.toggle("active", Number(d.dataset.folio) === activeFolio);
        });
        document.querySelectorAll(".ms-popover-item[data-folio]").forEach((d) => {
          d.classList.toggle("active", Number(d.dataset.folio) === activeFolio);
        });
        const label = document.getElementById("folioCounter");
        if (label) label.textContent = `${toAr(activeFolio + 1)} / ${toAr(FOLIOS.length)}`;
      };

      withDirTransition(dir, updateDOM);

      if (sync && typeof FiqhCore !== "undefined") {
        let stNum = FOLIOS[activeFolio].station;
        if (activeFolio === 5) stNum = f5Mid === "7" ? 6 : 4;
        if (activeFolio === 7) stNum = f7Mode === "cases" ? 8 : 7;
        if (Number(FiqhCore.getState().currentStation) !== stNum) {
          FiqhCore.setStation(stNum);
        }
      }
    }

    // Folio 0: 3-tab Cover + Student-Facing Goals + Full Ibadah/Niyyah Intro + Key Terms & Purity Tree
    function syncF0View() {
      const f0 = document.getElementById("msFolio0Body");
      if (!f0) return;
      document.querySelectorAll("[data-f0tab]").forEach((btn) => {
        btn.setAttribute("aria-selected", String(btn.dataset.f0tab === f0Tab));
      });

      const isTerms = f0Tab === "terms";
      const plateMeta = isTerms
        ? { num: "لوحة ١ب", title: "خريطة أقسام الطهارة الشرعية", method: "renderPurityTree" }
        : { num: "لوحة ١", title: "الدائرة المنطقية لأثر النية في الحدث والخبث", method: "renderPuritySimulator" };

      let leafInner = "";
      if (f0Tab === "ibadah") {
        leafInner = `
          <div class="book-leaf cover-leaf is-intro-tab">
            <h3 class="cover-title is-sub">١. مفهوم العبادة والنية والقواعد الحاكمة</h3>
            ${renderIntroPillarsMarkup(DATA.intro)}
          </div>`;
      } else if (f0Tab === "terms") {
        leafInner = `
          <div class="book-leaf cover-leaf is-intro-tab">
            <h3 class="cover-title is-sub">٢. الطهارة ومفاتيح المصطلحات</h3>
            ${renderIntroTermsMarkup(DATA.intro)}
          </div>`;
      } else {
        leafInner = `
          <div class="book-leaf cover-leaf">
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center">
              <span class="ms-stamp"><bdi dir="ltr">ISLM 124</bdi></span>
              <span class="ms-stamp">${esc(DATA.syllabus.hours)}</span>
              <span class="ms-stamp">التوصيف المعتمد</span>
            </div>
            <h3 class="cover-title">${esc(DATA.title)}</h3>
            <p class="cover-subtitle">${esc(DATA.text.source)}</p>
            ${renderStudentOutcomes(DATA.syllabus.clos, DATA.syllabus.studentIntro, true)}
            <div class="cover-rule-note"><strong>للمتابعة التمهيدية:</strong> اختر تبويب <strong>«٢. العبادة والنية والقواعد»</strong> ثم <strong>«٣. الطهارة ومفاتيح المصطلحات»</strong> في أعلى الورقة لاستعراض كامل التمهيد المنهجي قبل المتن.</div>
          </div>`;
      }

      f0.innerHTML = `${leafInner}
        <aside class="marginalia-rail" style="padding:0.55rem">
          ${buildPlateMarkup(plateMeta.num, plateMeta.title, "msF0SvgHost", "msF0ZoomBtn")}
        </aside>`;

      mountVisual(document.getElementById("msF0SvgHost"), plateMeta.method, plateMeta.title);
      const f0z = document.getElementById("msF0ZoomBtn");
      if (f0z) {
        f0z.addEventListener("click", () => {
          openVisualZoom(plateMeta.title, plateMeta.method);
        });
      }
    }
    syncF0View();
    document.querySelectorAll("[data-f0tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        f0Tab = btn.dataset.f0tab;
        syncF0View();
      });
    });

    // Folio 2: م١ + renderHydroCycle (مصادر الماء الطهور السبعة في النصوص الشرعية)
    renderMasalaSpread("f2", "msF2Leaf", "msF2Rail", "1", {
      tabLabel: "مصادر الماء السبعة",
      plateNum: "لوحة ٢",
      plateTitle: "مصادر الماء الطهور السبعة في النصوص الشرعية",
      method: "renderHydroCycle"
    });

    // Folio 3: م٢ + renderProofCircuit
    renderMasalaSpread("f3", "msF3Leaf", "msF3Rail", "2", {
      tabLabel: "دائرة الاستدلال والقياس",
      plateNum: "لوحة ٣",
      plateTitle: "حديث أسماء وأركان القياس على التراب",
      method: "renderProofCircuit"
    });

    // Folio 5: م٣–م٧ + renderLiveQullataynTank / renderLiveVesselLab with dynamic opts
    const F5_VISUAL_OPTS = {
      "3": { tabLabel: "محاكي خزان القلتين", plateNum: "لوحة ٤", plateTitle: "محاكي القلتين والماء الجاري (م٣)", method: "renderLiveQullataynTank", opts: { liters: 220, flow: "still", impurity: "none" } },
      "4": { tabLabel: "محاكي خزان القلتين", plateNum: "لوحة ٤", plateTitle: "التغيّر بالنجاسة إجماعاً (م٤)", method: "renderLiveQullataynTank", opts: { liters: 220, flow: "still", impurity: "changed" } },
      "5": { tabLabel: "محاكي خزان القلتين", plateNum: "لوحة ٤", plateTitle: "الماء القليل عند الملاقاة (م٥)", method: "renderLiveQullataynTank", opts: { liters: 50, flow: "still", impurity: "unchanged" } },
      "6": { tabLabel: "محاكي خزان القلتين", plateNum: "لوحة ٤", plateTitle: "نطاق مقدار القلتين ١٦٠–٢٧٠ لتر (م٦)", method: "renderLiveQullataynTank", opts: { liters: 200, flow: "still", impurity: "none" } },
      "7": { tabLabel: "مختبر مزج الأواني", plateNum: "لوحة ٥", plateTitle: "مختبر سوالب الطهورية والمياه المعالجة (م٧)", method: "renderLiveVesselLab", opts: { substance: "tea" } }
    };

    function syncF5View(syncStation = true) {
      document.querySelectorAll("[data-f5mid]").forEach((btn) => {
        btn.setAttribute("aria-selected", String(btn.dataset.f5mid === f5Mid));
      });
      const isSalb = f5Mid === "7";
      const visCfg = F5_VISUAL_OPTS[f5Mid] || F5_VISUAL_OPTS["3"];
      renderMasalaSpread("f5", "msF5Leaf", "msF5Rail", f5Mid, visCfg);
      if (syncStation && typeof FiqhCore !== "undefined") {
        FiqhCore.setStation(isSalb ? 6 : 4);
      }
    }
    syncF5View(false);
    document.querySelectorAll("[data-f5mid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        f5Mid = btn.dataset.f5mid;
        syncF5View(true);
      });
    });

    // Folio 7: م٨–م١٢ + تطبيق حي (٤ حالات) + renderDoubtGarmentEngine synced dynamically
    function syncF7View(syncStation = true) {
      document.querySelectorAll("[data-f7mode]").forEach((btn) => {
        btn.setAttribute("aria-selected", String(btn.dataset.f7mode === f7Mode));
      });
      if (f7Mode === "cases") {
        const curSt = typeof FiqhCore !== "undefined" ? FiqhCore.getState() : { responses: {} };
        renderLiveCasesLeaf("msF7Leaf", DATA.doubtCases, "تطبيق تفاعلي حي على جوالات الطلاب (المحطة ٨)", curSt);
        renderLiveCasesPanel("msF7Rail", DATA.doubtCases, curSt, "تصويت حالات الاشتباه");
        if (syncStation && typeof FiqhCore !== "undefined") FiqhCore.setStation(8);
      } else {
        const initialMode = "m" + f7Mode;
        renderMasalaSpread("f7", "msF7Leaf", "msF7Rail", f7Mode, {
          tabLabel: "محرك الشك والاشتباه",
          plateNum: "لوحة ٦",
          plateTitle: "محرك الشك والاشتباه وحاسبة الثياب",
          method: "renderDoubtGarmentEngine",
          opts: { initialMode, embedded: true }
        });
        if (syncStation && typeof FiqhCore !== "undefined") FiqhCore.setStation(7);
      }
    }
    syncF7View(false);
    document.querySelectorAll("[data-f7mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        f7Mode = btn.dataset.f7mode;
        syncF7View(true);
      });
    });

    // Folio Navigation
    document.querySelectorAll("[data-folio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        showFolio(Number(btn.dataset.folio), true);
        const pop = document.getElementById("folioToc");
        if (pop && typeof pop.hidePopover === "function") {
          try { pop.hidePopover(); } catch {}
        }
      });
    });

    const btnPrev = document.getElementById("btnPrevFolio");
    const btnNext = document.getElementById("btnNextFolio");
    if (btnPrev) btnPrev.addEventListener("click", () => showFolio(activeFolio - 1, true));
    if (btnNext) btnNext.addEventListener("click", () => showFolio(activeFolio + 1, true));

    // Spotlight Reading Focus toggle
    const btnSpot = document.getElementById("btnSpotlight");
    if (btnSpot) {
      btnSpot.addEventListener("click", () => {
        spotlightOn = !spotlightOn;
        document.body.classList.toggle("is-spotlight", spotlightOn);
        btnSpot.classList.toggle("is-active", spotlightOn);
        btnSpot.setAttribute("aria-pressed", String(spotlightOn));
      });
    }

    // Unified Lock & Reveal
    const btnLock = document.getElementById("btnLockToggle");
    if (btnLock) {
      btnLock.addEventListener("click", async () => {
        const nextLock = await toggleSessionLock();
        toast(nextLock ? "تم قفل الإجابات وكشف الصواب ✓" : "تم فتح الإجابات لجولة جديدة");
      });
    }

    // Keyboard shortcuts (ArrowRight = prev, ArrowLeft = next in RTL, L = lock/reveal)
    if (typeof window.addEventListener === "function") {
      window.addEventListener("keydown", (e) => {
        const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select") return;
        const bDlg = document.getElementById("broadcastDialog");
        const zDlg = document.getElementById("visualZoomDialog");
        const aDlg = document.getElementById("authDialog");
        if ((bDlg && bDlg.open) || (zDlg && zDlg.open) || (aDlg && aDlg.open)) return;

        if (e.key === "ArrowLeft") {
          e.preventDefault();
          showFolio(activeFolio + 1, true);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          showFolio(activeFolio - 1, true);
        } else if (e.key === "l" || e.key === "L" || e.key === "م") {
          e.preventDefault();
          if (btnLock) btnLock.click();
        }
      });
    }

    // Broadcast QR Dialog, Instructor Auth & Live Real-Time Sync Boot
    const btnBroadcast = document.getElementById("btnOpenBroadcast");
    const btnLiveBadge = document.getElementById("btnLiveBadge");
    const dlg = document.getElementById("broadcastDialog");
    const authDlg = document.getElementById("authDialog");
    let authRequiredFlag = false;

    function openBroadcastDialog() {
      renderQR(typeof FiqhCore !== "undefined" ? FiqhCore.getState().sessionCode : "4829");
      if (dlg && typeof dlg.showModal === "function") {
        try { dlg.showModal(); } catch {}
      }
    }
    if (btnBroadcast) btnBroadcast.addEventListener("click", openBroadcastDialog);
    if (btnLiveBadge) {
      btnLiveBadge.addEventListener("click", () => {
        if (authRequiredFlag && authDlg && typeof authDlg.showModal === "function") {
          try { authDlg.showModal(); } catch {}
        } else {
          openBroadcastDialog();
        }
      });
    }

    const btnOpenAuthFromQR = document.getElementById("btnOpenAuthFromQR");
    if (btnOpenAuthFromQR && authDlg) {
      btnOpenAuthFromQR.addEventListener("click", () => {
        if (dlg && typeof dlg.close === "function") { try { dlg.close(); } catch {} }
        if (typeof authDlg.showModal === "function") { try { authDlg.showModal(); } catch {} }
      });
    }

    const btnPreviewNoAuth = document.getElementById("btnPreviewWithoutAuth");
    if (btnPreviewNoAuth && authDlg) {
      btnPreviewNoAuth.addEventListener("click", () => {
        if (typeof authDlg.close === "function") { try { authDlg.close(); } catch {} }
      });
    }

    async function bootPresenterSession(explicitCode) {
      if (typeof FiqhCore === "undefined" || typeof FiqhCore.initInstructorSession !== "function") return;
      const urlCode = typeof window !== "undefined" && window.location && window.location.search
        ? new URLSearchParams(window.location.search).get("code")
        : "";
      const isPresDemo = typeof window !== "undefined" && window.location && window.location.search
        ? new URLSearchParams(window.location.search).get("demo") === "1"
        : false;
      const code = String(explicitCode || urlCode || (FiqhCore.getState && FiqhCore.getState().sessionCode) || "4829").trim();
      try {
        const res = (await FiqhCore.initInstructorSession(code, LESSON_ID)) || { ok: true };
        const mode = (res && res.mode) || (typeof FiqhCore.getMode === "function" ? FiqhCore.getMode() : "local");
        if (!res.ok && res.reason === "auth_required") {
          authRequiredFlag = true;
          updateLiveStatusUI("needs-auth", isPresDemo ? "وضع المعاينة الحرة (سجّل الدخول عند رغبتك بتفعيل البث السحابي)" : "يلزم تسجيل دخول الأستاذ لتفعيل البث الحي", true);
          if (!isPresDemo && authDlg && typeof authDlg.showModal === "function") {
            try { authDlg.showModal(); } catch {}
          }
          return;
        }
        if (!res.ok) {
          authRequiredFlag = false;
          updateLiveStatusUI("needs-auth", `تعذر الاتصال: ${res.error || "خطأ غير متوقع"}`, false);
          toast(`تنبيه: ${res.error || "تعذر تهيئة الجلسة"}`);
          return;
        }
        authRequiredFlag = false;
        const statusMsg = mode === "lan-live"
          ? `بث حي محلي متصل (شبكة Wi-Fi · قاعة ${code} — جاهز لمسح الباركود من الجوال)`
          : mode === "supabase"
            ? `تزامن حي متصل (Supabase · قاعة ${code})`
            : `وضع المحاكاة المحلي (قاعة ${code} — نفس المتصفح فقط)`;
        updateLiveStatusUI(mode === "local" ? "local" : "connected", statusMsg, false);
        renderQR(code);
        if (typeof FiqhCore.getState === "function") renderLiveDynamicPanels(FiqhCore.getState());
      } catch (err) {
        updateLiveStatusUI("needs-auth", "تعذر الاتصال بخادم البث الحي", false);
      }
    }

    const authForm = document.getElementById("authForm");
    if (authForm) {
      authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errEl = document.getElementById("authErr");
        const emailEl = document.getElementById("authEmail");
        const passEl = document.getElementById("authPass");
        if (errEl) errEl.textContent = "جاري التحقق من الحساب...";
        if (typeof FiqhCore === "undefined" || typeof FiqhCore.signInInstructor !== "function") return;
        const res = await FiqhCore.signInInstructor(emailEl ? emailEl.value.trim() : "", passEl ? passEl.value : "");
        if (!res || !res.ok) {
          if (errEl) errEl.textContent = `تعذر تسجيل الدخول: ${(res && res.error) || "تحقق من البريد وكلمة المرور"}`;
          return;
        }
        if (errEl) errEl.textContent = "";
        if (authDlg && typeof authDlg.close === "function") { try { authDlg.close(); } catch {} }
        await bootPresenterSession();
        toast("تم تفعيل البث الحي بنجاح ✓");
      });
    }

    const btnJoinCode = document.getElementById("btnJoinRoomCode");
    if (btnJoinCode) {
      btnJoinCode.addEventListener("click", async () => {
        const inRoom = document.getElementById("inRoomCode");
        const code = inRoom && inRoom.value ? inRoom.value.trim() : "";
        if (!code) return;
        await bootPresenterSession(code);
        renderQR(code);
        toast(`تم فتح القاعة: ${code}`);
      });
    }

    const btnNewCode = document.getElementById("btnNewRoomCode");
    if (btnNewCode) {
      btnNewCode.addEventListener("click", async () => {
        const code = String(Math.floor(1000 + Math.random() * 9000));
        await startNewRoom(code);
        await bootPresenterSession(code);
        const inRoom = document.getElementById("inRoomCode");
        if (inRoom) inRoom.value = code;
        renderQR(code);
        toast(`تم إنشاء قاعة جديدة: ${code}`);
      });
    }

    const btnCopyJoin = document.getElementById("btnCopyJoin");
    if (btnCopyJoin) {
      btnCopyJoin.addEventListener("click", async () => {
        const txt = document.getElementById("qrUrlText") ? document.getElementById("qrUrlText").textContent : "";
        try {
          if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(txt);
            toast("تم نسخ رابط صفحة التفاعل الصفي ✓");
          } else {
            toast("انسخ الرابط من الحقل أعلاه");
          }
        } catch {
          toast("انسخ الرابط من الحقل أعلاه");
        }
      });
    }

    const btnCopyRemote = document.getElementById("btnCopyRemote");
    if (btnCopyRemote) {
      btnCopyRemote.addEventListener("click", async () => {
        const txt = document.getElementById("remoteUrlText") ? document.getElementById("remoteUrlText").textContent : "";
        try {
          if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(txt);
            toast("تم نسخ رابط ريموت الأستاذ ✓");
          } else {
            toast("انسخ الرابط من الحقل أعلاه");
          }
        } catch {
          toast("انسخ الرابط من الحقل أعلاه");
        }
      });
    }

    // QR Dialog tabs (باركود الطلاب / ريموت الأستاذ)
    document.querySelectorAll("[data-qrtab]").forEach((tBtn) => {
      tBtn.addEventListener("click", () => {
        const tab = tBtn.dataset.qrtab;
        document.querySelectorAll("[data-qrtab]").forEach((x) => x.setAttribute("aria-selected", String(x === tBtn)));
        document.querySelectorAll("[data-qrpanel]").forEach((p) => { p.hidden = p.dataset.qrpanel !== tab; });
      });
    });

    const btnResetResp = document.getElementById("btnResetResponses");
    if (btnResetResp) {
      btnResetResp.addEventListener("click", async () => {
        if (typeof confirm === "function" && !confirm("هل تريد تصفير جميع إجابات الطلاب في هذه الجلسة؟")) return;
        if (typeof FiqhCore !== "undefined" && typeof FiqhCore.resetResponses === "function") {
          await FiqhCore.resetResponses();
          toast("تم تصفير إجابات الجلسة ✓");
        }
      });
    }

    if (typeof FiqhCore !== "undefined") {
      FiqhCore.onSessionState((st) => {
        const badge = document.getElementById("hudRoomCode");
        if (badge) badge.textContent = st.sessionCode;
        const cntEl = document.getElementById("hudLiveCount");
        if (cntEl) {
          const uniq = new Set(Object.values(st.responses || {}).map((r) => r.student_id)).size;
          cntEl.textContent = `· ${toAr(uniq)}`;
        }
        const dash = document.getElementById("lnkDashboard");
        if (dash) dash.setAttribute("href", `${ROOT_PREFIX}dashboard.html?code=${encodeURIComponent(st.sessionCode)}`);
        if (btnLock) {
          btnLock.textContent = st.isLocked ? "فتح الإجابات" : "قفل الإجابات وكشف الصواب";
          btnLock.classList.toggle("burgundy", !st.isLocked);
          btnLock.classList.toggle("emerald", Boolean(st.isLocked));
        }
        // Sync presenter folio if remote phone changed station!
        const remoteSt = Number(st.currentStation);
        const curMapped = activeFolio === 5 ? (f5Mid === "7" ? 6 : 4) : (activeFolio === 7 ? (f7Mode === "cases" ? 8 : 7) : FOLIOS[activeFolio].station);
        if (!Number.isNaN(remoteSt) && remoteSt !== curMapped) {
          const stationToFolio = { 0: 0, 1: 1, 2: 2, 3: 4, 4: 5, 5: 6, 6: 5, 7: 7, 8: 7, 9: 8 };
          const targetF = stationToFolio[remoteSt];
          if (targetF !== undefined) {
            if (remoteSt === 6 && f5Mid !== "7") { f5Mid = "7"; syncF5View(false); }
            else if (remoteSt === 4 && f5Mid === "7") { f5Mid = "3"; syncF5View(false); }
            if (remoteSt === 8 && f7Mode !== "cases") { f7Mode = "cases"; syncF7View(false); }
            else if (remoteSt === 7 && f7Mode === "cases") { f7Mode = "8"; syncF7View(false); }
            if (targetF !== activeFolio) showFolio(targetF, false);
          }
        }
        renderLiveDynamicPanels(st);
      });
      renderQR(FiqhCore.getState().sessionCode);
      renderLiveDynamicPanels(FiqhCore.getState());
      bootPresenterSession();
    }
    showFolio(0, false);
  }

  /* ========================================================================
     ٢. وضع الطالب (تفاعلات فقط بلا أي تشتيت — Style B)
     ======================================================================== */
  if (pageType === "student") {
    const SAVED_KEY = "fiqh_student_saved_v7";
    const STATIONS = [
      "٠. مدخل العبادات والطهارة والحدث",
      "١. التهيئة القبلية (٩ سوائل)",
      "٢. المسألتان ١–٢: أصل الطهورية واختصاص الماء",
      "٣. مختبر السوائل (رفع الحدث وإزالة النجس)",
      "٤. المسائل ٣–٦: القلتان والماء الجاري والتغيّر",
      "٥. تطبيق حي: حالات القلتين والماء الجاري (٤ حالات)",
      "٦. المسألة ٧: سوالب الطهورية والمياه المعالجة",
      "٧. المسائل ٨–١٢: الشك وخفاء النجاسة والاشتباه",
      "٨. تطبيق حي: حالات الشك والاشتباه (٤ حالات)",
      "٩. التقويم الختامي المؤصّل (١٠ أسئلة)"
    ];
    const EXERCISE_STATIONS = new Set([1, 3, 5, 8, 9]);
    const urlParams = new URLSearchParams(window.location.search);
    const qrCodeFromUrl = (urlParams.get("code") || "").trim();
    const isDemoMode = urlParams.get("demo") === "1";

    let currentStudent = null;
    let warmDraft = new Set();
    let labDraft = {};
    let caseDraft = {};
    let quizDraft = {};
    let sentFlags = {};
    let showManualCode = !qrCodeFromUrl;
    let demoState = { sessionCode: "DEMO", currentStation: 0, isLocked: false, revealAnswer: false, responses: {} };

    function completedCount() {
      let c = 0;
      if (sentFlags.warmup || warmDraft.size > 0) c++;
      if (sentFlags.lab || Object.keys(labDraft).length > 0) c++;
      if (DATA.qullataynCases.some((x) => caseDraft[x.id] !== undefined)) c++;
      if (DATA.doubtCases.some((x) => caseDraft[x.id] !== undefined)) c++;
      if (DATA.quiz.some((x) => quizDraft[x.id] !== undefined)) c++;
      return c;
    }

    function loadSaved(code) {
      try { return JSON.parse(localStorage.getItem(SAVED_KEY) || "{}")[code] || null; } catch { return null; }
    }
    function saveId(code, st) {
      try {
        const m = JSON.parse(localStorage.getItem(SAVED_KEY) || "{}");
        m[code] = { student_id: st.student_id, name: st.name };
        localStorage.setItem(SAVED_KEY, JSON.stringify(m));
      } catch {}
    }

    function renderJoin(prefill, err = "") {
      const activeCode = (prefill || qrCodeFromUrl || (typeof FiqhCore !== "undefined" ? FiqhCore.getState().sessionCode : "4829") || "4829").trim();
      const saved = loadSaved(activeCode);
      const wrap = document.getElementById("appWrap");
      if (!wrap) return;
      wrap.innerHTML = `
        <div class="ms-panel">
          <h2>الدخول إلى صفحة التفاعل الصفي</h2>
          <p style="font-size:0.86rem;color:var(--ink-soft);margin-bottom:0.85rem">أدخل رقمك الجامعي فقط؛ تبقى الشاشة صافية للتركيز على صفحة العرض الصفي حتى يفعّل الأستاذ التمرين.</p>
          ${!showManualCode ? `<div class="ms-stamp" style="margin-bottom:0.75rem">القاعة: ${esc(activeCode)} <button type="button" id="btnToggleCode" style="border:0;background:none;color:var(--emerald);font-weight:700;cursor:pointer;padding:0 0.25rem">(تغيير)</button></div>` : ""}
          ${saved && !err ? `<button type="button" class="ms-btn emerald" id="btnQuick" style="width:100%;min-height:42px;margin-bottom:0.85rem">متابعة باسم: ${esc(saved.name)} (${esc(saved.student_id)})</button>` : ""}
          <form id="joinForm">
            ${showManualCode ? `<label for="inCode" style="display:block;font-size:0.82rem;font-weight:700;margin-bottom:0.25rem">كود القاعة</label><input class="ms-input" id="inCode" value="${esc(activeCode)}" required inputmode="numeric">` : `<input type="hidden" id="inCode" value="${esc(activeCode)}">`}
            <label for="inSid" style="display:block;font-size:0.82rem;font-weight:700;margin-bottom:0.25rem">الرقم الجامعي</label>
            <input class="ms-input" id="inSid" required inputmode="numeric" placeholder="أدخل رقمك الجامعي">
            ${err ? `<div style="color:var(--burgundy);font-size:0.82rem;font-weight:700;margin-bottom:0.65rem">${esc(err)}</div>` : ""}
            <button type="submit" class="ms-btn emerald" style="width:100%;min-height:44px;font-size:0.92rem">دخول للتفاعلات</button>
          </form>
        </div>`;

      const bt = document.getElementById("btnToggleCode");
      if (bt) bt.addEventListener("click", () => { showManualCode = true; renderJoin(activeCode); });
      const bq = document.getElementById("btnQuick");
      if (bq && saved) bq.addEventListener("click", () => attemptJoin(activeCode, saved.student_id, saved.name));
      const form = document.getElementById("joinForm");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          attemptJoin(document.getElementById("inCode").value.trim(), document.getElementById("inSid").value.trim(), "");
        });
      }
    }

    async function attemptJoin(code, sid, name) {
      const res = await FiqhCore.joinAsStudent(code, sid, name);
      if (!res.ok) {
        renderJoin(code, "تأكد من كود القاعة أو الرقم الجامعي في كشف الشعبة.");
        return;
      }
      currentStudent = res.student;
      saveId(code, currentStudent);
      renderWorkspace(FiqhCore.getState());
    }

    async function sendResp(act, payload, ok) {
      if (isDemoMode) return { ok: !demoState.isLocked };
      return FiqhCore.submitResponse(currentStudent, act, payload, ok);
    }

    function renderWorkspace(st) {
      if (!currentStudent) return;
      const wrap = document.getElementById("appWrap");
      if (!wrap) return;
      const station = Number(st.currentStation || 0);
      const locked = Boolean(st.isLocked);
      const reveal = Boolean(st.revealAnswer || st.isLocked);
      const activeSt = isDemoMode ? demoState : st;
      const hdrSub = document.getElementById("hdrSub");
      if (hdrSub) hdrSub.textContent = `${currentStudent.name} (${currentStudent.student_id})`;

      let html = `<div class="ms-student-status"><span>${esc(STATIONS[station] || STATIONS[0])}</span><span>${isDemoMode ? "معاينة" : `قاعة ${esc(st.sessionCode)}`}</span></div>`;

      if (!EXERCISE_STATIONS.has(station)) {
        const done = completedCount();
        html += `
          <div class="ms-focus-box" id="focusBoardCard">
            <div class="ms-seal" aria-hidden="true"><span>❖</span></div>
            <h2 style="font-size:1.45rem;color:var(--emerald);margin-bottom:0.5rem">تركيز على صفحة العرض الصفي</h2>
            <p style="font-size:0.88rem;color:var(--ink-soft);line-height:1.75;max-width:26rem;margin:0 auto">تابع شرح الأستاذ للدرس على صفحة العرض الصفي؛ لا توجد نصوص تشتّت انتباهك هنا، وسيظهر التمرين التفاعلي تلقائياً فور إطلاقه.</p>
            <div style="margin:1.3rem auto 0;max-width:20rem;padding-top:0.85rem;border-top:1px solid var(--line)">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;color:var(--ink-soft);margin-bottom:0.35rem"><span>الأنشطة المنجزة</span><span class="tabular">${toAr(done)} من ٥</span></div>
              <div class="live-bar-track"><div class="live-bar-fill ok" style="width:${Math.round((done / 5) * 100)}%"></div></div>
            </div>
          </div>`;
      } else if (station === 1) {
        const okCnt = DATA.warmup.filter((w) => warmDraft.has(w.id) === w.ok).length;
        html += `
          <div class="ms-panel">
            <h2>التهيئة القبلية (٩ سوائل)</h2>
            <p style="font-size:0.84rem;color:var(--ink-soft)">اختر السوائل التي تصلح للوضوء أو إزالة النجاسة:</p>
            <div class="ms-picks">
              ${DATA.warmup.map((w) => {
                const sel = warmDraft.has(w.id);
                const cls = reveal ? (w.ok ? "ok" : (sel ? "bad" : "")) : (sel ? "sel" : "");
                return `<button type="button" class="ms-pick-btn ${cls}" data-wid="${esc(w.id)}" ${locked ? "disabled" : ""}><span class="ms-pick-icon">${renderLiquidIcon(w.id)}</span><span class="ms-pick-lbl">${esc(w.lbl)}${reveal ? (w.ok ? " ✓" : sel ? " ✗" : "") : ""}</span></button>`;
              }).join("")}
            </div>
            <button type="button" class="ms-btn emerald" id="btnSendWarm" style="width:100%;min-height:44px" ${locked ? "disabled" : ""}>إرسال اختياري للأستاذ</button>
            ${reveal ? `<div class="rw-summary" style="margin-top:0.7rem"><span class="rw-chip ok">صحيح: ${toAr(okCnt)} / ${toAr(DATA.warmup.length)}</span></div>` : ""}
          </div>`;
      } else if (station === 3) {
        html += `
          <div class="ms-panel">
            <h2>مختبر السوائل المعاصرة (محوران)</h2>
            ${DATA.labLiquids.map((l) => {
              const e = labDraft[l.id] || {};
              const exp = l.water ? "yes" : "no";
              return `
                <div class="ms-lab-row">
                  <div class="ms-liq-cell-head" style="margin-bottom:0.3rem"><span class="ms-liq-icon is-sm">${renderLiquidIcon(l.id)}</span><strong style="font-family:var(--f-matn);font-size:1.05rem">${esc(l.lbl)}</strong></div>
                  <div class="ms-lab-axis">
                    <span>رفع الحدث:</span>
                    <div style="display:flex;gap:0.3rem">
                      <button type="button" class="ms-btn ${e.hadath === "yes" ? "emerald" : ""}" data-lid="${esc(l.id)}" data-ax="hadath" data-val="yes" ${locked ? "disabled" : ""}>يرفع</button>
                      <button type="button" class="ms-btn ${e.hadath === "no" ? "burgundy" : ""}" data-lid="${esc(l.id)}" data-ax="hadath" data-val="no" ${locked ? "disabled" : ""}>لا يرفع</button>
                    </div>
                  </div>
                  <div class="ms-lab-axis">
                    <span>إزالة النجس:</span>
                    <div style="display:flex;gap:0.3rem">
                      <button type="button" class="ms-btn ${e.khabath === "yes" ? "emerald" : ""}" data-lid="${esc(l.id)}" data-ax="khabath" data-val="yes" ${locked ? "disabled" : ""}>يزيل</button>
                      <button type="button" class="ms-btn ${e.khabath === "no" ? "burgundy" : ""}" data-lid="${esc(l.id)}" data-ax="khabath" data-val="no" ${locked ? "disabled" : ""}>لا يزيل</button>
                    </div>
                  </div>
                  ${reveal ? `<div style="margin-top:0.38rem;font-size:0.78rem;font-weight:700;color:${e.hadath === exp && e.khabath === exp ? "var(--emerald)" : "var(--burgundy)"}">${l.water ? "✓ ماء طهور (يرفع الحدث ويزيل النجس)" : "✗ مائع غير الماء (لا يرفع ولا يزيل)"}</div>` : ""}
                </div>`;
            }).join("")}
            <button type="button" class="ms-btn emerald" id="btnSendLab" style="width:100%;min-height:44px;margin-top:0.65rem" ${locked ? "disabled" : ""}>إرسال نتائج المختبر</button>
          </div>`;
      } else if (station === 5 || station === 8) {
        const list = station === 5 ? DATA.qullataynCases : DATA.doubtCases;
        html += list.map((c, ci) => `
          <div class="ms-panel">
            <h2>حالة ${toAr(ci + 1)}: ${esc(c.title)}</h2>
            ${c.o.map((opt, oi) => {
              const cls = reveal ? (oi === c.a ? "ok" : (caseDraft[c.id] === oi ? "bad" : "")) : (caseDraft[c.id] === oi ? "sel" : "");
              return `<button type="button" class="ms-opt case-opt ${cls}" data-cid="${esc(c.id)}" data-oi="${oi}" data-ans="${c.a}" ${locked ? "disabled" : ""}>${esc(opt)}</button>`;
            }).join("")}
            ${reveal ? `<div class="gloss-example" style="margin-top:0.55rem"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
          </div>`).join("");
      } else {
        const qRight = DATA.quiz.filter((q) => quizDraft[q.id] === q.a).length;
        const qWrong = DATA.quiz.length - qRight;
        const qPct = Math.round((qRight / Math.max(1, DATA.quiz.length)) * 100);
        html += reveal
          ? `<div class="ms-panel"><div class="rw-summary"><span class="rw-chip ok">صحيح: ${toAr(qRight)} / ${toAr(DATA.quiz.length)} (${toAr(qPct)}٪)</span><span class="rw-chip bad">خطأ: ${toAr(qWrong)}</span></div>${qRight === DATA.quiz.length ? `<div style="font-weight:700;color:var(--emerald);font-size:0.88rem">متميز! تم تسجيلك في لوحة المتميزين (١٠٠٪).</div>` : ""}</div>`
          : "";
        html += DATA.quiz.map((q, qi) => `
          <div class="ms-panel">
            <div style="font-size:0.72rem;color:var(--copper-strong);font-weight:700;margin-bottom:0.2rem">هدف ${esc(q.lo)}</div>
            <h2>س${toAr(qi + 1)}: ${esc(q.q)}</h2>
            ${q.o.map((opt, oi) => {
              const isPicked = quizDraft[q.id] === oi;
              const isCorrect = oi === q.a;
              const cls = reveal ? (isCorrect ? "ok" : (isPicked ? "bad" : "")) : (isPicked ? "sel" : "");
              const mark = reveal ? (isCorrect ? " ✓" : (isPicked ? " ✗" : "")) : "";
              return `<button type="button" class="ms-opt final-opt ${cls}" data-qid="${esc(q.id)}" data-oi="${oi}" ${locked ? "disabled" : ""}>${esc(opt)}${mark}</button>`;
            }).join("")}
            ${reveal ? `<div class="gloss-example" style="margin-top:0.55rem"><strong>التعليل:</strong> ${esc(q.f)}</div>` : ""}
          </div>`).join("");
      }

      wrap.innerHTML = html;

      wrap.querySelectorAll("[data-wid]").forEach((b) => {
        b.addEventListener("click", () => {
          if (warmDraft.has(b.dataset.wid)) warmDraft.delete(b.dataset.wid); else warmDraft.add(b.dataset.wid);
          renderWorkspace(activeSt);
        });
      });
      const bw = document.getElementById("btnSendWarm");
      if (bw) {
        bw.addEventListener("click", async () => {
          const okIds = DATA.warmup.filter((w) => w.ok).map((w) => w.id);
          const arr = [...warmDraft];
          const res = await sendResp("warmup", arr, arr.length === okIds.length && okIds.every((i) => warmDraft.has(i)));
          if (res && res.ok) { sentFlags.warmup = true; toast("تم الإرسال ✓"); renderWorkspace(activeSt); }
          else { toast(res && res.reason === "locked" ? "الإجابات مقفلة حالياً" : "تعذر إرسال الإجابة، تحقّق من الاتصال"); }
        });
      }

      wrap.querySelectorAll("[data-lid]").forEach((b) => {
        b.addEventListener("click", () => {
          if (!labDraft[b.dataset.lid]) labDraft[b.dataset.lid] = {};
          labDraft[b.dataset.lid][b.dataset.ax] = b.dataset.val;
          renderWorkspace(activeSt);
        });
      });
      const bl = document.getElementById("btnSendLab");
      if (bl) {
        bl.addEventListener("click", async () => {
          const allOk = DATA.labLiquids.every((l) => {
            const e = labDraft[l.id] || {};
            const exp = l.water ? "yes" : "no";
            return e.hadath === exp && e.khabath === exp;
          });
          const res = await sendResp("lab", JSON.parse(JSON.stringify(labDraft)), allOk);
          if (res && res.ok) { sentFlags.lab = true; toast("تم حفظ المختبر ✓"); renderWorkspace(activeSt); }
          else { toast(res && res.reason === "locked" ? "الإجابات مقفلة حالياً" : "تعذر إرسال المختبر، تحقّق من الاتصال"); }
        });
      }

      wrap.querySelectorAll(".case-opt").forEach((b) => {
        b.addEventListener("click", async () => {
          const oi = Number(b.dataset.oi);
          caseDraft[b.dataset.cid] = oi;
          const res = await sendResp(b.dataset.cid, oi, oi === Number(b.dataset.ans));
          toast(res && res.ok ? "تم الحفظ ✓" : (res && res.reason === "locked" ? "الإجابات مقفلة حالياً" : "تعذر الإرسال، تحقّق من الاتصال"));
          renderWorkspace(activeSt);
        });
      });

      wrap.querySelectorAll(".final-opt").forEach((b) => {
        b.addEventListener("click", async () => {
          const oi = Number(b.dataset.oi);
          const qObj = DATA.quiz.find((x) => x.id === b.dataset.qid);
          quizDraft[b.dataset.qid] = oi;
          const res = await sendResp(b.dataset.qid, oi, oi === qObj.a);
          toast(res && res.ok ? "تم الحفظ ✓" : (res && res.reason === "locked" ? "الإجابات مقفلة حالياً" : "تعذر الإرسال، تحقّق من الاتصال"));
          renderWorkspace(activeSt);
        });
      });

      const dock = document.getElementById("demoDock");
      if (dock) {
        if (isDemoMode) {
          dock.innerHTML = `<div class="demo-bar" id="demoBar">${[[0, "التركيز"], [1, "التهيئة"], [3, "المختبر"], [5, "القلتين"], [8, "الاشتباه"], [9, "الختامي"]].map(([s, l]) =>
            `<button type="button" class="demo-pill ${station === s ? "active" : ""}" data-ds="${s}">${l}</button>`
          ).join("")}<button type="button" class="demo-lock-btn" id="btnDemoLock">${locked ? "فتح" : "قفل وكشف"}</button></div>`;
          dock.querySelectorAll("[data-ds]").forEach((x) => x.addEventListener("click", () => {
            demoState.currentStation = Number(x.dataset.ds);
            demoState.isLocked = false;
            demoState.revealAnswer = false;
            renderWorkspace(demoState);
          }));
          const dLock = document.getElementById("btnDemoLock");
          if (dLock) {
            dLock.addEventListener("click", () => {
              demoState.isLocked = !demoState.isLocked;
              demoState.revealAnswer = demoState.isLocked;
              renderWorkspace(demoState);
            });
          }
        } else {
          dock.innerHTML = "";
        }
      }
    }

    if (typeof FiqhCore !== "undefined") {
      FiqhCore.onSessionState((st) => { if (!isDemoMode && currentStudent) renderWorkspace(st); });
    }
    if (isDemoMode) {
      currentStudent = { student_id: "demo-01", name: "طالب معاينة" };
      renderWorkspace(demoState);
    } else {
      renderJoin(qrCodeFromUrl || (typeof FiqhCore !== "undefined" ? FiqhCore.getState().sessionCode : "4829"));
    }
  }

  /* ========================================================================
     ٣. وضع الصفحة الدراسية الشاملة (v20.0 — Full-Width 100% + Modern Web Drawers)
     ======================================================================== */
  if (pageType === "study") {
    const STORAGE_KEY = `fiqh_study_${LESSON_ID}`;
    const LEGACY_KEY = "fiqh01:study_manuscript";
    const defProg = () => ({
      warmup: [], warmChk: false,
      lab: {}, labChk: false,
      qCases: {}, qChk: false,
      dCases: {}, dChk: false,
      quiz: {}, quizChk: false,
      lens: "all"
    });
    let st = (() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY) || (LESSON_ID === "lesson-01" ? localStorage.getItem(LEGACY_KEY) : null);
        return Object.assign(defProg(), JSON.parse(raw || "{}"));
      } catch { return defProg(); }
    })();
    const save = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
        if (LESSON_ID === "lesson-01") localStorage.setItem(LEGACY_KEY, JSON.stringify(st));
      } catch {}
    };

    const MASALAH_PLATES = {
      "1": { num: "لوحة ٢", title: "مصادر الماء الطهور السبعة في النصوص الشرعية", method: "renderHydroCycle", hostId: "msStudySvg2" },
      "2": { num: "لوحة ٣", title: "حديث أسماء وأركان القياس على التراب", method: "renderProofCircuit", hostId: "msStudySvg3" },
      "3": { num: "لوحة ٤", title: "محاكي خزان القلتين الحيّ (٥–٥٠٠ لتر)", method: "renderLiveQullataynTank", opts: { liters: 220, flow: "still", impurity: "none" }, hostId: "msStudySvg4" },
      "7": { num: "لوحة ٥", title: "مختبر مزج الأواني وسوالب الطهورية", method: "renderLiveVesselLab", opts: { substance: "tea" }, hostId: "msStudySvg5" },
      "8": { num: "لوحة ٦", title: "محرك الشك والاشتباه وحاسبة الثياب", method: "renderDoubtGarmentEngine", opts: { initialMode: "m12" }, hostId: "msStudySvg6" }
    };

    // --- Modern Web Guidance Navigation Drawer (#lessonIndexDrawer) ---
    const indexDrawer = document.getElementById("lessonIndexDrawer");
    const indexScroller = indexDrawer && indexDrawer.querySelector ? indexDrawer.querySelector(".ms-drawer-scroller") : null;
    const indexSheet = indexDrawer && indexDrawer.querySelector ? indexDrawer.querySelector(".ms-drawer-sheet") : null;
    const indexOpenBtns = [
      document.getElementById("btnOpenLessonIndex"),
      document.getElementById("fabOpenLessonIndex")
    ].filter(Boolean);
    const indexCloseBtn = document.getElementById("btnCloseLessonIndex");

    async function openIndexDrawer() {
      if (!indexDrawer) return;
      if (typeof indexDrawer.showModal === "function") {
        try { indexDrawer.showModal(); } catch {}
      } else {
        indexDrawer.open = true;
      }
      indexOpenBtns.forEach((b) => b.setAttribute("aria-expanded", "true"));
      if (indexScroller && indexSheet && typeof indexScroller.scrollTo === "function") {
        const supportsInitial = typeof CSS !== "undefined" && CSS.supports && CSS.supports("scroll-initial-target", "nearest");
        const isRtl = (document.documentElement && document.documentElement.dir === "rtl");
        if (!supportsInitial) {
          const closedX = isRtl ? -(indexSheet.offsetWidth || 320) : (indexScroller.offsetWidth || 320);
          try { indexScroller.scrollTo({ left: closedX, behavior: "instant" }); } catch {}
          if (typeof requestAnimationFrame === "function") {
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          }
        }
        try { indexScroller.scrollTo({ left: 0, behavior: "auto" }); } catch {}
      }
    }

    function closeIndexDrawer(immediate = false) {
      if (!indexDrawer) return;
      const finishClose = () => {
        if (typeof indexDrawer.close === "function") { try { indexDrawer.close(); } catch {} }
        else { indexDrawer.open = false; }
        indexOpenBtns.forEach((b) => b.setAttribute("aria-expanded", "false"));
      };
      if (immediate || !indexScroller || !indexSheet || typeof IntersectionObserver === "undefined" || typeof indexScroller.scrollTo !== "function") {
        finishClose();
        return;
      }
      const isRtl = (document.documentElement && document.documentElement.dir === "rtl");
      const closedX = isRtl ? -(indexSheet.offsetWidth || 320) : (indexScroller.offsetWidth || 320);
      try { indexScroller.scrollTo({ left: closedX, behavior: "auto" }); } catch { finishClose(); }
      clearTimeout(closeIndexDrawer._fallbackT);
      closeIndexDrawer._fallbackT = setTimeout(() => { if (indexDrawer.open) finishClose(); }, 340);
    }

    if (indexDrawer && indexScroller && indexSheet) {
      indexOpenBtns.forEach((b) => b.addEventListener("click", openIndexDrawer));
      if (indexCloseBtn) indexCloseBtn.addEventListener("click", () => closeIndexDrawer(false));

      indexDrawer.addEventListener("click", (e) => {
        if (e.target && !indexSheet.contains(e.target)) closeIndexDrawer(false);
      });
      indexDrawer.addEventListener("cancel", (e) => {
        if (e.cancelable) {
          e.preventDefault();
          closeIndexDrawer(false);
        }
      });

      if (typeof IntersectionObserver !== "undefined") {
        const visibleThreshold = 1 / Math.max(320, (typeof window !== "undefined" && window.innerWidth) || 1024);
        const io = new IntersectionObserver((entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          if (entry.intersectionRatio < visibleThreshold && indexDrawer.open) {
            if (typeof indexDrawer.close === "function") { try { indexDrawer.close(); } catch {} }
            indexOpenBtns.forEach((b) => b.setAttribute("aria-expanded", "false"));
          } else if (entry.intersectionRatio === 1) {
            indexOpenBtns.forEach((b) => b.setAttribute("aria-expanded", "true"));
          }
        }, { root: indexDrawer, threshold: [visibleThreshold, 1] });
        io.observe(indexSheet);
      }

      if (typeof CSS !== "undefined" && CSS.supports && !CSS.supports("animation-timeline: scroll()")) {
        indexScroller.addEventListener("scroll", () => {
          const w = Math.max(1, indexSheet.offsetWidth || 320);
          const ratio = Math.max(0, Math.min(1, 1 - Math.abs(indexScroller.scrollLeft) / w));
          indexDrawer.style.setProperty("--drawer-backdrop", String(ratio));
        }, { passive: true });
      }

      indexDrawer.querySelectorAll("a[href^='#']").forEach((lnk) => {
        lnk.addEventListener("click", () => {
          closeIndexDrawer(true);
        });
      });
    }

    // --- On-Demand Slide-Over / Bottom-Sheet Drawer for هامش الدرس والشرح (#studyGlossDrawer) ---
    const glossDrawer = document.getElementById("studyGlossDrawer");
    const glossOpenBtns = [
      document.getElementById("btnOpenStudyGloss"),
      document.getElementById("fabOpenStudyGloss")
    ].filter(Boolean);
    const glossCloseBtn = document.getElementById("btnCloseStudyGloss");
    let activeGlossMid = null;
    let activeGlossNid = null;

    function openGlossDrawer() {
      if (!glossDrawer) return;
      if (typeof glossDrawer.showModal === "function") {
        try { if (!glossDrawer.open) glossDrawer.showModal(); } catch {}
      } else {
        glossDrawer.open = true;
      }
    }

    function closeGlossDrawer() {
      if (!glossDrawer) return;
      if (typeof glossDrawer.close === "function") { try { glossDrawer.close(); } catch {} }
      else { glossDrawer.open = false; }
    }

    glossOpenBtns.forEach((b) => b.addEventListener("click", openGlossDrawer));
    if (glossCloseBtn) glossCloseBtn.addEventListener("click", closeGlossDrawer);
    if (glossDrawer) {
      glossDrawer.addEventListener("click", (e) => {
        if (e.target === glossDrawer) closeGlossDrawer();
      });
    }

    function showStickyGloss(n, mid, nid) {
      const box = document.getElementById("msStickyGloss");
      const navBox = document.getElementById("msGlossDrawerNav");
      if (!box) return;
      activeGlossMid = mid || activeGlossMid;
      activeGlossNid = nid || activeGlossNid;

      const sum = mid && DATA.masalaSummaries ? DATA.masalaSummaries[mid] : null;
      const enrichHtml = sum && sum.enrich
        ? `<div class="ms-rail-enrich"><details class="ms-acc" open><summary>إثراء مقارن: ${esc(sum.enrichTitle || "فائدة فقهية")}</summary><div class="ms-acc-body">${esc(sum.enrich)}</div></details></div>`
        : "";
      box.innerHTML = `
        <div class="gloss-head">
          <strong>${esc(n.title)}</strong>
          <span class="ms-stamp">${esc(n.kind || "حاشية")}</span>
        </div>
        ${renderRichGlossBody(n)}
        ${enrichHtml}`;

      if (navBox && mid && DATA.text.masail[mid] && DATA.text.masail[mid].notes) {
        const entries = Object.entries(DATA.text.masail[mid].notes);
        const curIdx = Math.max(0, entries.findIndex(([k]) => k === nid));
        navBox.hidden = entries.length <= 1;
        navBox.innerHTML = `
          <button type="button" class="ms-btn" id="btnPrevGloss" ${curIdx <= 0 ? "disabled" : ""}>→ السابقة</button>
          <span class="tabular">حاشية ${toAr(curIdx + 1)} من ${toAr(entries.length)} (م${esc(DATA.text.masail[mid].num)})</span>
          <button type="button" class="ms-btn" id="btnNextGloss" ${curIdx >= entries.length - 1 ? "disabled" : ""}>التالية ←</button>`;
        const prevB = document.getElementById("btnPrevGloss");
        const nextB = document.getElementById("btnNextGloss");
        if (prevB && curIdx > 0) prevB.addEventListener("click", () => showStickyGloss(entries[curIdx - 1][1], mid, entries[curIdx - 1][0]));
        if (nextB && curIdx < entries.length - 1) nextB.addEventListener("click", () => showStickyGloss(entries[curIdx + 1][1], mid, entries[curIdx + 1][0]));
      }
      openGlossDrawer();
    }

    function computeScores() {
      const wSet = new Set(st.warmup);
      const wOk = DATA.warmup.filter((w) => wSet.has(w.id) === w.ok).length;
      let labOk = 0;
      DATA.labLiquids.forEach((l) => {
        const e = st.lab[l.id] || {};
        const exp = l.water ? "yes" : "no";
        if (e.hadath === exp) labOk++;
        if (e.khabath === exp) labOk++;
      });
      const qcOk = DATA.qullataynCases.filter((c) => st.qCases[c.id] === c.a).length;
      const dcOk = DATA.doubtCases.filter((c) => st.dCases[c.id] === c.a).length;
      const qzOk = DATA.quiz.filter((q) => st.quiz[q.id] === q.a).length;
      const grandOk = wOk + labOk + qcOk + dcOk + qzOk;
      const grandTot = DATA.warmup.length + DATA.labLiquids.length * 2 + DATA.qullataynCases.length + DATA.doubtCases.length + DATA.quiz.length;
      const grandPct = Math.round((grandOk / Math.max(1, grandTot)) * 100);
      return { wSet, wOk, labOk, qcOk, dcOk, qzOk, grandOk, grandTot, grandPct };
    }

    function updateStudyBadge() {
      const pct = computeScores().grandPct;
      const badge = document.getElementById("msStudyPctBadge");
      if (badge) badge.textContent = `${toAr(pct)}٪`;
      const drawerBadge = document.getElementById("msDrawerPctBadge");
      if (drawerBadge) drawerBadge.textContent = `${toAr(pct)}٪`;
      if (window.FiqhCatalog && typeof window.FiqhCatalog.saveStudyProgress === "function") {
        window.FiqhCatalog.saveStudyProgress(LESSON_ID, pct);
      }
    }

    function buildStudyShell() {
      const root = document.getElementById("msStudyMain");
      if (!root) return;

      root.innerHTML = `
        <section class="ms-folio-section" id="ms-intro">
          <div class="ms-study-quickbar">
            <div class="ms-study-quickbar-meta">
              <span class="ms-stamp">الصفحة الدراسية الشاملة</span>
              <span class="ms-stamp"><bdi dir="ltr">ISLM 124</bdi></span>
              <span class="ms-stamp">${esc(DATA.syllabus.hours)}</span>
              <span>عرض قراءة كامل متكيّف مع الهاتف والآيباد والحاسوب</span>
            </div>
            <div class="ms-study-quickbar-actions">
              <button type="button" class="ms-btn emerald" id="btnInlineIndex">☰ فهرس الدرس</button>
              <button type="button" class="ms-btn" id="btnInlineGloss">هامش الدرس والشرح</button>
            </div>
          </div>
          <h1>${esc(DATA.title)}</h1>
          <p class="ms-study-lead">${esc(DATA.text.source)}</p>
          ${renderStudentOutcomes(DATA.syllabus.clos, DATA.syllabus.studentIntro, false)}
          <details class="ms-acc" open style="margin-top:0.9rem">
            <summary>التمهيد المنهجي: العبادة والنية والقواعد الحاكمة ومفاتيح المصطلحات</summary>
            <div class="ms-acc-body">
              ${renderIntroPillarsMarkup(DATA.intro)}
              <div style="margin-top:0.95rem">${buildPlateMarkup("لوحة ١", "الدائرة المنطقية لأثر النية في الحدث والخبث", "msStudySvg1", "msStudyZoom1")}</div>
              <div style="margin-top:0.95rem">${renderIntroTermsMarkup(DATA.intro)}</div>
              <div style="margin-top:0.95rem">${buildPlateMarkup("لوحة ١ب", "خريطة أقسام الطهارة الشرعية", "msStudySvgTree", "msStudyZoomTree")}</div>
            </div>
          </details>
        </section>

        <section class="ms-folio-section" id="ms-warm"></section>

        <section class="ms-folio-section" id="ms-masail">
          <h2>المتن والشرح الحرفي الكامل (المسائل ١–١٢)</h2>
          <p class="ms-study-lead">انقر على أي عبارة منقّطة داخل شرح العدة ليفتح لك <strong>هامش الدرس والشرح</strong> فوراً دون أن يضيّق مساحة القراءة.</p>
          ${Object.keys(DATA.text.masail).map((mid) => {
            const sum = DATA.masalaSummaries[mid];
            const notesArr = Object.values(DATA.text.masail[mid].notes || {});
            const plate = MASALAH_PLATES[mid];
            return `
              <article class="ms-masalah-block" id="ms-m-${mid}">
                ${renderSharhMarkup(mid, st.lens)}
                ${renderLedgerSummary(mid)}
                ${plate ? `<div class="ms-masalah-plate-slot">${buildPlateMarkup(plate.num, plate.title, plate.hostId, `${plate.hostId}Zoom`)}</div>` : ""}
                ${sum && sum.enrich ? `
                  <details class="ms-acc">
                    <summary>إثراء مقارن: ${esc(sum.enrichTitle || "فائدة")}</summary>
                    <div class="ms-acc-body">${esc(sum.enrich)}</div>
                  </details>` : ""}
                ${notesArr.length ? `
                  <details class="ms-acc">
                    <summary>عرض جميع حواشي المسألة (${toAr(notesArr.length)})</summary>
                    <div class="ms-acc-body">
                      ${notesArr.map((n) => `
                        <div style="margin-bottom:0.65rem;padding-bottom:0.55rem;border-bottom:1px dashed var(--line)">
                          <strong style="color:var(--emerald);font-family:var(--f-matn);font-size:1rem">${esc(n.title)}</strong>
                          ${renderRichGlossBody(n)}
                        </div>`).join("")}
                    </div>
                  </details>` : ""}
              </article>`;
          }).join("")}
        </section>

        <section class="ms-folio-section" id="ms-lab"></section>
        <section class="ms-folio-section" id="ms-cases"></section>
        <section class="ms-folio-section" id="ms-quiz"></section>`;

      const btnInIdx = document.getElementById("btnInlineIndex");
      if (btnInIdx) btnInIdx.addEventListener("click", openIndexDrawer);
      const btnInGl = document.getElementById("btnInlineGloss");
      if (btnInGl) btnInGl.addEventListener("click", openGlossDrawer);

      mountVisual(document.getElementById("msStudySvg1"), "renderPuritySimulator", "الدائرة المنطقية لأثر النية في الحدث والخبث");
      const sz1 = document.getElementById("msStudyZoom1");
      if (sz1) sz1.addEventListener("click", () => openVisualZoom("الدائرة المنطقية لأثر النية في الحدث والخبث", "renderPuritySimulator"));
      mountVisual(document.getElementById("msStudySvgTree"), "renderPurityTree", "خريطة أقسام الطهارة الشرعية");
      const szt = document.getElementById("msStudyZoomTree");
      if (szt) szt.addEventListener("click", () => openVisualZoom("خريطة أقسام الطهارة الشرعية", "renderPurityTree"));
      Object.values(MASALAH_PLATES).forEach((p) => {
        mountVisual(document.getElementById(p.hostId), p.method, p.title, p.opts);
        const zb = document.getElementById(`${p.hostId}Zoom`);
        if (zb) zb.addEventListener("click", () => openVisualZoom(p.title, p.method, p.opts));
      });

      const masailSection = document.getElementById("ms-masail");
      if (masailSection) {
        bindGlossAndLens(
          masailSection,
          (n, mid, nid) => showStickyGloss(n, mid, nid),
          (nextLens) => {
            st.lens = nextLens;
            save();
            masailSection.querySelectorAll(".ms-sharh").forEach((sh) => { sh.dataset.lens = nextLens; });
            masailSection.querySelectorAll(".ms-lens-btn").forEach((x) => x.classList.toggle("active", x.dataset.lens === nextLens));
          }
        );
      }

      renderInteractiveStudySections();
    }

    function renderInteractiveStudySections() {
      const { wSet, wOk, labOk, qcOk, dcOk, qzOk, grandOk, grandTot, grandPct } = computeScores();
      updateStudyBadge();

      // Warmup
      const warmEl = document.getElementById("ms-warm");
      if (warmEl) {
        warmEl.innerHTML = `
          <h2>التهيئة القبلية (٩ سوائل)</h2>
          <p class="ms-study-lead">حدّد السوائل التي يصحّ بها رفع الحدث أو إزالة النجاسة، ثم تحقّق من إجابتك:</p>
          <div class="ms-picks">${DATA.warmup.map((w) => {
            const sel = wSet.has(w.id);
            const cls = st.warmChk ? (w.ok ? "ok" : (sel ? "bad" : "")) : (sel ? "sel" : "");
            return `<button type="button" class="ms-pick-btn ${cls}" data-wid="${esc(w.id)}"><span class="ms-pick-icon">${renderLiquidIcon(w.id)}</span><span class="ms-pick-lbl">${esc(w.lbl)}${st.warmChk ? (w.ok ? " ✓" : sel ? " ✗" : "") : ""}</span></button>`;
          }).join("")}</div>
          <button type="button" class="ms-btn emerald" id="btnChkWarm">${st.warmChk ? "إخفاء التحليل" : "تحقّق من التهيئة"} (${toAr(wOk)}/${toAr(DATA.warmup.length)})</button>
          ${st.warmChk ? `<div class="ms-hairline-grid" style="margin-top:0.85rem">${DATA.warmup.map((w) => `<div class="ms-hairline-cell ${w.ok ? "is-ok" : "is-bad"}"><div class="ms-liq-cell-head"><span class="ms-liq-icon is-sm">${renderLiquidIcon(w.id)}</span><div class="ms-liq-cell-copy"><strong>${esc(w.lbl)}</strong><div class="ms-liq-cell-sub">${esc(w.why)}</div></div></div></div>`).join("")}</div>` : ""}`;

        warmEl.querySelectorAll("[data-wid]").forEach((b) => {
          b.addEventListener("click", () => {
            const s = new Set(st.warmup);
            if (s.has(b.dataset.wid)) s.delete(b.dataset.wid); else s.add(b.dataset.wid);
            st.warmup = [...s];
            save();
            renderInteractiveStudySections();
          });
        });
        document.getElementById("btnChkWarm").addEventListener("click", () => {
          st.warmChk = !st.warmChk;
          save();
          renderInteractiveStudySections();
        });
      }

      // Lab
      const labEl = document.getElementById("ms-lab");
      if (labEl) {
        labEl.innerHTML = `
          <h2>مختبر السوائل المعاصرة (٨ سوائل × محورين)</h2>
          <p class="ms-study-lead">اختبر كل سائل في محورين مستقلين: رفع الحدث المعنوي، وإزالة النجس الحسي.</p>
          <div class="ms-hairline-grid cols-2">
            ${DATA.labLiquids.map((l) => {
              const e = st.lab[l.id] || {};
              return `
                <div class="ms-hairline-cell ${st.labChk ? (l.water ? "is-ok" : "is-bad") : ""}">
                  <div class="ms-liq-cell-head" style="margin-bottom:0.25rem"><span class="ms-liq-icon is-sm">${renderLiquidIcon(l.id)}</span><strong>${esc(l.lbl)}</strong></div>
                  <div class="ms-lab-axis"><span>رفع الحدث:</span><span style="display:flex;gap:0.25rem">
                    <button type="button" class="ms-btn ${e.hadath === "yes" ? "emerald" : ""}" data-lid="${esc(l.id)}" data-ax="hadath" data-val="yes">يرفع</button>
                    <button type="button" class="ms-btn ${e.hadath === "no" ? "burgundy" : ""}" data-lid="${esc(l.id)}" data-ax="hadath" data-val="no">لا</button>
                  </span></div>
                  <div class="ms-lab-axis"><span>إزالة النجس:</span><span style="display:flex;gap:0.25rem">
                    <button type="button" class="ms-btn ${e.khabath === "yes" ? "emerald" : ""}" data-lid="${esc(l.id)}" data-ax="khabath" data-val="yes">يزيل</button>
                    <button type="button" class="ms-btn ${e.khabath === "no" ? "burgundy" : ""}" data-lid="${esc(l.id)}" data-ax="khabath" data-val="no">لا</button>
                  </span></div>
                  ${st.labChk ? `<div style="margin-top:0.35rem;font-weight:700;font-size:0.76rem;color:${l.water ? "var(--emerald)" : "var(--burgundy)"}">${l.water ? "✓ يرفع ويزيل" : "✗ لا يرفع ولا يزيل"}</div>` : ""}
                </div>`;
            }).join("")}
          </div>
          <button type="button" class="ms-btn emerald" id="btnChkLab" style="margin-top:0.85rem">${st.labChk ? "إخفاء التصحيح" : "تصحيح المختبر"} (${toAr(labOk)}/${toAr(DATA.labLiquids.length * 2)})</button>`;

        labEl.querySelectorAll("[data-lid]").forEach((b) => {
          b.addEventListener("click", () => {
            if (!st.lab[b.dataset.lid]) st.lab[b.dataset.lid] = {};
            st.lab[b.dataset.lid][b.dataset.ax] = b.dataset.val;
            save();
            renderInteractiveStudySections();
          });
        });
        document.getElementById("btnChkLab").addEventListener("click", () => {
          st.labChk = !st.labChk;
          save();
          renderInteractiveStudySections();
        });
      }

      // Cases
      const casesEl = document.getElementById("ms-cases");
      if (casesEl) {
        const combined = [
          ...DATA.qullataynCases.map((c) => ({ c, key: "qCases", chk: st.qChk })),
          ...DATA.doubtCases.map((c) => ({ c, key: "dCases", chk: st.dChk }))
        ];
        casesEl.innerHTML = `
          <h2>تطبيقات القلتين والاشتباه (٨ حالات)</h2>
          ${combined.map(({ c, key, chk }, idx) => `
            <div class="ms-case-item">
              <div class="ms-case-title">حالة ${toAr(idx + 1)}: ${esc(c.title)}</div>
              ${c.o.map((opt, oi) => `<button type="button" class="ms-opt ${chk ? (oi === c.a ? "ok" : (st[key][c.id] === oi ? "bad" : "")) : (st[key][c.id] === oi ? "sel" : "")}" data-ck="${key}" data-cid="${esc(c.id)}" data-oi="${oi}">${esc(opt)}</button>`).join("")}
              ${chk ? `<div class="gloss-example" style="margin-top:0.4rem"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
            </div>`).join("")}
          <button type="button" class="ms-btn emerald" id="btnChkCases" style="margin-top:0.75rem">${st.qChk && st.dChk ? "إخفاء التعليل" : "اعتماد الحالات وكشف التعليل"} (${toAr(qcOk + dcOk)}/٨)</button>`;

        casesEl.querySelectorAll("[data-ck]").forEach((b) => {
          b.addEventListener("click", () => {
            st[b.dataset.ck][b.dataset.cid] = Number(b.dataset.oi);
            save();
            renderInteractiveStudySections();
          });
        });
        document.getElementById("btnChkCases").addEventListener("click", () => {
          const nxt = !(st.qChk && st.dChk);
          st.qChk = nxt;
          st.dChk = nxt;
          save();
          renderInteractiveStudySections();
        });
      }

      // Final Quiz & CLO Breakdown Report
      const quizEl = document.getElementById("ms-quiz");
      if (quizEl) {
        const cloMap = {};
        DATA.quiz.forEach((q) => {
          if (!cloMap[q.lo]) cloMap[q.lo] = { lo: q.lo, ok: 0, total: 0 };
          cloMap[q.lo].total++;
          if (st.quiz[q.id] === q.a) cloMap[q.lo].ok++;
        });
        const cloRows = Object.values(cloMap);

        quizEl.innerHTML = `
          <h2>التقويم الختامي وتقرير إتقانك لأهداف الدرس</h2>
          ${DATA.quiz.map((q, qi) => `
            <div class="ms-case-item">
              <div style="font-size:0.72rem;color:var(--copper-strong);font-weight:700;margin-bottom:0.2rem">س${toAr(qi + 1)} · هدف ${esc(q.lo)}</div>
              <div class="ms-case-title">${esc(q.q)}</div>
              ${q.o.map((opt, oi) => `<button type="button" class="ms-opt ${st.quizChk ? (oi === q.a ? "ok" : (st.quiz[q.id] === oi ? "bad" : "")) : (st.quiz[q.id] === oi ? "sel" : "")}" data-qid="${esc(q.id)}" data-oi="${oi}">${esc(opt)}</button>`).join("")}
              ${st.quizChk ? `<div class="gloss-example" style="margin-top:0.4rem"><strong>التعليل:</strong> ${esc(q.f)}</div>` : ""}
            </div>`).join("")}
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.85rem">
            <button type="button" class="ms-btn emerald" id="btnChkQuiz">${st.quizChk ? "إخفاء النتيجة" : "اعتماد وعرض النتيجة الشاملة"} (${toAr(qzOk)}/${toAr(DATA.quiz.length)})</button>
            <button type="button" class="ms-btn" id="btnResetMs">إعادة ضبط المحاولات</button>
          </div>
          <div class="ms-table-scroll" role="region" tabindex="0" aria-label="تقرير الأداء الشامل">
            <table class="ms-report-table" id="msReportBox" aria-label="تقرير الأداء الشامل">
              <thead>
                <tr><th>المحور / النشاط</th><th>الدرجة</th><th>النسبة</th></tr>
              </thead>
              <tbody>
                <tr><td>التهيئة القبلية (٩ سوائل)</td><td class="tabular">${toAr(wOk)} / ${toAr(DATA.warmup.length)}</td><td class="tabular">${toAr(Math.round((wOk / DATA.warmup.length) * 100))}٪</td></tr>
                <tr><td>مختبر السوائل (محوران)</td><td class="tabular">${toAr(labOk)} / ${toAr(DATA.labLiquids.length * 2)}</td><td class="tabular">${toAr(Math.round((labOk / (DATA.labLiquids.length * 2)) * 100))}٪</td></tr>
                <tr><td>حالات القلتين والاشتباه</td><td class="tabular">${toAr(qcOk + dcOk)} / ٨</td><td class="tabular">${toAr(Math.round(((qcOk + dcOk) / 8) * 100))}٪</td></tr>
                <tr><td>التقويم الختامي المؤصّل</td><td class="tabular">${toAr(qzOk)} / ${toAr(DATA.quiz.length)}</td><td class="tabular">${toAr(Math.round((qzOk / DATA.quiz.length) * 100))}٪</td></tr>
                <tr class="is-total"><td>المجموع الشامل</td><td class="tabular">${toAr(grandOk)} / ${toAr(grandTot)}</td><td class="tabular">${toAr(grandPct)}٪</td></tr>
              </tbody>
            </table>
          </div>
          <div class="ms-table-scroll" role="region" tabindex="0" aria-label="تقرير إتقان أهداف الدرس" style="margin-top:0.75rem">
            <table class="ms-report-table" aria-label="تقرير إتقان أهداف الدرس في التقويم الختامي">
              <thead>
                <tr><th>الهدف (رمز الناتج)</th><th>الإتقان في الاختبار</th><th>النسبة</th></tr>
              </thead>
              <tbody>
                ${cloRows.map((r) => `<tr><td>${esc(r.lo)}</td><td class="tabular">${toAr(r.ok)} / ${toAr(r.total)}</td><td class="tabular">${toAr(Math.round((r.ok / Math.max(1, r.total)) * 100))}٪</td></tr>`).join("")}
              </tbody>
            </table>
          </div>`;

        quizEl.querySelectorAll("[data-qid]").forEach((b) => {
          b.addEventListener("click", () => {
            st.quiz[b.dataset.qid] = Number(b.dataset.oi);
            save();
            renderInteractiveStudySections();
          });
        });
        document.getElementById("btnChkQuiz").addEventListener("click", () => {
          st.quizChk = !st.quizChk;
          save();
          renderInteractiveStudySections();
        });
        document.getElementById("btnResetMs").addEventListener("click", () => {
          st = defProg();
          save();
          renderInteractiveStudySections();
        });
      }
    }

    // Scroll progress fallback
    if (typeof CSS !== "undefined" && CSS.supports && !CSS.supports("animation-timeline", "scroll()")) {
      const prog = document.getElementById("msProgress");
      if (typeof window.addEventListener === "function") {
        window.addEventListener("scroll", () => {
          if (!prog) return;
          const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          prog.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max))})`;
        }, { passive: true });
      }
    }

    // Auto-hiding header fallback
    if (typeof CSS !== "undefined" && CSS.supports && !CSS.supports("container-type", "scroll-state")) {
      const hdr = document.getElementById("msStudyHeader");
      let lastY = window.scrollY || 0;
      if (typeof window.addEventListener === "function") {
        window.addEventListener("scroll", () => {
          if (!hdr) return;
          const y = Math.max(0, window.scrollY || 0);
          if (y !== lastY) {
            hdr.classList.toggle("is-hidden", y > lastY && y > (hdr.offsetHeight || 48));
            lastY = y;
          }
        }, { passive: true });
      }
    }

    buildStudyShell();
  }
})();
