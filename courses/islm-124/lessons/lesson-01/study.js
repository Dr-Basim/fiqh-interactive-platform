/* الصفحة الشاملة للمراجعة والاختبار الذاتي — النسخة ١ (الهوية المؤسسية لجامعة طيبة)
 * تقرأ جميع النصوص والحواشي والتمارين حصراً من window.LESSON_01_DATA
 * ترتبط بالهامش التحقيقي المثبّت (#studyGlossDock) والرسوم التفاعلية (window.V1StudyVisuals)
 */
(function () {
  "use strict";
  const DATA = window.LESSON_01_DATA;
  const STORAGE_KEY = "fiqh01:study_v1";

  const QUICK_LINKS = [
    ["sec-intro", "١. التمهيد ونواتج التعلم"],
    ["sec-warmup", "٢. التهيئة القبلية (٩ سوائل)"],
    ["track-1", "٣. المسائل ١–٢ (أصل الطهورية)"],
    ["track-2", "٤. المسائل ٣–٦ (القلتان والجاري)"],
    ["track-3", "٥. المسألة ٧ (سوالب الطهورية)"],
    ["track-4", "٦. المسائل ٨–١٢ (الشك والاشتباه)"],
    ["sec-lab", "٧. مختبر السوائل (٨ × ٢)"],
    ["sec-qulla-cases", "٨. حالات القلتين (٤)"],
    ["sec-doubt-cases", "٩. حالات الاشتباه (٤)"],
    ["sec-quiz", "١٠. التقويم الختامي (١٠)"],
    ["sec-report", "١١. تقرير النتيجة والنواتج"]
  ];

  const defaultProgress = () => ({
    warmup: [],
    warmupChecked: false,
    lab: {},
    labChecked: false,
    qullaCases: {},
    qullaChecked: false,
    doubtCases: {},
    doubtChecked: false,
    quiz: {},
    quizChecked: false,
    lens: "all"
  });

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      return Object.assign(defaultProgress(), JSON.parse(raw));
    } catch {
      return defaultProgress();
    }
  }

  let state = loadProgress();
  let activeGlossRef = { mid: "1", nid: "m1_matn" };
  let activeSectionId = "sec-intro";
  let lastOpenedMobileMid = null;
  let spyObserver = null;

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
  }[c]));

  function toArNum(n) {
    return String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  }

  function getVis() {
    return window.V1StudyVisuals || null;
  }

  function renderRichGlossBody(n) {
    if (!n) return "";
    if (!n.lead && !Array.isArray(n.points)) return `<div>${esc(n.body || "")}</div>`;
    const lead = n.lead ? `<div class="gloss-lead">${esc(n.lead)}</div>` : "";
    const pts = Array.isArray(n.points) && n.points.length
      ? `<div class="gloss-list">${n.points.map((pt) =>
          `<div class="gloss-item tone-${esc(pt.tone || "royal")}"><span class="gloss-item-lbl">${esc(pt.label)}</span><div>${esc(pt.text)}</div></div>`
        ).join("")}</div>`
      : "";
    const ex = n.example ? `<div class="gloss-example"><strong>${esc(n.exampleLabel || "مثال وتطبيق")}:</strong> ${esc(n.example)}</div>` : "";
    const src = n.source ? `<div class="gloss-src">المصدر المعتمد: ${esc(n.source)}</div>` : "";
    return `${lead}${pts}${ex}${src}`;
  }

  function renderGlossDockContent(mid, nid) {
    const m = DATA.text.masail[mid];
    const notesMap = m ? (m.notes || {}) : {};
    const keys = Object.keys(notesMap);
    const n = notesMap[nid];
    if (!m || !n) {
      return `
        <div class="dock-empty">
          <strong>الهامش التحقيقي الفوري</strong>
          <p>انقر على أي عبارة منقّطة في المسائل (١–١٢) ليظهر شرحها المهيكل ذو العناصر الأربعة هنا مباشرةً بمحاذاة القراءة دون الحاجة للتمرير.</p>
        </div>`;
    }
    const idx = keys.indexOf(nid);
    const prevKey = idx > 0 ? keys[idx - 1] : null;
    const nextKey = idx >= 0 && idx < keys.length - 1 ? keys[idx + 1] : null;

    return `
      <div class="dock-meta-row">
        <span class="dock-m-badge">مسألة ${esc(m.num)} · حاشية ${toArNum(idx + 1)}/${toArNum(keys.length)}</span>
        <span class="note-kind">${esc(n.kind)}</span>
      </div>
      <h4 class="dock-note-title">${esc(n.title)}</h4>
      <div class="dock-note-body">${renderRichGlossBody(n)}</div>
      <div class="dock-nav-row">
        <button type="button" class="dock-nav-btn" data-gnav-mid="${esc(mid)}" data-gnav-nid="${esc(prevKey || "")}" ${prevKey ? "" : "disabled"}>→ السابقة</button>
        <button type="button" class="dock-nav-btn" data-gnav-mid="${esc(mid)}" data-gnav-nid="${esc(nextKey || "")}" ${nextKey ? "" : "disabled"}>التالية ←</button>
      </div>`;
  }

  function computeScores() {
    const warmSet = new Set(state.warmup);
    const warmRight = DATA.warmup.filter((w) => warmSet.has(w.id) === w.ok).length;
    const warmTotal = DATA.warmup.length;

    let labRight = 0;
    let labAnswered = 0;
    const labTotal = DATA.labLiquids.length * 2;
    DATA.labLiquids.forEach((l) => {
      const e = state.lab[l.id] || {};
      const exp = l.water ? "yes" : "no";
      if (e.hadath) labAnswered++;
      if (e.khabath) labAnswered++;
      if (e.hadath === exp) labRight++;
      if (e.khabath === exp) labRight++;
    });

    const qullaRight = DATA.qullataynCases.filter((c) => state.qullaCases[c.id] === c.a).length;
    const qullaAnswered = DATA.qullataynCases.filter((c) => state.qullaCases[c.id] !== undefined).length;
    const qullaTotal = DATA.qullataynCases.length;

    const doubtRight = DATA.doubtCases.filter((c) => state.doubtCases[c.id] === c.a).length;
    const doubtAnswered = DATA.doubtCases.filter((c) => state.doubtCases[c.id] !== undefined).length;
    const doubtTotal = DATA.doubtCases.length;

    const quizRight = DATA.quiz.filter((q) => state.quiz[q.id] === q.a).length;
    const quizAnswered = DATA.quiz.filter((q) => state.quiz[q.id] !== undefined).length;
    const quizTotal = DATA.quiz.length;

    const warmAnswered = state.warmupChecked ? warmTotal : state.warmup.length;
    const answeredTotal = warmAnswered + labAnswered + qullaAnswered + doubtAnswered + quizAnswered;
    const grandRight = warmRight + labRight + qullaRight + doubtRight + quizRight;
    const grandTotal = warmTotal + labTotal + qullaTotal + doubtTotal + quizTotal;
    const grandPct = grandTotal ? Math.round((grandRight / grandTotal) * 100) : 0;

    return {
      warmRight, warmTotal,
      labRight, labTotal,
      qullaRight, qullaTotal,
      doubtRight, doubtTotal,
      quizRight, quizTotal,
      answeredTotal,
      grandRight, grandTotal, grandPct
    };
  }

  function updateSidebarProgress(sc) {
    const progEl = document.getElementById("sidebarProgress");
    if (!progEl) return;
    const scores = sc || computeScores();
    const fillPct = scores.grandTotal ? Math.min(100, Math.round((scores.grandRight / scores.grandTotal) * 100)) : 0;
    progEl.innerHTML = `
      <div class="sb-prog-head">
        <strong>مؤشر الإتقان التفاعلي</strong>
        <span class="sb-prog-num">${scores.grandRight} / ${scores.grandTotal}</span>
      </div>
      <div class="sb-prog-track" role="progressbar" aria-valuenow="${scores.grandRight}" aria-valuemin="0" aria-valuemax="${scores.grandTotal}">
        <div class="sb-prog-fill" style="inline-size:${fillPct}%"></div>
      </div>
      <div class="sb-prog-foot">
        <span>إتقان كلي: ${scores.grandPct}%</span>
        <a href="#sec-report">عرض التقرير</a>
      </div>`;
  }

  function renderQuickIndex() {
    const el = document.getElementById("quickIndex");
    if (!el) return;
    el.innerHTML = QUICK_LINKS.map(([id, lbl]) =>
      `<a href="#${id}" class="qi-link ${activeSectionId === id ? "active" : ""}" data-qi="${id}">${esc(lbl)}</a>`
    ).join("");
  }

  function updateActiveQuickLink(id) {
    activeSectionId = id;
    const el = document.getElementById("quickIndex");
    if (!el) return;
    el.querySelectorAll(".qi-link").forEach((a) => a.classList.toggle("active", a.dataset.qi === id));
  }

  function openGloss(mid, nid, opts) {
    const m = DATA.text.masail[mid];
    const n = m && m.notes ? m.notes[nid] : null;
    if (!n) return;

    activeGlossRef = { mid, nid };
    lastOpenedMobileMid = mid;

    const root = document.getElementById("studyRoot");
    if (root) {
      root.querySelectorAll("[data-note]").forEach((x) => {
        x.classList.toggle("active-note", x.dataset.mid === String(mid) && x.dataset.note === String(nid));
      });
    }

    // ١) تحديث العمود الجانبي المثبّت (سطح المكتب: بلا أي تمرير!)
    const dock = document.getElementById("studyGlossDock");
    if (dock) {
      dock.innerHTML = renderGlossDockContent(mid, nid);
      bindDockNav(dock);
    }

    // ٢) تحديث الدرج الموضعي أسفل المسألة (للجوال والشاشات الضيقة دون تمرير!)
    const inlineBox = document.getElementById(`studyGlossBox-${mid}`);
    if (inlineBox && opts && opts.updateInline !== false) {
      inlineBox.classList.add("is-open");
      inlineBox.innerHTML = `
        <div class="inline-gloss-head">
          <div class="note-card-head">
            <strong>${esc(n.title)}</strong>
            <span class="note-kind">${esc(n.kind)}</span>
          </div>
          <button type="button" class="inline-close-btn" data-close-gloss="${esc(mid)}" aria-label="إغلاق الحاشية">×</button>
        </div>
        ${renderRichGlossBody(n)}`;
      const closeBtn = inlineBox.querySelector("[data-close-gloss]");
      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          inlineBox.classList.remove("is-open");
          inlineBox.innerHTML = `<div class="gloss-placeholder">انقر أي عبارة منقّطة لعرض حاشيتها هنا (أو في العمود الجانبي على الشاشات الواسعة).</div>`;
          lastOpenedMobileMid = null;
        });
      }
    }
  }

  function bindDockNav(dock) {
    dock.querySelectorAll("[data-gnav-nid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nid = btn.dataset.gnavNid;
        const mid = btn.dataset.gnavMid;
        if (!nid || !mid) return;
        openGloss(mid, nid, { updateInline: false });
      });
    });
  }

  function renderMasalaCard(mid) {
    const m = DATA.text.masail[mid];
    const sum = DATA.masalaSummaries[mid];
    const notesMap = m.notes || {};
    const notesArr = Object.entries(notesMap);
    const sharhHtml = (m.sharh || []).map((par) => {
      if (!Array.isArray(par)) return `<p>${esc(par)}</p>`;
      return `<p>` + par.map(([type, text, noteId]) => {
        const mapped = type === "usul" ? "key" : type;
        const cls = [
          mapped !== "txt" ? `seg-${mapped}` : "",
          noteId ? "has-note" : "",
          noteId && activeGlossRef.mid === String(mid) && activeGlossRef.nid === String(noteId) ? "active-note" : ""
        ].filter(Boolean).join(" ");
        const attrs = noteId ? ` tabindex="0" role="button" data-mid="${esc(mid)}" data-note="${esc(noteId)}"` : "";
        return cls ? `<span class="${cls}"${attrs}>${esc(text)}</span>` : esc(text);
      }).join("") + `</p>`;
    }).join("");

    const vis = getVis();
    let inlineVisual = "";
    if (vis) {
      if (mid === "1" && typeof vis.scene2Html === "function") inlineVisual = vis.scene2Html();
      if (mid === "2" && typeof vis.scene3Html === "function") inlineVisual = vis.scene3Html();
    }

    const isMobileOpen = lastOpenedMobileMid === String(mid) && activeGlossRef.mid === String(mid) && notesMap[activeGlossRef.nid];
    const inlineGlossBody = isMobileOpen
      ? `<div class="inline-gloss-head"><div class="note-card-head"><strong>${esc(notesMap[activeGlossRef.nid].title)}</strong><span class="note-kind">${esc(notesMap[activeGlossRef.nid].kind)}</span></div><button type="button" class="inline-close-btn" data-close-gloss="${esc(mid)}" aria-label="إغلاق الحاشية">×</button></div>${renderRichGlossBody(notesMap[activeGlossRef.nid])}`
      : `<div class="gloss-placeholder">انقر على أي عبارة منقّطة أعلاه لعرض الحاشية الملوّنة هنا (وعلى سطح المكتب تُعرض فوراً في العمود الجانبي المثبّت).</div>`;

    return `
      <article class="masala-article" id="masala-${esc(mid)}">
        <div class="masala-banner">
          <span class="m-badge">المسألة ${esc(m.num)}</span>
          <h3>${esc(m.title)}</h3>
          <span class="m-page">ص ${esc(m.page || "—")}</span>
        </div>

        <blockquote class="matn-quote">
          <span class="matn-label">متن العمدة</span>
          <p>(${esc(m.num)}) ${esc(m.matn)}</p>
        </blockquote>

        <div class="sharh-panel" data-lens="${esc(state.lens)}">
          <div class="sharh-bar">
            <strong>شرح العدة — بهاء الدين المقدسي (نص حرفي ١٠٠٪)</strong>
            <div class="lens-group" role="group" aria-label="عدسة تحليل الشرح للمسألة ${esc(m.num)}">
              ${[
                ["all", "كل الدلالات"],
                ["dalil", "الأدلة"],
                ["usul", "الضوابط"],
                ["plain", "مجرد"]
              ].map(([id, lbl]) => `<button type="button" class="lens-btn ${state.lens === id ? "active" : ""}" data-lens="${id}">${lbl}</button>`).join("")}
            </div>
          </div>
          <div class="sharh-body">${sharhHtml}</div>
        </div>

        <div class="gloss-panel ${isMobileOpen ? "is-open" : ""}" id="studyGlossBox-${esc(mid)}" aria-live="polite">
          ${inlineGlossBody}
        </div>

        ${sum ? `
          <div class="tafkik-row">
            <div class="tk-cell"><strong>الحكم الفقهي</strong><div>${esc(sum.hukm)}</div></div>
            <div class="tk-cell dalil"><strong>الدليل الشرعي</strong><div>${esc(sum.dalil)}</div></div>
            <div class="tk-cell dabit"><strong>الحدّ والضابط</strong><div>${esc(sum.dabit)}</div></div>
          </div>
          ${sum.enrich ? `
            <details class="study-acc enrich-acc">
              <summary>إثراء فقهي مقارن: ${esc(sum.enrichTitle || "فائدة تطبيقية")}</summary>
              <div class="acc-body"><p style="margin:0">${esc(sum.enrich)}</p></div>
            </details>` : ""}` : ""}

        ${notesArr.length ? `
          <details class="study-acc">
            <summary>جميع حواشي المسألة ${esc(m.num)} (${toArNum(notesArr.length)} حواشٍ مهيكلة)</summary>
            <div class="acc-body">
              ${notesArr.map(([nid, n]) => `
                <div class="note-card">
                  <div class="note-card-head">
                    <strong>${esc(n.title)}</strong>
                    <div class="note-card-tools">
                      <span class="note-kind">${esc(n.kind)}</span>
                      <button type="button" class="pin-note-btn" data-pin-mid="${esc(mid)}" data-pin-nid="${esc(nid)}">تثبيت بالهامش</button>
                    </div>
                  </div>
                  ${renderRichGlossBody(n)}
                </div>`).join("")}
            </div>
          </details>` : ""}

        ${inlineVisual}
      </article>`;
  }

  function buildTracks() {
    const vis = getVis();
    return [
      {
        id: "track-1",
        title: "المحور الأول: أصل الطهورية واختصاص الماء (المسائل ١–٢)",
        masail: ["1", "2"],
        extraHtml: ""
      },
      {
        id: "track-2",
        title: "المحور الثاني: القلتان والماء الجاري والتغيّر (المسائل ٣–٦)",
        masail: ["3", "4", "5", "6"],
        extraHtml: vis && typeof vis.scene4Html === "function"
          ? vis.scene4Html()
          : `<div class="study-callout"><strong>ضابط القلتين:</strong> ١٦٠–٢٧٠ لتراً تقريباً، ولا ينجس الجاري ولا الكثير ما لم يتغيّر بالنجاسة.</div>`
      },
      {
        id: "track-3",
        title: "المحور الثالث: سوالب الطهورية والمياه المعالجة (المسألة ٧)",
        masail: ["7"],
        extraHtml: vis && typeof vis.scene5Html === "function"
          ? vis.scene5Html()
          : `<div class="study-callout"><strong>أقسام المسألة السابعة:</strong> الطبخ بغير الطهور، المخالطة الغالبة، المستعمل، والمحلاة/المعالجة ثلاثياً.</div>`
      },
      {
        id: "track-4",
        title: "المحور الرابع: الشك وخفاء النجاسة والاشتباه (المسائل ٨–١٢)",
        masail: ["8", "9", "10", "11", "12"],
        extraHtml: vis && typeof vis.scene6Html === "function"
          ? vis.scene6Html()
          : `<div class="study-callout"><strong>خريطة القرار:</strong> اليقين لا يزول بالشك، والخفاء يوجب غسل المحتمل، والثياب (النجس + ١).</div>`
      }
    ];
  }

  function renderCasesBlock(sectionId, title, cases, draftKey, checkedKey) {
    const draft = state[draftKey];
    const checked = state[checkedKey];
    const right = cases.filter((c) => draft[c.id] === c.a).length;
    return `
      <section class="study-section" id="${sectionId}">
        <div class="sec-head">
          <h2>${esc(title)}</h2>
          <span class="sec-chip">${toArNum(cases.length)} حالات تطبيقية</span>
        </div>
        ${cases.map((c, idx) => {
          const chosen = draft[c.id];
          return `
            <div class="q-box">
              <h3>حالة ${toArNum(idx + 1)}: ${esc(c.title)}</h3>
              <div class="opts-col">
                ${c.o.map((opt, oi) => {
                  let cls = chosen === oi ? "sel" : "";
                  let mark = "";
                  if (checked) {
                    if (oi === c.a) { cls = "ok"; mark = " ✓"; }
                    else if (chosen === oi) { cls = "bad"; mark = " ✗"; }
                  }
                  return `<button type="button" class="opt-btn ${cls}" data-cblock="${draftKey}" data-cid="${esc(c.id)}" data-oi="${oi}">${esc(opt)}${mark}</button>`;
                }).join("")}
              </div>
              ${checked ? `<div class="rationale"><strong>التعليل:</strong> ${esc(c.f)}</div>` : ""}
            </div>`;
        }).join("")}
        <div class="action-row">
          <button type="button" class="btn-primary" data-check="${checkedKey}">${checked ? "إخفاء الإجابات والتعليل" : "تحقّق من إجاباتي واكشف التعليل"}</button>
          ${checked ? `<span class="score-pill">النتيجة: ${right} / ${cases.length}</span>` : ""}
        </div>
      </section>`;
  }

  function renderAll() {
    const root = document.getElementById("studyRoot");
    if (!root) return;
    const sc = computeScores();
    const vis = getVis();
    const tracks = buildTracks();

    const cloBreakdown = DATA.syllabus.clos.map((clo) => {
      const qs = DATA.quiz.filter((q) => q.lo === clo.code);
      const ok = qs.filter((q) => state.quiz[q.id] === q.a).length;
      const pct = qs.length ? Math.round((ok / qs.length) * 100) : 100;
      return { clo, ok, total: qs.length, pct };
    });

    root.innerHTML = `
      <section class="study-section hero-section" id="sec-intro">
        <div class="hero-card">
          <div class="hero-meta-line">
            <span class="hero-eyebrow"><bdi dir="ltr">ISLM 124</bdi> · فقه الطهارة والصلاة · ${esc(DATA.syllabus.hours)}</span>
            <span class="hero-edition">النسخة المؤسسية · مراجعة شاملة</span>
          </div>
          <h1>${esc(DATA.title)}</h1>
          <p class="hero-sub">${esc(DATA.subtitle)} — قراءة تحقيقية مع هامش جانبي مثبّت، و٦ مشاهد ومحاكيات تفاعلية، وتصحيح ذاتي مربوط بنواتج التعلم.</p>
          <div class="hero-stats">
            <div class="stat-pill">١٢ مسألة حرفية</div>
            <div class="stat-pill">٤٥ حاشية مهيكلة</div>
            <div class="stat-pill">٦ مشاهد ومحاكيات حية</div>
            <div class="stat-pill">${toArNum(sc.grandTotal)} بند تقويم ذاتي</div>
          </div>
        </div>

        <details class="study-acc" open>
          <summary>١. نواتج التعلم المستهدفة (<bdi dir="ltr">CLOs</bdi>) والقواعد التمهيدية</summary>
          <div class="acc-body">
            <div class="pill-grid">
              ${DATA.syllabus.clos.map((c) => `<div class="mini-card"><b>${esc(c.code)} — ${esc(c.domain)}:</b> ${esc(c.text)}</div>`).join("")}
            </div>
            <div class="pill-grid" style="margin-block-start:0.65rem">
              <div class="mini-card"><b>مفهوم العبادة والنية:</b> النية شرط لرفع الحدث لا لإزالة النجاسة لأنها من باب التروك.</div>
              <div class="mini-card"><b>قاعدة التوقيف:</b> الأصل في العبادات التوقيف، فلا يُتعبّد إلا بما شرعه الله.</div>
              <div class="mini-card"><b>قاعدة اليقين:</b> اليقين لا يزول بالشك؛ فالأصل في المياه والثياب والأماكن الطهارة.</div>
              <div class="mini-card"><b>أقسام الطهارة:</b> طهارة حدث (أصغر بالوضوء، أكبر بالغسل) وطهارة خبث عن البدن والثوب والمكان.</div>
            </div>
          </div>
        </details>

        ${vis && typeof vis.scene1Html === "function" ? vis.scene1Html() : ""}
      </section>

      <section class="study-section" id="sec-warmup">
        <div class="sec-head">
          <h2>٢. التهيئة القبلية (اختبر معرفتك في ٩ سوائل)</h2>
          <span class="sec-chip">اختبار ذاتي تمهيدي</span>
        </div>
        <p class="sec-desc">اختر كل سائل يصح الوضوء به أو إزالة النجاسة به، ثم اضغط زر التحقق الذاتي:</p>
        <div class="warm-grid">
          ${DATA.warmup.map((w) => {
            const sel = state.warmup.includes(w.id);
            let cls = sel ? "sel" : "";
            let mark = "";
            if (state.warmupChecked) {
              if (w.ok) { cls = "ok"; mark = " ✓"; }
              else if (sel) { cls = "bad"; mark = " ✗"; }
            }
            return `<button type="button" class="warm-btn ${cls}" data-wid="${esc(w.id)}">${esc(w.lbl)}${mark}</button>`;
          }).join("")}
        </div>
        <div class="action-row">
          <button type="button" class="btn-primary" id="btnCheckWarm">${state.warmupChecked ? "إخفاء التحليل" : "تحقّق من التهيئة القبلية"}</button>
          ${state.warmupChecked ? `<span class="score-pill">النتيجة: ${sc.warmRight} / ${sc.warmTotal}</span>` : ""}
        </div>
        ${state.warmupChecked ? `
          <div class="why-grid">
            ${DATA.warmup.map((w) => `<div class="why-item ${w.ok ? "ok" : "bad"}"><strong>${esc(w.lbl)}:</strong> ${esc(w.why)}</div>`).join("")}
          </div>` : ""}
      </section>

      ${tracks.map((tr) => `
        <section class="study-section" id="${tr.id}">
          <div class="sec-head">
            <h2>${esc(tr.title)}</h2>
            <span class="sec-chip">${toArNum(tr.masail.length)} ${tr.masail.length === 1 ? "مسألة" : "مسائل"}</span>
          </div>
          ${tr.masail.map(renderMasalaCard).join("")}
          ${tr.extraHtml}
        </section>`).join("")}

      <section class="study-section" id="sec-lab">
        <div class="sec-head">
          <h2>٧. مختبر السوائل المعاصرة (رفع الحدث وإزالة النجس)</h2>
          <span class="sec-chip">٨ سوائل × محورين</span>
        </div>
        <p class="sec-desc">اختبر فهمك التفصيلي لكل سائل في المحورين الفقهيين المستقلين:</p>
        <div class="lab-grid">
          ${DATA.labLiquids.map((l) => {
            const e = state.lab[l.id] || {};
            const exp = l.water ? "yes" : "no";
            const okH = e.hadath === exp;
            const okK = e.khabath === exp;
            const cls = state.labChecked ? (okH && okK ? "ok" : "bad") : "";
            return `
              <div class="lab-card ${cls}">
                <strong>${esc(l.lbl)}</strong>
                <div class="lab-axis-row">
                  <span>رفع الحدث:</span>
                  <div class="mini-choice-grp">
                    <button type="button" class="mini-choice ${e.hadath === "yes" ? "sel" : ""}" data-lid="${esc(l.id)}" data-axis="hadath" data-val="yes">يرفع</button>
                    <button type="button" class="mini-choice ${e.hadath === "no" ? "sel" : ""}" data-lid="${esc(l.id)}" data-axis="hadath" data-val="no">لا يرفع</button>
                  </div>
                </div>
                <div class="lab-axis-row">
                  <span>إزالة النجس:</span>
                  <div class="mini-choice-grp">
                    <button type="button" class="mini-choice ${e.khabath === "yes" ? "sel" : ""}" data-lid="${esc(l.id)}" data-axis="khabath" data-val="yes">يزيل</button>
                    <button type="button" class="mini-choice ${e.khabath === "no" ? "sel" : ""}" data-lid="${esc(l.id)}" data-axis="khabath" data-val="no">لا يزيل</button>
                  </div>
                </div>
                ${state.labChecked ? `<div class="lab-ans">${l.water ? "✓ ماء طهور: يرفع الحدث ويزيل النجس." : "✗ مائع غير الماء: لا يرفع الحدث ولا يزيل النجس."}</div>` : ""}
              </div>`;
          }).join("")}
        </div>
        <div class="action-row">
          <button type="button" class="btn-primary" id="btnCheckLab">${state.labChecked ? "إخفاء تصحيح المختبر" : "تصحيح مختبر السوائل"}</button>
          ${state.labChecked ? `<span class="score-pill">النتيجة: ${sc.labRight} / ${sc.labTotal}</span>` : ""}
        </div>
      </section>

      ${renderCasesBlock("sec-qulla-cases", "٨. تطبيق ذاتي: حالات القلتين والماء الجاري", DATA.qullataynCases, "qullaCases", "qullaChecked")}
      ${renderCasesBlock("sec-doubt-cases", "٩. تطبيق ذاتي: حالات الشك وخفاء النجاسة والاشتباه", DATA.doubtCases, "doubtCases", "doubtChecked")}

      <section class="study-section" id="sec-quiz">
        <div class="sec-head">
          <h2>١٠. التقويم الختامي الشامل (١٠ أسئلة)</h2>
          <span class="sec-chip">مربوط بنواتج التعلم</span>
        </div>
        ${DATA.quiz.map((q, idx) => {
          const chosen = state.quiz[q.id];
          return `
            <div class="q-box">
              <div class="q-meta"><span>س${toArNum(idx + 1)}</span><span class="lo-badge">${esc(q.lo)}</span></div>
              <h3>${esc(q.q)}</h3>
              <div class="opts-col">
                ${q.o.map((opt, oi) => {
                  let cls = chosen === oi ? "sel" : "";
                  let mark = "";
                  if (state.quizChecked) {
                    if (oi === q.a) { cls = "ok"; mark = " ✓"; }
                    else if (chosen === oi) { cls = "bad"; mark = " ✗"; }
                  }
                  return `<button type="button" class="opt-btn ${cls}" data-qid="${esc(q.id)}" data-oi="${oi}">${esc(opt)}${mark}</button>`;
                }).join("")}
              </div>
              ${state.quizChecked ? `<div class="rationale"><strong>التعليل:</strong> ${esc(q.f)}</div>` : ""}
            </div>`;
        }).join("")}
        <div class="action-row">
          <button type="button" class="btn-primary" id="btnCheckQuiz">${state.quizChecked ? "إخفاء تصحيح التقويم" : "اعتماد إجاباتي وعرض التقرير الشامل"}</button>
          ${state.quizChecked ? `<span class="score-pill">الدرجة: ${sc.quizRight} / ${sc.quizTotal}</span>` : ""}
        </div>
      </section>

      <section class="study-section report-section" id="sec-report">
        <div class="sec-head">
          <h2>١١. تقرير النتيجة الشاملة وتحقيق نواتج التعلم</h2>
          <span class="sec-chip">إجمالي: ${sc.grandPct}%</span>
        </div>
        <div class="report-grid">
          <div class="rep-card"><span>التهيئة القبلية</span><strong>${sc.warmRight} / ${sc.warmTotal}</strong></div>
          <div class="rep-card"><span>مختبر السوائل</span><strong>${sc.labRight} / ${sc.labTotal}</strong></div>
          <div class="rep-card"><span>حالات القلتين</span><strong>${sc.qullaRight} / ${sc.qullaTotal}</strong></div>
          <div class="rep-card"><span>حالات الاشتباه</span><strong>${sc.doubtRight} / ${sc.doubtTotal}</strong></div>
          <div class="rep-card highlight"><span>التقويم الختامي</span><strong>${sc.quizRight} / ${sc.quizTotal}</strong></div>
          <div class="rep-card highlight"><span>المعدل العام للدرس</span><strong>${sc.grandRight} / ${sc.grandTotal} (${sc.grandPct}%)</strong></div>
        </div>

        <h3 class="rep-sub-title">تحقيق نواتج التعلم في التقويم الختامي:</h3>
        <div class="clo-bars">
          ${cloBreakdown.map((item) => `
            <div class="clo-row">
              <div class="clo-row-head"><span>${esc(item.clo.code)} — ${esc(item.clo.text)}</span><strong>${item.ok}/${item.total} (${item.pct}%)</strong></div>
              <div class="clo-track"><div class="clo-fill" style="inline-size:${item.pct}%"></div></div>
            </div>`).join("")}
        </div>

        <div class="action-row" style="margin-block-start:1rem">
          <button type="button" class="btn-secondary" id="btnResetStudy">إعادة تعيين جميع المحاولات</button>
          <button type="button" class="btn-secondary" id="btnPrintStudy">طباعة / حفظ PDF</button>
        </div>
      </section>
    `;

    // تحديث العمود الجانبي المثبّت (إن وُجد في الصفحة)
    const dock = document.getElementById("studyGlossDock");
    if (dock) {
      dock.innerHTML = renderGlossDockContent(activeGlossRef.mid, activeGlossRef.nid);
      bindDockNav(dock);
    }
    updateSidebarProgress(sc);
    renderQuickIndex();

    bindInteractions(root);
    if (vis && typeof vis.bind === "function") vis.bind(root);
    setupScrollSpy(root);
  }

  function setupScrollSpy(root) {
    if (typeof IntersectionObserver !== "function") return;
    if (spyObserver) spyObserver.disconnect();
    const sections = QUICK_LINKS.map(([id]) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;
    spyObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) updateActiveQuickLink(visible[0].target.id);
    }, { rootMargin: "-15% 0px -65% 0px", threshold: 0 });
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  function bindInteractions(root) {
    root.querySelectorAll(".lens-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lens = btn.dataset.lens;
        saveProgress();
        root.querySelectorAll(".sharh-panel").forEach((p) => { p.dataset.lens = state.lens; });
        root.querySelectorAll(".lens-btn").forEach((b) => b.classList.toggle("active", b.dataset.lens === state.lens));
      });
    });

    root.querySelectorAll("[data-note]").forEach((sp) => {
      const trigger = () => openGloss(sp.dataset.mid, sp.dataset.note, { updateInline: true });
      sp.addEventListener("click", trigger);
      sp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); trigger(); }
      });
    });

    root.querySelectorAll("[data-pin-nid]").forEach((btn) => {
      btn.addEventListener("click", () => openGloss(btn.dataset.pinMid, btn.dataset.pinNid, { updateInline: true }));
    });

    root.querySelectorAll("[data-wid]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.wid;
        const set = new Set(state.warmup);
        if (set.has(id)) set.delete(id); else set.add(id);
        state.warmup = [...set];
        saveProgress();
        renderAll();
      });
    });
    const btnCheckWarm = document.getElementById("btnCheckWarm");
    if (btnCheckWarm) btnCheckWarm.addEventListener("click", () => { state.warmupChecked = !state.warmupChecked; saveProgress(); renderAll(); });

    root.querySelectorAll("[data-lid]").forEach((b) => {
      b.addEventListener("click", () => {
        const { lid, axis, val } = b.dataset;
        if (!state.lab[lid]) state.lab[lid] = {};
        state.lab[lid][axis] = val;
        saveProgress();
        renderAll();
      });
    });
    const btnCheckLab = document.getElementById("btnCheckLab");
    if (btnCheckLab) btnCheckLab.addEventListener("click", () => { state.labChecked = !state.labChecked; saveProgress(); renderAll(); });

    root.querySelectorAll("[data-cblock]").forEach((b) => {
      b.addEventListener("click", () => {
        const { cblock, cid, oi } = b.dataset;
        state[cblock][cid] = Number(oi);
        saveProgress();
        renderAll();
      });
    });
    root.querySelectorAll("[data-check]").forEach((b) => {
      b.addEventListener("click", () => {
        const k = b.dataset.check;
        state[k] = !state[k];
        saveProgress();
        renderAll();
      });
    });

    root.querySelectorAll("[data-qid]").forEach((b) => {
      b.addEventListener("click", () => {
        state.quiz[b.dataset.qid] = Number(b.dataset.oi);
        saveProgress();
        renderAll();
      });
    });
    const btnCheckQuiz = document.getElementById("btnCheckQuiz");
    if (btnCheckQuiz) {
      btnCheckQuiz.addEventListener("click", () => {
        state.quizChecked = !state.quizChecked;
        saveProgress();
        renderAll();
        if (state.quizChecked) {
          const rep = document.getElementById("sec-report");
          if (rep && typeof rep.scrollIntoView === "function") rep.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    const btnReset = document.getElementById("btnResetStudy");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        state = defaultProgress();
        saveProgress();
        renderAll();
      });
    }
    const btnPrint = document.getElementById("btnPrintStudy");
    if (btnPrint) btnPrint.addEventListener("click", () => window.print());
  }

  // Fallback لتحديث شريط التقدم وإخفاء الهيدر عند التمرير في المتصفحات غير الداعمة للخصائص الحديثة
  if (typeof CSS !== "undefined" && CSS.supports) {
    if (!CSS.supports("animation-timeline", "scroll()")) {
      const prog = document.getElementById("scrollProgress");
      window.addEventListener("scroll", () => {
        if (!prog) return;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        prog.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max))})`;
      }, { passive: true });
    }
    if (!CSS.supports("container-type", "scroll-state")) {
      const bar = document.getElementById("studyHeader");
      let lastY = window.scrollY || 0;
      window.addEventListener("scroll", () => {
        if (!bar) return;
        const y = Math.max(0, window.scrollY || 0);
        if (y !== lastY) {
          bar.classList.toggle("is-hidden", y > lastY && y > bar.offsetHeight);
          lastY = y;
        }
      }, { passive: true });
    }
  }

  const btnTheme = document.getElementById("btnTheme");
  if (btnTheme) {
    btnTheme.addEventListener("click", () => {
      const meta = document.querySelector('meta[name="color-scheme"]');
      const next = meta && meta.content === "dark" ? "light" : "dark";
      if (meta) meta.content = next;
      try { localStorage.setItem("fiqh01:study-color-scheme", next); } catch {}
    });
  }

  const btnFont = document.getElementById("btnFont");
  if (btnFont) {
    btnFont.addEventListener("click", () => {
      document.documentElement.classList.toggle("big-font");
    });
  }

  renderAll();
})();
