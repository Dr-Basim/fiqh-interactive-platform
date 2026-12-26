/* ==========================================================================
   Style C Engine — Swiss Architectural Hairline Lab (Brilliant.org × Editorial)
   presenter.html (9 strict 100vh dual-stages, ZERO popup text dialogs)
   student.html   (Architectural live response pad, distraction-free focus)
   study.html     (3-Pane workspace: Search rail | Content + 6 sims | Sticky gloss)
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.LESSON_01_DATA;
  const pageType = document.body.dataset.page || "";
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function withDirTransition(dir, fn) {
    if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      try {
        document.startViewTransition({ update: fn, types: [dir || "forward"] });
        return;
      } catch {
        document.startViewTransition(fn);
        return;
      }
    }
    fn();
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById("stToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
  }

  // Theme toggle (light-dark() + persisted meta color-scheme)
  const themeBtn = document.getElementById("btnTheme");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const meta = document.querySelector('meta[name="color-scheme"]');
      const next = meta && meta.content === "dark" ? "light" : "dark";
      if (meta) meta.content = next;
      try {
        localStorage.setItem("fiqh01:st-color-scheme", next);
      } catch {}
    });
  }

  // Safe StudioVisuals mount helper (never throws if parallel file is still loading)
  function mountVisual(methodName, host) {
    if (!host) return false;
    const sv = window.StudioVisuals;
    if (sv && typeof sv[methodName] === "function") {
      host.innerHTML = "";
      try {
        sv[methodName](host);
        return true;
      } catch (err) {
        host.innerHTML = `<div class="sim-fallback">تعذّر تشغيل المحاكي (${esc(methodName)}).</div>`;
        return false;
      }
    }
    host.innerHTML = `<div class="sim-fallback"><strong>المحاكي التفاعلي (${esc(methodName)})</strong><br>يُحمَّل من <code>studio-visuals.js</code> عند اكتماله.</div>`;
    return false;
  }

  // 4-part structured gloss renderer
  function renderRichGlossBody(n) {
    if (!n) return "";
    if (!n.lead && !Array.isArray(n.points)) {
      return `<div class="gloss-lead">${esc(n.body || "")}</div>`;
    }
    const lead = n.lead ? `<div class="gloss-lead">${esc(n.lead)}</div>` : "";
    const pts =
      Array.isArray(n.points) && n.points.length
        ? `<div class="gloss-list">${n.points
            .map(
              (pt) =>
                `<div class="gloss-item tone-${esc(pt.tone || "royal")}"><span class="gloss-item-lbl">${esc(pt.label)}</span><div>${esc(pt.text)}</div></div>`
            )
            .join("")}</div>`
        : "";
    const ex = n.example ? `<div class="gloss-example"><strong>${esc(n.exampleLabel || "مثال وتطبيق")}:</strong> ${esc(n.example)}</div>` : "";
    const src = n.source ? `<div class="gloss-src"><strong>المصدر المعتمد:</strong> ${esc(n.source)}</div>` : "";
    return `${lead}${pts}${ex}${src}`;
  }

  function renderGlossCard(mid, noteId) {
    const m = DATA.text.masail[mid];
    const n = m?.notes?.[noteId];
    if (!n) {
      return `<div class="gloss-empty"><strong>الحاشية التأصيلية</strong><span>انقر على أي عبارة منقّطة في نص الشرح لعرض تحليلها المهيكل (الخلاصة · العناصر · التطبيق · المصدر) مباشرةً هنا دون أي نوافذ منبثقة.</span></div>`;
    }
    return `
      <div class="gloss-card">
        <div class="gloss-header">
          <div>
            <div style="font-size:0.7rem;color:var(--ink-muted);margin-bottom:0.15rem">مسألة ${esc(m.num)} · حاشية مؤصّلة</div>
            <h4>${esc(n.title)}</h4>
          </div>
          <span class="arch-tag royal">${esc(n.kind || "تحرير")}</span>
        </div>
        ${renderRichGlossBody(n)}
      </div>`;
  }

  function renderGlossChips(mid, activeNoteId) {
    const notes = DATA.text.masail[mid]?.notes || {};
    const keys = Object.keys(notes);
    if (!keys.length) return "";
    return `<div class="gloss-chips">${keys
      .map(
        (nid) =>
          `<button type="button" class="gloss-chip ${nid === activeNoteId ? "active" : ""}" data-chip-mid="${esc(mid)}" data-chip-note="${esc(nid)}">${esc(notes[nid].title)}</button>`
      )
      .join("")}</div>`;
  }

  function renderVerbatimBlock(mid, lens = "all", activeNoteId = "") {
    const m = DATA.text.masail[mid];
    if (!m) return "";
    const sharhHtml = (m.sharh || [])
      .map((par) => {
        if (!Array.isArray(par)) return `<p>${esc(par)}</p>`;
        return (
          "<p>" +
          par
            .map(([type, text, noteId]) => {
              const mapped = type === "usul" ? "key" : type;
              const isAct = noteId && noteId === activeNoteId;
              const cls = [
                mapped !== "txt" ? `seg-${mapped}` : "",
                noteId ? "has-note" : "",
                isAct ? "active-note" : ""
              ]
                .filter(Boolean)
                .join(" ");
              const attrs = noteId
                ? ` tabindex="0" role="button" data-mid="${esc(mid)}" data-note="${esc(noteId)}" title="انقر لعرض الحاشية التأصيلية"`
                : "";
              return cls ? `<span class="${cls}"${attrs}>${esc(text)}</span>` : esc(text);
            })
            .join("") +
          "</p>"
        );
      })
      .join("");

    return `
      <div class="st-matn-bar">(${esc(m.num)}) ${esc(m.matn)}</div>
      <div class="st-sharh" data-lens="${esc(lens)}">
        <div class="st-sharh-head">
          <span class="st-sharh-meta">
            <span>شرح العدة — م${esc(m.num)} (ص${esc(m.page || "—")})</span>
            <span class="arch-tag">${Object.keys(m.notes || {}).length} حاشية</span>
          </span>
          <div class="st-lens-group" role="group" aria-label="عدسة التحليل">
            ${[
              ["all", "الكل"],
              ["dalil", "الأدلة"],
              ["usul", "الضوابط"],
              ["plain", "مجرد"]
            ]
              .map(
                ([id, lbl]) =>
                  `<button type="button" class="st-lens-btn ${lens === id ? "active" : ""}" data-lens="${id}">${lbl}</button>`
              )
              .join("")}
          </div>
        </div>
        <div class="st-sharh-body">${sharhHtml}</div>
      </div>`;
  }

  function renderDabitBar(mid) {
    const sum = DATA.masalaSummaries?.[mid];
    if (!sum) return "";
    return `
      <div class="st-dabit-grid">
        <div class="st-dabit-cell hukm"><span class="st-dabit-lbl">الحكم الفقهي</span>${esc(sum.hukm)}</div>
        <div class="st-dabit-cell dabit"><span class="st-dabit-lbl">الضابط</span>${esc(sum.dabit)}</div>
      </div>
      ${sum.enrich ? `<div class="enrich-note"><strong>${esc(sum.enrichTitle || "تطبيق معاصر")}:</strong> ${esc(sum.enrich)}</div>` : ""}`;
  }

  /* ========================================================================
     1. PRESENTER — Strict 100vh Zero-Scroll Dual-Stage (9 Direct Sections)
     ======================================================================== */
  if (pageType === "presenter") {
    const STAGES = [
      { id: "stage-0", title: "المدخل واللغز الاستهلالي ونواتج التعلم", station: 0 },
      { id: "stage-1", title: "التهيئة القبلية (٩ سوائل)", station: 1 },
      { id: "stage-2", title: "م١: أصل الطهورية في الماء", station: 2 },
      { id: "stage-3", title: "م٢: اختصاص الماء بالمائعات", station: 2 },
      { id: "stage-4", title: "مختبر السوائل المعاصرة بمحورين", station: 3 },
      { id: "stage-5", title: "م٣–م٧: القلتان والجاري والتغيّر والسوالب", station: 4 },
      { id: "stage-6", title: "تطبيقات القلتين والماء الجاري (٤ حالات)", station: 5 },
      { id: "stage-7", title: "م٨–م١٢: الشك وخفاء النجاسة والاشتباه", station: 7 },
      { id: "stage-8", title: "التقويم الختامي المؤصّل ولوحة المتميزين", station: 9 }
    ];

    let activeStage = 0;
    let activeLens = "all";
    let s5Mid = "3"; // Masail 3..7
    let s7Mid = "8"; // Masail 8..12
    let s7Live = false;
    let activeQuizIdx = 0;

    // Independent left-pane mode ("sim" | "gloss") & active gloss per text stage
    const leftMode = { 2: "sim", 3: "sim", 5: "sim", 7: "sim" };
    const activeNote = { 2: "", 3: "", 5: "", 7: "" };

    function renderRadarBox(title, body, isClean = false) {
      return `
        <div class="radar-box ${isClean ? "clean" : ""}">
          <div class="radar-head"><span>${esc(title)}</span><span>${isClean ? "مؤشر مستقر" : "رادار الفهم المغلوط"}</span></div>
          <div>${body}</div>
        </div>`;
    }

    function wireTextInteractions(scopeEl, stageIdx, mid, onNotePicked) {
      scopeEl.querySelectorAll(".st-lens-btn").forEach((b) => {
        b.addEventListener("click", () => {
          activeLens = b.dataset.lens;
          const sh = scopeEl.querySelector(".st-sharh");
          if (sh) sh.dataset.lens = activeLens;
          scopeEl.querySelectorAll(".st-lens-btn").forEach((x) => x.classList.toggle("active", x === b));
        });
      });
      scopeEl.querySelectorAll("[data-note]").forEach((sp) => {
        const trigger = () => {
          const nid = sp.dataset.note;
          activeNote[stageIdx] = nid;
          leftMode[stageIdx] = "gloss";
          scopeEl.querySelectorAll("[data-note]").forEach((x) => x.classList.toggle("active-note", x === sp));
          onNotePicked(nid);
        };
        sp.addEventListener("click", trigger);
        sp.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            trigger();
          }
        });
      });
    }

    function wireGlossChips(host, stageIdx, mid, onChange) {
      host.querySelectorAll("[data-chip-note]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeNote[stageIdx] = btn.dataset.chipNote;
          leftMode[stageIdx] = "gloss";
          onChange();
          const sec = document.getElementById(`stage-${stageIdx}`);
          if (sec) {
            sec.querySelectorAll("[data-note]").forEach((x) =>
              x.classList.toggle("active-note", x.dataset.note === activeNote[stageIdx])
            );
          }
        });
      });
    }

    // ---- Stage 0: Intro Puzzle & CLOs ⇄ Purity Simulator ----
    function buildStage0() {
      const sec = document.getElementById("stage-0");
      if (!sec) return;
      sec.innerHTML = `
        <div class="pane-right">
          <div class="pane-head">
            <div class="pane-title-wrap">
              <span class="pane-index">٠١ / ٠٩</span>
              <h1 class="pane-title">المدخل واللغز الاستهلالي ونواتج التعلم</h1>
            </div>
            <span class="arch-tag emerald">مدخل العبادات</span>
          </div>
          <div class="pane-scroll">
            <div class="intro-puzzle">
              <div class="intro-puzzle-q">لماذا نشترط النيّة في الوضوء ولا نشترطها في غسل الثوب من النجاسة؟</div>
              <div class="intro-puzzle-a">الوضوء رفعُ <strong>حَدَثٍ</strong> (عبادة مقصودة لا تصح إلا بنية)، أما إزالة <strong>الخَبَث</strong> فمن باب التروك؛ فيزول ولو نزل المطر على الثوب بلا قصد!</div>
            </div>
            <div class="rule-pair">
              <div><strong style="color:var(--ink)">الأصل في العبادات التوقيف:</strong> لا يُتعبّد إلا بدليل شرعي صحيح؛ فلا يصح التطهير إلا بما شرعه الله.</div>
              <div><strong style="color:var(--ink)">اليقين لا يزول بالشك:</strong> الأصل في المياه والثياب والأماكن الطهارة حتى يتيقن الناقض أو النجاسة.</div>
            </div>
            <table class="clo-table" aria-label="نواتج التعلم المستهدفة">
              <thead>
                <tr>
                  <th>الناتج</th>
                  <th>وصف الناتج (<bdi dir="ltr">ISLM 124</bdi> · ${esc(DATA.syllabus.hours)})</th>
                  <th>الاستراتيجية</th>
                </tr>
              </thead>
              <tbody>
                ${DATA.syllabus.clos
                  .map(
                    (c) =>
                      `<tr><td class="clo-code">${esc(c.code)}</td><td>${esc(c.text)}</td><td style="color:var(--ink-soft);font-size:0.75rem">${esc(c.strategy)}</td></tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
        <div class="pane-left">
          <div class="pane-head">
            <div class="pane-title-wrap">
              <span class="pane-index">SVG</span>
              <h2 class="pane-title">محاكي النية والطهارة الحي</h2>
            </div>
            <span class="arch-tag royal">تفاعلي مباشر</span>
          </div>
          <div class="pane-scroll">
            <div class="sim-host" id="simStage0"></div>
          </div>
        </div>`;
      mountVisual("renderPuritySimulator", document.getElementById("simStage0"));
    }

    // ---- Stage 2: Masala 1 ⇄ [HydroCycle SVG | Gloss] ----
    function buildStage2() {
      const sec = document.getElementById("stage-2");
      if (!sec) return;
      const mid = "1";
      const m = DATA.text.masail[mid];
      sec.innerHTML = `
        <div class="pane-right">
          <div class="pane-head">
            <div class="pane-title-wrap">
              <span class="pane-index">٠٣ / ٠٩</span>
              <h2 class="pane-title">مسألة ${esc(m.num)}: ${esc(m.title)}</h2>
            </div>
            <span class="arch-tag">ص ${esc(m.page || "١٣")}</span>
          </div>
          <div class="pane-scroll" id="s2Right">
            ${renderVerbatimBlock(mid, activeLens, activeNote[2])}
            ${renderDabitBar(mid)}
          </div>
        </div>
        <div class="pane-left">
          <div class="pane-head">
            <div class="seg-tabs" role="tablist" aria-label="عرض اللوحة اليسرى">
              <button type="button" class="seg-tab" role="tab" aria-selected="${leftMode[2] === "sim"}" data-s2mode="sim">المحاكي التفاعلي SVG</button>
              <button type="button" class="seg-tab" role="tab" aria-selected="${leftMode[2] === "gloss"}" data-s2mode="gloss">الحاشية التأصيلية</button>
            </div>
            <span class="arch-tag emerald">م${esc(m.num)}</span>
          </div>
          <div class="pane-scroll" id="s2Left"></div>
        </div>`;

      const paintLeft = () => {
        const left = document.getElementById("s2Left");
        sec.querySelectorAll("[data-s2mode]").forEach((b) =>
          b.setAttribute("aria-selected", String(b.dataset.s2mode === leftMode[2]))
        );
        if (leftMode[2] === "sim") {
          left.innerHTML = `<div class="sim-host" id="simStage2"></div>`;
          mountVisual("renderHydroCycle", document.getElementById("simStage2"));
        } else {
          left.innerHTML = `${renderGlossChips(mid, activeNote[2])}${renderGlossCard(mid, activeNote[2])}`;
          wireGlossChips(left, 2, mid, paintLeft);
        }
      };

      sec.querySelectorAll("[data-s2mode]").forEach((b) =>
        b.addEventListener("click", () => {
          leftMode[2] = b.dataset.s2mode;
          paintLeft();
        })
      );
      wireTextInteractions(document.getElementById("s2Right"), 2, mid, paintLeft);
      paintLeft();
    }

    // ---- Stage 3: Masala 2 ⇄ [ProofCircuit SVG | Gloss] ----
    function buildStage3() {
      const sec = document.getElementById("stage-3");
      if (!sec) return;
      const mid = "2";
      const m = DATA.text.masail[mid];
      sec.innerHTML = `
        <div class="pane-right">
          <div class="pane-head">
            <div class="pane-title-wrap">
              <span class="pane-index">٠٤ / ٠٩</span>
              <h2 class="pane-title">مسألة ${esc(m.num)}: ${esc(m.title)}</h2>
            </div>
            <span class="arch-tag">ص ${esc(m.page || "—")}</span>
          </div>
          <div class="pane-scroll" id="s3Right">
            ${renderVerbatimBlock(mid, activeLens, activeNote[3])}
            ${renderDabitBar(mid)}
          </div>
        </div>
        <div class="pane-left">
          <div class="pane-head">
            <div class="seg-tabs" role="tablist" aria-label="عرض اللوحة اليسرى">
              <button type="button" class="seg-tab" role="tab" aria-selected="${leftMode[3] === "sim"}" data-s3mode="sim">البرهان الأصولي SVG</button>
              <button type="button" class="seg-tab" role="tab" aria-selected="${leftMode[3] === "gloss"}" data-s3mode="gloss">الحاشية التأصيلية</button>
            </div>
            <span class="arch-tag emerald">م${esc(m.num)}</span>
          </div>
          <div class="pane-scroll" id="s3Left"></div>
        </div>`;

      const paintLeft = () => {
        const left = document.getElementById("s3Left");
        sec.querySelectorAll("[data-s3mode]").forEach((b) =>
          b.setAttribute("aria-selected", String(b.dataset.s3mode === leftMode[3]))
        );
        if (leftMode[3] === "sim") {
          left.innerHTML = `<div class="sim-host" id="simStage3"></div>`;
          mountVisual("renderProofCircuit", document.getElementById("simStage3"));
        } else {
          left.innerHTML = `${renderGlossChips(mid, activeNote[3])}${renderGlossCard(mid, activeNote[3])}`;
          wireGlossChips(left, 3, mid, paintLeft);
        }
      };

      sec.querySelectorAll("[data-s3mode]").forEach((b) =>
        b.addEventListener("click", () => {
          leftMode[3] = b.dataset.s3mode;
          paintLeft();
        })
      );
      wireTextInteractions(document.getElementById("s3Right"), 3, mid, paintLeft);
      paintLeft();
    }

    // ---- Stage 5: Masail 3..7 ⇄ [QullataynTank (3-6) / VesselLab (7) | Gloss] ----
    function buildStage5() {
      const sec = document.getElementById("stage-5");
      if (!sec) return;
      const m = DATA.text.masail[s5Mid];
      const isVessel = s5Mid === "7";
      sec.innerHTML = `
        <div class="pane-right">
          <div class="pane-head">
            <div class="pane-title-wrap">
              <span class="pane-index">٠٦ / ٠٩</span>
              <h2 class="pane-title">م${esc(m.num)}: ${esc(m.title)}</h2>
            </div>
            <div class="seg-tabs" role="tablist" aria-label="اختر المسألة">
              ${["3", "4", "5", "6", "7"]
                .map(
                  (id) =>
                    `<button type="button" class="seg-tab" role="tab" aria-selected="${s5Mid === id}" data-s5mid="${id}">م${esc(DATA.text.masail[id].num)}</button>`
                )
                .join("")}
            </div>
          </div>
          <div class="pane-scroll" id="s5Right">
            ${renderVerbatimBlock(s5Mid, activeLens, activeNote[5])}
            ${renderDabitBar(s5Mid)}
          </div>
        </div>
        <div class="pane-left">
          <div class="pane-head">
            <div class="seg-tabs" role="tablist" aria-label="عرض اللوحة اليسرى">
              <button type="button" class="seg-tab" role="tab" aria-selected="${leftMode[5] === "sim"}" data-s5mode="sim">${isVessel ? "مختبر مزج الإناء SVG" : "محاكي خزان القلتين SVG"}</button>
              <button type="button" class="seg-tab" role="tab" aria-selected="${leftMode[5] === "gloss"}" data-s5mode="gloss">الحاشية التأصيلية</button>
            </div>
            <span class="arch-tag ${isVessel ? "amber" : "emerald"}">محطة ${isVessel ? "٦" : "٤"}</span>
          </div>
          <div class="pane-scroll" id="s5Left"></div>
        </div>`;

      const paintLeft = () => {
        const left = document.getElementById("s5Left");
        sec.querySelectorAll("[data-s5mode]").forEach((b) =>
          b.setAttribute("aria-selected", String(b.dataset.s5mode === leftMode[5]))
        );
        if (leftMode[5] === "sim") {
          left.innerHTML = `<div class="sim-host" id="simStage5"></div>`;
          mountVisual(isVessel ? "renderLiveVesselLab" : "renderLiveQullataynTank", document.getElementById("simStage5"));
        } else {
          left.innerHTML = `${renderGlossChips(s5Mid, activeNote[5])}${renderGlossCard(s5Mid, activeNote[5])}`;
          wireGlossChips(left, 5, s5Mid, paintLeft);
        }
      };

      sec.querySelectorAll("[data-s5mid]").forEach((b) =>
        b.addEventListener("click", () => {
          s5Mid = b.dataset.s5mid;
          activeNote[5] = "";
          buildStage5();
          if (typeof FiqhCore !== "undefined") FiqhCore.setStation(s5Mid === "7" ? 6 : 4);
        })
      );
      sec.querySelectorAll("[data-s5mode]").forEach((b) =>
        b.addEventListener("click", () => {
          leftMode[5] = b.dataset.s5mode;
          paintLeft();
        })
      );
      wireTextInteractions(document.getElementById("s5Right"), 5, s5Mid, paintLeft);
      paintLeft();
    }

    // ---- Stage 7: Masail 8..12 OR Live Doubt Cases ⇄ [DoubtGarmentEngine | Gloss/LiveVotes] ----
    function buildStage7(forceRebuildRight = true) {
      const sec = document.getElementById("stage-7");
      if (!sec) return;
      const st = typeof FiqhCore !== "undefined" ? FiqhCore.getState() : { responses: {}, isLocked: false, revealAnswer: false };
      const showAns = Boolean(st.isLocked || st.revealAnswer);

      if (forceRebuildRight || !document.getElementById("s7Right")) {
        const m = DATA.text.masail[s7Mid];
        sec.innerHTML = `
          <div class="pane-right">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">٠٨ / ٠٩</span>
                <h2 class="pane-title">${s7Live ? "تطبيق حي: حالات الشك والاشتباه (٤ حالات)" : `م${esc(m.num)}: ${esc(m.title)}`}</h2>
              </div>
              <div class="seg-tabs" role="tablist" aria-label="اختر المسألة أو التطبيق الحي">
                ${["8", "9", "10", "11", "12"]
                  .map(
                    (id) =>
                      `<button type="button" class="seg-tab" role="tab" aria-selected="${!s7Live && s7Mid === id}" data-s7mid="${id}">م${esc(DATA.text.masail[id].num)}</button>`
                  )
                  .join("")}
                <button type="button" class="seg-tab" role="tab" aria-selected="${s7Live}" data-s7live="1">تطبيق حي ٤</button>
              </div>
            </div>
            <div class="pane-scroll" id="s7Right"></div>
          </div>
          <div class="pane-left">
            <div class="pane-head">
              <div class="seg-tabs" role="tablist" aria-label="عرض اللوحة اليسرى">
                <button type="button" class="seg-tab" role="tab" aria-selected="${!s7Live && leftMode[7] === "sim"}" data-s7mode="sim">محرك الشك والثياب SVG</button>
                <button type="button" class="seg-tab" role="tab" aria-selected="${!s7Live && leftMode[7] === "gloss"}" data-s7mode="gloss">${s7Live ? "نبض القاعة + الرادار" : "الحاشية التأصيلية"}</button>
              </div>
              <span class="arch-tag ${s7Live ? "amber" : "emerald"}">محطة ${s7Live ? "٨" : "٧"}</span>
            </div>
            <div class="pane-scroll" id="s7Left"></div>
          </div>`;

        sec.querySelectorAll("[data-s7mid]").forEach((b) =>
          b.addEventListener("click", () => {
            const wasLive = s7Live;
            s7Live = false;
            s7Mid = b.dataset.s7mid;
            activeNote[7] = "";
            if (wasLive) leftMode[7] = "sim";
            buildStage7(true);
            if (typeof FiqhCore !== "undefined") FiqhCore.setStation(7);
          })
        );
        sec.querySelector("[data-s7live]").addEventListener("click", () => {
          s7Live = true;
          leftMode[7] = "gloss";
          buildStage7(true);
          if (typeof FiqhCore !== "undefined") FiqhCore.setStation(8);
        });
        sec.querySelectorAll("[data-s7mode]").forEach((b) =>
          b.addEventListener("click", () => {
            leftMode[7] = b.dataset.s7mode;
            paintStage7Left(typeof FiqhCore !== "undefined" ? FiqhCore.getState() : st);
          })
        );
      }

      const right = document.getElementById("s7Right");
      if (s7Live) {
        right.innerHTML = `
          <div class="case-list">
            ${DATA.doubtCases
              .map(
                (c, i) => `
              <div class="case-row">
                <div class="case-row-q">حالة ${i + 1}: ${esc(c.title)}</div>
                <div class="case-row-opts">
                  ${c.o.map((opt, oi) => `<span class="case-opt-pill ${showAns && oi === c.a ? "ok" : ""}">${esc(opt)}${showAns && oi === c.a ? " ✓" : ""}</span>`).join("")}
                </div>
                ${showAns ? `<div class="case-row-why"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
              </div>`
              )
              .join("")}
          </div>`;
      } else if (forceRebuildRight) {
        right.innerHTML = `${renderVerbatimBlock(s7Mid, activeLens, activeNote[7])}${renderDabitBar(s7Mid)}`;
        wireTextInteractions(right, 7, s7Mid, () => paintStage7Left(typeof FiqhCore !== "undefined" ? FiqhCore.getState() : st));
      }

      paintStage7Left(st);
    }

    function paintStage7Left(st) {
      const sec = document.getElementById("stage-7");
      const left = document.getElementById("s7Left");
      if (!sec || !left) return;

      sec.querySelectorAll("[data-s7mode]").forEach((b) =>
        b.setAttribute("aria-selected", String(b.dataset.s7mode === leftMode[7]))
      );

      if (s7Live) {
        if (leftMode[7] === "sim") {
          left.innerHTML = `<div class="sim-host" id="simStage7"></div>`;
          mountVisual("renderDoubtGarmentEngine", document.getElementById("simStage7"));
          return;
        }
        const allResp = Object.values(st.responses || {});
        const showAns = Boolean(st.isLocked || st.revealAnswer);
        const ids = DATA.doubtCases.map((c) => c.id);
        const rel = allResp.filter((r) => ids.includes(r.activity_id));
        const parts = new Set(rel.map((r) => r.student_id)).size;

        let worst = null;
        DATA.doubtCases.forEach((c, i) => {
          const cr = rel.filter((r) => r.activity_id === c.id);
          if (!cr.length) return;
          const wrongCounts = c.o.map((opt, oi) => ({
            oi,
            opt,
            cnt: oi === c.a ? 0 : cr.filter((r) => r.payload === oi).length
          }));
          wrongCounts.sort((a, b) => b.cnt - a.cnt);
          if (wrongCounts[0].cnt > 0 && (!worst || wrongCounts[0].cnt > worst.cnt)) {
            worst = { caseNum: i + 1, cnt: wrongCounts[0].cnt, tot: cr.length, opt: wrongCounts[0].opt, why: c.f };
          }
        });

        const avgPct = (() => {
          const rates = DATA.doubtCases
            .map((c) => {
              const cr = rel.filter((r) => r.activity_id === c.id);
              return cr.length ? (cr.filter((r) => r.payload === c.a).length / cr.length) * 100 : null;
            })
            .filter((x) => x !== null);
          return rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : 0;
        })();

        left.innerHTML = `
          <div class="live-kpi-strip">
            <div class="live-kpi"><span class="live-kpi-val">${parts}</span><span class="live-kpi-lbl">مشارك</span></div>
            <div class="live-kpi"><span class="live-kpi-val">${rel.length}</span><span class="live-kpi-lbl">إجابة مسجّلة</span></div>
            <div class="live-kpi"><span class="live-kpi-val">${showAns ? `${avgPct}%` : "—"}</span><span class="live-kpi-lbl">متوسط الصواب</span></div>
          </div>
          <div>
            ${DATA.doubtCases
              .map((c, i) => {
                const cr = rel.filter((r) => r.activity_id === c.id);
                const pct = cr.length ? Math.round((cr.filter((r) => r.payload === c.a).length / cr.length) * 100) : 0;
                return `<div class="bar-row">
                  <div class="bar-lbl"><span>حالة ${i + 1}: ${esc(c.title.slice(0, 38))}…</span><span class="num">${showAns ? `${pct}% صواب` : `${cr.length} صوت`}</span></div>
                  <div class="bar-track"><div class="bar-fill ${showAns ? (pct >= 70 ? "ok" : "amber") : ""}" style="width:${showAns ? pct : Math.min(100, cr.length * 20)}%"></div></div>
                </div>`;
              })
              .join("")}
          </div>
          ${
            worst
              ? renderRadarBox(
                  `بؤرة لبس في حالة ${worst.caseNum}`,
                  `اختار <strong>${worst.cnt}</strong> من ${worst.tot} خياراً غير صحيح: «${esc(worst.opt)}». ${showAns ? esc(worst.why) : "نبّه القاعة إلى قاعدة اليقين وعدم الالتفات للشك عند الكشف."}`,
                  false
                )
              : renderRadarBox(
                  rel.length ? "إجابات منضبطة" : "بانتظار استجابات الطلاب",
                  rel.length
                    ? "لم تُرصد بؤرة فهم مغلوط بارزة في حالات الاشتباه."
                    : "فعّل رمز الباركود ليبدأ الطلاب بالتصويت وتظهر بؤر الفهم المغلوط فوراً.",
                  true
                )
          }`;
        return;
      }

      if (leftMode[7] === "sim") {
        left.innerHTML = `<div class="sim-host" id="simStage7"></div>`;
        mountVisual("renderDoubtGarmentEngine", document.getElementById("simStage7"));
      } else {
        left.innerHTML = `${renderGlossChips(s7Mid, activeNote[7])}${renderGlossCard(s7Mid, activeNote[7])}`;
        wireGlossChips(left, 7, s7Mid, () => paintStage7Left(typeof FiqhCore !== "undefined" ? FiqhCore.getState() : st));
      }
    }

    // ---- Dynamic Live Exercise Stages (1, 4, 6, 8) ----
    function renderDynamicStages(st) {
      const showAns = Boolean(st.isLocked || st.revealAnswer);
      const allResp = Object.values(st.responses || {});

      // Stage 1: Warmup (9 liquids)
      const s1 = document.getElementById("stage-1");
      if (s1) {
        const wResp = allResp.filter((r) => r.activity_id === "warmup");
        const wTot = Math.max(1, wResp.length);
        const falsePos = DATA.warmup
          .filter((w) => !w.ok)
          .map((w) => ({
            w,
            cnt: wResp.filter((r) => Array.isArray(r.payload) && r.payload.includes(w.id)).length
          }))
          .sort((a, b) => b.cnt - a.cnt)[0];
        const avgOk = wResp.length
          ? Math.round(
              (wResp.reduce((sum, r) => {
                const set = new Set(Array.isArray(r.payload) ? r.payload : []);
                return sum + DATA.warmup.filter((w) => set.has(w.id) === w.ok).length / DATA.warmup.length;
              }, 0) /
                wResp.length) *
                100
            )
          : 0;

        s1.innerHTML = `
          <div class="pane-right">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">٠٢ / ٠٩</span>
                <h2 class="pane-title">التهيئة القبلية: بأي السوائل يصح الوضوء؟</h2>
              </div>
              <span class="arch-tag ${showAns ? "emerald" : "amber"}">${showAns ? "تم الكشف" : "تصويت نشط · محطة ١"}</span>
            </div>
            <div class="pane-scroll">
              <div class="hairline-grid-3">
                ${DATA.warmup
                  .map(
                    (w) => `
                  <div class="hl-cell ${showAns ? (w.ok ? "ok" : "bad") : ""}">
                    <strong>${esc(w.lbl)} ${showAns ? (w.ok ? "✓" : "✗") : ""}</strong>
                    <small>${showAns ? esc(w.why) : "بانتظار قفل الإجابات وكشف التعليل"}</small>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
          <div class="pane-left">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">حي</span>
                <h2 class="pane-title">نبض القاعة ورادار الفهم المغلوط</h2>
              </div>
              <span class="arch-tag">${wResp.length} مشارك</span>
            </div>
            <div class="pane-scroll">
              <div class="live-kpi-strip">
                <div class="live-kpi"><span class="live-kpi-val">${wResp.length}</span><span class="live-kpi-lbl">مشارك</span></div>
                <div class="live-kpi"><span class="live-kpi-val">${DATA.warmup.filter((w) => w.ok).length}/9</span><span class="live-kpi-lbl">سوائل طهورة</span></div>
                <div class="live-kpi"><span class="live-kpi-val">${showAns ? `${avgOk}%` : "—"}</span><span class="live-kpi-lbl">متوسط الدقة</span></div>
              </div>
              <div>
                ${DATA.warmup
                  .map((w) => {
                    const cnt = wResp.filter((r) => Array.isArray(r.payload) && r.payload.includes(w.id)).length;
                    const pct = wResp.length ? Math.round((cnt / wTot) * 100) : 0;
                    return `<div class="bar-row">
                      <div class="bar-lbl"><span>${esc(w.lbl)}</span><span class="num">${pct}% (${cnt})</span></div>
                      <div class="bar-track"><div class="bar-fill ${showAns ? (w.ok ? "ok" : "bad") : ""}" style="width:${pct}%"></div></div>
                    </div>`;
                  })
                  .join("")}
              </div>
              ${
                falsePos && falsePos.cnt > 0
                  ? renderRadarBox(
                      `أبرز خلط: ${falsePos.w.lbl}`,
                      `عدّه <strong>${falsePos.cnt}</strong> من ${wResp.length} صالحاً للوضوء (${Math.round((falsePos.cnt / wTot) * 100)}%). وجّه النقاش نحو شرط بقاء اسم الماء المطلق.`,
                      false
                    )
                  : renderRadarBox(
                      wResp.length ? "تصوّر مبدئي سليم" : "بانتظار تصويت القاعة",
                      wResp.length
                        ? "لم يُسجَّل خلط شائع في السوائل غير المطهّرة."
                        : "يختار الطلاب السوائل الصالحة للوضوء من أجهزتهم (اضغط L لقفل الإجابات وكشف الصواب).",
                      true
                    )
              }
            </div>
          </div>`;
      }

      // Stage 4: Contemporary Liquids 2-Axis Lab (station 3)
      const s4 = document.getElementById("stage-4");
      if (s4) {
        const lResp = allResp.filter((r) => r.activity_id === "lab");
        const lTot = Math.max(1, lResp.length);
        const worstLab = DATA.labLiquids
          .map((l) => {
            const exp = l.water ? "yes" : "no";
            const errs = lResp.filter((r) => {
              const e = r.payload?.[l.id] || {};
              return (e.hadath && e.hadath !== exp) || (e.khabath && e.khabath !== exp);
            }).length;
            return { l, errs };
          })
          .sort((a, b) => b.errs - a.errs)[0];

        s4.innerHTML = `
          <div class="pane-right">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">٠٥ / ٠٩</span>
                <h2 class="pane-title">مختبر السوائل المعاصرة (رفع الحدث × إزالة النجس)</h2>
              </div>
              <span class="arch-tag ${showAns ? "emerald" : "amber"}">${showAns ? "تم الكشف" : "تصويت نشط · محطة ٣"}</span>
            </div>
            <div class="pane-scroll">
              <div class="hairline-grid-2">
                ${DATA.labLiquids
                  .map(
                    (l) => `
                  <div class="hl-cell ${showAns ? (l.water ? "ok" : "bad") : ""}">
                    <strong>${esc(l.lbl)}</strong>
                    <small>${showAns ? (l.water ? "✓ ماء طهور: يرفع الحدث ويزيل النجس" : "✗ مائع غير الماء: لا يرفع الحدث ولا يزيل النجس") : "يختبر الطالب المحورين: الحدث والخَبَث"}</small>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
          <div class="pane-left">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">حي</span>
                <h2 class="pane-title">توزيع المحورين ورادار الفهم المغلوط</h2>
              </div>
              <span class="arch-tag">${lResp.length} مشارك</span>
            </div>
            <div class="pane-scroll">
              <div>
                ${DATA.labLiquids
                  .map((l) => {
                    const hYes = lResp.filter((r) => r.payload?.[l.id]?.hadath === "yes").length;
                    const kYes = lResp.filter((r) => r.payload?.[l.id]?.khabath === "yes").length;
                    const hp = lResp.length ? Math.round((hYes / lTot) * 100) : 0;
                    const kp = lResp.length ? Math.round((kYes / lTot) * 100) : 0;
                    return `<div class="bar-row">
                      <div class="bar-lbl"><span>${esc(l.lbl)}</span><span class="num">حدث ${hp}% · نجس ${kp}%</span></div>
                      <div class="bar-track"><div class="bar-fill ${showAns ? (l.water ? "ok" : "bad") : ""}" style="width:${Math.round((hp + kp) / 2)}%"></div></div>
                    </div>`;
                  })
                  .join("")}
              </div>
              ${
                worstLab && worstLab.errs > 0
                  ? renderRadarBox(
                      `التباس متكرر: ${worstLab.l.lbl}`,
                      `أخطأ <strong>${worstLab.errs}</strong> من ${lResp.length} في أحد المحورين. ذكّر القاعة بقاعدة مسألة ٢: الماء شرط لرفع الحدث وإزالة النجس معاً.`,
                      false
                    )
                  : renderRadarBox(
                      lResp.length ? "تمييز ممتاز بين المحورين" : "بانتظار نتائج المختبر",
                      lResp.length
                        ? "لم تُرصد نسبة خطأ مؤثرة في اختبار المحورين."
                        : "يصوّت الطلاب على كل سائل في محورَي (رفع الحدث) و(إزالة النجس).",
                      true
                    )
              }
            </div>
          </div>`;
      }

      // Stage 6: Qullatayn 4 live cases (station 5)
      const s6 = document.getElementById("stage-6");
      if (s6) {
        const ids = DATA.qullataynCases.map((c) => c.id);
        const rel = allResp.filter((r) => ids.includes(r.activity_id));
        const parts = new Set(rel.map((r) => r.student_id)).size;

        let worst = null;
        DATA.qullataynCases.forEach((c, i) => {
          const cr = rel.filter((r) => r.activity_id === c.id);
          if (!cr.length) return;
          const wrongCounts = c.o.map((opt, oi) => ({
            oi,
            opt,
            cnt: oi === c.a ? 0 : cr.filter((r) => r.payload === oi).length
          }));
          wrongCounts.sort((a, b) => b.cnt - a.cnt);
          if (wrongCounts[0].cnt > 0 && (!worst || wrongCounts[0].cnt > worst.cnt)) {
            worst = { caseNum: i + 1, cnt: wrongCounts[0].cnt, tot: cr.length, opt: wrongCounts[0].opt, why: c.f };
          }
        });

        s6.innerHTML = `
          <div class="pane-right">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">٠٧ / ٠٩</span>
                <h2 class="pane-title">تطبيقات القلتين والماء الجاري (٤ حالات حية)</h2>
              </div>
              <span class="arch-tag ${showAns ? "emerald" : "amber"}">${showAns ? "تم الكشف" : "تصويت نشط · محطة ٥"}</span>
            </div>
            <div class="pane-scroll">
              <div class="case-list">
                ${DATA.qullataynCases
                  .map(
                    (c, i) => `
                  <div class="case-row">
                    <div class="case-row-q">حالة ${i + 1}: ${esc(c.title)}</div>
                    <div class="case-row-opts">
                      ${c.o.map((opt, oi) => `<span class="case-opt-pill ${showAns && oi === c.a ? "ok" : ""}">${esc(opt)}${showAns && oi === c.a ? " ✓" : ""}</span>`).join("")}
                    </div>
                    ${showAns ? `<div class="case-row-why"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
          <div class="pane-left">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">حي</span>
                <h2 class="pane-title">التصويت الحي ورادار الفهم المغلوط</h2>
              </div>
              <span class="arch-tag">${parts} مشارك</span>
            </div>
            <div class="pane-scroll">
              <div class="live-kpi-strip">
                <div class="live-kpi"><span class="live-kpi-val">${parts}</span><span class="live-kpi-lbl">مشارك</span></div>
                <div class="live-kpi"><span class="live-kpi-val">${rel.length}</span><span class="live-kpi-lbl">إجابة</span></div>
                <div class="live-kpi"><span class="live-kpi-val">4</span><span class="live-kpi-lbl">حالات تطبيقية</span></div>
              </div>
              <div>
                ${DATA.qullataynCases
                  .map((c, i) => {
                    const cr = rel.filter((r) => r.activity_id === c.id);
                    const pct = cr.length ? Math.round((cr.filter((r) => r.payload === c.a).length / cr.length) * 100) : 0;
                    return `<div class="bar-row">
                      <div class="bar-lbl"><span>حالة ${i + 1} (${cr.length} صوت)</span><span class="num">${showAns ? `${pct}% صواب` : "نشط"}</span></div>
                      <div class="bar-track"><div class="bar-fill ${showAns ? (pct >= 70 ? "ok" : "amber") : ""}" style="width:${showAns ? pct : Math.min(100, cr.length * 18)}%"></div></div>
                    </div>`;
                  })
                  .join("")}
              </div>
              ${
                worst
                  ? renderRadarBox(
                      `أبرز خلط في حالة ${worst.caseNum}`,
                      `اختار <strong>${worst.cnt}</strong> من ${worst.tot}: «${esc(worst.opt)}». ${showAns ? esc(worst.why) : "تأكّد من تفريق الطلاب بين القليل الراكد، الكثير (≥ قلتين)، والجاري."}`,
                      false
                    )
                  : renderRadarBox(
                      rel.length ? "تطبيق دقيق للضوابط" : "بانتظار إجابات الحالات",
                      rel.length
                        ? "لم تُرصد بؤرة لبس واضحة في تطبيقات القلتين."
                        : "عند تصويت الطلاب ستظهر نسبة الدقة وأبرز خيار مضلل هنا.",
                      true
                    )
              }
            </div>
          </div>`;
      }

      // Stage 7 dynamic refresh if on live mode
      if (s7Live) {
        buildStage7(false);
      }

      // Stage 8: Final Quiz (10 questions) + Misconception Radar + Honor Roll
      const s8 = document.getElementById("stage-8");
      if (s8) {
        const q = DATA.quiz[activeQuizIdx];
        const qResp = allResp.filter((r) => r.activity_id === q.id);
        const tot = Math.max(1, qResp.length);
        const honors =
          typeof BlackboardBridge !== "undefined" ? BlackboardBridge.getHonorRoll(st, DATA.quiz.length) : [];
        const wrongTop = q.o
          .map((opt, oi) => ({ oi, opt, cnt: oi === q.a ? 0 : qResp.filter((r) => r.payload === oi).length }))
          .sort((a, b) => b.cnt - a.cnt)[0];

        s8.innerHTML = `
          <div class="pane-right">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">٠٩ / ٠٩</span>
                <h2 class="pane-title">التقويم الختامي المؤصّل</h2>
              </div>
              <span class="arch-tag royal">${esc(q.lo)}</span>
            </div>
            <div class="pane-scroll">
              <div class="seg-tabs" role="tablist" aria-label="اختر سؤال التقويم" style="flex-wrap:wrap;width:100%">
                ${DATA.quiz
                  .map(
                    (qq, idx) =>
                      `<button type="button" class="seg-tab" role="tab" aria-selected="${idx === activeQuizIdx}" data-sqi="${idx}">س${idx + 1}</button>`
                  )
                  .join("")}
              </div>
              <h3 style="font-size:1.12rem;line-height:1.55">${esc(q.q)}</h3>
              <div style="display:flex;flex-direction:column;gap:0.45rem">
                ${q.o
                  .map(
                    (opt, oi) => `
                  <div class="quiz-opt-row ${showAns && oi === q.a ? "ok" : ""}">
                    <span class="quiz-opt-num">0${oi + 1}</span>
                    <span>${esc(opt)}${showAns && oi === q.a ? " ✓" : ""}</span>
                  </div>`
                  )
                  .join("")}
              </div>
              ${showAns ? `<div class="case-row-why"><strong>التعليل الفقهي:</strong> ${esc(q.f)}</div>` : ""}
            </div>
          </div>
          <div class="pane-left">
            <div class="pane-head">
              <div class="pane-title-wrap">
                <span class="pane-index">حي</span>
                <h2 class="pane-title">التوزيع والرادار ولوحة المتميزين</h2>
              </div>
              <span class="arch-tag">${qResp.length} إجابة</span>
            </div>
            <div class="pane-scroll">
              <div>
                ${q.o
                  .map((opt, oi) => {
                    const cnt = qResp.filter((r) => r.payload === oi).length;
                    const pct = qResp.length ? Math.round((cnt / tot) * 100) : 0;
                    return `<div class="bar-row">
                      <div class="bar-lbl"><span>خيار ${oi + 1}: ${esc(opt.slice(0, 32))}${opt.length > 32 ? "…" : ""}</span><span class="num">${pct}% (${cnt})</span></div>
                      <div class="bar-track"><div class="bar-fill ${showAns ? (oi === q.a ? "ok" : "bad") : ""}" style="width:${pct}%"></div></div>
                    </div>`;
                  })
                  .join("")}
              </div>
              ${
                wrongTop && wrongTop.cnt > 0
                  ? renderRadarBox(
                      `أكثر إجابة مضلّلة (${Math.round((wrongTop.cnt / tot) * 100)}%)`,
                      `اختار <strong>${wrongTop.cnt}</strong>: «${esc(wrongTop.opt)}». ${showAns ? esc(q.f) : "ناقش سبب استبعاد هذا الخيار بعد كشف الإجابة."}`,
                      false
                    )
                  : renderRadarBox(
                      qResp.length ? "أداء ممتاز في هذا السؤال" : "بانتظار إجابات السؤال",
                      qResp.length ? "تتجه الإجابات بدقة نحو الصواب." : "سيُعرض توزيع الخيارات وأبرز خطأ شائع فور بدء الإرسال.",
                      true
                    )
              }
              <div class="honor-strip">
                <strong>لوحة المتميزين (١٠٠٪ في التقويم الختامي)</strong>
                ${
                  honors.length
                    ? honors.map((h) => `<span class="arch-tag amber" style="margin:0.15rem">${esc(h.name)}</span>`).join("")
                    : `<span style="font-size:0.78rem;color:var(--ink-soft)">تُعلن أسماء الحاصلين على ${DATA.quiz.length}/${DATA.quiz.length} فور قفل التقويم الختامي.</span>`
                }
              </div>
            </div>
          </div>`;

        s8.querySelectorAll("[data-sqi]").forEach((b) =>
          b.addEventListener("click", () => {
            activeQuizIdx = Number(b.dataset.sqi);
            renderDynamicStages(FiqhCore.getState());
          })
        );
      }
    }

    function showStage(idx, sync = true) {
      const prev = activeStage;
      activeStage = Math.max(0, Math.min(STAGES.length - 1, idx));
      const dir = activeStage >= prev ? "forward" : "backward";

      withDirTransition(dir, () => {
        document.querySelectorAll("#main > section.dual-stage").forEach((s, i) => {
          s.classList.toggle("slide-active", i === activeStage);
        });
        document.querySelectorAll(".arch-pop-btn[data-stage]").forEach((b) => {
          b.classList.toggle("active", Number(b.dataset.stage) === activeStage);
        });
        const ctr = document.getElementById("stageCounter");
        if (ctr) ctr.textContent = `${activeStage + 1} / ${STAGES.length}`;
      });

      if (sync && typeof FiqhCore !== "undefined") {
        let stNum = STAGES[activeStage].station;
        if (activeStage === 5) stNum = s5Mid === "7" ? 6 : 4;
        if (activeStage === 7) stNum = s7Live ? 8 : 7;
        if (Number(FiqhCore.getState().currentStation) !== stNum) {
          FiqhCore.setStation(stNum);
        }
      }
    }

    function renderQR(code) {
      const url = new URL("./student.html", window.location.href);
      url.searchParams.set("code", code);
      const qrCodeEl = document.getElementById("qrCodeText");
      const qrUrlEl = document.getElementById("qrUrlText");
      const box = document.getElementById("qrBox");
      if (qrCodeEl) qrCodeEl.textContent = code;
      if (qrUrlEl) qrUrlEl.textContent = url.toString();
      if (box && typeof window.qrcode === "function") {
        const qr = window.qrcode(0, "M");
        qr.addData(url.toString());
        qr.make();
        box.innerHTML = qr.createSvgTag(5, 2);
      }
    }

    // Build static/text-sim stages once (preserves live simulator slider states!)
    buildStage0();
    buildStage2();
    buildStage3();
    buildStage5();
    buildStage7(true);

    // Controls wiring
    document.querySelectorAll("[data-stage]").forEach((b) =>
      b.addEventListener("click", () => {
        showStage(Number(b.dataset.stage), true);
        const pop = document.getElementById("stagePop");
        if (pop && typeof pop.hidePopover === "function") {
          try {
            pop.hidePopover();
          } catch {}
        }
      })
    );
    document.getElementById("btnPrevStage").addEventListener("click", () => showStage(activeStage - 1, true));
    document.getElementById("btnNextStage").addEventListener("click", () => showStage(activeStage + 1, true));

    const btnLock = document.getElementById("btnLockToggle");
    async function handleLockToggle() {
      if (typeof FiqhCore === "undefined") return;
      const res = await FiqhCore.toggleLock();
      if (res && res.ok !== false) {
        const locked = Boolean(FiqhCore.getState().isLocked);
        toast(locked ? "تم قفل الإجابات وكشف الصواب ✓" : "تم فتح الإجابات لجولة جديدة");
      }
    }
    btnLock.addEventListener("click", handleLockToggle);

    // Keyboard shortcuts: ArrowLeft = Next (RTL forward), ArrowRight = Prev, L = Lock+Reveal
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showStage(activeStage + 1, true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showStage(activeStage - 1, true);
      } else if (e.key === "l" || e.key === "L" || e.key === "م") {
        e.preventDefault();
        handleLockToggle();
      }
    });

    // QR / Broadcast Dialog
    const bDlg = document.getElementById("broadcastDialog");
    document.getElementById("btnOpenBroadcast").addEventListener("click", () => {
      const code = typeof FiqhCore !== "undefined" ? FiqhCore.getState().sessionCode : "4829";
      renderQR(code);
      if (bDlg && typeof bDlg.showModal === "function") bDlg.showModal();
    });
    const btnCopyUrl = document.getElementById("btnCopyRoomUrl");
    if (btnCopyUrl) {
      btnCopyUrl.addEventListener("click", async () => {
        const txt = document.getElementById("qrUrlText")?.textContent || "";
        try {
          await navigator.clipboard.writeText(txt);
          toast("تم نسخ رابط الانضمام ✓");
        } catch {
          toast("انسخ الرابط من الحقل أعلاه");
        }
      });
    }
    document.getElementById("btnNewRoomCode").addEventListener("click", async () => {
      if (typeof FiqhCore === "undefined") return;
      const code = FiqhCore.generateSessionCode();
      await FiqhCore.initInstructorSession(code, "lesson-01");
      renderQR(code);
      toast(`قاعة جديدة: ${code}`);
    });

    if (typeof FiqhCore !== "undefined") {
      FiqhCore.onSessionState((st) => {
        const rc = document.getElementById("hudRoomCode");
        if (rc) rc.textContent = `قاعة ${st.sessionCode}`;
        btnLock.textContent = st.isLocked ? "فتح الإجابات" : "قفل وكشف";
        btnLock.classList.toggle("amber", !st.isLocked);
        btnLock.classList.toggle("emerald", Boolean(st.isLocked));
        renderDynamicStages(st);
      });
      renderDynamicStages(FiqhCore.getState());
      if (typeof FiqhCore.initInstructorSession === "function") {
        Promise.resolve(FiqhCore.initInstructorSession(FiqhCore.getState().sessionCode || "4829", "lesson-01")).catch(() => {});
      }
    } else {
      renderDynamicStages({ sessionCode: "4829", isLocked: false, revealAnswer: false, responses: {} });
    }

    showStage(0, false);
  }

  /* ========================================================================
     2. STUDENT — Architectural Live Response Pad (>=48px Controls)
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

    function doneCount() {
      let d = 0;
      if (sentFlags.warmup || warmDraft.size > 0) d++;
      if (sentFlags.lab || Object.keys(labDraft).length > 0) d++;
      if (DATA.qullataynCases.some((c) => caseDraft[c.id] !== undefined)) d++;
      if (DATA.doubtCases.some((c) => caseDraft[c.id] !== undefined)) d++;
      if (DATA.quiz.some((q) => quizDraft[q.id] !== undefined)) d++;
      return d;
    }

    function loadSaved(code) {
      try {
        return JSON.parse(localStorage.getItem(SAVED_KEY) || "{}")[code] || null;
      } catch {
        return null;
      }
    }
    function saveId(code, st) {
      try {
        const m = JSON.parse(localStorage.getItem(SAVED_KEY) || "{}");
        m[code] = { student_id: st.student_id, name: st.name };
        localStorage.setItem(SAVED_KEY, JSON.stringify(m));
      } catch {}
    }

    function renderJoin(prefill, err = "") {
      const code = (prefill || qrCodeFromUrl || (typeof FiqhCore !== "undefined" ? FiqhCore.getState().sessionCode : "4829")).trim();
      const saved = loadSaved(code);
      const wrap = document.getElementById("appWrap");
      wrap.innerHTML = `
        <div class="stu-card">
          <h2>الانضمام إلى القاعة الحيّة</h2>
          <p class="lead">أدخل رقمك الجامعي فقط؛ ستظل الشاشة صافية حتى يُطلق الأستاذ التمرين التفاعلي.</p>
          ${
            !showManualCode
              ? `<div class="stu-station-bar" style="margin-bottom:0.85rem"><span>كود القاعة: <strong>${esc(code)}</strong></span><button type="button" class="arch-btn" id="btnTogCode">تغيير</button></div>`
              : ""
          }
          ${
            saved && !err
              ? `<button type="button" class="arch-btn emerald stu-submit" id="btnQuick" style="margin-bottom:0.9rem">دخول سريع: ${esc(saved.name)} (${esc(saved.student_id)})</button>`
              : ""
          }
          <form id="joinForm">
            ${
              showManualCode
                ? `<label class="stu-label" for="inCode">كود القاعة</label><input class="stu-input" id="inCode" value="${esc(code)}" required inputmode="numeric">`
                : `<input type="hidden" id="inCode" value="${esc(code)}">`
            }
            <label class="stu-label" for="inSid">الرقم الجامعي</label>
            <input class="stu-input" id="inSid" required inputmode="numeric" placeholder="مثال: 4410101">
            ${err ? `<div style="color:var(--danger);font-weight:700;font-size:0.84rem;margin-bottom:0.75rem">${esc(err)}</div>` : ""}
            <button type="submit" class="arch-btn primary stu-submit">دخول</button>
          </form>
        </div>`;

      const bt = document.getElementById("btnTogCode");
      if (bt) bt.addEventListener("click", () => { showManualCode = true; renderJoin(code); });
      const bq = document.getElementById("btnQuick");
      if (bq && saved) bq.addEventListener("click", () => attemptJoin(code, saved.student_id, saved.name));
      document.getElementById("joinForm").addEventListener("submit", (e) => {
        e.preventDefault();
        attemptJoin(document.getElementById("inCode").value.trim(), document.getElementById("inSid").value.trim(), "");
      });
    }

    async function attemptJoin(code, sid, name) {
      const res = await FiqhCore.joinAsStudent(code, sid, name);
      if (!res.ok) {
        renderJoin(code, "تعذّر الدخول؛ تأكد من صحة الرقم الجامعي وكود القاعة.");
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
      const station = Number(st.currentStation || 0);
      const locked = Boolean(st.isLocked);
      const reveal = Boolean(st.revealAnswer || st.isLocked);
      const activeSt = isDemoMode ? demoState : st;
      document.getElementById("hdrSub").textContent = `${currentStudent.name} (${currentStudent.student_id})`;

      let html = `
        <div class="stu-station-bar">
          <span>${esc(STATIONS[station] || STATIONS[0])}</span>
          <span class="arch-tag ${locked ? "amber" : "emerald"}">${isDemoMode ? "معاينة" : locked ? "مغلق" : `قاعة ${esc(st.sessionCode)}`}</span>
        </div>`;

      if (!EXERCISE_STATIONS.has(station)) {
        const done = doneCount();
        html += `
          <div class="stu-card stu-focus" id="focusBoardCard">
            <div class="stu-focus-mark" aria-hidden="true">◉</div>
            <h2>تركيز على اللوحة / العرض العام</h2>
            <p class="lead">تابع الشرح والتحليل على شاشة العرض أمامك؛ ستظهر أزرار الاستجابة تلقائياً عند انتقال الأستاذ إلى التمرين النشط.</p>
            <div style="text-align:start;border:1px solid var(--rule);background:var(--bg);padding:0.75rem 0.9rem">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;margin-bottom:0.4rem">
                <span>تقدّمك في التمارين</span>
                <span><bdi dir="ltr">${done} / 5</bdi></span>
              </div>
              <div class="bar-track"><div class="bar-fill ok" style="width:${Math.round((done / 5) * 100)}%"></div></div>
            </div>
          </div>`;
      } else if (station === 1) {
        const okCnt = DATA.warmup.filter((w) => warmDraft.has(w.id) === w.ok).length;
        html += `
          <div class="stu-card">
            <h2>التهيئة القبلية: اختر السوائل الصالحة للوضوء</h2>
            <p class="lead">يمكنك اختيار أكثر من خيار ثم الضغط على إرسال الاستجابة.</p>
            <div class="stu-tap-grid">
              ${DATA.warmup
                .map((w) => {
                  const sel = warmDraft.has(w.id);
                  const cls = reveal ? (w.ok ? "ok" : sel ? "bad" : "") : sel ? "sel" : "";
                  return `<button type="button" class="stu-tap-btn ${cls}" data-wid="${esc(w.id)}" ${locked ? "disabled" : ""}>${esc(w.lbl)}${reveal ? (w.ok ? " ✓" : sel ? " ✗" : "") : ""}</button>`;
                })
                .join("")}
            </div>
            <button type="button" class="arch-btn emerald stu-submit" id="btnSendWarm" ${locked ? "disabled" : ""}>${sentFlags.warmup ? "تحديث الإرسال" : "إرسال الاستجابة"}</button>
            ${reveal ? `<div class="stu-why"><strong>نتيجتك:</strong> ${okCnt} / ${DATA.warmup.length}</div>` : ""}
          </div>`;
      } else if (station === 3) {
        html += `
          <div class="stu-card">
            <h2>مختبر السوائل المعاصرة (محوران)</h2>
            <p class="lead">حدّد لكل سائل: هل يرفع الحدث؟ وهل يزيل النجس؟</p>
            ${DATA.labLiquids
              .map((l) => {
                const e = labDraft[l.id] || {};
                const exp = l.water ? "yes" : "no";
                return `
                  <div class="stu-axis-row">
                    <div class="stu-axis-title">${esc(l.lbl)}</div>
                    <div class="stu-axis-pair">
                      <span>رفع الحدث</span>
                      <span class="stu-axis-btns">
                        <button type="button" class="arch-btn ${e.hadath === "yes" ? "emerald" : ""}" data-lid="${esc(l.id)}" data-ax="hadath" data-val="yes" ${locked ? "disabled" : ""}>يرفع</button>
                        <button type="button" class="arch-btn ${e.hadath === "no" ? "amber" : ""}" data-lid="${esc(l.id)}" data-ax="hadath" data-val="no" ${locked ? "disabled" : ""}>لا يرفع</button>
                      </span>
                    </div>
                    <div class="stu-axis-pair">
                      <span>إزالة النجس</span>
                      <span class="stu-axis-btns">
                        <button type="button" class="arch-btn ${e.khabath === "yes" ? "emerald" : ""}" data-lid="${esc(l.id)}" data-ax="khabath" data-val="yes" ${locked ? "disabled" : ""}>يزيل</button>
                        <button type="button" class="arch-btn ${e.khabath === "no" ? "amber" : ""}" data-lid="${esc(l.id)}" data-ax="khabath" data-val="no" ${locked ? "disabled" : ""}>لا يزيل</button>
                      </span>
                    </div>
                    ${
                      reveal
                        ? `<div class="stu-why" style="border-inline-start-color:${e.hadath === exp && e.khabath === exp ? "var(--emerald)" : "var(--danger)"}">${l.water ? "✓ ماء طهور (يرفع ويزيل)" : "✗ مائع غير الماء (لا يرفع ولا يزيل)"}</div>`
                        : ""
                    }
                  </div>`;
              })
              .join("")}
            <button type="button" class="arch-btn emerald stu-submit" id="btnSendLab" ${locked ? "disabled" : ""}>${sentFlags.lab ? "تحديث نتائج المختبر" : "إرسال نتائج المختبر"}</button>
          </div>`;
      } else if (station === 5 || station === 8) {
        const list = station === 5 ? DATA.qullataynCases : DATA.doubtCases;
        html += list
          .map(
            (c, ci) => `
          <div class="stu-card">
            <h2>حالة ${ci + 1}: ${esc(c.title)}</h2>
            ${c.o
              .map((opt, oi) => {
                const cls = reveal ? (oi === c.a ? "ok" : caseDraft[c.id] === oi ? "bad" : "") : caseDraft[c.id] === oi ? "sel" : "";
                return `<button type="button" class="stu-opt case-opt ${cls}" data-cid="${esc(c.id)}" data-oi="${oi}" data-ans="${c.a}" ${locked ? "disabled" : ""}>${esc(opt)}</button>`;
              })
              .join("")}
            ${reveal ? `<div class="stu-why"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
          </div>`
          )
          .join("");
      } else {
        const qRight = DATA.quiz.filter((q) => quizDraft[q.id] === q.a).length;
        if (reveal) {
          html += `<div class="stu-card" style="background:var(--emerald-bg);border-color:var(--emerald-line)"><strong>درجتك في التقويم الختامي: ${qRight} / ${DATA.quiz.length}</strong>${qRight === DATA.quiz.length ? `<div style="margin-top:0.35rem;font-weight:700;color:var(--emerald)">متميّز! ١٠٠٪ — أُدرج اسمك في لوحة المتميزين.</div>` : ""}</div>`;
        }
        html += DATA.quiz
          .map(
            (q, qi) => `
          <div class="stu-card">
            <span class="arch-tag royal" style="margin-bottom:0.45rem">س${qi + 1} · ${esc(q.lo)}</span>
            <h2>${esc(q.q)}</h2>
            ${q.o
              .map((opt, oi) => {
                const cls = reveal ? (oi === q.a ? "ok" : quizDraft[q.id] === oi ? "bad" : "") : quizDraft[q.id] === oi ? "sel" : "";
                return `<button type="button" class="stu-opt final-opt ${cls}" data-qid="${esc(q.id)}" data-oi="${oi}" ${locked ? "disabled" : ""}>${esc(opt)}</button>`;
              })
              .join("")}
            ${reveal ? `<div class="stu-why"><strong>التعليل:</strong> ${esc(q.f)}</div>` : ""}
          </div>`
          )
          .join("");
      }

      wrap.innerHTML = html;

      wrap.querySelectorAll("[data-wid]").forEach((b) =>
        b.addEventListener("click", () => {
          if (warmDraft.has(b.dataset.wid)) warmDraft.delete(b.dataset.wid);
          else warmDraft.add(b.dataset.wid);
          renderWorkspace(activeSt);
        })
      );
      const bw = document.getElementById("btnSendWarm");
      if (bw) {
        bw.addEventListener("click", async () => {
          const okIds = DATA.warmup.filter((w) => w.ok).map((w) => w.id);
          const arr = [...warmDraft];
          const res = await sendResp("warmup", arr, arr.length === okIds.length && okIds.every((i) => warmDraft.has(i)));
          if (res.ok) {
            sentFlags.warmup = true;
            toast("تم الإرسال ✓");
            renderWorkspace(activeSt);
          }
        });
      }

      wrap.querySelectorAll("[data-lid]").forEach((b) =>
        b.addEventListener("click", () => {
          if (!labDraft[b.dataset.lid]) labDraft[b.dataset.lid] = {};
          labDraft[b.dataset.lid][b.dataset.ax] = b.dataset.val;
          renderWorkspace(activeSt);
        })
      );
      const bl = document.getElementById("btnSendLab");
      if (bl) {
        bl.addEventListener("click", async () => {
          const allOk = DATA.labLiquids.every((l) => {
            const e = labDraft[l.id] || {};
            const exp = l.water ? "yes" : "no";
            return e.hadath === exp && e.khabath === exp;
          });
          const res = await sendResp("lab", JSON.parse(JSON.stringify(labDraft)), allOk);
          if (res.ok) {
            sentFlags.lab = true;
            toast("تم حفظ المختبر ✓");
            renderWorkspace(activeSt);
          }
        });
      }

      wrap.querySelectorAll(".case-opt").forEach((b) =>
        b.addEventListener("click", async () => {
          const oi = Number(b.dataset.oi);
          caseDraft[b.dataset.cid] = oi;
          await sendResp(b.dataset.cid, oi, oi === Number(b.dataset.ans));
          toast("تم الحفظ ✓");
          renderWorkspace(activeSt);
        })
      );

      wrap.querySelectorAll(".final-opt").forEach((b) =>
        b.addEventListener("click", async () => {
          const oi = Number(b.dataset.oi);
          const qObj = DATA.quiz.find((x) => x.id === b.dataset.qid);
          quizDraft[b.dataset.qid] = oi;
          await sendResp(b.dataset.qid, oi, oi === qObj.a);
          toast("تم الحفظ ✓");
          renderWorkspace(activeSt);
        })
      );

      const dock = document.getElementById("demoDock");
      if (dock) {
        if (isDemoMode) {
          dock.innerHTML = `<div class="demo-bar" id="demoBar">${[
            [0, "التركيز"],
            [1, "التهيئة"],
            [3, "المختبر"],
            [5, "القلتين"],
            [8, "الاشتباه"],
            [9, "الختامي"]
          ]
            .map(([s, l]) => `<button type="button" class="demo-pill ${station === s ? "active" : ""}" data-ds="${s}">${l}</button>`)
            .join("")}<button type="button" class="demo-lock-btn" id="btnDemoLock">${locked ? "فتح" : "قفل وكشف"}</button></div>`;
          dock.querySelectorAll("[data-ds]").forEach((x) =>
            x.addEventListener("click", () => {
              demoState.currentStation = Number(x.dataset.ds);
              demoState.isLocked = false;
              demoState.revealAnswer = false;
              renderWorkspace(demoState);
            })
          );
          document.getElementById("btnDemoLock").addEventListener("click", () => {
            demoState.isLocked = !demoState.isLocked;
            demoState.revealAnswer = demoState.isLocked;
            renderWorkspace(demoState);
          });
        } else {
          dock.innerHTML = "";
        }
      }
    }

    if (typeof FiqhCore !== "undefined") {
      FiqhCore.onSessionState((st) => {
        if (!isDemoMode && currentStudent) renderWorkspace(st);
      });
    }

    if (isDemoMode) {
      currentStudent = { student_id: "demo-01", name: "طالب معاينة" };
      renderWorkspace(demoState);
    } else {
      renderJoin(qrCodeFromUrl || (typeof FiqhCore !== "undefined" ? FiqhCore.getState().sessionCode : "4829"));
    }
  }

  /* ========================================================================
     3. STUDY — 3-Pane Zero-Scroll Architectural Workspace
     Start/Right sticky rail: <search> + compact index
     Center stream: intro, all 6 live simulators, 12 verbatim masail, 5 tests, CLO report
     End/Left ALWAYS sticky rail: mastery gauge + eye-level #stStickyGloss viewer
     ======================================================================== */
  if (pageType === "study") {
    const STORAGE_KEY = "fiqh01:study_studio";
    const defProg = () => ({
      warmup: [],
      warmChk: false,
      lab: {},
      labChk: false,
      qCases: {},
      qChk: false,
      dCases: {},
      dChk: false,
      quiz: {},
      quizChk: false,
      lens: "all"
    });
    let st = (() => {
      try {
        return Object.assign(defProg(), JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
      } catch {
        return defProg();
      }
    })();
    const save = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
      } catch {}
    };

    let searchQ = "";
    let stickyMid = "1";
    let stickyNote = "";
    const masailIds = Object.keys(DATA.text.masail).sort((a, b) => Number(a) - Number(b));
    const SIMS = [
      { id: "sim-purity", method: "renderPuritySimulator", title: "١. محاكي النية والطهارة (الحدث × الخبث)" },
      { id: "sim-hydro", method: "renderHydroCycle", title: "٢. دورة الماء المطلق والطهور (م١)" },
      { id: "sim-proof", method: "renderProofCircuit", title: "٣. البرهان الأصولي لاختصاص الماء (م٢)" },
      { id: "sim-qullatayn", method: "renderLiveQullataynTank", title: "٤. محاكي خزان القلتين والماء الجاري (م٣–م٦)" },
      { id: "sim-vessel", method: "renderLiveVesselLab", title: "٥. مختبر مزج الإناء وسوالب الطهورية (م٧)" },
      { id: "sim-doubt", method: "renderDoubtGarmentEngine", title: "٦. محرك الشك وحاسبة الثياب المشتبهة (م٨–م١٢)" }
    ];

    function computeStats() {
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

      const totalItems = DATA.warmup.length + DATA.labLiquids.length * 2 + DATA.qullataynCases.length + DATA.doubtCases.length + DATA.quiz.length;
      const doneItems =
        (st.warmChk ? DATA.warmup.length : st.warmup.length ? DATA.warmup.length : 0) +
        Object.values(st.lab).reduce((acc, e) => acc + (e.hadath ? 1 : 0) + (e.khabath ? 1 : 0), 0) +
        Object.keys(st.qCases).length +
        Object.keys(st.dCases).length +
        Object.keys(st.quiz).length;
      const scoredPts =
        (st.warmChk ? wOk : 0) +
        (st.labChk ? labOk : 0) +
        (st.qChk ? qcOk : 0) +
        (st.dChk ? dcOk : 0) +
        (st.quizChk ? qzOk : 0);
      const totalCheckedPts =
        (st.warmChk ? DATA.warmup.length : 0) +
        (st.labChk ? DATA.labLiquids.length * 2 : 0) +
        (st.qChk ? DATA.qullataynCases.length : 0) +
        (st.dChk ? DATA.doubtCases.length : 0) +
        (st.quizChk ? DATA.quiz.length : 0);
      const masteryPct = totalCheckedPts ? Math.round((scoredPts / totalCheckedPts) * 100) : Math.round((doneItems / totalItems) * 100);
      return { wSet, wOk, labOk, qcOk, dcOk, qzOk, masteryPct, totalCheckedPts, scoredPts, doneItems, totalItems };
    }

    function updateMasteryRail() {
      const mEl = document.getElementById("studyMasteryBox");
      if (!mEl) return;
      const s = computeStats();
      mEl.innerHTML = `
        <div class="mastery-top">
          <span class="rail-section-lbl" style="margin:0">${s.totalCheckedPts ? "مؤشر الإتقان المصحَّح" : "نسبة التقدّم"}</span>
          <span class="mastery-pct">${s.masteryPct}%</span>
        </div>
        <div class="bar-track"><div class="bar-fill ok" style="width:${s.masteryPct}%"></div></div>
        <div class="mastery-sub">${
          s.totalCheckedPts
            ? `النقاط الصحيحة: ${s.scoredPts} / ${s.totalCheckedPts}`
            : `الاختبار الختامي: ${Object.keys(st.quiz).length} / ${DATA.quiz.length}`
        }</div>`;
    }

    function updateStickyGloss() {
      const gEl = document.getElementById("stStickyGloss");
      if (!gEl) return;
      gEl.innerHTML = renderGlossCard(stickyMid, stickyNote);
    }

    function findSearchMatches(q) {
      const clean = q.trim();
      if (!clean) return { masail: masailIds, glossMatches: [] };
      const matchedMasail = [];
      const glossMatches = [];
      masailIds.forEach((mid) => {
        const m = DATA.text.masail[mid];
        const sum = DATA.masalaSummaries?.[mid] || {};
        const notes = m.notes || {};
        const mHit =
          (m.title || "").includes(clean) ||
          (m.matn || "").includes(clean) ||
          (sum.dabit || "").includes(clean) ||
          (sum.hukm || "").includes(clean) ||
          (m.sharh || []).some((p) => (Array.isArray(p) ? p.map((s) => s[1]).join("") : p).includes(clean));
        let anyNoteHit = false;
        Object.entries(notes).forEach(([nid, n]) => {
          const blob = `${n.title || ""} ${n.kind || ""} ${n.lead || ""} ${n.body || ""} ${n.example || ""} ${(n.points || []).map((pt) => `${pt.label} ${pt.text}`).join(" ")}`;
          if (blob.includes(clean)) {
            anyNoteHit = true;
            glossMatches.push({ mid, nid, num: m.num, title: n.title });
          }
        });
        if (mHit || anyNoteHit) matchedMasail.push(mid);
      });
      return { masail: matchedMasail, glossMatches };
    }

    function renderMasailStream() {
      const host = document.getElementById("studyMasailHost");
      if (!host) return;
      const { masail: filtered, glossMatches } = findSearchMatches(searchQ);
      const countEl = document.getElementById("searchMatchCount");
      if (countEl) {
        countEl.textContent = searchQ.trim()
          ? `${filtered.length} مسألة · ${glossMatches.length} حاشية`
          : `١٢ مسألة · ٤٥ حاشية`;
      }
      const gHitsHost = document.getElementById("searchGlossHits");
      if (gHitsHost) {
        gHitsHost.innerHTML =
          searchQ.trim() && glossMatches.length
            ? `<div class="rail-section-lbl" style="margin-top:0.4rem">حواشٍ مطابقة</div><div class="rail-links">${glossMatches
                .slice(0, 8)
                .map(
                  (g) =>
                    `<button type="button" class="rail-link small" style="border:0;border-bottom:1px solid var(--rule);background:transparent;width:100%;text-align:start;cursor:pointer" data-jump-mid="${esc(g.mid)}" data-jump-note="${esc(g.nid)}"><span>${esc(g.title)}</span><span class="rail-num">م${esc(g.num)}</span></button>`
                )
                .join("")}</div>`
            : "";
        gHitsHost.querySelectorAll("[data-jump-note]").forEach((btn) =>
          btn.addEventListener("click", () => {
            stickyMid = btn.dataset.jumpMid;
            stickyNote = btn.dataset.jumpNote;
            updateStickyGloss();
            const target = document.getElementById(`m-${stickyMid}`);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
          })
        );
      }

      if (!filtered.length) {
        host.innerHTML = `<div class="gloss-empty"><strong>لا توجد نتائج مطابقة</strong><span>جرّب كلمة مثل: القلتين، طهور، جاري، شك، اشتباه.</span></div>`;
        return;
      }

      host.innerHTML = filtered
        .map((mid) => {
          const m = DATA.text.masail[mid];
          const sum = DATA.masalaSummaries?.[mid];
          return `
            <article class="study-masala" id="m-${esc(mid)}">
              <div class="study-masala-head">
                <h3>مسألة ${esc(m.num)}: ${esc(m.title)}</h3>
                <span class="arch-tag">ص ${esc(m.page || "—")} · ${Object.keys(m.notes || {}).length} حاشية</span>
              </div>
              <div class="study-masala-body">
                ${renderVerbatimBlock(mid, st.lens, stickyMid === mid ? stickyNote : "")}
                ${
                  sum
                    ? `<div class="st-dabit-grid">
                        <div class="st-dabit-cell hukm"><span class="st-dabit-lbl">الحكم الفقهي</span>${esc(sum.hukm)}</div>
                        <div class="st-dabit-cell dabit"><span class="st-dabit-lbl">الضابط</span>${esc(sum.dabit)}</div>
                      </div>
                      <details class="arch-details">
                        <summary>${esc(sum.enrichTitle || "الدليل والتطبيق المعاصر")}</summary>
                        <div class="arch-details-body">
                          ${sum.dalil ? `<div style="margin-bottom:0.4rem"><strong>الدليل:</strong> ${esc(sum.dalil)}</div>` : ""}
                          ${sum.enrich ? `<div><strong>تطبيق معاصر:</strong> ${esc(sum.enrich)}</div>` : ""}
                        </div>
                      </details>`
                    : ""
                }
              </div>
            </article>`;
        })
        .join("");

      host.querySelectorAll(".st-lens-btn").forEach((b) =>
        b.addEventListener("click", () => {
          st.lens = b.dataset.lens;
          save();
          host.querySelectorAll(".st-sharh").forEach((sh) => (sh.dataset.lens = st.lens));
          host.querySelectorAll(".st-lens-btn").forEach((x) => x.classList.toggle("active", x.dataset.lens === st.lens));
        })
      );

      host.querySelectorAll("[data-note]").forEach((sp) => {
        const pick = () => {
          stickyMid = sp.dataset.mid;
          stickyNote = sp.dataset.note;
          host.querySelectorAll("[data-note]").forEach((x) => x.classList.toggle("active-note", x === sp));
          updateStickyGloss();
        };
        sp.addEventListener("click", pick);
        sp.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pick();
          }
        });
      });
    }

    function renderSelfTests() {
      const host = document.getElementById("studyTestsHost");
      if (!host) return;
      const s = computeStats();
      const cloStats = {};
      DATA.quiz.forEach((q) => {
        if (!cloStats[q.lo]) cloStats[q.lo] = { tot: 0, ok: 0 };
        cloStats[q.lo].tot++;
        if (st.quiz[q.id] === q.a) cloStats[q.lo].ok++;
      });

      host.innerHTML = `
        <div class="study-block" id="test-warmup">
          <div class="study-block-head">
            <h2>١. التهيئة القبلية (٩ سوائل)</h2>
            <div style="display:flex;gap:0.4rem;align-items:center">
              ${st.warmChk ? `<span class="arch-tag emerald">${s.wOk} / ${DATA.warmup.length}</span>` : ""}
              <button type="button" class="arch-btn primary" id="btnChkWarm">${st.warmChk ? "إعادة المحاولة" : "تصحيح"}</button>
            </div>
          </div>
          <div class="study-block-body">
            <div class="hairline-grid-3">
              ${DATA.warmup
                .map((w) => {
                  const sel = s.wSet.has(w.id);
                  const cls = st.warmChk ? (w.ok ? "ok" : sel ? "bad" : "") : "";
                  return `<button type="button" class="hl-cell ${cls}" style="border:0;text-align:start;cursor:pointer;${sel && !st.warmChk ? "background:var(--royal-bg);box-shadow:inset 0 0 0 1.5px var(--royal)" : ""}" data-sw="${esc(w.id)}">
                    <strong>${esc(w.lbl)} ${sel ? "✓" : ""}</strong>
                    ${st.warmChk ? `<small>${esc(w.why)}</small>` : `<small>${sel ? "مختار" : "انقر للاختيار"}</small>`}
                  </button>`;
                })
                .join("")}
            </div>
          </div>
        </div>

        <div class="study-block" id="test-lab">
          <div class="study-block-head">
            <h2>٢. مختبر السوائل المعاصرة (رفع الحدث × إزالة النجس)</h2>
            <div style="display:flex;gap:0.4rem;align-items:center">
              ${st.labChk ? `<span class="arch-tag emerald">${s.labOk} / ${DATA.labLiquids.length * 2}</span>` : ""}
              <button type="button" class="arch-btn primary" id="btnChkLab">${st.labChk ? "إعادة المحاولة" : "تصحيح"}</button>
            </div>
          </div>
          <div class="study-block-body">
            <div class="hairline-grid-2">
              ${DATA.labLiquids
                .map((l) => {
                  const e = st.lab[l.id] || {};
                  const exp = l.water ? "yes" : "no";
                  return `<div class="hl-cell ${st.labChk ? (e.hadath === exp && e.khabath === exp ? "ok" : "bad") : ""}">
                    <strong>${esc(l.lbl)}</strong>
                    <div class="stu-axis-pair"><span>رفع الحدث</span><span class="stu-axis-btns">
                      <button type="button" class="arch-btn ${e.hadath === "yes" ? "emerald" : ""}" data-sl="${esc(l.id)}" data-ax="hadath" data-v="yes">يرفع</button>
                      <button type="button" class="arch-btn ${e.hadath === "no" ? "amber" : ""}" data-sl="${esc(l.id)}" data-ax="hadath" data-v="no">لا يرفع</button>
                    </span></div>
                    <div class="stu-axis-pair"><span>إزالة النجس</span><span class="stu-axis-btns">
                      <button type="button" class="arch-btn ${e.khabath === "yes" ? "emerald" : ""}" data-sl="${esc(l.id)}" data-ax="khabath" data-v="yes">يزيل</button>
                      <button type="button" class="arch-btn ${e.khabath === "no" ? "amber" : ""}" data-sl="${esc(l.id)}" data-ax="khabath" data-v="no">لا يزيل</button>
                    </span></div>
                    ${st.labChk ? `<small style="margin-top:0.35rem;font-weight:700">${l.water ? "✓ ماء طهور (يرفع ويزيل)" : "✗ مائع غير الماء"}</small>` : ""}
                  </div>`;
                })
                .join("")}
            </div>
          </div>
        </div>

        <div class="study-block" id="test-qcases">
          <div class="study-block-head">
            <h2>٣. حالات القلتين والماء الجاري (٤ حالات)</h2>
            <div style="display:flex;gap:0.4rem;align-items:center">
              ${st.qChk ? `<span class="arch-tag emerald">${s.qcOk} / ${DATA.qullataynCases.length}</span>` : ""}
              <button type="button" class="arch-btn primary" id="btnChkQ">${st.qChk ? "إعادة المحاولة" : "تصحيح"}</button>
            </div>
          </div>
          <div class="study-block-body">
            ${DATA.qullataynCases
              .map(
                (c, i) => `
              <div>
                <div style="font-weight:700;font-size:0.88rem;margin-bottom:0.4rem">حالة ${i + 1}: ${esc(c.title)}</div>
                ${c.o
                  .map((opt, oi) => {
                    const cls = st.qChk ? (oi === c.a ? "ok" : st.qCases[c.id] === oi ? "bad" : "") : st.qCases[c.id] === oi ? "sel" : "";
                    return `<button type="button" class="stu-opt ${cls}" style="min-height:2.6rem;font-size:0.84rem" data-sqc="${esc(c.id)}" data-oi="${oi}">${esc(opt)}</button>`;
                  })
                  .join("")}
                ${st.qChk ? `<div class="stu-why"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
              </div>`
              )
              .join("")}
          </div>
        </div>

        <div class="study-block" id="test-dcases">
          <div class="study-block-head">
            <h2>٤. حالات الشك والاشتباه (٤ حالات)</h2>
            <div style="display:flex;gap:0.4rem;align-items:center">
              ${st.dChk ? `<span class="arch-tag emerald">${s.dcOk} / ${DATA.doubtCases.length}</span>` : ""}
              <button type="button" class="arch-btn primary" id="btnChkD">${st.dChk ? "إعادة المحاولة" : "تصحيح"}</button>
            </div>
          </div>
          <div class="study-block-body">
            ${DATA.doubtCases
              .map(
                (c, i) => `
              <div>
                <div style="font-weight:700;font-size:0.88rem;margin-bottom:0.4rem">حالة ${i + 1}: ${esc(c.title)}</div>
                ${c.o
                  .map((opt, oi) => {
                    const cls = st.dChk ? (oi === c.a ? "ok" : st.dCases[c.id] === oi ? "bad" : "") : st.dCases[c.id] === oi ? "sel" : "";
                    return `<button type="button" class="stu-opt ${cls}" style="min-height:2.6rem;font-size:0.84rem" data-sdc="${esc(c.id)}" data-oi="${oi}">${esc(opt)}</button>`;
                  })
                  .join("")}
                ${st.dChk ? `<div class="stu-why"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
              </div>`
              )
              .join("")}
          </div>
        </div>

        <div class="study-block" id="test-quiz">
          <div class="study-block-head">
            <h2>٥. التقويم الختامي الذاتي (١٠ أسئلة)</h2>
            <div style="display:flex;gap:0.4rem;align-items:center">
              ${st.quizChk ? `<span class="arch-tag emerald">${s.qzOk} / ${DATA.quiz.length}</span>` : ""}
              <button type="button" class="arch-btn primary" id="btnChkQuiz">${st.quizChk ? "إعادة المحاولة" : "تصحيح التقويم"}</button>
            </div>
          </div>
          <div class="study-block-body">
            ${DATA.quiz
              .map(
                (q, i) => `
              <div style="padding-bottom:0.65rem;border-bottom:1px solid var(--rule)">
                <div style="display:flex;justify-content:space-between;gap:0.5rem;align-items:baseline;margin-bottom:0.4rem">
                  <strong style="font-size:0.88rem">س${i + 1}: ${esc(q.q)}</strong>
                  <span class="arch-tag royal">${esc(q.lo)}</span>
                </div>
                ${q.o
                  .map((opt, oi) => {
                    const cls = st.quizChk ? (oi === q.a ? "ok" : st.quiz[q.id] === oi ? "bad" : "") : st.quiz[q.id] === oi ? "sel" : "";
                    return `<button type="button" class="stu-opt ${cls}" style="min-height:2.55rem;font-size:0.83rem" data-sqz="${esc(q.id)}" data-oi="${oi}">${esc(opt)}</button>`;
                  })
                  .join("")}
                ${st.quizChk ? `<div class="stu-why"><strong>التعليل:</strong> ${esc(q.f)}</div>` : ""}
              </div>`
              )
              .join("")}
          </div>
        </div>

        <div class="study-block" id="sec-clo">
          <div class="study-block-head">
            <h2>تقرير الإتقان وفق نواتج التعلم (<bdi dir="ltr">CLOs</bdi>)</h2>
            <button type="button" class="arch-btn" id="btnResetStudy">تصفير المحاولات</button>
          </div>
          <div class="study-block-body">
            ${Object.entries(cloStats)
              .map(([lo, v]) => {
                const pct = Math.round((v.ok / v.tot) * 100);
                return `<div class="bar-row">
                  <div class="bar-lbl"><span>${esc(lo)}</span><span class="num">${st.quizChk ? `${v.ok} / ${v.tot} (${pct}%)` : `بانتظار التصحيح (${v.tot} سؤال)`}</span></div>
                  <div class="bar-track"><div class="bar-fill ${st.quizChk ? (pct >= 75 ? "ok" : "amber") : ""}" style="width:${st.quizChk ? pct : 0}%"></div></div>
                </div>`;
              })
              .join("")}
          </div>
        </div>`;

      // Bind test interactions
      host.querySelectorAll("[data-sw]").forEach((b) =>
        b.addEventListener("click", () => {
          if (st.warmChk) return;
          const set = new Set(st.warmup);
          if (set.has(b.dataset.sw)) set.delete(b.dataset.sw);
          else set.add(b.dataset.sw);
          st.warmup = [...set];
          save();
          renderSelfTests();
          updateMasteryRail();
        })
      );
      document.getElementById("btnChkWarm").addEventListener("click", () => {
        st.warmChk = !st.warmChk;
        save();
        renderSelfTests();
        updateMasteryRail();
      });

      host.querySelectorAll("[data-sl]").forEach((b) =>
        b.addEventListener("click", () => {
          if (st.labChk) return;
          if (!st.lab[b.dataset.sl]) st.lab[b.dataset.sl] = {};
          st.lab[b.dataset.sl][b.dataset.ax] = b.dataset.v;
          save();
          renderSelfTests();
          updateMasteryRail();
        })
      );
      document.getElementById("btnChkLab").addEventListener("click", () => {
        st.labChk = !st.labChk;
        save();
        renderSelfTests();
        updateMasteryRail();
      });

      host.querySelectorAll("[data-sqc]").forEach((b) =>
        b.addEventListener("click", () => {
          if (st.qChk) return;
          st.qCases[b.dataset.sqc] = Number(b.dataset.oi);
          save();
          renderSelfTests();
          updateMasteryRail();
        })
      );
      document.getElementById("btnChkQ").addEventListener("click", () => {
        st.qChk = !st.qChk;
        save();
        renderSelfTests();
        updateMasteryRail();
      });

      host.querySelectorAll("[data-sdc]").forEach((b) =>
        b.addEventListener("click", () => {
          if (st.dChk) return;
          st.dCases[b.dataset.sdc] = Number(b.dataset.oi);
          save();
          renderSelfTests();
          updateMasteryRail();
        })
      );
      document.getElementById("btnChkD").addEventListener("click", () => {
        st.dChk = !st.dChk;
        save();
        renderSelfTests();
        updateMasteryRail();
      });

      host.querySelectorAll("[data-sqz]").forEach((b) =>
        b.addEventListener("click", () => {
          if (st.quizChk) return;
          st.quiz[b.dataset.sqz] = Number(b.dataset.oi);
          save();
          renderSelfTests();
          updateMasteryRail();
        })
      );
      document.getElementById("btnChkQuiz").addEventListener("click", () => {
        st.quizChk = !st.quizChk;
        save();
        renderSelfTests();
        updateMasteryRail();
      });

      document.getElementById("btnResetStudy").addEventListener("click", () => {
        st = defProg();
        save();
        renderSelfTests();
        updateMasteryRail();
        toast("تم تصفير جميع المحاولات");
      });
    }

    function initStudyWorkspace() {
      const root = document.getElementById("stStudyMain");
      if (!root) return;

      root.innerHTML = `
        <div class="study-workspace">
          <!-- Start/Right Sticky Rail: Search + Index -->
          <aside class="study-rail-index" aria-label="البحث وفهرس المسائل">
            <search role="search" aria-label="بحث في المسائل والحواشي">
              <label for="stStudySearch" class="rail-section-lbl" style="display:block">بحث فوري (١٢ مسألة · ٤٥ حاشية)</label>
              <input type="search" id="stStudySearch" class="study-search-input" placeholder="مثال: القلتين، طهور، شك…">
              <div id="searchMatchCount" style="font-size:0.71rem;color:var(--ink-muted);margin-top:0.3rem">١٢ مسألة · ٤٥ حاشية</div>
              <div id="searchGlossHits"></div>
            </search>

            <div>
              <div class="rail-section-lbl">أقسام المذاكرة</div>
              <div class="rail-links">
                <a class="rail-link" href="#sec-intro"><span>التمهيد ونواتج التعلم</span><span class="rail-num">٠١</span></a>
                <a class="rail-link" href="#sec-sims"><span>المحاكيات التفاعلية (٦)</span><span class="rail-num">٠٢</span></a>
                <a class="rail-link" href="#sec-masail"><span>المسائل الحرفية (١٢)</span><span class="rail-num">٠٣</span></a>
                <a class="rail-link" href="#studyTestsHost"><span>الاختبارات الذاتية (٥)</span><span class="rail-num">٠٤</span></a>
                <a class="rail-link" href="#sec-clo"><span>تقرير الإتقان (<bdi dir="ltr">CLO</bdi>)</span><span class="rail-num">٠٥</span></a>
              </div>
            </div>

            <div>
              <div class="rail-section-lbl">فهرس المسائل</div>
              <div class="rail-links">
                ${masailIds
                  .map(
                    (mid) =>
                      `<a class="rail-link small" href="#m-${esc(mid)}"><span>${esc(DATA.text.masail[mid].title)}</span><span class="rail-num">م${esc(DATA.text.masail[mid].num)}</span></a>`
                  )
                  .join("")}
              </div>
            </div>
          </aside>

          <!-- Center Editorial Stream -->
          <div class="study-center">
            <div class="study-block" id="sec-intro">
              <div class="study-block-head">
                <h1 style="font-size:1.15rem">باب أحكام المياه — <bdi dir="ltr">ISLM 124</bdi></h1>
                <span class="arch-tag emerald">${esc(DATA.syllabus.hours)}</span>
              </div>
              <div class="study-block-body">
                <div class="intro-puzzle">
                  <div class="intro-puzzle-q">اللغز الاستهلالي: لماذا تُشترط النية في الوضوء ولا تُشترط في غسل الثوب من النجاسة؟</div>
                  <div class="intro-puzzle-a">الوضوء رفعُ حدث (عبادة مقصودة)، وإزالة الخبث من باب التروك؛ فيزول ولو نزل المطر على الثوب بلا قصد.</div>
                </div>
                <table class="clo-table" aria-label="نواتج التعلم">
                  <thead><tr><th>الناتج</th><th>المستهدف</th><th>الاستراتيجية</th></tr></thead>
                  <tbody>
                    ${DATA.syllabus.clos
                      .map((c) => `<tr><td class="clo-code">${esc(c.code)}</td><td>${esc(c.text)}</td><td style="font-size:0.75rem;color:var(--ink-soft)">${esc(c.strategy)}</td></tr>`)
                      .join("")}
                  </tbody>
                </table>
                <div style="font-size:0.78rem;color:var(--ink-muted)"><strong>المصدر المعتمد:</strong> ${esc(DATA.text.source)}</div>
              </div>
            </div>

            <div class="study-block" id="sec-sims">
              <div class="study-block-head">
                <h2>مختبر المحاكيات التفاعلية الستة (SVG حي)</h2>
                <span class="arch-tag royal">تفاعل مباشر</span>
              </div>
              <div class="study-block-body">
                ${SIMS.map(
                  (sim) => `
                  <div>
                    <div style="font-family:var(--f-disp);font-size:0.84rem;font-weight:700;margin-bottom:0.4rem;color:var(--ink)">${esc(sim.title)}</div>
                    <div class="sim-host" id="${esc(sim.id)}"></div>
                  </div>`
                ).join("")}
              </div>
            </div>

            <div id="sec-masail" style="display:flex;flex-direction:column;gap:1rem">
              <div style="display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid var(--rule-strong);padding-bottom:0.45rem">
                <h2 style="font-size:1.08rem">النص الحرفي الكامل للمسائل (١–١٢)</h2>
                <span style="font-size:0.76rem;color:var(--ink-muted)">انقر على أي عبارة منقّطة لعرض حاشيتها في اللوحة اليسرى</span>
              </div>
              <div id="studyMasailHost" style="display:flex;flex-direction:column;gap:1rem"></div>
            </div>

            <div id="studyTestsHost" style="display:flex;flex-direction:column;gap:1.15rem"></div>
          </div>

          <!-- End/Left ALWAYS Sticky Rail: Mastery Meter + Gloss Viewer -->
          <aside class="study-rail-gloss" aria-label="لوحة الإتقان والحاشية التأصيلية المثبتة">
            <div class="mastery-meter" id="studyMasteryBox"></div>
            <div class="study-gloss-pane">
              <div class="study-gloss-head">
                <span>الحاشية التأصيلية</span>
                <span class="arch-tag">مثبتة عند مستوى النظر</span>
              </div>
              <div id="stStickyGloss"></div>
            </div>
          </aside>
        </div>`;

      // Mount all 6 parameterized StudioVisuals simulators
      SIMS.forEach((sim) => mountVisual(sim.method, document.getElementById(sim.id)));

      // Live search handler
      const searchIn = document.getElementById("stStudySearch");
      searchIn.addEventListener("input", () => {
        searchQ = searchIn.value;
        renderMasailStream();
      });

      renderMasailStream();
      renderSelfTests();
      updateMasteryRail();
      updateStickyGloss();
    }

    initStudyWorkspace();
  }
})();
