/* فقه الطهارة والصلاة (ISLM 124) — المحاضرة الأولى (نموذج المسألتين ١ و٢)
 * يعمل هذا المحرك على النسختين معًا:
 *   1) data-page-mode="full"        -> الصفحة التعليمية الكاملة للشرح والمراجعة
 *   2) data-page-mode="interactive" -> صفحة نشاط القاعة التفاعلي للطالب + ربط SCORM 1.2
 */
(() => {
  "use strict";
  const DATA = window.LESSON_01_DATA || {};
  const T = window.LESSON_TEXT || DATA.text || { kitab: "كتاب الطهارة", bab: "باب أحكام المياه", masail: {} };
  const safeRun = (label, fn) => {
    try { fn(); } catch (err) { console.error("[fiqh app.js] Error in " + label + ":", err); }
  };
  const SCORM = window.SCORM_BRIDGE || null;
  const isInteractive = document.documentElement.dataset.pageMode === "interactive";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem("fiqh01:" + k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("fiqh01:" + k, JSON.stringify(v)); } catch {} }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* استرجاع حالة التفاعل من حزمة البلاك بورد (SCORM suspend_data) أو من المتصفح */
  const scormSaved = SCORM?.loadSuspend?.() || {};
  const warmSel = new Set(Array.isArray(scormSaved.w) ? scormSaved.w : store.get("warm", []));
  let labDone = Boolean(scormSaved.l ?? store.get("labDone", false));
  const realJudged = (scormSaved.r && typeof scormSaved.r === "object") ? { ...scormSaved.r } : store.get("realJudged", {});
  const quizState = (scormSaved.q && typeof scormSaved.q === "object") ? { ...scormSaved.q } : store.get("quiz2", {});

  /* ---------------- ١. عرض نص المتن والشرح (حرفيًّا) + عدسة التحليل والهامش ---------------- */
  safeRun("matn-sharh", () => {
  $$(".matn[data-masala]").forEach(el => {
    const m = T.masail[el.dataset.masala];
    if (!m) return;
    el.innerHTML = `<span class="label">متن العمدة — لابن قدامة المقدسي</span><p><span class="n">(${esc(m.num)})</span> ${esc(m.matn)}</p>`;
  });

  $$("details.sharh[data-masala]").forEach(el => {
    const id = el.dataset.masala;
    const m = T.masail[id];
    const body = $(".sharh-body", el);
    if (!m || !body) return;

    const paragraphsHTML = (Array.isArray(m.sharh) ? m.sharh : []).map(par => {
      if (Array.isArray(par)) {
        return "<p>" + par.map(([type, text, noteId]) => {
          const allowNote = !isInteractive && Boolean(noteId);
          const cls = [type !== "txt" ? `seg-${type}` : "", allowNote ? "has-note" : ""].filter(Boolean).join(" ");
          const attrs = allowNote ? ` tabindex="0" role="button" data-note="${esc(noteId)}"` : "";
          return cls ? `<span class="${cls}"${attrs}>${esc(text)}</span>` : esc(text);
        }).join("") + "</p>";
      }
      return "<p>" + esc(par) + "</p>";
    }).join("");

    const glossHTML = isInteractive
      ? ""
      : `<div class="gloss-box" aria-live="polite">` +
        `<span class="muted">انقر على أي عبارة تحتها تنقيط في نص الشرح لفتح بيانها اللغوي أو الأصولي دون المساس بحروف النص.</span>` +
        `</div>`;

    const kitabLbl = T.kitab || "كتاب الطهارة";
    const babLbl = T.bab || "باب أحكام المياه";
    const pageLbl = m.page ? `، ص${esc(m.page)}` : "";
    body.innerHTML = paragraphsHTML + glossHTML +
      `<div class="source-note">` +
      `<span>المصدر: العدة شرح العمدة، ${esc(kitabLbl)}، ${esc(babLbl)}${pageLbl}</span>` +
      `<span>النص مطابق للأصل حرفيًّا</span>` +
      `</div>`;

    if (!isInteractive) {
      const gloss = $(".gloss-box", body);
      $$("[data-note]", body).forEach(span => {
        const showNote = () => {
          const note = m.notes?.[span.dataset.note];
          if (!note || !gloss) return;
          $$("[data-note]", body).forEach(x => x.classList.remove("active-note"));
          span.classList.add("active-note");
          gloss.innerHTML =
            `<div class="g-head"><strong>${esc(note.title)}</strong><span class="badge mid">${esc(note.kind)}</span></div>` +
            `<div>${esc(note.body)}</div>`;
        };
        span.addEventListener("click", showNote);
        span.addEventListener("keydown", e => {
          if (e.key === "Enter") { e.preventDefault(); showNote(); }
          else if (e.key === " ") { e.preventDefault(); }
        });
        span.addEventListener("keyup", e => {
          if (e.key === " ") { showNote(); }
        });
      });
    }

    $$("[data-set-lens]", el).forEach(btn => {
      btn.addEventListener("click", () => {
        el.dataset.lens = btn.dataset.setLens;
        $$("[data-set-lens]", el).forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });
  });

  });

  /* ---------------- ٢. تبويبات التمهيد المنهجي وشجرة الطهارة ---------------- */
  $$('[role="tablist"]').forEach(tablist => {
    const tabBtns = $$('[role="tab"]', tablist);
    tabBtns.forEach((btn, idx) => {
      const activate = targetBtn => {
        tabBtns.forEach(b => {
          const on = b === targetBtn;
          b.setAttribute("aria-selected", String(on));
          b.classList.toggle("active", on);
          const panel = document.getElementById(b.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
      };
      btn.addEventListener("click", () => activate(btn));
      btn.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const dir = e.key === "ArrowLeft" ? 1 : -1;
          const next = tabBtns[(idx + dir + tabBtns.length) % tabBtns.length];
          next.focus(); activate(next);
        }
      });
    });
  });

  const TREE = {
    root: {
      h: "الطهارة الشرعية وحكمها",
      b: "<span class='badge ok'>شرط لصحة الصلاة</span>",
      p: "في الاصطلاح: <b>ارتفاع الحدث، وزوال الخبث</b>. ورفع الحدث واجبٌ لصحة الصلاة والطواف ومسّ المصحف، وإزالة النجاسة واجبة عن بدن المصلي وثوبه وبقعته."
    },
    hadath: {
      h: "الطهارة من الحَدَث (طهارة حكمية معنوية)",
      b: "<span class='badge mid'>تُشترط لها النية</span>",
      p: "الحدث وصفٌ حكمي يقوم بالبدن يمنع من الصلاة ونحوها، ولا يُرى بالعين؛ ولذلك كانت طهارته تعبّدية محضة تُشترط لها النية ولا تحصل إلا بالماء الطهور (أو التيمم عند العجز)."
    },
    khabath: {
      h: "الطهارة من الخَبَث / النجاسة (طهارة حسّية)",
      b: "<span class='badge mid'>من باب التروك</span>",
      p: "الخبث عينٌ مستقذرة شرعًا كالبول والدم، والمقصود التخلّي عنها وإزالتها؛ ولذلك لو زالت بمطرٍ أو غسلِ غيرِ نيةٍ طَهُر المحل."
    },
    asghar: {
      h: "الحدث الأصغر وحكمه",
      b: "<span class='badge ok'>يرفعه الوضوء</span>",
      p: "ما أوجب الوضوء؛ كالخارج من السبيلين والنوم المستغرق. <b>حكمه:</b> يمنع من الصلاة والطواف ومسّ المصحف حتى يتوضأ بالماء الطهور."
    },
    akbar: {
      h: "الحدث الأكبر وحكمه",
      b: "<span class='badge ok'>يرفعه الغسل</span>",
      p: "ما أوجب الغسل الكامل؛ كالجنابة والحيض والنفاس. <b>حكمه:</b> يمنع مما يمنع منه الحدث الأصغر، ويزيد عليه المنع من قراءة القرآن واللبث في المسجد."
    },
    badan: {
      h: "طهارة البدن من النجاسة",
      b: "<span class='badge ok'>المحل الأول</span>",
      p: "تطهير جسد المصلي مما قد يصيبه من بول أو دم مسفوح أو غيرهما بالماء الطهور."
    },
    thawb: {
      h: "طهارة الثوب من النجاسة",
      b: "<span class='badge ok'>المحل الثاني</span>",
      p: "تطهير ملبوس المصلي لقوله تعالى: ﴿وَثِيَابَكَ فَطَهِّرْ﴾، وحديث أسماء في غسل دم الحيض بالماء."
    },
    makan: {
      h: "طهارة المكان (البقعة)",
      b: "<span class='badge ok'>المحل الثالث</span>",
      p: "تطهير موضع صلاة المسلم؛ كصبّ الذَّنوب من الماء على بول الأعرابي في المسجد (وسيأتي في المسألة ١٥)."
    }
  };

  /* ---------------- ٣. أيقونات متجهة للسوائل ---------------- */
  const glass = (fill, extra = "") => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 10h36l-4 46a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".55"/><path d="M16.6 26h30.8l-2.6 30a2.5 2.5 0 0 1-2.5 2.3H21.7a2.5 2.5 0 0 1-2.5-2.3z" fill="${fill}"/>${extra}</svg>`;
  const bottle = (fill, cap = "#4056E3", extra = "") => `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="26" y="4" width="12" height="7" rx="2" fill="${cap}"/><path d="M24 11h16v6l5 6v33a4 4 0 0 1-4 4H23a4 4 0 0 1-4-4V23l5-6z" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".55"/><path d="M21.5 30h21v26a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2z" fill="${fill}"/>${extra}</svg>`;
  const ICON = {
    rain: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#B9C6F5"><circle cx="22" cy="24" r="10"/><circle cx="34" cy="18" r="13"/><circle cx="45" cy="25" r="9"/><rect x="14" y="24" width="40" height="11" rx="5.5"/></g><g stroke="#00AEDA" stroke-width="3" stroke-linecap="round"><line x1="22" y1="42" x2="19" y2="52"/><line x1="33" y1="42" x2="30" y2="54"/><line x1="44" y1="42" x2="41" y2="52"/></g></svg>`,
    sea: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="46" cy="16" r="8" fill="#FFC94D"/><path d="M4 36q7-5 14 0t14 0 14 0 14 0v22H4z" fill="#1E7FD6"/><path d="M4 46q7-5 14 0t14 0 14 0 14 0" stroke="#9BE7FF" stroke-width="2.5" fill="none"/></svg>`,
    tap: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 18h26a8 8 0 0 1 8 8v6h-8v-4H10z" fill="#7C86A8"/><rect x="18" y="10" width="10" height="8" rx="2" fill="#4056E3"/><path d="M40 38c0 0-5 7-5 10a5 5 0 0 0 10 0c0-3-5-10-5-10z" fill="#00AEDA"/></svg>`,
    snow: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#00AEDA" stroke-width="3.5" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="56"/><line x1="11" y1="20" x2="53" y2="44"/><line x1="11" y1="44" x2="53" y2="20"/><path d="M26 12l6 5 6-5M26 52l6-5 6 5" fill="none"/></g></svg>`,
    zamzam: bottle("#7FD8F2", "#0A8E6E"),
    rose: bottle("#F7A8C4", "#C2185B", `<circle cx="32" cy="43" r="6" fill="#C2185B"/>`),
    sanitizer: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M28 4h14v4H34v6h-6z" fill="#4056E3"/><rect x="26" y="14" width="12" height="6" fill="#4056E3"/><rect x="18" y="20" width="28" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".55"/><rect x="20.5" y="30" width="23" height="27.5" rx="4" fill="#BDEBFF"/><path d="M28 42h8M32 38v8" stroke="#4056E3" stroke-width="3" stroke-linecap="round"/></svg>`,
    juice: glass("#FFA726", `<circle cx="44" cy="14" r="8" fill="#FB8C00" stroke="#fff" stroke-width="2"/>`),
    tea: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24h36v14a16 16 0 0 1-16 16h-4a16 16 0 0 1-16-16z" fill="#9C5B2E"/><path d="M46 28h4a6 6 0 0 1 0 12h-5" fill="none" stroke="#9C5B2E" stroke-width="4"/><path d="M20 8q4 5 0 10M30 6q4 5 0 10" stroke="#B4B8DA" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
    vinegar: bottle("#E8D9A0", "#8A6D1F"),
    milk: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4h24v8l6 10v34a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V22l6-10z" fill="#FFFFFF" stroke="#7C86A8" stroke-width="2.5"/><path d="M14 30h36v12H14z" fill="#4056E3"/></svg>`,
    solvent: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="14" width="32" height="46" rx="5" fill="#E5E7F0" stroke="#7C86A8" stroke-width="2.5"/><rect x="26" y="6" width="12" height="8" rx="2" fill="#C2312F"/><path d="M24 34h16l-8 14z" fill="#FFB300" stroke="#8A4B0F" stroke-width="1.5"/></svg>`
  };
  ICON.desal = ICON.tap;
  ICON.alcohol = ICON.sanitizer;

  /* ---------------- ٤. التهيئة القبلية ومراجعتها ---------------- */
  const WARM_FALLBACK = [
    { id: "rain", lbl: "ماء المطر", ok: true, why: "نزل من السماء وبقي على أصل خلقته (م١)." },
    { id: "sea", lbl: "ماء البحر", ok: true, why: "نبع من الأرض على أصل خلقته، و«هو الطهور ماؤه»." },
    { id: "tap", lbl: "ماء الشبكة المحلّى", ok: true, why: "أصله ماء بحر طهور وبقي عليه اسم الماء المطلق." },
    { id: "snow", lbl: "ثلج أو برد ذائب", ok: true, why: "لحديث: «اللهم طهرني بالماء والثلج والبرد» (م١)." },
    { id: "zamzam", lbl: "ماء زمزم", ok: true, why: "ماء عينٍ نبع من الأرض على أصل خلقته (م١)." },
    { id: "rose", lbl: "ماء الورد", ok: false, why: "مائع مقيد مستخرج من الورد وليس ماءً مطلقًا (م٢)." },
    { id: "sanitizer", lbl: "المعقّم الكحولي", ok: false, why: "مائع كيميائي غير الماء، لا يرفع الحدث (م٢)." },
    { id: "juice", lbl: "عصير البرتقال", ok: false, why: "مائع معتصر من الفاكهة غير الماء (م٢)." },
    { id: "tea", lbl: "الشاي المطبوخ", ok: false, why: "طُبخ فيه غير طهور فسلب طهوريته (يمهّد لمسألة ٧)." }
  ];
  const WARM = (Array.isArray(DATA.warmup) && DATA.warmup.length) ? DATA.warmup : WARM_FALLBACK;
  const warmGrid = $("#warmGrid");
  const pickHTML = (it, extra = "") => `${ICON[it.id] || ""}<span class="lbl">${it.lbl}</span>${extra}`;

  if (warmGrid) {
    WARM.forEach(it => {
      const b = document.createElement("button");
      b.className = "pick"; b.type = "button";
      b.setAttribute("aria-pressed", String(warmSel.has(it.id)));
      b.innerHTML = pickHTML(it);
      b.addEventListener("click", () => {
        warmSel.has(it.id) ? warmSel.delete(it.id) : warmSel.add(it.id);
        b.setAttribute("aria-pressed", String(warmSel.has(it.id)));
        store.set("warm", [...warmSel]);
        renderReview();
        syncProgressAndSCORM();
      });
      warmGrid.appendChild(b);
    });
  }

  function renderReview() {
    const boxes = [$("#warmReview"), $("#warmReviewInteractive")].filter(Boolean);
    const scores = [$("#warmScore"), $("#warmScoreInteractive")].filter(Boolean);
    let correct = 0;
    WARM.forEach(it => { if (warmSel.has(it.id) === it.ok) correct++; });

    boxes.forEach(box => {
      box.innerHTML = "";
      WARM.forEach(it => {
        const chosen = warmSel.has(it.id);
        const d = document.createElement("div");
        d.className = "pick " + (it.ok ? "right" : "wrong");
        d.innerHTML = pickHTML(
          it,
          `<span class="why">${it.why || ""}</span>` +
          `<span class="badge ${chosen === it.ok ? "ok" : "no"}">${chosen ? "اخترتَه" : "لم تختره"} ${chosen === it.ok ? "✓" : "✗"}</span>`
        );
        box.appendChild(d);
      });
    });

    const msg = warmSel.size
      ? `نتيجة مقارنتك القبلية: أصبتَ في ${correct} من أصل ${WARM.length}.`
      : "لم تختر إجابات في سؤال التهيئة بعد — يمكنك العودة للأعلى وتجربة حدسك.";
    scores.forEach(el => { el.textContent = msg; });

    const savedEl = $("#warmSaved");
    if (savedEl) {
      savedEl.textContent = warmSel.size
        ? `تم حفظ اختيارك (${warmSel.size} عناصر) للمقارنة في ختام الدرس.`
        : "";
    }
  }
  renderReview();

  /* ---------------- ٥. الرسوم المتجهة التفاعلية ---------------- */
  const CMP = {
    tahur: {
      h: "القسم الأول: الماء الطَّهُور (موضوع المسألة ١)",
      b: "<span class='badge ok'>طاهرٌ في نفسه</span> <span class='badge ok'>مطهِّرٌ لغيره</span>",
      p: "نصّ الشارح: «والطهور: هو الطاهر في نفسه المطهر لغيره، وهو الذي نزل من السماء أو نبع من الأرض وبقي على أصل خلقته». <b>حكمه:</b> يرفع الأحداث ويزيل الأنجاس اتفاقًا."
    },
    tahir: {
      h: "القسم الثاني: الماء الطاهر غير المطهِّر (يمهّد للمسألة ٧)",
      b: "<span class='badge ok'>طاهرٌ في نفسه</span> <span class='badge no'>غير مطهِّر لغيره</span>",
      p: "ماءٌ طاهر في ذاته فيباح شربه والطبخ به، لكنه فقد وصف التطهير لأن شيئًا طاهرًا طُبخ فيه أو غلب على اسمه (كالشاي والمرق) أو استُعمل في رفع حدث على المذهب."
    },
    najis: {
      h: "القسم الثالث: الماء النَّجِس (يمهّد للمسائل ٣–٥)",
      b: "<span class='badge no'>غير طاهر</span> <span class='badge no'>غير مطهِّر</span>",
      p: "ماءٌ تغيّر لونه أو طعمه أو ريحه بنجاسة (قلّ أو كثر)، أو كان يسيرًا دون القلتين ولاقته نجاسة على المذهب؛ فلا يجوز التطهر به ولا استعماله."
    }
  };

  const SRC = {
    rain: {
      h: "ماء المطر والغيث", tag: "نازل من السماء",
      p: "الأصل المنصوص عليه في الآية التي استدل بها الشارح: ﴿وَيُنَزِّلُ عَلَيْكُمْ مِنَ السَّمَاءِ مَاءً لِيُطَهِّرَكُمْ بِهِ﴾.",
      now: "مياه الأمطار المجمّعة في السدود والخزانات، وكذلك <b>الماء المتكاثف من أجهزة التكييف</b> (لأنه بخار ماء جوي تكاثف على أصل خلقته ما لم يتغير بنجاسة)."
    },
    snow: {
      h: "الثلج", tag: "نازل من السماء",
      p: "منصوص عليه في الحديث المتفق عليه في الشرح: «اللهم طهرني بالماء والثلج والبرد»؛ فإذا ذاب كان ماءً طهورًا يرفع الحدث ويزيل النجس.",
      now: "الثلوج المتساقطة شتاءً في مرتفعات شمال المملكة (كجبل اللوز بتبوك) إذا ذابت فهي ماء طهور."
    },
    hail: {
      h: "البَرَد", tag: "نازل من السماء",
      p: "حبيبات الجليد المتجمدة في السحب، نصّ عليها الحديث النبوي مع الماء والثلج، فماؤها الذائب طهور.",
      now: "ما يجتمع من حبّات البَرَد المصاحبة للأمطار الموسمية إذا ذاب صحّ الوضوء والغسل به."
    },
    well: {
      h: "ماء الآبار", tag: "نابع من الأرض",
      p: "يدخل في ضابط الشارح: «أو نبع من الأرض وبقي على أصل خلقته»، ومنه آبار المدينة المنورة في العهد النبوي.",
      now: "الآبار الارتوازية العميقة ومياه المزارع الجوفية؛ وتغيّرها اليسير بطين الأرض أو معادنها الطبيعية لا يسلب طهوريتها لأنه من أصل منبتها."
    },
    spring: {
      h: "ماء العيون والينابيع", tag: "نابع من الأرض",
      p: "الماء النابع فورانًا أو جريانًا من باطن الأرض، وسيد مياه الأرض وأشرفها <b>ماء زمزم</b>.",
      now: "ماء زمزم المبارك، وقوارير المياه المعدنية والصحية المعبأة من الينابيع الجوفية؛ فأملاحها المعدنية الطبيعية من أصل خلقتها."
    },
    river: {
      h: "ماء الأنهار والأودية الجارية", tag: "نابع من الأرض",
      p: "المياه العذبة الجارية على سطح الأرض من ينابيعها ومجاري السيول.",
      now: "جريان السيول في أودية المدينة المنورة (كوادي العقيق ووادي قناة)؛ وما يحمله السيل من طميٍ وترابٍ طبيعي لا يخرجه عن الطهورية."
    },
    sea: {
      h: "ماء البحار والمحيطات", tag: "نابع من الأرض",
      p: "طهورٌ وإن اشتدّت ملوحته؛ لأن ملوحته خِلقية أصلية، وصحّ فيه قوله ﷺ: «هو الطهور ماؤه، الحل ميتته».",
      now: "<b>محطات تحلية مياه البحر</b> في المملكة تُنتج منها مياه الشبكة المنزلية اليومية، فهي مياه طهور قطعًا."
    }
  };

  function bindHot(svgSel, attr, data, panelSel, render, initialKey) {
    const hots = $$(`${svgSel} [data-${attr}]`);
    const panel = $(panelSel);
    if (!hots.length || !panel) return;
    const select = h => {
      hots.forEach(x => x.classList.remove("active"));
      h.classList.add("active");
      panel.innerHTML = render(data[h.dataset[attr]]);
    };
    hots.forEach(h => {
      h.addEventListener("click", () => select(h));
      h.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); select(h); }
        else if (e.key === " ") { e.preventDefault(); }
      });
      h.addEventListener("keyup", e => {
        if (e.key === " ") { select(h); }
      });
    });
    const initEl = hots.find(h => h.dataset[attr] === initialKey) || hots[0];
    select(initEl);
  }

  bindHot("#treeSvg", "tree", TREE, "#treeInfo", d => `<h4>${d.h}</h4><p>${d.b}</p><p>${d.p}</p>`, "root");
  bindHot("#cmpSvg", "cmp", CMP, "#cmpInfo", d => `<h4>${d.h}</h4><p>${d.b}</p><p>${d.p}</p>`, "tahur");
  const QULLA_HOT = {
    drop: {
      h: "أثر ملاقاة النجاسة للماء (مفتاح الباب)",
      b: "إذا وقعت نجاسة في ماء ننظر أولاً إلى التغيّر (اللون أو الطعم أو الريح)؛ فإن تغيّر نجس بالإجماع، وإن لم يتغيّر ننظر: هل بلغ القلتين أو كان جارياً أم لا؟",
      p: "القاعدة الجامعة: التغيّر يُنجّس مطلقاً (م٤)، وعدم التغيّر يُفرّق فيه بين الكثير والجاري (م٣) والقليل الراكد (م٥)."
    },
    small: {
      h: "الماء القليل الراكد (دون القلتين — أقل من ١٦٠ لتراً)",
      b: "في المعتمد بالمذهب (مسألة ٥): ينجس الماء القليل بمجرد مخالطة النجاسة ولو لم يتغيّر أحد أوصافه، لحديث ولوغ الكلب ومفهوم حديث القلتين.",
      p: "وفي الرواية الثانية عن أحمد (واختيار ابن تيمية): لا ينجس إلا بالتغيّر، عملاً بعموم حديث بئر بضاعة."
    },
    large: {
      h: "الماء الكثير (قلتان فأكثر — ١٦٠ إلى ٢٧٠ لتراً) والماء الجاري",
      b: "لا ينجسه شيء بمجرد الملاقاة ما لم يتغيّر لونه أو طعمه أو ريحه، لحديث القلتين «لم يحمل الخبث» وحديث بئر بضاعة في الجاري (مسألة ٣).",
      p: "تُقدّر القلتان بنحو ١٠٨ أرطال بالدمشقي (٥٠٠ رطل بالعراقي)، أي ما يقارب ٨ إلى ١٣ قارورة مياه كبيرة سعة ١٩ لتراً (مسألة ٦)."
    },
    change: {
      h: "تغيّر أحد الأوصاف الثلاثة بالنجاسة (إجماع — مسألة ٤)",
      b: "إذا تغيّر لون الماء أو طعمه أو ريحه بالنجاسة نجس على كل حال: قليلاً كان أو كثيراً، راكداً كان أو جارياً، وهذا محل إجماع بين أهل العلم.",
      p: "استند الإمام أحمد إلى تحريم الميتة؛ فمتى ظهر طعمها أو ريحها في الماء فقد خالطته أجزاؤها المحرّمة."
    }
  };
  const DOUBT_HOT = {
    m8: {
      h: "المسألة ٨: الشك في الطهارة والنجاسة",
      b: "من تيقّن الطهارة وشك في طروء النجاسة (أو العكس) بنى على اليقين السابق ولم يلتفت إلى الشك الطارئ.",
      p: "القاعدة الكبرى: «اليقين لا يزول بالشك»؛ والأصل في المياه والأشياء الطهارة."
    },
    m9: {
      h: "المسألة ٩: خفاء موضع النجاسة في الثوب",
      b: "إذا تيقّن إصابة النجاسة لثوبه وخفي موضعها (كأحد الكمّين) غسل القدر الذي يتيقّن معه إزالة النجاسة، وإن لم ينحصر غسل الثوب كله.",
      p: "القاعدة الأصولية: «ما لا يتم الواجب إلا به فهو واجب»، فلا تبرأ الذمة إلا بيقين."
    },
    m10: {
      h: "المسألة ١٠: اشتباه الماء الطاهر بالنجس",
      b: "إذا اشتبه إناء ماء طهور بإناء نجس ولم يجد غيرهما: تركهما وتيمم على المعتمد في العدة (لئلا يتلوّث بالنجس).",
      p: "وفي القول الثاني: يتحرّى بالعلامات والقرائن ويتوضأ بما غلب على ظنه طهارته."
    },
    m11: {
      h: "المسألة ١١: اشتباه الطهور بالطاهر غير المطهّر",
      b: "إذا اشتبه ماء طهور بماء طاهر (كمستعمل أو ماء ورد): توضأ من كل واحد منهما وضوءاً واحداً وصلى صلاة واحدة.",
      p: "الفرق عن مسألة ١٠: كلا الإناءين طاهر لا يُنجّس البدن، فيتحقق رفع الحدث بيقين دون ضرر."
    },
    m12: {
      h: "المسألة ١٢: اشتباه الثياب الطاهرة بالنجسة",
      b: "صلى على المذهب في كل ثوب صلاةً بعدد الثياب النجسة وزاد صلاة واحدة (عدد النجس + ١) ليقطع بصحة صلاة واحدة على الأقل.",
      p: "مثال: ثوبان نجسان + ثوبان طاهران ← يصلي ٣ صلوات في ٣ أثواب مختلفة. وفي القول الثاني: يتحرّى ويصلي مرة واحدة."
    }
  };
  bindHot("#qullaSvg", "qulla", QULLA_HOT, "#qullaInfo", d => `<h4>${d.h}</h4><p>${d.b}</p><p>${d.p}</p>`, "large");
  bindHot("#doubtSvg", "doubt", DOUBT_HOT, "#doubtInfo", d => `<h4>${d.h}</h4><p>${d.b}</p><p>${d.p}</p>`, "m8");

  bindHot("#srcSvg", "src", SRC, "#srcInfo", d =>
    `<h4>${d.h} <span class="badge mid">${d.tag}</span></h4><p>${d.p}</p><p><b>في واقعنا المعاصر:</b> ${d.now}</p>`, "rain");

  /* ---------------- ٦. بطاقات الواقع المعاصر (عرض تأملي في الكاملة / تحدٍّ تفاعلي في نسخة الطالب) ---------------- */
  const REAL1 = [
    {
      ic: "tap", ok: true, h: "مياه الشبكة المحلّاة والكلور اليسير",
      p: "ماء خزان المنزل قادم من محطة تحلية مياه البحر، وتُضاف إليه نسبة ضئيلة جدًّا من الكلور للتعقيم الصحي. ما حكمه؟",
      a: "<span class='badge ok'>ماء طهور</span> أصله ماء بحر نبع من الأرض، والتحلية خففت ملوحته فقط، والنسبة الضئيلة لحفظه لا تغلب على اسمه ولا تخرجه عن إطلاق «الماء»."
    },
    {
      ic: "rain", ok: true, h: "الماء المتقطّر من المكيّف",
      p: "يتجمع من أنبوب تصريف المكيّف ماء صافٍ ناتج عن تكاثف رطوبة الهواء الجوي. هل يصح الوضوء به عند الحاجة؟",
      a: "<span class='badge ok'>طهور في الأصل</span> لأنه بخار ماء جوي تكاثف فبقي على أصل خلقته، فيصح الوضوء به عند انقطاع غيره ما لم يتغير بنجاسة (مع تجنب شربه صحيًّا)."
    },
    {
      ic: "zamzam", ok: true, h: "قوارير المياه المعدنية المعبأة",
      p: "تُكتب على عبوات المياه نسب أملاح ومعادن (صوديوم، كالسيوم، بيكربونات). فهل تسلبها هذه المكونات وصف الطهورية؟",
      a: "<span class='badge ok'>ماء طهور</span> لأن هذه الأملاح الذائبة جزء من أصل خلقة الماء الجوفي ومعتادة فيه، ولا يزال يُسمّى «ماءً» بإطلاق."
    },
    {
      ic: "sea", ok: true, h: "الوضوء بماء البحر في رحلة بحرية",
      p: "دخل وقت الصلاة وأنت في قاربٍ بالبحر الأحمر، ومعك ماء عذب قليل تحتاجه للشرب فقط. كيف تتطهر؟",
      a: "<span class='badge ok'>تتوضأ بماء البحر وجوبًا</span> ولا يجوز التيمم؛ لأن ماء البحر طهور باقٍ على أصل خلقته، وملوحته خِلقية لا تمنع التطهر به."
    }
  ];

  const REAL2 = [
    {
      ic: "juice", ok: false, h: "انقطاع الماء في رحلة برية مع وجود عصائر",
      p: "خرجتَ إلى البرّ فنفد الماء تمامًا، وبقي في السيارة عصير وحليب ومشروبات غازية. هل تتوضأ بشيء منها أم تتيمم؟",
      a: "<span class='badge no'>تتيمم بالصعيد ولا تتوضأ بها</span> تطبيق مباشر لاستدلال الشارح بآية: ﴿فَلَمْ تَجِدُوا مَاءً فَتَيَمَّمُوا صَعِيدًا طَيِّبًا﴾؛ فغير الماء من المائعات لا يرفع الحدث إجماعًا (م٢)."
    },
    {
      ic: "sanitizer", ok: false, h: "جل وبخاخ المعقّم الطبي في المستشفى",
      p: "طبيب انتقض وضوؤه في العيادة، فعقّم يديه وأعضاءه بمعقّم كحولي طبي عالي التركيز. هل يرتفع حدثه؟",
      a: "<span class='badge no'>لا يرتفع حدثه</span> التعقيم الطبي يقتل الجراثيم حسيًّا لكنه لا يرفع الحدث التعبّدي؛ لأنه مائع غير الماء (م٢)."
    },
    {
      ic: "solvent", ok: false, h: "مغاسل التنظيف الجاف (Dry Cleaning)",
      p: "ثوب أصابته نجاسة فأُرسل إلى المغسلة فنُظّف بمذيبات كيميائية عضوية (تنظيف جاف بلا ماء) حتى اختفى الأثر. هل طَهُر؟",
      a: isInteractive
        ? "<span class='badge no'>على المذهب المعتمد: لم يطهر</span> لتعيّن الماء في إزالة النجاسة لحديث أسماء (م٢)، فيُغسل موضعها بالماء. (وفي المسألة رواية ثانية يفصّلها الأستاذ في القاعة)."
        : "<span class='badge no'>على المذهب المعتمد: لم يطهر</span> لتعيّن الماء في إزالة النجاسة لحديث أسماء (م٢)، فيُغسل موضعها بالماء. وعلى الرواية الأخرى التي اختارها ابن تيمية: يطهر لزوال عين النجاسة (راجع بطاقة الإثراء)."
    },
    {
      ic: "rose", ok: false, h: "غسل موضع نجاسة بماء الورد أو الخل",
      p: "وقعت قطرة دم على سجادة، فصبّ عليها صاحبها ماء ورد أو خلًّا مركزًا لإزالة الرائحة واللون دون ماء. ما الحكم؟",
      a: "<span class='badge no'>لا يجزئ على المذهب</span> لأن ماء الورد والخل مائعان غير الماء، وقد قال ﷺ: «ثم اغسليه بالماء» فخصّ الماء بالذكر (م٢)."
    }
  ];

  const TOTAL_REAL = REAL1.length + REAL2.length;

  function renderReal(sel, arr, groupPrefix) {
    const root = $(sel);
    if (!root) return;
    root.innerHTML = "";

    arr.forEach((r, idx) => {
      const key = `${groupPrefix}-${idx}`;
      const card = document.createElement("article");
      card.className = "real-card";

      if (!isInteractive) {
        card.innerHTML =
          `<div class="pic">${ICON[r.ic]}</div>` +
          `<div class="body">` +
            `<h4>${r.h}</h4>` +
            `<p>${r.p}</p>` +
            `<details><summary>فكّر في الحكم والدليل أولًا، ثم اضغط للتحقق</summary><div class="ans">${r.a}</div></details>` +
          `</div>`;
      } else {
        const hid = `rc-h-${key}`;
        card.innerHTML =
          `<div class="pic">${ICON[r.ic]}</div>` +
          `<div class="body">` +
            `<h4 id="${hid}">${r.h}</h4>` +
            `<p>${r.p}</p>` +
            `<div class="judge-row" role="group" aria-labelledby="${hid}">` +
              `<button type="button" class="judge-btn" data-val="true">✓ يصحّ التطهر به</button>` +
              `<button type="button" class="judge-btn" data-val="false">✗ لا يجزئ التطهر به</button>` +
            `</div>` +
            `<div class="ans" aria-live="polite" hidden></div>` +
          `</div>`;

        const btns = $$(".judge-btn", card);
        const ansBox = $(".ans", card);
        const applyChoice = (val, persist = true) => {
          btns.forEach(b => {
            const bVal = b.dataset.val === "true";
            b.disabled = true;
            if (bVal === r.ok) b.classList.add("right");
            else if (bVal === val && val !== r.ok) b.classList.add("wrong");
          });
          ansBox.hidden = false;
          ansBox.innerHTML = (val === r.ok ? "<b>أحسنت!</b> " : "<b>تأمّل الضابط:</b> ") + r.a;
          if (persist) {
            realJudged[key] = val;
            store.set("realJudged", realJudged);
            syncProgressAndSCORM();
          }
        };

        btns.forEach(b => b.addEventListener("click", () => applyChoice(b.dataset.val === "true", true)));
        if (typeof realJudged[key] === "boolean") applyChoice(realJudged[key], false);
      }

      root.appendChild(card);
    });
  }
  renderReal("#real1", REAL1, "1");
  renderReal("#real2", REAL2, "2");

  /* ---------------- ٧. مسارات الاستنباط الأصولي ---------------- */
  const stepState = {};
  const drawSteps = id => {
    const steps = $$(`#${id} .step`);
    if (!steps.length) return;
    const n = stepState[id] ?? 1;
    steps.forEach((s, i) => s.classList.toggle("on", i < n));
    const nextBtn = $(`[data-steps="${id}"][data-dir="1"]`);
    if (nextBtn) nextBtn.disabled = n >= steps.length;
  };
  $$("[data-steps]").forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.steps;
    const len = $$(`#${id} .step`).length;
    stepState[id] = b.dataset.dir === "1" ? Math.min(len, (stepState[id] ?? 1) + 1) : 1;
    drawSteps(id);
  }));
  $$(".steps[id]").forEach(el => drawSteps(el.id));

  /* ---------------- ٨. مختبر السوائل التفاعلي ---------------- */
  const LIQ_FALLBACK = [
    { id: "tap", lbl: "ماء الشبكة المحلّى", water: true },
    { id: "sea", lbl: "ماء البحر", water: true },
    { id: "zamzam", lbl: "ماء زمزم", water: true },
    { id: "rose", lbl: "ماء الورد", water: false },
    { id: "vinegar", lbl: "الخل السائل", water: false },
    { id: "sanitizer", lbl: "المعقّم الكحولي", water: false },
    { id: "milk", lbl: "اللبن / الحليب", water: false },
    { id: "solvent", lbl: "مذيب التنظيف الجاف", water: false }
  ];
  const LIQ = (Array.isArray(DATA.labLiquids) && DATA.labLiquids.length) ? DATA.labLiquids : LIQ_FALLBACK;
  let labLiq = null, labAct = null;
  const labGrid = $("#labLiquids");
  if (labGrid) {
    LIQ.forEach(l => {
      const b = document.createElement("button");
      b.className = "pick"; b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.innerHTML = pickHTML(l);
      b.addEventListener("click", () => {
        labLiq = l;
        $$(".pick", labGrid).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
        renderVerdict();
      });
      labGrid.appendChild(b);
    });
  }
  $$(".act").forEach(b => b.addEventListener("click", () => {
    labAct = b.dataset.act;
    $$(".act").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    renderVerdict();
  }));

  function renderVerdict() {
    const v = $("#labVerdict");
    if (!v) return;
    if (!labLiq || !labAct) {
      v.className = "verdict";
      v.innerHTML = `<h4>${labLiq ? "بقيت خطوة واحدة: اختر نوع الطهارة" : "اختر مادة سائلة من المختبر"}</h4>` +
        `<p class="muted" style="margin:0">${labLiq ? "هل تريد رفع الحدث أم إزالة النجاسة؟" : "ثم حدّد الغرض لنعرض الحكم والدليل من النص."}</p>`;
      return;
    }
    if (!labDone) {
      labDone = true;
      store.set("labDone", true);
      syncProgressAndSCORM();
    }
    const isH = labAct === "hadath";
    if (labLiq.water) {
      v.className = "verdict ok";
      v.innerHTML = `<h4>تحصل به الطهارة شرعًا</h4>` +
        `<p style="margin:0"><b>${labLiq.lbl}</b> ماءٌ طهور باقٍ على أصل خلقته؛ فيصحّ به ${isH ? "رفع الحدث (الوضوء والغسل)" : "تطهير المحل وإزالة النجاسة"} بنصّ المسألة (١): «خلق الماء طهوراً، يطهر من الأحداث والنجاسات».</p>`;
    } else {
      const khilafHint = isInteractive
        ? `<span class="badge mid">ناقش أستاذك</span> في الرواية الثانية بالمذهب حول التنظيف الجاف والمذيبات.`
        : `<span class="badge mid">انظر بطاقة الإثراء</span> لمعرفة الرواية الثانية في المذهب.`;
      v.className = "verdict no";
      v.innerHTML = isH
        ? `<h4>لا يرتفع به الحدث إجماعًا</h4>` +
          `<p>نصّ المسألة (٢): «ولا تحصل الطهارة بمائع غيره».</p>` +
          `<p style="margin:0"><b>المستند التأصيلي:</b> آية التيمم ﴿فَلَمْ تَجِدُوا مَاءً فَتَيَمَّمُوا صَعِيدًا طَيِّبًا﴾؛ عدل الشارع عند فقد الماء إلى التراب مباشرة، فلو صحّ الوضوء بـ(${labLiq.lbl}) لنقلنا إليه قبل التراب.</p>`
        : `<h4>لا تزول به النجاسة على المعتمد في المذهب</h4>` +
          `<p>نصّ المسألة (٢) وشرحها: «وأما الطهارة من النجاسات فلا تجوز إلا بالماء».</p>` +
          `<p style="margin:0"><b>المستند التأصيلي:</b> قوله ﷺ «اغسليه بالماء»: أمرٌ يقتضي الوجوب، وتخصيصٌ للماء بالذكر، وقياسٌ على طهارة الحدث. ${khilafHint}</p>`;
    }
  }

  /* ---------------- ٩. التقويم الذاتي + تتبع المحطات + ربط SCORM بالبلاك بورد ---------------- */
  const QUIZ_FALLBACK = [
    {
      lo: "1.1",
      q: "ما الحدّ الدقيق لـ«الطَّهُور» كما قرّره الشارح في المسألة الأولى؟",
      o: ["الطاهر في نفسه المطهر لغيره", "الطاهر في نفسه وإن لم يطهر غيره", "كل سائل نقي خالٍ من الشوائب", "الماء النازل من السماء دون ماء الأرض"],
      a: 0,
      f: "نصّ الشارح: «والطهور: هو الطاهر في نفسه المطهر لغيره»، فشمل الوصفين معًا، وشمل نازل السماء ونابع الأرض."
    },
    {
      lo: "1.2",
      q: "بمقتضى المسألة الأولى، يعمل الماء الطهور في ميدانَي الطهارة الشرعية، وهما:",
      o: ["رفع الحدث الأصغر فقط", "إزالة النجاسات الحسية فقط", "رفع الأحداث المعنوية وإزالة الأنجاس الحسية", "التنظيف المعتاد والتبرّد فقط"],
      a: 2,
      f: "قال المصنف: «يطهر من الأحداث والنجاسات»، وختم الشارح بقوله: «فهذا يرفع الأحداث ويزيل الأنجاس للآية»."
    },
    {
      lo: "تأصيل",
      q: "كيف استنبط الشارح من آية التيمم ﴿فَلَمْ تَجِدُوا مَاءً فَتَيَمَّمُوا صَعِيدًا طَيِّبًا﴾ أن المائعات لا ترفع الحدث؟",
      o: [
        "لأن الآية نهت صراحة عن شرب المائعات",
        "لأن الله نقلنا عند عدم الماء إلى التراب مباشرة، ولو صح الوضوء بمائع لنقلنا إليه",
        "لأن التراب أقوى في التنظيف الحسي من السوائل",
        "لأن المائعات كلها نجسة لا يجوز لمسها"
      ],
      a: 1,
      f: "عبارة الشارح الدقيقة: «فلو كان ثم مائع يجوز الوضوء به لنقلنا إليه، فلما نقلنا عنه إلى التراب دل على أنه لا تصح الطهارة للحدث إلا به»."
    },
    {
      lo: "تأصيل",
      q: "استخرج الشارح من حديث أسماء «حتيه ثم اقرصيه ثم اغسليه بالماء» دلالتين أصوليتين هما:",
      o: [
        "دلالة الإجماع والاستصحاب",
        "اقتضاء الأمر للوجوب، وتخصيص الماء بالذكر المانع من غيره",
        "تقديم العام على الخاص، وسدّ الذرائع",
        "إباحة التطهر بجميع السوائل عند المشقة"
      ],
      a: 1,
      f: "قال الشارح: «أمر، والأمر يقتضي الوجوب. وخص الماء بالذكر فيدل على أنه لا يجوز بمائع غيره»."
    },
    {
      lo: "تأصيل",
      q: "في قياس الشارح «ولأنها طهارة فلا تجوز بغير الماء كطهارة الحدث»، ما الأصل وما الفرع؟",
      o: [
        "الأصل: طهارة النجاسة، والفرع: طهارة الحدث",
        "الأصل: طهارة الحدث، والفرع: طهارة النجاسة",
        "الأصل: التيمم، والفرع: الوضوء",
        "الأصل: ماء السماء، والفرع: ماء البحر"
      ],
      a: 1,
      f: "المشبَّه به بعد الكاف هو الأصل (كطهارة الحدث)، والمقيس هو الفرع (طهارة النجاسة)، والعلة الجامعة كونهما طهارة شرعية."
    },
    {
      lo: "2.1",
      q: "أيّ قيدٍ اشترطه الشارح في ماء السماء والأرض ليبقى طهورًا؟",
      o: ["أن يكون عذبًا غير مالح", "أن يكون باردًا غير مسخّن", "أن يبقى على أصل خلقته", "أن يُستخرج بلا آلات حديثة"],
      a: 2,
      f: "نصّ الشارح: «وبقي على أصل خلقته»، فتدخل فيه ملوحة البحر الأصلية، ويخرج عنه ما سُلبت طهوريته بالطبخ أو الغلبة."
    },
    {
      lo: "2.2",
      q: "انقطع الماء في استراحة برية، وعند المصلين قوارير ماء ورد وعصير تفاح وتراب طاهر. ما الواجب عليهم للصلاة؟",
      o: [
        "يتوضؤون بماء الورد لطيب رائحته ونقائه",
        "يتيممون بالتراب الطاهر ويتركون التوضؤ بماء الورد والعصير",
        "يجمعون بين الوضوء بالعصير والتيمم احتياطًا",
        "يؤخرون الصلاة حتى يعودوا إلى المدينة بعد خروج الوقت"
      ],
      a: 1,
      f: "ماء الورد والعصير مائعان غير الماء فلا يصح الوضوء بهما (م٢)، بل يجب العدول إلى التيمم بالصعيد الطيب."
    },
    {
      lo: "2.2",
      q: "المياه الواصلة إلى منازلنا في المملكة من محطات تحلية مياه البحر:",
      o: [
        "مياه طهور يصحّ بها الوضوء والغسل وإزالة النجاسة",
        "مياه طاهرة غير مطهرة بسبب المعالجة الصناعية",
        "لا يصح الوضوء بها إلا عند فقد مياه الآبار",
        "تأخذ حكم المائعات المطبوخة"
      ],
      a: 0,
      f: "أصلها ماء بحر نبع من الأرض، والتحلية تخفف الملوحة دون إخراج الماء عن اسمه المطلق وأصل خلقته (م١)."
    }
  ];

  const QUIZ = (Array.isArray(DATA.quiz) && DATA.quiz.length) ? DATA.quiz : QUIZ_FALLBACK;
  const quiz = $("#quiz");
  if (quiz) {
    QUIZ.forEach((item, qi) => {
      const box = document.createElement("div");
      box.className = "q";
      box.innerHTML = `<div class="qhead"><h4>${qi + 1}. ${item.q}</h4><span class="lo-code ${item.lo === "تأصيل" ? "teal" : ""}">${item.lo}</span></div>
        <div class="opts">${item.o.map((o, i) => `<button class="opt" type="button" data-i="${i}">${o}</button>`).join("")}</div>
        <div class="fb" aria-live="polite"></div>`;
      const applyQuizAnswer = (i, persist = true) => {
        $$(".opt", box).forEach((b, j) => {
          b.disabled = true;
          if (j === item.a) b.classList.add("right");
          if (j === i && i !== item.a) b.classList.add("wrong");
        });
        $(".fb", box).innerHTML = (i === item.a ? "<b>إجابة موفقة.</b> " : "<b>تأمّل النص مجددًا:</b> ") + item.f;
        quizState[qi] = i;
        if (persist) {
          store.set("quiz2", quizState);
          updateScore();
          syncProgressAndSCORM();
        }
      };
      $$(".opt", box).forEach(b => b.addEventListener("click", () => applyQuizAnswer(+b.dataset.i, true)));
      quiz.appendChild(box);
      if (quizState[qi] !== undefined) applyQuizAnswer(quizState[qi], false);
    });
  }

  function computeMetrics() {
    const quizDone = Object.keys(quizState).length;
    const quizRight = Object.entries(quizState).filter(([k, v]) => QUIZ[k]?.a === v).length;
    const judgedCount = Object.keys(realJudged).length;

    const st1Done = warmSel.size >= 1;
    const st2Done = labDone;
    const st3Done = judgedCount >= 4;
    const st4Done = quizDone === QUIZ.length;

    const stationPts = (st1Done ? 5 : 0) + (st2Done ? 5 : 0) + Math.round((Math.min(TOTAL_REAL, judgedCount) / TOTAL_REAL) * 10);
    const quizPtsInteractive = quizRight * 10; // 8 * 10 = 80
    const totalScore = isInteractive
      ? Math.min(100, stationPts + quizPtsInteractive)
      : Math.round((quizRight / QUIZ.length) * 100);
    const isComplete = st4Done;
    const anyProgress = st1Done || st2Done || judgedCount > 0 || quizDone > 0;

    return {
      quizDone, quizRight, judgedCount,
      st1Done, st2Done, st3Done, st4Done,
      stationPts, quizPtsInteractive, totalScore, isComplete, anyProgress
    };
  }

  function updateScore() {
    const el = $("#quizScore");
    if (!el) return;
    const done = Object.keys(quizState).length;
    if (!done) { el.hidden = true; return; }
    const right = Object.entries(quizState).filter(([k, v]) => QUIZ[k]?.a === v).length;
    const byLo = {};
    QUIZ.forEach((q, i) => {
      if (quizState[i] === undefined) return;
      byLo[q.lo] ??= [0, 0];
      byLo[q.lo][1]++;
      if (quizState[i] === q.a) byLo[q.lo][0]++;
    });
    el.hidden = false;
    el.innerHTML = `<span>إجاباتك الصحيحة: <b>${right} / ${done}</b></span>` +
      Object.entries(byLo).map(([k, [r, t]]) =>
        `<span class="badge" style="background:rgba(255,255,255,.16);color:#fff">ناتج (${k}): ${r}/${t}</span>`
      ).join("") +
      `<button class="btn ghost" type="button" style="color:#fff;border-color:#fff;margin-inline-start:auto" id="quizReset">إعادة الاختبار</button>`;
    const resetBtn = $("#quizReset");
    if (resetBtn) {
      resetBtn.onclick = () => {
        Object.keys(quizState).forEach(k => delete quizState[k]);
        store.set("quiz2", {});
        syncProgressAndSCORM();
        location.reload();
      };
    }
  }

  function updateStationBar(m) {
    const defs = [
      ["#st1", m.st1Done, "١"],
      ["#st2", m.st2Done, "٢"],
      ["#st3", m.st3Done, "٣"],
      ["#st4", m.st4Done, "٤"]
    ];
    defs.forEach(([sel, done, num]) => {
      const pill = $(sel);
      if (!pill) return;
      pill.classList.toggle("done", done);
      const dot = $(".dot", pill);
      if (dot) dot.textContent = done ? "✓" : num;
    });
  }

  function renderScormCard(m) {
    const card = $("#scormStatusCard");
    if (!card) return;
    const connected = Boolean(SCORM?.isConnected?.());
    const simulated = Boolean(SCORM?.isSimulated?.());

    if (!connected && !(isInteractive && m.anyProgress)) {
      card.hidden = true;
      return;
    }
    card.hidden = false;

    const connBadge = connected
      ? `<span class="badge ok">${simulated ? "محاكي البلاك بورد نشط (SCORM 1.2)" : "متصل بمركز تقديرات البلاك بورد (SCORM 1.2)"}</span>`
      : `<span class="badge mid">حفظ تلقائي على جهازك</span>`;

    const statusBadge = m.isComplete
      ? `<span class="badge ok">مكتمل ✓</span>`
      : `<span class="badge" style="background:rgba(255,255,255,.16);color:#fff">قيد الإنجاز (${m.quizDone}/${QUIZ.length} من أسئلة التقويم)</span>`;

    const breakdown = isInteractive
      ? `<div style="font-size:.84rem;opacity:.9;margin-top:.25rem">تفصيل الدرجة: تفاعل المحطات الصفية <b>${m.stationPts}/20</b> · التقويم الختامي المؤصّل <b>${m.quizPtsInteractive}/80</b></div>`
      : `<div style="font-size:.84rem;opacity:.9;margin-top:.25rem">تُحتسب الدرجة من إتقان أسئلة التقويم الثمانية (${m.quizRight}/${QUIZ.length}).</div>`;

    const commitBtn = connected
      ? `<button class="btn" type="button" id="btnScormCommit" style="background:var(--tu-teal);color:#fff">تأكيد حفظ النتيجة في البلاك بورد</button>`
      : "";

    card.innerHTML =
      `<div class="sc-meta">` +
        `<div style="display:flex;gap:.45rem;flex-wrap:wrap;align-items:center;margin-bottom:.3rem">${connBadge}${statusBadge}</div>` +
        `<div>الدرجة الإجمالية المستحقة: <strong>${m.totalScore} / 100</strong></div>` +
        breakdown +
      `</div>` +
      commitBtn;

    const btnCommit = $("#btnScormCommit", card);
    if (btnCommit) {
      btnCommit.onclick = () => {
        SCORM.setScore(m.totalScore, m.isComplete);
        SCORM.commit();
        btnCommit.textContent = "تم حفظ النتيجة في مركز التقديرات ✓";
        setTimeout(() => { if (btnCommit.isConnected) btnCommit.textContent = "تأكيد حفظ النتيجة في البلاك بورد"; }, 2400);
      };
    }
  }

  function syncProgressAndSCORM(pushScore = true) {
    const m = computeMetrics();
    updateStationBar(m);
    if (SCORM?.isConnected?.()) {
      SCORM.saveSuspend({ w: [...warmSel], l: labDone, r: realJudged, q: quizState });
      if (pushScore && m.anyProgress) {
        SCORM.setScore(m.totalScore, m.isComplete);
      }
    }
    renderScormCard(m);
  }

  updateScore();
  syncProgressAndSCORM(false);

  /* ---------------- ١٠. بطاقة التأمل ---------------- */
  $$("textarea[data-store]").forEach(t => {
    t.value = store.get(t.dataset.store, "");
    t.addEventListener("input", () => store.set(t.dataset.store, t.value));
  });

  /* ---------------- ١١. المظهر الفاتح/الداكن وفق معيار color-scheme ---------------- */
  const metaScheme = $('meta[name="color-scheme"]');
  const btnTheme = $("#btnTheme");
  const mqDark = matchMedia("(prefers-color-scheme: dark)");

  const getStoredScheme = () => {
    try {
      const v = localStorage.getItem("fiqh01:color-scheme");
      return v === "light" || v === "dark" ? v : null;
    } catch { return null; }
  };
  const getRenderedScheme = () => getStoredScheme() ?? (mqDark.matches ? "dark" : "light");

  const syncThemeUI = () => {
    const stored = getStoredScheme();
    if (metaScheme) metaScheme.content = stored ?? "light dark";
    if (btnTheme) {
      const isDark = getRenderedScheme() === "dark";
      btnTheme.setAttribute("aria-pressed", String(isDark));
      btnTheme.textContent = isDark ? "المظهر الفاتح" : "المظهر الداكن";
    }
  };

  if (btnTheme) {
    btnTheme.addEventListener("click", () => {
      const target = getRenderedScheme() === "dark" ? "light" : "dark";
      const sys = mqDark.matches ? "dark" : "light";
      try {
        if (target === sys) localStorage.removeItem("fiqh01:color-scheme");
        else localStorage.setItem("fiqh01:color-scheme", target);
      } catch {}
      syncThemeUI();
    });
  }
  mqDark.addEventListener("change", syncThemeUI);
  addEventListener("storage", e => { if (e.key === "fiqh01:color-scheme") syncThemeUI(); });
  syncThemeUI();

  /* ---------------- ١٢. تكبير الخط ووضع القاعة ومؤشر التمرير ---------------- */
  let fs = store.get("fs", 0);
  const setFs = () => { document.body.style.setProperty("--base", (18 + fs * 2) + "px"); };
  setFs();
  const btnFont = $("#btnFont");
  if (btnFont) btnFont.onclick = () => { fs = (fs + 1) % 4; store.set("fs", fs); setFs(); };

  const slides = $$(".slide");
  const btnP = $("#btnPresent");
  if (btnP) {
    const setPresent = on => {
      document.body.classList.toggle("present", on);
      btnP.setAttribute("aria-pressed", String(on));
      $$("details.sharh").forEach(d => { d.open = !on; });
      if (on) document.body.style.removeProperty("--base"); else setFs();
    };
    btnP.onclick = () => setPresent(!document.body.classList.contains("present"));
  }

  const current = () => {
    const y = scrollY + 100;
    let idx = 0;
    slides.forEach((s, i) => { if (s.offsetTop <= y) idx = i; });
    return idx;
  };
  const go = d => {
    if (!slides.length) return;
    slides[Math.max(0, Math.min(slides.length - 1, current() + d))].scrollIntoView();
  };
  const nextBtn = $("#nextSlide"), prevBtn = $("#prevSlide");
  if (nextBtn) nextBtn.onclick = () => go(1);
  if (prevBtn) prevBtn.onclick = () => go(-1);

  document.addEventListener("keydown", e => {
    if (!document.body.classList.contains("present")) return;
    if (/input|textarea/i.test(e.target.tagName)) return;
    if (["ArrowLeft", "PageDown"].includes(e.key)) { e.preventDefault(); go(1); }
    if (["ArrowRight", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
  });

  const bar = $("#progressBar"), count = $("#slideCount");
  const supportsScrollTimeline = typeof CSS !== "undefined" && CSS.supports && CSS.supports("animation-timeline", "scroll()");
  const onScroll = () => {
    if (bar && !supportsScrollTimeline) {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0})`;
    }
    if (count && slides.length) count.textContent = `${current() + 1} / ${slides.length}`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
