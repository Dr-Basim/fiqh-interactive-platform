/* فقه الطهارة والصلاة (ISLM 124) — وحدة المرحلة ١ (المحور الثاني: المسائل ٣–٦)
 * القلتان والماء الجاري والتغيّر ومقدار القلتين
 * يهيّئ: (١) رسم #qullaSvg بـ ٥ نقاط تفاعلية QULLA_HOT
 *        (٢) مختبر #qullaLab (#qullaTypes + [data-qact] + #qullaVerdict)
 */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------------- ١. النقاط التفاعلية الخمس في رسم #qullaSvg ---------------- */
  const QULLA_HOT = {
    drop: {
      h: "نقطة الفحص الأولى: ملاقاة النجاسة للماء",
      b: "<span class='badge mid'>مفتاح المسائل ٣–٦</span>",
      p: "إذا وقعت نجاسة في ماء ننظر أولاً إلى <b>التغيّر</b> (اللون أو الطعم أو الريح)؛ فإن تغيّر نجس بالإجماع (م٤)، وإن لم يتغيّر ننظر: هل بلغ <b>القلتين</b> أو كان <b>جارياً</b> (م٣) أم كان <b>قليلاً راكداً</b> (م٥)؟"
    },
    small: {
      h: "الماء القليل الراكد (دون القلتين — أقل من ١٦٠ لتراً)",
      b: "<span class='badge no'>ينجس بالملاقاة (المذهب — م٥)</span> <span class='badge mid'>الرواية الثانية: بالتغيّر فقط</span>",
      p: "في المعتمد بالمذهب (مسألة ٥): ينجس الماء القليل الراكد بمجرد مخالطة النجاسة ولو لم يتغيّر أحد أوصافه، بمفهوم حديث القلتين وحديث ولوغ الكلب. وفي الرواية الثانية عن أحمد واختيار ابن تيمية: لا ينجس إلا بالتغيّر."
    },
    large: {
      h: "الماء الكثير (قلتان فأكثر — ١٦٠ إلى ٢٧٠ لتراً تقريباً)",
      b: "<span class='badge ok'>طهور ما لم يتغيّر (م٣، م٦)</span>",
      p: "لا ينجسه شيء بمجرد الملاقاة لقوله ﷺ: «إذا بلغ الماء قلتين لم يحمل الخبث». وتُقدّر القلتان بنحو ٥٠٠ رطل عراقي (١٠٨ أرطال بالدمشقي) أي قرابة <b>٨ إلى ١٣ قارورة</b> سعة ١٩ لتراً على وجه <b>التقريب لا التحديد</b>."
    },
    river: {
      h: "الماء الجاري (الأنهار والعيون والجداول والسيول)",
      b: "<span class='badge ok'>طهور ما لم يتغيّر (م٣)</span>",
      p: "الماء الجاري لا ينجس بمجرد وقوع النجاسة فيه ما لم يتغيّر أحد أوصافه، لحديث بئر بضاعة: «إن الماء طهور لا ينجسه شيء»؛ وبذلك جمع الشارح بين الحديثين فحمل القلتين على الواقف وأبقى الجاري طهوراً لقوة دفعه وتجدّده."
    },
    change: {
      h: "ضابط الإجماع (مسألة ٤): تغيّر اللون أو الطعم أو الريح",
      b: "<span class='badge no'>نجس مطلقاً بالإجماع</span>",
      p: "إذا تغيّر لون الماء أو طعمه أو ريحه بالنجاسة نجس على كل حال: قليلاً كان أو كثيراً، راكداً كان أو جارياً، وهذا محل <b>إجماع</b> بين أهل العلم؛ لأن ظهور الوصف يدل على بقاء أجزاء النجاسة ومخالطتها للماء."
    }
  };

  function initQullaSvg() {
    const svg = $("#qullaSvg");
    const panel = $("#qullaInfo");
    if (!svg || !panel) return;

    /* استبدال العقد برفق لضمان عدم تداخل أي مستمع سابق بـ ٤ نقاط فقط */
    const rawHots = $$("[data-qulla]", svg);
    if (!rawHots.length) return;

    const hots = rawHots.map(oldEl => {
      const clone = oldEl.cloneNode(true);
      oldEl.replaceWith(clone);
      return clone;
    });

    const select = el => {
      const key = el.dataset.qulla;
      const d = QULLA_HOT[key];
      if (!d) return;
      hots.forEach(x => x.classList.remove("active"));
      el.classList.add("active");
      panel.innerHTML = `<h4>${d.h}</h4><p>${d.b}</p><p>${d.p}</p>`;
    };

    hots.forEach(el => {
      el.addEventListener("click", () => select(el));
      el.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); select(el); }
        else if (e.key === " ") { e.preventDefault(); }
      });
      el.addEventListener("keyup", e => {
        if (e.key === " ") { select(el); }
      });
    });

    const initEl = hots.find(h => h.dataset.qulla === "large") || hots[0];
    select(initEl);
  }

  /* ---------------- ٢. أيقونات متجهة مخصصة ومختبر القلتين (#qullaLab) ---------------- */
  const QULLA_ICONS = {
    small: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 18h32l-4 34a5 5 0 0 1-5 4H25a5 5 0 0 1-5-4z" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".6"/><path d="M18.8 34h26.4l-2.4 18a3 3 0 0 1-3 2.5H24.2a3 3 0 0 1-3-2.5z" fill="#E9A93A"/><path d="M22 41q5-3 10 0t10 0" fill="none" stroke="#FFF6D6" stroke-width="2" stroke-linecap="round"/><path d="M32 6c0 0 5 7 5 10a5 5 0 1 1-10 0c0-3 5-10 5-10z" fill="#C02D2B"/></svg>`,
    large: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="14" width="44" height="42" rx="7" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".6"/><path d="M12.5 26q9-4 19.5 0t19.5 0V52a3 3 0 0 1-3 3h-33a3 3 0 0 1-3-3z" fill="#00AEDA"/><path d="M18 36q7-3 14 0t14 0" fill="none" stroke="#DDF7FF" stroke-width="2.2" stroke-linecap="round"/><line x1="15" y1="22" x2="21" y2="22" stroke="#111144" stroke-width="2"/><line x1="15" y1="30" x2="22" y2="30" stroke="#111144" stroke-width="2"/><line x1="15" y1="38" x2="20" y2="38" stroke="#111144" stroke-width="2"/></svg>`,
    river: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="12" width="48" height="40" rx="10" fill="#0A8E6E" opacity=".14" stroke="#0A8E6E" stroke-width="2"/><path d="M10 30q9-6 18 0t18 0 8-2v18a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="#00AEDA"/><path d="M14 37q8-4 16 0t16 0" fill="none" stroke="#E0FAFF" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="6 4"/><path d="M16 44q8-3 16 0t14 0" fill="none" stroke="#B6F4FF" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 4"/></svg>`,
    near: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="14" width="40" height="42" rx="7" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".6"/><path d="M14.5 28q8.5-3.5 17.5 0t17.5 0V52a3 3 0 0 1-3 3h-29a3 3 0 0 1-3-3z" fill="#4056E3" opacity=".82"/><line x1="10" y1="25" x2="54" y2="25" stroke="#0A8E6E" stroke-width="2" stroke-dasharray="4 3"/><circle cx="48" cy="18" r="7" fill="#0A8E6E"/><path d="M45 18l2 2 4-4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };

  const QULLA_TYPES = [
    {
      id: "small",
      lbl: "إناء قليل راكد",
      sub: "٥ لترات (دون القلتين · م٥)",
      unchangedOk: false,
      unchangedTitle: "ينجس بالملاقاة على المعتمد في المذهب (م٥)",
      unchangedBody: "لأنه ماء قليل راكد دون القلتين وقد لاقته نجاسة، فيحكم بنجاسته ولو لم يتغيّر بمفهوم حديث القلتين وحديث ولوغ الكلب. <span class='badge mid'>تنبيه مقارن</span> على الرواية الثانية عن أحمد واختيار ابن تيمية: يبقى طهوراً ما لم يتغيّر."
    },
    {
      id: "large",
      lbl: "خزان كبير (فوق القلتين)",
      sub: "٥٠٠ لتر (≥ ١٦٠ لتراً · م٣)",
      unchangedOk: true,
      unchangedTitle: "يبقى طهوراً لا ينجس (م٣ و م٦)",
      unchangedBody: "لأنه بلغ القلتين (١٦٠–٢٧٠ لتراً تقريباً) ولم يتغيّر لونه ولا طعمه ولا ريحه بالنجاسة؛ لقوله ﷺ: «إذا بلغ الماء قلتين لم يحمل الخبث»، فيجوز الوضوء والغسل منه اتفاقاً."
    },
    {
      id: "river",
      lbl: "ماء جارٍ (جدول / نهر)",
      sub: "مجرى متجدّد (م٣)",
      unchangedOk: true,
      unchangedTitle: "يبقى طهوراً لا ينجس (م٣)",
      unchangedBody: "الماء الجاري لا ينجس بمجرد وقوع النجاسة فيه ما لم يتغيّر أحد أوصافه، لعموم حديث بئر بضاعة: «إن الماء طهور لا ينجسه شيء»، ولأن جريانه وتجدّده يدفعان أثر النجاسة."
    },
    {
      id: "near",
      lbl: "حوض مقارب للقلتين",
      sub: "نقص يسير (~١٥٨ لتراً · م٦)",
      unchangedOk: true,
      unchangedTitle: "يبقى طهوراً — القلتان تقريب لا تحديد (م٦)",
      unchangedBody: "تقدير القلتين بخمسمائة رطل عراقي جاء على وجه <b>التقريب لا التحديد</b> لاختلاف القِلال؛ فالنقص اليسير كرطل أو رطلين لا يضرّ ولا يُخرج الماء عن حكم الكثير ما لم يتغيّر أحد أوصافه."
    }
  ];

  function initQullaLab() {
    const lab = $("#qullaLab");
    const grid = $("#qullaTypes");
    const verdict = $("#qullaVerdict");
    if (!lab || !grid || !verdict) return;

    let selectedType = null;
    let selectedState = null;

    const actBtns = $$("[data-qact]", lab);

    const renderVerdict = () => {
      if (!selectedType || !selectedState) {
        verdict.className = "verdict";
        verdict.innerHTML =
          `<h4>${selectedType ? "بقيت خطوة واحدة: حدّد حالة التغيّر" : "اختر مصدر الماء من اليمين"}</h4>` +
          `<p class="muted" style="margin:0">${selectedType ? "هل تغيّر لون الماء أو طعمه أو ريحه بالنجاسة أم بقي على حاله؟" : "ثم اختر حالة التغيّر لعرض الحكم الفقهي والدليل من المسائل (٣–٦)."}</p>`;
        return;
      }

      if (selectedState === "changed") {
        verdict.className = "verdict no";
        verdict.innerHTML =
          `<h4>ماءٌ نجسٌ بالإجماع (مسألة ٤)</h4>` +
          `<p><b>${selectedType.lbl}:</b> تغيّر أحد أوصافه (اللون أو الطعم أو الريح) بالنجاسة.</p>` +
          `<p style="margin:0"><b>المستند التأصيلي:</b> أجمع أهل العلم على أن الماء إذا تغيّر بالنجاسة نجس مطلقاً — قليلاً كان أو كثيراً، راكداً أو جارياً — فلا يجوز الوضوء به ولا إزالة النجاسة به.</p>`;
        return;
      }

      verdict.className = selectedType.unchangedOk ? "verdict ok" : "verdict no";
      verdict.innerHTML =
        `<h4>${selectedType.unchangedTitle}</h4>` +
        `<p><b>${selectedType.lbl}</b> — لم يتغيّر أحد أوصافه الثلاثة بالنجاسة.</p>` +
        `<p style="margin:0"><b>المستند التأصيلي:</b> ${selectedType.unchangedBody}</p>`;
    };

    grid.innerHTML = "";
    QULLA_TYPES.forEach(item => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick";
      btn.dataset.qtype = item.id;
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = `${QULLA_ICONS[item.id] || ""}<span class="lbl">${item.lbl}</span><span class="why">${item.sub}</span>`;
      btn.addEventListener("click", () => {
        selectedType = item;
        $$(".pick", grid).forEach(x => x.setAttribute("aria-pressed", String(x === btn)));
        renderVerdict();
      });
      grid.appendChild(btn);
    });

    actBtns.forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        selectedState = btn.dataset.qact;
        actBtns.forEach(x => x.setAttribute("aria-pressed", String(x === btn)));
        renderVerdict();
      });
    });

    renderVerdict();
  }

  /* تهيئة آمنة عند جاهزية المستند */
  const boot = () => {
    try { initQullaSvg(); } catch (err) { console.error("[track_m3_m6] SVG init error:", err); }
    try { initQullaLab(); } catch (err) { console.error("[track_m3_m6] Lab init error:", err); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();


/* المسألة السابعة — سوالب الطهورية والمياه المعالجة (ربط #salbSvg و #salbInfo) */
(() => {
  "use strict";

  const SALB_HOT = {
    tabkh: {
      h: "١. الطبخ بغير الطهور (سلبٌ للطهورية إجماعاً)",
      b: "<span class='badge ok'>طاهرٌ في نفسه</span> <span class='badge no'>غير مطهّر لغيره</span> <span class='badge mid'>إجماع</span>",
      p: "نصّ المتن: «وإن طبخ في الماء ما ليس بطهور… سلب طهوريته». وقال الشارح: «سلب طهوريته إجماعاً»؛ كالمرق والشاي والقهوة واليانسون المغلي، لأنه زال عنه إطلاق اسم الماء المطلق وصار له اسمٌ مستقل، فيُباح شربه والانتفاع به ولا يرفع حدثاً ولا يزيل نجساً."
    },
    ghalaba: {
      h: "٢. المخالطة الغالبة على الاسم (الحبر والصبغ والعصير)",
      b: "<span class='badge ok'>طاهرٌ في نفسه</span> <span class='badge no'>غير مطهّر لغيره</span>",
      p: "نصّ الشارح: «وكذلك ما خالطه فغلب على اسمه فصار حبراً أو صبغاً… لأنه زال عنه إطلاق اسم الماء أشبه ما لو تغيّر بزعفران». أما إذا خالطه طاهرٌ يسيراً لم يغلب على اسمه (كقليلِ كلورٍ لتعقيم الشبكة أو صابونٍ يسيرٍ لم يُخرجه عن اسم الماء) فباقٍ على طهوريته."
    },
    mustamal: {
      h: "٣. الماء المستعمل في رفع الحدث (المذهب والرواية الثانية)",
      b: "<span class='badge mid'>المذهب: طاهر غير مطهّر</span> <span class='badge ok'>الرواية الثانية: طهور</span>",
      p: "في المعتمد بالمذهب: الماء القليل المتساقط من أعضاء المتوضئ أو المغتسل لرفع حدثٍ مسلوب الطهورية؛ بخلاف المستعمل للتبرّد أو التنظّف أو غسل اليدين قبل الأكل. وفي الرواية الثانية عن الإمام أحمد التي ذكرها الشارح: «وعنه لا يسلب طهوريته لأنه استعمال لم يغير الماء أشبه ما لو تبرّد به»."
    },
    treated: {
      h: "٤. المياه المعالجة ثلاثياً ومياه التحلية الحديثة",
      b: "<span class='badge ok'>طاهرٌ في نفسه</span> <span class='badge ok'>مطهّرٌ لغيره (طهور)</span>",
      p: "مناط الطهورية بقاء أو عودة إطلاق اسم الماء المطلق وزوال أوصاف التغيّر؛ ولذلك فمياه البحر المحلاة بالتناضح العكسي، والمياه المعالجة ثلاثياً معالجةً كاملةً تزيل عنها اللون والطعم والريح والنجاسة، تعود <b>ماءً طهوراً</b> بقرار هيئة كبار العلماء والمجامع الفقهية."
    }
  };

  function bindSalbHot() {
    const svg = document.querySelector("#salbSvg");
    const panel = document.querySelector("#salbInfo");
    if (!svg || !panel) return;

    const hots = [...svg.querySelectorAll("[data-salb]")];
    if (!hots.length) return;

    const render = d => {
      if (!d) return "";
      return `<h4>${d.h}</h4><p>${d.b}</p><p>${d.p}</p>`;
    };

    const select = h => {
      const key = h.dataset.salb;
      if (!SALB_HOT[key]) return;
      hots.forEach(x => {
        const isOn = x === h;
        x.classList.toggle("active", isOn);
        x.setAttribute("aria-pressed", String(isOn));
      });
      panel.innerHTML = render(SALB_HOT[key]);
    };

    hots.forEach((h, idx) => {
      h.addEventListener("click", () => select(h));
      h.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          select(h);
        } else if (e.key === " ") {
          e.preventDefault();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const dir = e.key === "ArrowLeft" ? 1 : -1;
          const next = hots[(idx + dir + hots.length) % hots.length];
          next.focus();
          select(next);
        }
      });
      h.addEventListener("keyup", e => {
        if (e.key === " ") {
          select(h);
        }
      });
    });

    const initEl = hots.find(h => h.dataset.salb === "tabkh") || hots[0];
    select(initEl);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindSalbHot, { once: true });
  } else {
    bindSalbHot();
  }
})();


(function () {
  "use strict";

  const DOUBT_HOT = {
    m8: {
      h: "المسألة ٨: الشك في الطهارة والنجاسة",
      badge: "يبنى على اليقين",
      tone: "ok",
      b: "من تيقّن طهارة ماءٍ أو ثوبٍ ثم شكّ في طروء النجاسة (أو تيقّن النجاسة وشكّ في التطهير) بنى على اليقين السابق ولم يلتفت إلى الشك الطارئ.",
      p: "القاعدة الكبرى: «اليقين لا يزول بالشك»؛ قال الشارح: «لأنه الأصل»، وهذا يقطع باب الوسواس ويحفظ استقرار العبادة."
    },
    m9: {
      h: "المسألة ٩: خفاء موضع النجاسة من الثوب",
      badge: "يغسل حتى يتيقّن",
      tone: "mid",
      b: "إذا تيقّن إصابة النجاسة لثوبه وخفي موضعها (كأحد الكمّين لا يدري أيهما) غسل الكمّين معاً، وإن خفي موضعها في جميع الثوب غسل الثوب كله.",
      p: "القاعدة الأصولية: «ما لا يتم الواجب إلا به فهو واجب»؛ قال الشارح: «لتحصل الطهارة بيقين» إذ لا تبرأ الذمة المشتغلة بالنجاسة إلا بيقين."
    },
    m10: {
      h: "المسألة ١٠: اشتباه الماء الطاهر بالنجس",
      badge: "يتركهما ويتيمم",
      tone: "no",
      b: "إذا اشتبه إناء ماء طهور بإناء ماء نجس ولم يجد ماءً غيرهما: تركهما جميعاً وتيمم على المعتمد في العدة (لئلا يتوضأ بالنجس فيتلوّث به).",
      p: "الفرق والتنبيه المقارن: يُمنع التحرّي على المذهب، بينما اختار الشافعية وشيخ الإسلام ابن تيمية جواز التحرّي بالقرائن والوضوء بغالب الظن."
    },
    m11: {
      h: "المسألة ١١: اشتباه الطهور بالطاهر غير المطهّر",
      badge: "يتوضأ منهما معاً",
      tone: "ok",
      b: "إذا اشتبه ماء طهور بماء طاهر غير مطهّر (كماء مستعمل أو متغيّر بطاهر): توضأ من كل واحد منهما وضوءاً واحداً (غرفة من هذا وغرفة من هذا) وصلى صلاةً واحدة.",
      p: "الفرق الدقيق عن م١٠: كلا الإناءين طاهرٌ لا يُنجّس البدن؛ قال الشارح: «لأنه إذا فعل ذلك حصلت له الطهارة بيقين»."
    },
    m12: {
      h: "المسألة ١٢: اشتباه الثياب الطاهرة بالنجسة",
      badge: "عدد النجس + ١",
      tone: "mid",
      b: "إذا اشتبهت ثيابٌ طاهرة بنجسة صلى على المذهب في كل ثوب صلاةً بعدد الثياب النجسة وزاد صلاةً واحدة (مثال: ٢ نجس + ٢ طاهر ← ٣ صلوات في ٣ أثواب مختلفة).",
      p: "التأصيل بالقياس: قاسه الشارح على اشتباه المطلق بالمستعمل بجامع إمكان تحصيل اليقين بالفرض من غير مشقة عظيمة؛ وعند ابن تيمية يتحرّى ويصلي مرة واحدة."
    }
  };

  const DOUBT_ICONS = {
    m8: `<svg viewBox="0 0 54 54" aria-hidden="true">
      <rect x="14" y="42" width="26" height="4" rx="2" fill="var(--ink-soft)"/>
      <line x1="27" y1="12" x2="27" y2="42" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="10" y1="16" x2="44" y2="22" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="27" cy="12" r="3.5" fill="#0A8E6E"/>
      <path d="M35 33 Q42 39 49 33 Z" fill="#0A8E6E"/>
      <line x1="42" y1="22" x2="37" y2="33" stroke="var(--line)" stroke-width="1.5"/>
      <line x1="42" y1="22" x2="47" y2="33" stroke="var(--line)" stroke-width="1.5"/>
      <path d="M5 27 Q12 32 19 27 Z" fill="var(--line)" stroke="var(--ink-soft)" stroke-width="1.2"/>
      <line x1="12" y1="16" x2="7" y2="27" stroke="var(--line)" stroke-width="1.5"/>
      <line x1="12" y1="16" x2="17" y2="27" stroke="var(--line)" stroke-width="1.5"/>
    </svg>`,
    m9: `<svg viewBox="0 0 54 54" aria-hidden="true">
      <path d="M21 10 Q27 15 33 10 L40 13 L48 25 L42 29 L37 22 L37 45 H17 V22 L12 29 L6 25 L14 13 Z" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="43" cy="24" r="6" fill="rgba(0,174,218,0.24)" stroke="#00AEDA" stroke-width="1.6" stroke-dasharray="2.5 2"/>
      <circle cx="11" cy="24" r="6" fill="rgba(0,174,218,0.24)" stroke="#00AEDA" stroke-width="1.6" stroke-dasharray="2.5 2"/>
    </svg>`,
    m10: `<svg viewBox="0 0 54 54" aria-hidden="true">
      <rect x="29" y="13" width="18" height="26" rx="5" fill="#7EE8FF" stroke="#00AEDA" stroke-width="2"/>
      <rect x="7" y="13" width="18" height="26" rx="5" fill="#C98A7A" stroke="#C02D2B" stroke-width="2"/>
      <circle cx="16" cy="26" r="6" fill="#C02D2B"/>
      <path d="M13.5 23.5 L18.5 28.5 M18.5 23.5 L13.5 28.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
      <polygon points="18,48 27,41 36,48" fill="#C79A63" stroke="#8C5A2B" stroke-width="1.4"/>
    </svg>`,
    m11: `<svg viewBox="0 0 54 54" aria-hidden="true">
      <rect x="29" y="10" width="18" height="24" rx="5" fill="#7EE8FF" stroke="#00AEDA" stroke-width="2"/>
      <rect x="7" y="10" width="18" height="24" rx="5" fill="#FFE09E" stroke="#D99326" stroke-width="2"/>
      <path d="M38 35 C38 42 30 42 28 45" fill="none" stroke="#00AEDA" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M16 35 C16 42 24 42 26 45" fill="none" stroke="#4056E3" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="27" cy="46" r="5" fill="#4056E3"/>
    </svg>`,
    m12: `<svg viewBox="0 0 54 54" aria-hidden="true">
      <line x1="6" y1="12" x2="48" y2="12" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M9 17 H15 L17 22 V35 H7 V22 Z" fill="rgba(10,142,110,0.22)" stroke="#0A8E6E" stroke-width="1.5"/>
      <path d="M19 17 H25 L27 22 V35 H17 V22 Z" fill="rgba(192,45,43,0.2)" stroke="#C02D2B" stroke-width="1.5"/>
      <path d="M29 17 H35 L37 22 V35 H27 V22 Z" fill="rgba(10,142,110,0.22)" stroke="#0A8E6E" stroke-width="1.5"/>
      <path d="M39 17 H45 L47 22 V35 H37 V22 Z" fill="rgba(192,45,43,0.2)" stroke="#C02D2B" stroke-width="1.5"/>
      <rect x="10" y="39" width="34" height="10" rx="4" fill="#D97706"/>
      <text x="27" y="47" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700" font-family="IBM Plex Sans Arabic, Segoe UI, sans-serif">٢ + ١ = ٣</text>
    </svg>`
  };

  const DOUBT_SCENARIOS = [
    {
      id: "m8",
      lbl: "م٨: شكّ في طهارة ماء أو ثوب",
      why: "أيقن الطهارة وشكّ في النجاسة",
      tone: "ok",
      madhhab: {
        title: "الحكم في العدة (م٨): يبني على اليقين السابق",
        matn: "«وإذا شك في طهارة الماء أو غيره ونجاسته بنى على اليقين».",
        detail: "من تيقّن طهارة الماء أو الثوب أو السجادة ثم طرأ له شكّ في تنجّسه، حكم بطهارته ولم يلتفت للشك؛ وكذا من تيقّن النجاسة وشكّ في زوالها بقي على حكم النجاسة حتى يتيقّن التطهير."
      },
      usul: {
        title: "القاعدة والتعليل (م٨): اليقين لا يزول بالشك",
        rule: "استصحاب الأصل المتيقّن (من القواعد الفقهية الخمس الكبرى).",
        detail: "علّل الشارح بقوله: «لأنه الأصل»؛ فالأصل في المياه والأشياء الطهارة حتى يثبت ناقلٌ متيقّن، ولا يُرفع الثابت بيقين بمجرد الوهم أو الظن المرجوح، وفي ذلك تيسير ودفع للوسواس."
      }
    },
    {
      id: "m9",
      lbl: "م٩: خفي موضع النجاسة في الثوب",
      why: "تنجّس أحد الكمّين ونسي أيهما",
      tone: "ok",
      madhhab: {
        title: "الحكم في العدة (م٩): يغسل ما يتيقّن به غسلها",
        matn: "«وإن خفي موضع النجاسة من الثوب أو غيره غسل ما يتيقن به غسلها».",
        detail: "إن انحصرت النجاسة في أحد الكمّين غسل الكمّين معاً، وإن لم تنحصر في جهةٍ معيّنة من الثوب غسل الثوب كله حتى يجزم بأن الماء الطهور أتى على موضع النجاسة."
      },
      usul: {
        title: "القاعدة والتعليل (م٩): ما لا يتم الواجب إلا به فهو واجب",
        rule: "اليقين هنا هو تنجّس الثوب، فلا تبرأ الذمة إلا بيقينٍ مثله.",
        detail: "نصّ الشارح على العلة: «لتحصل الطهارة بيقين»؛ فالفرق بين م٨ وم٩ أن الشك في م٨ في أصل وقوع النجاسة، أما في م٩ فوقوع النجاسة متيقّن وإنما خفي محلّها، فتعيّن استيعاب محل الاحتمال."
      }
    },
    {
      id: "m10",
      lbl: "م١٠: اشتباه إناء طهور بإناء نجس",
      why: "لا يوجد ماء غيرهما في السفر",
      tone: "no",
      madhhab: {
        title: "الحكم في العدة (م١٠): يتركهما معاً ويتيمم",
        matn: "«وإن اشتبه ماء طاهر بنجس ولم يجد غيرهما تيمم وتركهما».",
        detail: "على المعتمد في المذهب الحنبلي لا يتحرّى بين الإناءين ولا يتوضأ منهما معاً؛ لأنه إن استعملهما تلوّث بالنجس يقيناً، وإن تحرّى لم يأمن إصابة النجس، فصار كعادم الماء فينتقل إلى التيمم."
      },
      usul: {
        title: "القاعدة والتعليل (م١٠): درء التلوّث بالنجس والخلاف المقارن",
        rule: "الانتقال إلى البدل الشرعي (التيمم) عند تعذّر استعمال الماء بلا نجاسة.",
        detail: "يفترق عن م١١ بوجود النجاسة المانعة من الجمع بين الإناءين. وفي القول الثاني (الشافعية وابن تيمية): يجوز التحرّي بالقرائن والعلامات ويتوضأ بما غلب على ظنه طهارته؛ لأن غلبة الظن معتبرة كالتحرّي في القبلة."
      }
    },
    {
      id: "m11",
      lbl: "م١١: اشتباه طهور بطاهر غير مطهّر",
      why: "ماء مطلق × ماء مستعمل أو ماء ورد",
      tone: "ok",
      madhhab: {
        title: "الحكم في العدة (م١١): يتوضأ من كل واحد منهما",
        matn: "«وإن اشتبه طهور بطاهر توضأ من كل واحد منهما».",
        detail: "يتوضأ من الإناءين جميعاً (غرفةً من هذا وغرفةً من هذا لكل عضو، أو وضوءاً من الأول ثم وضوءاً من الثاني) ويصلي صلاةً واحدةً فقط، ولا يتيمم ما دام الطهور موجوداً ويمكنه استعماله."
      },
      usul: {
        title: "القاعدة والتعليل (م١١): تحصيل اليقين بلا تلوّث",
        rule: "الفرق الجوهري بين م١٠ وم١١: الطاهر لا يُنجّس البدن.",
        detail: "قال الشارح: «وصلى صلاة واحدة لأنه إذا فعل ذلك حصلت له الطهارة بيقين»؛ إذ أحد الإناءين طهور يرفع الحدث، والآخر طاهر لا يضرّ ملامسته للأعضاء، فاجتمع له رفع الحدث بيقين دون مفسدة."
      }
    },
    {
      id: "m12",
      lbl: "م١٢: اشتباه ثياب طاهرة بنجسة",
      why: "مثال: ٢ نجس + ٢ طاهر ← ٣ صلوات",
      tone: "ok",
      madhhab: {
        title: "الحكم في العدة (م١٢): يصلي بعدد النجس + ١",
        matn: "«وإن اشتبهت الثياب الطاهرة بالنجسة صلى في كل ثوب صلاة بعدد النجس وزاد صلاة».",
        detail: "إذا اشتبهت ٤ أثواب فيها ثوبان نجسان وثوبان طاهران، صلى ٣ صلوات في ٣ أثواب مختلفة (٢ + ١ = ٣)؛ لأنه لو افترضنا أنه بدأ بالنجسين فالثالث طاهر قطعاً، فتصحّ له صلاةٌ بيقين."
      },
      usul: {
        title: "القاعدة والتعليل (م١٢): القياس على م١١ والرأي المقارن",
        rule: "القياس على اشتباه الطهور بالمستعمل بجامع القدرة على تحصيل اليقين.",
        detail: "قال الشارح: «لأنه أمكنه تأدية فرضه بيقين من غير مشقة تلزمه كما لو اشتبه المطلق بالمستعمل». واختار شيخ الإسلام ابن تيمية والشافعية في قولٍ: أنه يتحرّى ويصلي صلاةً واحدة فيما يغلب على ظنه طهارته دفعاً للمشقة."
      }
    }
  ];

  /* ---------------- ١) ربط نقاط المشهد البصري #doubtSvg ---------------- */
  function initDoubtSvg() {
    const svg = document.getElementById("doubtSvg");
    const info = document.getElementById("doubtInfo");
    if (!svg || !info || svg.dataset.doubtBound === "1") return;
    svg.dataset.doubtBound = "1";

    const hots = Array.from(svg.querySelectorAll(".svg-hot[data-doubt]"));
    function showHot(key) {
      const d = DOUBT_HOT[key];
      if (!d) return;
      hots.forEach((el) => {
        el.classList.toggle("active", el.dataset.doubt === key);
      });
      info.innerHTML =
        `<h4>${d.h} <span class="badge ${d.tone}">${d.badge}</span></h4>` +
        `<p>${d.b}</p>` +
        `<p style="margin:0"><b>التأصيل والضابط:</b> ${d.p}</p>`;
    }

    hots.forEach((el) => {
      el.addEventListener("click", () => showHot(el.dataset.doubt));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showHot(el.dataset.doubt);
        }
      });
    });

    showHot("m8");
  }

  /* ---------------- ٢) بناء وربط مختبر الشك والاشتباه #doubtLab ---------------- */
  function initDoubtLab() {
    const lab = document.getElementById("doubtLab");
    const grid = document.getElementById("doubtScenarios");
    const verdict = document.getElementById("doubtVerdict");
    if (!lab || !grid || !verdict || lab.dataset.doubtLabBound === "1") return;
    lab.dataset.doubtLabBound = "1";

    const actBtns = Array.from(lab.querySelectorAll(".act[data-dact]"));
    let activeScenario = DOUBT_SCENARIOS[0];
    let activeMode = "madhhab";

    function renderVerdict() {
      if (!activeScenario) {
        verdict.className = "verdict";
        verdict.innerHTML = `<h4>اختر حالة شك أو اشتباه</h4><p class="muted" style="margin:0">انقر على إحدى الحالات الخمس لعرض الحكم المعتمد والقاعدة الأصولية.</p>`;
        return;
      }

      const isMadhhab = activeMode === "madhhab";
      verdict.className = `verdict ${activeScenario.tone === "no" && isMadhhab ? "no" : "ok"}`;

      if (isMadhhab) {
        const m = activeScenario.madhhab;
        verdict.innerHTML =
          `<h4>${m.title}</h4>` +
          `<p style="margin:0 0 .45rem"><b>نصّ العمدة:</b> ${m.matn}</p>` +
          `<p style="margin:0">${m.detail}</p>`;
      } else {
        const u = activeScenario.usul;
        verdict.innerHTML =
          `<h4>${u.title}</h4>` +
          `<p style="margin:0 0 .45rem"><span class="badge mid">القاعدة</span> ${u.rule}</p>` +
          `<p style="margin:0">${u.detail}</p>`;
      }
    }

    grid.innerHTML = "";
    DOUBT_SCENARIOS.forEach((sc, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick";
      btn.dataset.did = sc.id;
      btn.setAttribute("aria-pressed", String(idx === 0));
      btn.innerHTML =
        `${DOUBT_ICONS[sc.id] || ""}` +
        `<span class="lbl">${sc.lbl}</span>` +
        `<span class="why">${sc.why}</span>`;

      btn.addEventListener("click", () => {
        activeScenario = sc;
        grid.querySelectorAll(".pick").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        renderVerdict();
      });

      grid.appendChild(btn);
    });

    actBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMode = btn.dataset.dact || "madhhab";
        actBtns.forEach((b) => {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        renderVerdict();
      });
    });

    renderVerdict();
  }

  /* ---------------- ٣) ضمان عمل تبويبات م٨–م١٢ عند التشغيل المستقل ---------------- */
  function initM8Tabs() {
    const sec = document.getElementById("s-m8-text");
    if (!sec) return;
    const bar = sec.querySelector('.tabs-bar[role="tablist"]');
    if (!bar || bar.dataset.tabsBound === "1") return;
    bar.dataset.tabsBound = "1";

    const tabs = Array.from(bar.querySelectorAll('.tab-btn[role="tab"]'));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const targetId = tab.getAttribute("aria-controls");
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle("active", on);
          t.setAttribute("aria-selected", String(on));
          const pid = t.getAttribute("aria-controls");
          const panel = pid ? document.getElementById(pid) : null;
          if (panel) panel.hidden = !on;
        });
        const target = targetId ? document.getElementById(targetId) : null;
        if (target) target.hidden = false;
      });
    });
  }

  function boot() {
    initM8Tabs();
    initDoubtSvg();
    initDoubtLab();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

