/* الرسوم المتجهة التفاعلية والمحاكيات الحية — النسخة ١ (المراجعة الشاملة والاختبار الذاتي)
 * وحدة مستقلة window.V1StudyVisuals — هوية جامعة طيبة المؤسسية
 * جميع الموجات .wave مغلّفة داخل <clipPath> مطابق بدقة، بدورة 80px وعرض >= clipWidth + 120
 */
(function () {
  "use strict";

  const UI_FONT = "IBM Plex Sans Arabic, Segoe UI, Tahoma, sans-serif";

  const visState = {
    purityKey: "purity",
    srcKey: "rain",
    qiyasKey: "asl",
    asmaStep: 1,
    qiyasStep: 1,
    qullaKey: "tank_qulla",
    liters: 200,
    flow: "still",      // "still" | "river"
    clarity: "pure",    // "pure" | "changed"
    salbKey: "tabkh",
    mixerKey: "pure",
    doubtKey: "m12",
    doubtView: "madhhab", // "madhhab" | "usul"
    cleanCount: 2,
    impureCount: 2
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
    }[c]));
  }

  /* مولّد مسارات موجية منضبط رياضياً: دورة 80px وبداية <= clipX-16 وعرض >= clipWidth+140 */
  function wavePath(cx, waterY, cw, bottomY, amp) {
    const a = amp == null ? 4.5 : amp;
    const startX = cx - 16;
    const minW = cw + 144;
    let halfSteps = Math.ceil(minW / 40);
    if (halfSteps % 2 !== 0) halfSteps += 1;
    let d = `M${startX} ${waterY} q20 -${a} 40 0`;
    for (let i = 1; i < halfSteps; i++) d += " t40 0";
    d += ` V${bottomY + 10} H${startX}Z`;
    return d;
  }

  function formatArNum(n) {
    return String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  }

  function renderInfoCard(badge, tone, title, body, rule) {
    return `
      <div class="vis-info-head">
        <strong>${esc(title)}</strong>
        <span class="vis-badge tone-${esc(tone || "teal")}">${esc(badge)}</span>
      </div>
      <p class="vis-info-body">${body}</p>
      ${rule ? `<div class="vis-info-rule"><b>الضابط / الدليل:</b> ${esc(rule)}</div>` : ""}
    `;
  }

  /* =========================================================================
   * المشهد ١: خريطة الطهارة والحدث والنية والماء المطلق (>= 45 عنصراً، 5 hotspots)
   * ========================================================================= */
  const PURITY_DATA = {
    purity: {
      badge: "الأصل الجامع", tone: "royal",
      title: "الطهارة الشرعية (أول أبواب الفقه)",
      body: "الطهارة في الشرع قسمان متكاملان: <b>طهارة معنوية</b> (رفع الحدث) و<b>طهارة حسية</b> (إزالة الخبث)، ولا يرتفع الحدث ولا يزول الخبث على المعتمد إلا بآلة التطهير الأصلية وهي الماء الطهور.",
      rule: "﴿وَيُنَزِّلُ عَلَيْكُمْ مِنَ السَّمَاءِ مَاءً لِيُطَهِّرَكُمْ بِهِ﴾ [الأنفال: ١١]"
    },
    hadath_minor: {
      badge: "معنوية · تُشترط النية", tone: "teal",
      title: "الحدث الأصغر (موجب الوضوء)",
      body: "وصف حكمي قائم بالأعضاء يمنع من الصلاة ونحوها، ويزول بـ<b>الوضوء بالماء الطهور</b> مع استحضار النية عند الابتداء، وعند فقد الماء أو العجز عنه يُنتقل إلى التيمم بالصعيد الطيب.",
      rule: "حديث: «إنما الأعمال بالنيات» — فلا يصح الوضوء بلا نية."
    },
    hadath_major: {
      badge: "معنوية · تُشترط النية", tone: "royal",
      title: "الحدث الأكبر (موجب الغسل)",
      body: "وصف حكمي شامل للبدن كله (كالجنابة والحيض والنفاس)، ويزول بـ<b>الغسل تعميماً للجسد بالماء الطهور</b> مع النية؛ لقوله تعالى: ﴿وَإِن كُنتُمْ جُنُبًا فَاطَّهَّرُوا﴾.",
      rule: "الأصل في العبادات التوقيف، فلا يرتفع الحدث بغير الماء إلا عند العجز."
    },
    khabath: {
      badge: "حسية · لا تُشترط النية", tone: "amber",
      title: "طهارة الخبث (إزالة النجاسة الحسية)",
      body: "تطهير <b>البدن والثوب والمكان</b> من عين النجاسة وأثرها. وهي من باب التروك (إزالة مانع)؛ فلو أصاب المطر ثوباً متنجساً فغسله وزالت النجاسة طَهُر بلا حاجة لنية.",
      rule: "الفرق الجوهري: رفع الحدث يحتاج نية، وإزالة النجاسة تحصل ولو بلا نية."
    },
    water: {
      badge: "الآلة المعيّنة", tone: "teal",
      title: "الماء الطهور وقاعدة اليقين",
      body: "الماء الباقي على أصل خلقته طاهرٌ في نفسه مطهّرٌ لغيره. ويُستصحب مع هذا الأصل القاعدة الفقهية الكبرى: <b>اليقين لا يزول بالشك</b>؛ فالأصل في المياه والثياب والأماكن الطهارة.",
      rule: "خلق الماء طهوراً يطهر من الأحداث والنجاسات (مسألة ١)."
    }
  };

  function scene1Html() {
    const wave1 = wavePath(66, 260, 108, 294, 4);
    const wave2 = wavePath(66, 268, 108, 294, 3);
    const d = PURITY_DATA[visState.purityKey] || PURITY_DATA.purity;
    return `
      <figure class="v1-visual-card" id="visPurityCard">
        <div class="vis-head">
          <div>
            <span class="vis-kicker">مشهد تفاعلي ١ · الخريطة المفاهيمية</span>
            <h3>منظومة الطهارة والحدث والنية وآلة التطهير</h3>
          </div>
          <span class="vis-hint">انقر أي عنصر في الرسم</span>
        </div>
        <div class="vis-grid">
          <div class="vis-svg-wrap">
            <svg id="v1PuritySvg" viewBox="0 0 820 330" role="img" aria-label="خريطة الطهارة والحدث والخبث والنية" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="v1PurityWaterClip">
                  <rect x="66" y="238" width="108" height="56" rx="10"></rect>
                </clipPath>
                <linearGradient id="v1GradWater" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--sky, #00AEDA)" stop-opacity="0.72"></stop>
                  <stop offset="100%" stop-color="var(--royal)" stop-opacity="0.88"></stop>
                </linearGradient>
              </defs>

              <!-- خلفية هندسية هادئة -->
              <rect x="8" y="8" width="804" height="314" rx="14" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1"></rect>
              <line x1="28" y1="210" x2="792" y2="210" stroke="var(--line)" stroke-width="1" stroke-dasharray="5 5"></line>
              <circle cx="40" cy="36" r="3" fill="var(--line)"></circle>
              <circle cx="56" cy="36" r="3" fill="var(--line)"></circle>
              <circle cx="72" cy="36" r="3" fill="var(--line)"></circle>
              <text x="790" y="39" text-anchor="end" font-family="${UI_FONT}" font-size="11" fill="var(--ink-soft)">التقسيم الأصولي للطهارة في الفقه</text>

              <!-- مسارات التدفق المتحركة -->
              <path class="flow" d="M410 86 V114 H235 V132" fill="none" stroke="var(--royal)" stroke-width="2" stroke-linecap="round"></path>
              <path class="flow" d="M410 86 V114 H595 V132" fill="none" stroke="var(--hadith)" stroke-width="2" stroke-linecap="round"></path>
              <path class="flow" d="M235 190 V206 H120 V222" fill="none" stroke="var(--teal)" stroke-width="1.8" stroke-linecap="round"></path>
              <path class="flow" d="M235 190 V222" fill="none" stroke="var(--royal)" stroke-width="1.8" stroke-linecap="round"></path>
              <path class="flow" d="M595 190 V222" fill="none" stroke="var(--hadith)" stroke-width="1.8" stroke-linecap="round"></path>
              <line x1="365" y1="266" x2="455" y2="266" stroke="var(--teal)" stroke-width="1.5" stroke-dasharray="4 4"></line>
              <polygon points="455,262 465,266 455,270" fill="var(--teal)"></polygon>
              <polygon points="116,216 120,224 124,216" fill="var(--teal)"></polygon>
              <polygon points="231,216 235,224 239,216" fill="var(--royal)"></polygon>
              <polygon points="591,216 595,224 599,216" fill="var(--hadith)"></polygon>

              <!-- العقدة الجذرية: الطهارة -->
              <g class="svg-hot ${visState.purityKey === "purity" ? "active" : ""}" data-v1purity="purity" tabindex="0" role="button" aria-label="الطهارة الشرعية">
                <rect x="275" y="28" width="270" height="58" rx="12" fill="var(--surface)" stroke="var(--brand)" stroke-width="2"></rect>
                <rect x="287" y="39" width="6" height="36" rx="3" fill="var(--brand)"></rect>
                <text x="410" y="54" text-anchor="middle" font-family="${UI_FONT}" font-size="16" font-weight="700" fill="var(--brand)">الطهارة الشرعية</text>
                <text x="410" y="74" text-anchor="middle" font-family="${UI_FONT}" font-size="11.5" fill="var(--ink-soft)">مفتاح الصلاة وأول أبواب الفقه</text>
              </g>

              <!-- فرع رفع الحدث (معنوي) -->
              <g class="svg-hot ${visState.purityKey === "hadath_minor" ? "active" : ""}" data-v1purity="hadath_minor" tabindex="0" role="button" aria-label="الحدث الأصغر والوضوء">
                <rect x="75" y="132" width="320" height="58" rx="11" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.8"></rect>
                <rect x="86" y="142" width="76" height="22" rx="11" fill="var(--surface-2)" stroke="var(--royal)" stroke-width="1"></rect>
                <text x="124" y="157" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--royal)">تُشترط النية</text>
                <text x="278" y="156" text-anchor="middle" font-family="${UI_FONT}" font-size="14.5" font-weight="700" fill="var(--ink)">رفع الحدث (معنوية)</text>
                <text x="278" y="176" text-anchor="middle" font-family="${UI_FONT}" font-size="11.5" fill="var(--ink-soft)">أصغر بالوضوء · أكبر بالغسل · بدل: التيمم</text>
              </g>

              <!-- فرع إزالة النجاسة (حسي) -->
              <g class="svg-hot ${visState.purityKey === "khabath" ? "active" : ""}" data-v1purity="khabath" tabindex="0" role="button" aria-label="إزالة الخبث والنجاسة">
                <rect x="435" y="132" width="320" height="58" rx="11" fill="var(--surface)" stroke="var(--hadith)" stroke-width="1.8"></rect>
                <rect x="446" y="142" width="90" height="22" rx="11" fill="var(--surface-2)" stroke="var(--hadith)" stroke-width="1"></rect>
                <text x="491" y="157" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--hadith)">لا تُشترط النية</text>
                <text x="642" y="156" text-anchor="middle" font-family="${UI_FONT}" font-size="14.5" font-weight="700" fill="var(--ink)">إزالة الخبث (حسية)</text>
                <text x="642" y="176" text-anchor="middle" font-family="${UI_FONT}" font-size="11.5" fill="var(--ink-soft)">عن البدن والثوب والمكان — من باب التروك</text>
              </g>

              <!-- حوض الماء الطهور (أسفل يسار) -->
              <g class="svg-hot ${visState.purityKey === "water" ? "active" : ""}" data-v1purity="water" tabindex="0" role="button" aria-label="الماء الطهور">
                <rect x="46" y="224" width="148" height="82" rx="12" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.8"></rect>
                <rect x="64" y="236" width="112" height="60" rx="11" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.2"></rect>
                <g clip-path="url(#v1PurityWaterClip)">
                  <g class="wave">
                    <path d="${wave1}" fill="url(#v1GradWater)" opacity="0.88"></path>
                    <path d="${wave2}" fill="var(--teal)" opacity="0.28"></path>
                  </g>
                </g>
                <text x="120" y="254" text-anchor="middle" font-family="${UI_FONT}" font-size="11.5" font-weight="700" fill="var(--brand)">الماء الطهور</text>
                <text x="120" y="286" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="#fff">أصل الخلقة</text>
              </g>

              <!-- بطاقة الحدث الأكبر -->
              <g class="svg-hot ${visState.purityKey === "hadath_major" ? "active" : ""}" data-v1purity="hadath_major" tabindex="0" role="button" aria-label="الحدث الأكبر والغسل">
                <rect x="212" y="224" width="154" height="82" rx="12" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.6"></rect>
                <circle cx="242" cy="252" r="14" fill="var(--surface-2)" stroke="var(--royal)" stroke-width="1.4"></circle>
                <path d="M242 243 c0 0 6 7 6 10 a6 6 0 1 1 -12 0 c0 -3 6 -10 6 -10z" fill="var(--royal)"></path>
                <text x="307" y="249" text-anchor="middle" font-family="${UI_FONT}" font-size="12.5" font-weight="700" fill="var(--brand)">الحدث الأكبر</text>
                <text x="307" y="266" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">الغسل بتعميم البدن</text>
                <rect x="234" y="276" width="110" height="20" rx="10" fill="var(--ok-bg)"></rect>
                <text x="289" y="290" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="var(--ok-ink)">أمر تعبّدي + نية</text>
              </g>

              <!-- بطاقة قاعدة اليقين والمقاصد -->
              <g>
                <rect x="466" y="224" width="308" height="82" rx="12" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.5"></rect>
                <line x1="510" y1="246" x2="510" y2="286" stroke="var(--brand)" stroke-width="2"></line>
                <line x1="488" y1="254" x2="532" y2="248" stroke="var(--brand)" stroke-width="2"></line>
                <circle cx="510" cy="245" r="3.5" fill="var(--teal)"></circle>
                <path d="M482 272 Q489 278 496 272 Z" fill="var(--teal)"></path>
                <line x1="489" y1="254" x2="484" y2="272" stroke="var(--line)" stroke-width="1.2"></line>
                <line x1="489" y1="254" x2="494" y2="272" stroke="var(--line)" stroke-width="1.2"></line>
                <path d="M524 266 Q531 272 538 266 Z" fill="var(--line)"></path>
                <line x1="531" y1="248" x2="526" y2="266" stroke="var(--line)" stroke-width="1.2"></line>
                <line x1="531" y1="248" x2="536" y2="266" stroke="var(--line)" stroke-width="1.2"></line>
                <rect x="498" y="286" width="24" height="4" rx="2" fill="var(--brand)"></rect>
                <text x="652" y="248" text-anchor="middle" font-family="${UI_FONT}" font-size="13" font-weight="700" fill="var(--brand)">قاعدة الباب الكبرى</text>
                <text x="652" y="268" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="600" fill="var(--teal)">«اليقين لا يزول بالشك»</text>
                <text x="652" y="288" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">الأصل في المياه والثياب والأماكن الطهارة</text>
              </g>
            </svg>
          </div>
          <div class="vis-info" id="v1PurityInfo" aria-live="polite">
            ${renderInfoCard(d.badge, d.tone, d.title, d.body, d.rule)}
          </div>
        </div>
      </figure>`;
  }

  /* =========================================================================
   * المشهد ٢: مصادر الماء السبعة من السماء والأرض (>= 55 عنصراً، 7 hotspots)
   * ========================================================================= */
  const SRC_DATA = {
    rain: { badge: "من السماء · ١", tone: "teal", title: "ماء المطر", body: "الأصل الأول المذكور في القرآن؛ طهور مطلق يرفع الحدث ويزيل النجاسة ولو اجتمع على أسطح طاهرة.", rule: "﴿وَيُنَزِّلُ عَلَيْكُمْ مِنَ السَّمَاءِ مَاءً لِيُطَهِّرَكُمْ بِهِ﴾" },
    snow: { badge: "من السماء · ٢", tone: "royal", title: "الثلج", body: "الماء المتجمد النازل من السماء؛ إذا ذاب عاد إلى أصل خلقته ماءً طهوراً يُتوضأ به ويُغتسل.", rule: "«اللهم طهرني بالماء والثلج والبرد» — متفق عليه." },
    hail: { badge: "من السماء · ٣", tone: "royal", title: "البَرَد", body: "حبوب الجليد المتساقطة من السحب؛ طهور كالماء والثلج إذا ذاب لثبوت النص النبوي الصحيح به.", rule: "حديث دعاء الاستفتاح المتفق عليه." },
    sea: { badge: "من الأرض · ٤", tone: "teal", title: "ماء البحر", body: "باقٍ على أصل خلقته رغم ملوحته الطبيعية، فلا تسلبه الملوحة الخِلقية طهوريته.", rule: "«هو الطهور ماؤه الحل ميتته»." },
    river: { badge: "من الأرض · ٥", tone: "teal", title: "ماء الأنهار والجداول", body: "الماء الجاري المتجدد من أصل خلقته، ولا ينجس بمجرد الملاقاة ما لم يتغير أحد أوصافه.", rule: "الماء الجاري له قوة دفع وتجدّد (م٣)." },
    well: { badge: "من الأرض · ٦", tone: "amber", title: "ماء الآبار الجوفية", body: "نبع من باطن الأرض؛ طهور ما لم يتغير بالنجاسة كحديث بئر بضاعة بالمدينة المنورة.", rule: "«إن الماء طهور لا ينجسه شيء»." },
    spring: { badge: "من الأرض · ٧", tone: "amber", title: "ماء العيون والينابيع", body: "ينبثق من الأرض صافياً على أصل خلقته؛ فهو طهور يرفع الأحداث ويزيل الأنجاس.", rule: "المعيار: ما نزل من السماء أو نبع من الأرض وبقي على أصل خلقته." }
  };

  function scene2Html() {
    const seaWave = wavePath(24, 244, 198, 294, 5);
    const riverWave = wavePath(246, 250, 178, 294, 3.5);
    const d = SRC_DATA[visState.srcKey] || SRC_DATA.rain;
    return `
      <figure class="v1-visual-card" id="visSourcesCard">
        <div class="vis-head">
          <div>
            <span class="vis-kicker">مشهد تفاعلي ٢ · مسألة ١</span>
            <h3>مصادر الماء الطهور السبعة (نزل من السماء أو نبع من الأرض)</h3>
          </div>
          <span class="vis-hint">انقر أي مصدر في اللوحة</span>
        </div>
        <div class="vis-grid">
          <div class="vis-svg-wrap">
            <svg id="v1SourcesSvg" viewBox="0 0 820 318" role="img" aria-label="مصادر الماء الطهور السبعة" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="v1SeaClip"><rect x="24" y="218" width="198" height="76" rx="10"></rect></clipPath>
                <clipPath id="v1RiverClip"><rect x="246" y="218" width="178" height="76" rx="10"></rect></clipPath>
                <linearGradient id="v1SeaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--sky, #00AEDA)" stop-opacity="0.82"></stop>
                  <stop offset="100%" stop-color="var(--royal)" stop-opacity="0.9"></stop>
                </linearGradient>
                <linearGradient id="v1SkyBand" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--surface-2)"></stop>
                  <stop offset="100%" stop-color="var(--surface)"></stop>
                </linearGradient>
              </defs>

              <!-- إطار المشهد -->
              <rect x="8" y="8" width="804" height="302" rx="14" fill="url(#v1SkyBand)" stroke="var(--line)" stroke-width="1"></rect>
              <line x1="20" y1="186" x2="800" y2="186" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="6 5"></line>
              <rect x="650" y="18" width="144" height="24" rx="12" fill="var(--surface)" stroke="var(--line)"></rect>
              <text x="722" y="34" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--brand)">نازل من السماء (٣)</text>
              <rect x="650" y="192" width="144" height="22" rx="11" fill="var(--surface)" stroke="var(--line)"></rect>
              <text x="722" y="207" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--teal)">نابع من الأرض (٤)</text>

              <!-- ١. المطر -->
              <g class="svg-hot ${visState.srcKey === "rain" ? "active" : ""}" data-v1src="rain" tabindex="0" role="button" aria-label="ماء المطر">
                <rect x="28" y="26" width="192" height="142" rx="12" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.5"></rect>
                <path d="M74 86 a22 22 0 0 1 20 -22 a28 28 0 0 1 52 -4 a20 20 0 0 1 20 26 z" fill="var(--surface-2)" stroke="var(--royal)" stroke-width="1.8"></path>
                <line class="rain" x1="92" y1="94" x2="87" y2="110" stroke="var(--royal)" stroke-width="2.2" stroke-linecap="round"></line>
                <line class="rain" x1="112" y1="98" x2="107" y2="114" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round" style="animation-delay:.35s"></line>
                <line class="rain" x1="132" y1="94" x2="127" y2="110" stroke="var(--royal)" stroke-width="2.2" stroke-linecap="round" style="animation-delay:.7s"></line>
                <line class="rain" x1="152" y1="98" x2="147" y2="114" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round" style="animation-delay:1.05s"></line>
                <rect x="52" y="132" width="144" height="24" rx="12" fill="var(--surface-2)"></rect>
                <text x="124" y="148" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">١. ماء المطر</text>
              </g>

              <!-- ٢. الثلج -->
              <g class="svg-hot ${visState.srcKey === "snow" ? "active" : ""}" data-v1src="snow" tabindex="0" role="button" aria-label="الثلج">
                <rect x="236" y="26" width="192" height="142" rx="12" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.5"></rect>
                <polygon points="266,120 314,56 362,120" fill="var(--surface-2)" stroke="var(--ink-soft)" stroke-width="1.4"></polygon>
                <polygon points="314,56 297,79 314,74 331,79" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.2"></polygon>
                <polygon points="326,120 368,68 408,120" fill="var(--surface-2)" stroke="var(--ink-soft)" stroke-width="1.4"></polygon>
                <polygon points="368,68 355,85 368,81 381,85" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.2"></polygon>
                <circle class="rain" cx="290" cy="70" r="3" fill="var(--royal)"></circle>
                <circle class="rain" cx="342" cy="54" r="2.6" fill="var(--teal)" style="animation-delay:.5s"></circle>
                <circle class="rain" cx="384" cy="72" r="2.8" fill="var(--royal)" style="animation-delay:1s"></circle>
                <rect x="260" y="132" width="144" height="24" rx="12" fill="var(--surface-2)"></rect>
                <text x="332" y="148" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">٢. الثلج</text>
              </g>

              <!-- ٣. البرد -->
              <g class="svg-hot ${visState.srcKey === "hail" ? "active" : ""}" data-v1src="hail" tabindex="0" role="button" aria-label="البرد">
                <rect x="444" y="26" width="192" height="142" rx="12" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.5"></rect>
                <path d="M492 84 a20 20 0 0 1 18 -20 a26 26 0 0 1 50 -2 a18 18 0 0 1 18 22 z" fill="var(--surface-2)" stroke="var(--ink-soft)" stroke-width="1.6"></path>
                <circle class="rain" cx="508" cy="96" r="4.5" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.6"></circle>
                <circle class="rain" cx="536" cy="92" r="5" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.6" style="animation-delay:.4s"></circle>
                <circle class="rain" cx="564" cy="98" r="4.2" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.6" style="animation-delay:.9s"></circle>
                <circle class="rain" cx="522" cy="108" r="3.5" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.4" style="animation-delay:1.2s"></circle>
                <rect x="468" y="132" width="144" height="24" rx="12" fill="var(--surface-2)"></rect>
                <text x="540" y="148" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">٣. البَرَد</text>
              </g>

              <!-- بطاقة ملخص -->
              <rect x="650" y="56" width="144" height="112" rx="12" fill="var(--surface)" stroke="var(--line)"></rect>
              <text x="722" y="84" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">قاعدة المسألة ١</text>
              <text x="722" y="106" text-anchor="middle" font-family="${UI_FONT}" font-size="11" fill="var(--ink-soft)">كلها طهور:</text>
              <text x="722" y="126" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--teal)">طاهر في نفسه</text>
              <text x="722" y="146" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--royal)">مطهّر لغيره</text>

              <!-- ٤. البحر -->
              <g class="svg-hot ${visState.srcKey === "sea" ? "active" : ""}" data-v1src="sea" tabindex="0" role="button" aria-label="ماء البحر">
                <rect x="24" y="218" width="198" height="76" rx="10" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.6"></rect>
                <g clip-path="url(#v1SeaClip)">
                  <g class="wave"><path d="${seaWave}" fill="url(#v1SeaGrad)" opacity="0.88"></path></g>
                </g>
                <rect x="48" y="226" width="150" height="22" rx="11" fill="var(--surface)" opacity="0.92"></rect>
                <text x="123" y="241" text-anchor="middle" font-family="${UI_FONT}" font-size="11.5" font-weight="700" fill="var(--brand)">٤. ماء البحر (مالح خلقةً)</text>
              </g>

              <!-- ٥. الأنهار -->
              <g class="svg-hot ${visState.srcKey === "river" ? "active" : ""}" data-v1src="river" tabindex="0" role="button" aria-label="ماء الأنهار">
                <rect x="246" y="218" width="178" height="76" rx="10" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.6"></rect>
                <g clip-path="url(#v1RiverClip)">
                  <g class="wave"><path d="${riverWave}" fill="var(--teal)" opacity="0.58"></path></g>
                  <line class="flow" x1="258" y1="268" x2="412" y2="268" stroke="#fff" stroke-width="2" stroke-linecap="round"></line>
                  <line class="flow" x1="274" y1="280" x2="396" y2="280" stroke="#fff" stroke-width="1.6" stroke-linecap="round" style="animation-delay:.3s"></line>
                </g>
                <rect x="272" y="226" width="126" height="22" rx="11" fill="var(--surface)" opacity="0.92"></rect>
                <text x="335" y="241" text-anchor="middle" font-family="${UI_FONT}" font-size="11.5" font-weight="700" fill="var(--brand)">٥. الأنهار (جارٍ)</text>
              </g>

              <!-- ٦. الآبار -->
              <g class="svg-hot ${visState.srcKey === "well" ? "active" : ""}" data-v1src="well" tabindex="0" role="button" aria-label="ماء الآبار">
                <rect x="448" y="218" width="168" height="76" rx="10" fill="var(--surface)" stroke="var(--hadith)" stroke-width="1.6"></rect>
                <rect x="478" y="252" width="44" height="30" rx="3" fill="var(--surface-2)" stroke="var(--hadith)" stroke-width="1.6"></rect>
                <line x1="474" y1="252" x2="526" y2="252" stroke="var(--brand)" stroke-width="2.5"></line>
                <line x1="482" y1="252" x2="482" y2="232" stroke="var(--hadith)" stroke-width="2"></line>
                <line x1="518" y1="252" x2="518" y2="232" stroke="var(--hadith)" stroke-width="2"></line>
                <line x1="478" y1="232" x2="522" y2="232" stroke="var(--brand)" stroke-width="2"></line>
                <line x1="500" y1="232" x2="500" y2="262" stroke="var(--ink-soft)" stroke-width="1.4" stroke-dasharray="2 2"></line>
                <rect x="492" y="262" width="16" height="12" rx="2" fill="var(--royal)"></rect>
                <text x="570" y="252" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">٦. الآبار</text>
                <text x="570" y="270" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">بئر بضاعة</text>
              </g>

              <!-- ٧. العيون -->
              <g class="svg-hot ${visState.srcKey === "spring" ? "active" : ""}" data-v1src="spring" tabindex="0" role="button" aria-label="ماء العيون">
                <rect x="636" y="218" width="160" height="76" rx="10" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.6"></rect>
                <path d="M652 284 Q666 266 680 284 Q692 262 706 284 Z" fill="var(--surface-2)" stroke="var(--ink-soft)" stroke-width="1.4"></path>
                <path class="flow" d="M679 272 Q679 250 668 242" fill="none" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round"></path>
                <path class="flow" d="M679 272 Q679 246 692 240" fill="none" stroke="var(--royal)" stroke-width="2.2" stroke-linecap="round"></path>
                <circle cx="679" cy="272" r="4" fill="var(--teal)"></circle>
                <text x="748" y="252" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">٧. العيون</text>
                <text x="748" y="270" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">ينابيع جارية</text>
              </g>
            </svg>
          </div>
          <div class="vis-info" id="v1SrcInfo" aria-live="polite">
            ${renderInfoCard(d.badge, d.tone, d.title, d.body, d.rule)}
          </div>
        </div>
      </figure>`;
  }

  /* =========================================================================
   * المشهد ٣: تفكيك حديث أسماء وأركان القياس التدرجي + SVG (>= 45 عنصراً، 4 hotspots)
   * ========================================================================= */
  const ASMA_CARDS = [
    { step: 1, tone: "amber", tag: "الخطوة ١ · الإزالة الحسية", title: "«حُتِّيهِ»", desc: "حكّ عين النجاسة اليابسة من الثوب لإزالة جرمها قبل الغسل." },
    { step: 2, tone: "royal", tag: "الخطوة ٢ · التعيين الشرعي", title: "«ثُمَّ اقْرُصِيهِ بِالْمَاءِ»", desc: "دلك موضع الدم بأطراف الأصابع مع الماء بالخصوص." },
    { step: 3, tone: "teal", tag: "الخطوة ٣ · استكمال التطهير", title: "«ثُمَّ انْضَحِيهِ / اغْسِلِيهِ»", desc: "صبّ الماء حتى يزول الأثر؛ والأمر بالماء يدل على تعيّنه." }
  ];

  const QIYAS_CARDS = [
    { step: 1, tone: "amber", tag: "الركن ١ · الأصل", title: "دم الحيض", desc: "النجاسة الثابت فيها وجوب الماء بالنص النبوي." },
    { step: 2, tone: "royal", tag: "الركن ٢ · الفرع", title: "سائر النجاسات والحدث", desc: "كل نجاسة أو حدث يُراد إزالته أو رفعه." },
    { step: 3, tone: "teal", tag: "الركن ٣ · العلة والجامع", title: "التطهير الشرعي التعبدي", desc: "طلب الطهارة المتعبد بها، وليس مجرد التنظيف العادي." },
    { step: 4, tone: "brand", tag: "الركن ٤ · الحكم", title: "تعيّن الماء المطلق", desc: "منع سائر المائعات (كالخل والعصير والمعقمات الكحولية)." }
  ];

  const QIYAS_DATA = {
    asl: { badge: "الأصل · منصوص", tone: "amber", title: "الأصل: دم الحيض في حديث أسماء", body: "ثبت النص بتعيين الماء لغسل دم الحيض عن الثوب، وهو دليل على أن مجرد الإزالة المادية لا يكفي عند المذهب دون الماء.", rule: "حديث أسماء بنت أبي بكر متفق عليه (م٢)." },
    far: { badge: "الفرع · مُلحق", tone: "royal", title: "الفرع: سائر النجاسات ورفع الحدث", body: "يُلحق بدم الحيض غيره من النجاسات الحسية في إزالة النجس، وأما رفع الحدث فقد دلّ عليه النص مباشرةً بآية التيمم.", rule: "﴿فَلَمْ تَجِدُوا مَاءً فَتَيَمَّمُوا صَعِيدًا طَيِّبًا﴾." },
    illah: { badge: "العلة · الجامع", tone: "teal", title: "الجامع: التطهير الشرعي لا النظافة فقط", body: "التطهير وصف شرعي لا يتحقق بمجرد التلميع أو التعقيم الكيميائي؛ بل لا بد من الآلة التي أذن الشارع بها.", rule: "التنظيف الطبي شيء، والطهارة الشرعية حكم تعبدي." },
    hukm: { badge: "الحكم · النتيجة", tone: "royal", title: "الحكم: تعيّن الماء ومنع المائعات", body: "لا يرفع الحدث ولا يزيل النجاسة على المذهب أي مائع غير الماء (عصير، خل، ماء ورد، معقم كحولي). وفي رواية عن أحمد وابن تيمية: تزول النجاسة بأي مزيل طاهر، بينما رفع الحدث مجمع على اشتراط الماء له.", rule: "ضابط م٢: العدول للتراب عند فقد الماء دليل قطعي على تعيّنه." }
  };

  function renderHflowCards(cards, activeStep, flowId) {
    return cards.map((c, idx) => `
      <button type="button" class="hf-card hf-${c.tone} ${c.step <= activeStep ? "on" : ""}" data-hflow="${flowId}" data-hjump="${c.step}">
        <span class="hf-tag">${esc(c.tag)}</span>
        <strong class="hf-title">${esc(c.title)}</strong>
        <span class="hf-desc">${esc(c.desc)}</span>
      </button>
      ${idx < cards.length - 1 ? `<span class="hf-arrow ${c.step < activeStep ? "on" : ""}" aria-hidden="true">←</span>` : ""}
    `).join("");
  }

  function scene3Html() {
    const flaskWave = wavePath(98, 126, 84, 174, 4);
    const d = QIYAS_DATA[visState.qiyasKey] || QIYAS_DATA.asl;
    return `
      <figure class="v1-visual-card" id="visQiyasCard">
        <div class="vis-head">
          <div>
            <span class="vis-kicker">مشهد تفاعلي ٣ · مسألة ٢</span>
            <h3>تفكيك حديث أسماء وأركان القياس الأصولي (تدرّج تفاعلي)</h3>
          </div>
          <span class="vis-hint">اضغط «التالي» أو أي بطاقة</span>
        </div>

        <!-- المساران الأفقياً التدرجيان -->
        <div class="hflow-stack">
          <div class="hf-block">
            <div class="hf-head">
              <strong class="hf-label">١. المسار اللفظي لحديث أسماء رضي الله عنها</strong>
              <div class="hf-ctrl">
                <button type="button" class="hf-btn" data-hflow="asma" data-hdir="1">التالي</button>
                <button type="button" class="hf-btn" data-hflow="asma" data-hdir="all">عرض الكل</button>
                <button type="button" class="hf-btn" data-hflow="asma" data-hdir="0">إعادة</button>
              </div>
            </div>
            <div class="hflow hflow-3" id="v1AsmaFlow">${renderHflowCards(ASMA_CARDS, visState.asmaStep, "asma")}</div>
          </div>

          <div class="hf-block">
            <div class="hf-head">
              <strong class="hf-label">٢. بناء القياس الأصولي (الأركان الأربعة)</strong>
              <div class="hf-ctrl">
                <button type="button" class="hf-btn" data-hflow="qiyas" data-hdir="1">التالي</button>
                <button type="button" class="hf-btn" data-hflow="qiyas" data-hdir="all">عرض الكل</button>
                <button type="button" class="hf-btn" data-hflow="qiyas" data-hdir="0">إعادة</button>
              </div>
            </div>
            <div class="hflow hflow-4" id="v1QiyasFlow">${renderHflowCards(QIYAS_CARDS, visState.qiyasStep, "qiyas")}</div>
          </div>
        </div>

        <!-- الرسم المتجه للقياس -->
        <div class="vis-grid" style="margin-top:0.85rem">
          <div class="vis-svg-wrap">
            <svg id="v1QiyasSvg" viewBox="0 0 820 220" role="img" aria-label="مخطط أركان القياس وتعين الماء" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="v1FlaskClip"><rect x="98" y="88" width="84" height="86" rx="14"></rect></clipPath>
              </defs>
              <rect x="8" y="8" width="804" height="204" rx="14" fill="var(--surface-2)" stroke="var(--line)"></rect>
              <text x="790" y="34" text-anchor="end" font-family="${UI_FONT}" font-size="11.5" font-weight="700" fill="var(--ink-soft)">مقارنة آلة التطهير: الماء المطلق مقابل المائعات الأخرى</text>

              <!-- قارورة الماء المطلق -->
              <rect x="96" y="86" width="88" height="90" rx="15" fill="var(--surface)" stroke="var(--teal)" stroke-width="2"></rect>
              <rect x="122" y="64" width="36" height="22" rx="4" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.8"></rect>
              <line x1="118" y1="64" x2="162" y2="64" stroke="var(--brand)" stroke-width="2.5" stroke-linecap="round"></line>
              <g clip-path="url(#v1FlaskClip)">
                <g class="wave"><path d="${flaskWave}" fill="var(--teal)" opacity="0.68"></path></g>
                <circle cx="118" cy="146" r="2.5" fill="#fff" opacity="0.5"></circle>
                <circle cx="154" cy="158" r="3" fill="#fff" opacity="0.4"></circle>
                <circle cx="136" cy="138" r="2" fill="#fff" opacity="0.45"></circle>
              </g>
              <circle cx="140" cy="112" r="14" fill="var(--ok-bg)" stroke="var(--teal)" stroke-width="1.5"></circle>
              <path d="M133 112 l5 5 9 -10" fill="none" stroke="var(--ok-ink)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path>
              <rect x="76" y="182" width="128" height="20" rx="10" fill="var(--ok-bg)"></rect>
              <text x="140" y="196" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--ok-ink)">الماء المطلق: يطهّر</text>

              <!-- مائعات غير الماء -->
              <rect x="26" y="86" width="54" height="90" rx="10" fill="var(--surface)" stroke="var(--hadith)" stroke-width="1.5"></rect>
              <rect x="41" y="72" width="24" height="14" rx="3" fill="var(--surface)" stroke="var(--hadith)" stroke-width="1.3"></rect>
              <line x1="38" y1="72" x2="68" y2="72" stroke="var(--hadith)" stroke-width="2" stroke-linecap="round"></line>
              <rect x="33" y="128" width="40" height="41" rx="6" fill="var(--hadith)" opacity="0.45"></rect>
              <line x1="36" y1="142" x2="70" y2="142" stroke="#fff" stroke-width="1.2" opacity="0.5"></line>
              <circle cx="53" cy="108" r="11" fill="var(--bad-bg)" stroke="var(--bad-ink)" stroke-width="1.3"></circle>
              <path d="M49 104 l8 8 M57 104 l-8 8" stroke="var(--bad-ink)" stroke-width="1.8" stroke-linecap="round"></path>
              <text x="53" y="196" text-anchor="middle" font-family="${UI_FONT}" font-size="9.5" font-weight="700" fill="var(--bad-ink)">خل/عصير</text>

              <!-- خط القياس الواصل بين الأركان -->
              <line x1="200" y1="186" x2="790" y2="186" stroke="var(--line)" stroke-width="1" stroke-dasharray="4 4"></line>
              <path class="flow" d="M230 112 H766" fill="none" stroke="var(--royal)" stroke-width="2.2"></path>
              <polygon points="372,107 362,112 372,117" fill="var(--royal)"></polygon>
              <polygon points="508,107 498,112 508,117" fill="var(--teal)"></polygon>
              <polygon points="644,107 634,112 644,117" fill="var(--brand)"></polygon>
              <circle cx="288" cy="170" r="3" fill="var(--brand)"></circle>
              <circle cx="438" cy="170" r="3" fill="var(--teal)"></circle>
              <circle cx="582" cy="170" r="3" fill="var(--royal)"></circle>
              <circle cx="729" cy="170" r="3" fill="var(--hadith)"></circle>

              <!-- ٤ نقاط تفاعلية تمثل الأركان -->
              <g class="svg-hot ${visState.qiyasKey === "hukm" ? "active" : ""}" data-v1qiyas="hukm" tabindex="0" role="button" aria-label="الركن الرابع الحكم">
                <rect x="224" y="64" width="128" height="96" rx="12" fill="var(--surface)" stroke="var(--brand)" stroke-width="1.8"></rect>
                <rect x="234" y="150" width="108" height="3" rx="1.5" fill="var(--brand)" opacity="0.35"></rect>
                <rect x="242" y="76" width="92" height="20" rx="10" fill="var(--surface-2)"></rect>
                <text x="288" y="90" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--brand)">٤. الحكم</text>
                <text x="288" y="118" text-anchor="middle" font-family="${UI_FONT}" font-size="12.5" font-weight="700" fill="var(--ink)">تعيّن الماء</text>
                <text x="288" y="138" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">ومنع المائعات</text>
              </g>

              <g class="svg-hot ${visState.qiyasKey === "illah" ? "active" : ""}" data-v1qiyas="illah" tabindex="0" role="button" aria-label="الركن الثالث العلة">
                <rect x="378" y="64" width="120" height="96" rx="12" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.8"></rect>
                <rect x="388" y="150" width="100" height="3" rx="1.5" fill="var(--teal)" opacity="0.35"></rect>
                <rect x="394" y="76" width="88" height="20" rx="10" fill="var(--ok-bg)"></rect>
                <text x="438" y="90" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--ok-ink)">٣. الجامع</text>
                <text x="438" y="118" text-anchor="middle" font-family="${UI_FONT}" font-size="12.5" font-weight="700" fill="var(--ink)">التطهير</text>
                <text x="438" y="138" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">الشرعي التعبدي</text>
              </g>

              <g class="svg-hot ${visState.qiyasKey === "far" ? "active" : ""}" data-v1qiyas="far" tabindex="0" role="button" aria-label="الركن الثاني الفرع">
                <rect x="522" y="64" width="120" height="96" rx="12" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.8"></rect>
                <rect x="532" y="150" width="100" height="3" rx="1.5" fill="var(--royal)" opacity="0.35"></rect>
                <rect x="538" y="76" width="88" height="20" rx="10" fill="var(--surface-2)"></rect>
                <text x="582" y="90" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--royal)">٢. الفرع</text>
                <text x="582" y="118" text-anchor="middle" font-family="${UI_FONT}" font-size="12.5" font-weight="700" fill="var(--ink)">سائر النجاسات</text>
                <text x="582" y="138" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">والحدث</text>
              </g>

              <g class="svg-hot ${visState.qiyasKey === "asl" ? "active" : ""}" data-v1qiyas="asl" tabindex="0" role="button" aria-label="الركن الأول الأصل">
                <rect x="666" y="64" width="126" height="96" rx="12" fill="var(--surface)" stroke="var(--hadith)" stroke-width="1.8"></rect>
                <rect x="676" y="150" width="106" height="3" rx="1.5" fill="var(--hadith)" opacity="0.35"></rect>
                <rect x="684" y="76" width="90" height="20" rx="10" fill="var(--surface-2)"></rect>
                <text x="729" y="90" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--hadith)">١. الأصل</text>
                <text x="729" y="118" text-anchor="middle" font-family="${UI_FONT}" font-size="12.5" font-weight="700" fill="var(--ink)">دم الحيض</text>
                <text x="729" y="138" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">حديث أسماء</text>
              </g>

              <line x1="26" y1="30" x2="210" y2="30" stroke="var(--line)" stroke-width="1.2"></line>
              <circle cx="26" cy="30" r="3" fill="var(--teal)"></circle>
              <circle cx="42" cy="30" r="3" fill="var(--hadith)"></circle>
              <circle cx="58" cy="30" r="3" fill="var(--royal)"></circle>
              <text x="506" y="201" text-anchor="middle" font-family="${UI_FONT}" font-size="11" fill="var(--ink-soft)">انقر أي ركن لعرض مستنده الفقهي والأصولي</text>
            </svg>
          </div>
          <div class="vis-info" id="v1QiyasInfo" aria-live="polite">
            ${renderInfoCard(d.badge, d.tone, d.title, d.body, d.rule)}
          </div>
        </div>
      </figure>`;
  }

  /* =========================================================================
   * المشهد ٤: ميزان القلتين ومحاكي الخزان التفاعلي بالسلايدر (5L–500L)
   * ========================================================================= */
  const QULLA_HOT = {
    tank_small: { badge: "مسألة ٥", tone: "bad", title: "دون القلتين (راكد أقل من ١٦٠ لتر)", body: "على المعتمد في المذهب ينجس بمجرد ملاقاة النجاسة ولو لم يتغيّر. وفي الرواية الثانية عن أحمد واختيار ابن تيمية: لا ينجس إلا بالتغيّر.", rule: "مفهوم حديث القلتين وحديث ولوغ الكلب." },
    tank_qulla: { badge: "مسألتا ٣ و٦", tone: "ok", title: "حدّ القلتين (١٦٠–٢٧٠ لتراً تقريباً)", body: "تقدّر القلتان بنحو ٥٠٠ رطل عراقي ≈ ٨ إلى ١٣ قارورة سعة ١٩ لتراً على وجه <b>التقريب لا التحديد</b>، فالنقص اليسير لا يضر.", rule: "«إذا بلغ الماء قلتين لم يحمل الخبث»." },
    tank_river: { badge: "مسألة ٣", tone: "ok", title: "الماء الجاري المتجدّد", body: "الأنهار والجداول والسيول لا تنجس بمجرد الملاقاة ما لم يتغيّر أحد أوصافها، لقوة دفعها وتجدّدها.", rule: "الجمع بين حديثي القلتين وبئر بضاعة." },
    tank_change: { badge: "مسألة ٤ · إجماع", tone: "bad", title: "تغيّر اللون أو الطعم أو الريح بالنجاسة", body: "ينجّس الماء بالإجماع سواء كان قليلاً أم كثيراً، راكداً أم جارياً، لأن بقاء الوصف يدل على بقاء عين النجاسة.", rule: "لا يجوز الوضوء ولا إزالة النجاسة به." }
  };

  function computeQullaVerdict(liters, flow, clarity) {
    const jugs = (liters / 19).toFixed(1);
    if (clarity === "changed") {
      return {
        tone: "bad",
        badge: "نجس بالإجماع (م٤)",
        text: `تغيّر أحد أوصاف الماء (اللون أو الطعم أو الريح) بالنجاسة؛ فالحكم نجاسته مطلقاً عند ${formatArNum(liters)} لتر (${flow === "river" ? "جارٍ" : "راكد"}) بالإجماع.`,
        jugs
      };
    }
    if (flow === "river") {
      return {
        tone: "ok",
        badge: "طهور ما لم يتغيّر (م٣)",
        text: `ماء جارٍ متجدّد لم يتغيّر أحد أوصافه بالنجاسة؛ فلا ينجس بمجرد الملاقاة لحديث بئر بضاعة وقوة دفعه.`,
        jugs
      };
    }
    if (liters >= 270) {
      return {
        tone: "ok",
        badge: "طهور يقيناً (فوق القلتين · م٣)",
        text: `بلغ ${formatArNum(liters)} لتراً (≈ ${formatArNum(jugs)} قارورة سعة ١٩ لتر) وهو فوق الحد الأعلى لتقدير القلتين ولم يتغيّر، فلا ينجس بالملاقاة.`,
        jugs
      };
    }
    if (liters >= 160) {
      return {
        tone: "ok",
        badge: "طهور على التقدير (١٦٠–٢٧٠ لتر · م٣ و٦)",
        text: `ضمن نطاق القلتين التقريبي (${formatArNum(liters)} لتر ≈ ${formatArNum(jugs)} قارورة سعة ١٩ لتر) ولم يتغيّر؛ فيُعد كثيراً لا ينجس بمجرد الملاقاة.`,
        jugs
      };
    }
    if (liters >= 152) {
      return {
        tone: "mid",
        badge: "مقارب للقلتين — تقريب لا تحديد (م٦)",
        text: `(${formatArNum(liters)} لتر ≈ ${formatArNum(jugs)} قارورة) — القلتان تحديد تقريبي لا حدي؛ والنقص اليسير جداً لا يُخرجه عن حكم الكثير على الأرجح ما لم يتغيّر.`,
        jugs
      };
    }
    return {
      tone: "bad",
      badge: "قليل راكد — خلاف معتبر (م٥)",
      text: `(${formatArNum(liters)} لتر ≈ ${formatArNum(jugs)} قارورة) دون القلتين وراكد؛ على المذهب ينجس بالملاقاة ولو لم يتغيّر، وفي الرواية الثانية واختيار ابن تيمية: يبقى طهوراً ما لم يتغيّر.`,
      jugs
    };
  }

  function tankGeometry(liters) {
    // الخزان الداخلي: x=262..502 (w=240), y=56..244 (h=188)
    const pct = Math.max(0.05, Math.min(1, liters / 500));
    const fillH = Math.round(pct * 176);
    const waterY = 244 - fillH;
    // خط 160L
    const q160Y = Math.round(244 - (160 / 500) * 176); // ~188
    const q270Y = Math.round(244 - (270 / 500) * 176); // ~149
    return { waterY, q160Y, q270Y, pct };
  }

  function scene4Html() {
    const g = tankGeometry(visState.liters);
    const v = computeQullaVerdict(visState.liters, visState.flow, visState.clarity);
    const waterFill = visState.clarity === "changed" ? "var(--hadith)" : (visState.flow === "river" || visState.liters >= 152 ? "var(--teal)" : "var(--royal)");
    const d = QULLA_HOT[visState.qullaKey] || QULLA_HOT.tank_qulla;
    const activeWave = wavePath(264, g.waterY, 236, 244, visState.flow === "river" ? 5.5 : 3.5);
    const backWave = wavePath(264, g.waterY + 7, 236, 244, 3);
    const riverFlowVis = visState.flow === "river" ? "1" : "0.12";

    return `
      <figure class="v1-visual-card" id="visQullaCard">
        <div class="vis-head">
          <div>
            <span class="vis-kicker">مشهد ومحاكي تفاعلي ٤ · المسائل ٣–٦</span>
            <h3>ميزان القلتين ومحاكي سعة الخزان بالمقادير اللترية المعاصرة</h3>
          </div>
          <span class="vis-hint">حرّك المنزلق وبدّل الجريان والتغيّر</span>
        </div>

        <div class="v1-sim-bar">
          <div class="slider-wrap">
            <label for="v1LiterSlider">سعة الماء: <strong id="v1LiterOut">${formatArNum(visState.liters)} لتر</strong> <span class="muted" id="v1JugOut">(≈ ${formatArNum(v.jugs)} قارورة سعة ١٩ لتر)</span></label>
            <input type="range" id="v1LiterSlider" min="5" max="500" step="5" value="${visState.liters}">
            <div class="preset-row">
              ${[5, 80, 155, 160, 270, 500].map((val) => `<button type="button" class="preset-btn ${visState.liters === val ? "active" : ""}" data-v1preset="${val}">${formatArNum(val)} ل</button>`).join("")}
            </div>
          </div>
          <div class="toggle-group">
            <div class="tog-row" role="group" aria-label="حالة الجريان">
              <button type="button" class="sim-chip ${visState.flow === "still" ? "active" : ""}" data-v1flow="still">ماء راكد</button>
              <button type="button" class="sim-chip ${visState.flow === "river" ? "active" : ""}" data-v1flow="river">ماء جارٍ</button>
            </div>
            <div class="tog-row" role="group" aria-label="حالة التغيّر">
              <button type="button" class="sim-chip ${visState.clarity === "pure" ? "active" : ""}" data-v1clarity="pure">لم يتغيّر وصفه</button>
              <button type="button" class="sim-chip danger ${visState.clarity === "changed" ? "active" : ""}" data-v1clarity="changed">تغيّر بالنجاسة</button>
            </div>
          </div>
        </div>

        <div class="vis-grid">
          <div class="vis-svg-wrap">
            <svg id="v1QullaSvg" viewBox="0 0 820 290" role="img" aria-label="محاكي القلتين وخزان الماء الحي" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="v1TankClip"><rect x="264" y="58" width="236" height="186" rx="14"></rect></clipPath>
                <clipPath id="v1SmallIconClip"><rect x="576" y="132" width="60" height="74" rx="8"></rect></clipPath>
              </defs>

              <rect x="8" y="8" width="804" height="274" rx="14" fill="var(--surface-2)" stroke="var(--line)"></rect>

              <!-- مقياس اللترات المدرّج على يمين الخزان -->
              <line x1="518" y1="68" x2="518" y2="244" stroke="var(--ink-soft)" stroke-width="1.5"></line>
              <line x1="510" y1="68" x2="526" y2="68" stroke="var(--ink-soft)" stroke-width="1.5"></line>
              <line x1="514" y1="86" x2="522" y2="86" stroke="var(--line)" stroke-width="1.2"></line>
              <line x1="513" y1="103" x2="523" y2="103" stroke="var(--ink-soft)" stroke-width="1.2"></line>
              <line x1="514" y1="121" x2="522" y2="121" stroke="var(--line)" stroke-width="1.2"></line>
              <line x1="513" y1="138" x2="523" y2="138" stroke="var(--ink-soft)" stroke-width="1.2"></line>
              <line x1="514" y1="173" x2="522" y2="173" stroke="var(--line)" stroke-width="1.2"></line>
              <line x1="513" y1="209" x2="523" y2="209" stroke="var(--ink-soft)" stroke-width="1.2"></line>
              <line x1="514" y1="226" x2="522" y2="226" stroke="var(--line)" stroke-width="1.2"></line>
              <text x="532" y="72" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">٥٠٠ ل</text>
              <text x="532" y="107" font-family="${UI_FONT}" font-size="9.5" fill="var(--ink-soft)">٤٠٠ ل</text>
              <line x1="510" y1="${g.q270Y}" x2="526" y2="${g.q270Y}" stroke="var(--teal)" stroke-width="1.6"></line>
              <text x="532" y="${g.q270Y + 4}" font-family="${UI_FONT}" font-size="10" fill="var(--teal)">٢٧٠ ل</text>
              <line x1="510" y1="${g.q160Y}" x2="526" y2="${g.q160Y}" stroke="var(--royal)" stroke-width="2"></line>
              <text x="532" y="${g.q160Y + 4}" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--royal)">١٦٠ ل (قلتان)</text>
              <line x1="510" y1="244" x2="526" y2="244" stroke="var(--ink-soft)" stroke-width="1.5"></line>
              <text x="532" y="248" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">٠ ل</text>
              <!-- مؤشرات الأوصاف الثلاثة (لون · طعم · ريح) -->
              <rect x="262" y="254" width="240" height="20" rx="10" fill="var(--surface)" stroke="var(--line)"></rect>
              <circle cx="294" cy="264" r="4" fill="var(--royal)"></circle>
              <text x="318" y="268" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="600" fill="var(--ink-soft)">اللون</text>
              <circle cx="360" cy="264" r="4" fill="var(--teal)"></circle>
              <text x="385" y="268" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="600" fill="var(--ink-soft)">الطعم</text>
              <circle cx="428" cy="264" r="4" fill="var(--hadith)"></circle>
              <text x="454" y="268" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="600" fill="var(--ink-soft)">الريح</text>
              <!-- أيقونات قوارير مرجعية 19L -->
              <rect x="652" y="40" width="144" height="44" rx="10" fill="var(--surface)" stroke="var(--line)"></rect>
              <rect x="666" y="52" width="14" height="20" rx="3" fill="var(--teal)" opacity="0.65"></rect>
              <rect x="684" y="52" width="14" height="20" rx="3" fill="var(--teal)" opacity="0.65"></rect>
              <rect x="702" y="52" width="14" height="20" rx="3" fill="var(--teal)" opacity="0.65"></rect>
              <text x="756" y="60" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--brand)">٨–١٣ قارورة</text>
              <text x="756" y="74" text-anchor="middle" font-family="${UI_FONT}" font-size="9.5" fill="var(--ink-soft)">سعة ١٩ ل</text>

              <!-- الخزان الرئيسي الحي -->
              <rect x="262" y="56" width="240" height="190" rx="15" fill="var(--surface)" stroke="var(--brand)" stroke-width="2.2"></rect>
              <!-- نطاق القلتين التقريبي -->
              <rect x="266" y="${g.q270Y}" width="232" height="${g.q160Y - g.q270Y}" fill="var(--ok-bg)" opacity="0.55"></rect>

              <g clip-path="url(#v1TankClip)">
                <g class="wave" id="v1TankWaveGroup">
                  <path id="v1TankWaveMain" d="${activeWave}" fill="${waterFill}" opacity="0.78"></path>
                  <path id="v1TankWaveBack" d="${backWave}" fill="var(--brand)" opacity="0.16"></path>
                </g>
                <!-- خطوط الجريان المتحركة -->
                <g id="v1RiverStreams" opacity="${riverFlowVis}">
                  <line class="flow" x1="276" y1="205" x2="486" y2="205" stroke="#fff" stroke-width="2.2" stroke-linecap="round"></line>
                  <line class="flow" x1="290" y1="224" x2="474" y2="224" stroke="#fff" stroke-width="1.8" stroke-linecap="round" style="animation-delay:.4s"></line>
                </g>
              </g>

              <!-- خط حد القلتين -->
              <line x1="262" y1="${g.q160Y}" x2="502" y2="${g.q160Y}" stroke="var(--royal)" stroke-width="1.8" stroke-dasharray="6 4"></line>
              <rect x="308" y="24" width="148" height="24" rx="12" fill="var(--surface)" stroke="var(--line)"></rect>
              <text id="v1TankTitle" x="382" y="40" text-anchor="middle" font-family="${UI_FONT}" font-size="11.5" font-weight="700" fill="var(--brand)">الخزان الحي (${formatArNum(visState.liters)} لتر)</text>

              <!-- شارة الحالة فوق الماء -->
              <rect x="314" y="72" width="136" height="24" rx="12" fill="var(--surface)" stroke="var(--line)" opacity="0.95"></rect>
              <text id="v1TankStateLbl" x="382" y="88" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--brand)">${visState.clarity === "changed" ? "متغيّر بالنجاسة" : (visState.flow === "river" ? "جارٍ متجدّد" : "راكد غير متغيّر")}</text>

              <!-- علامات القواعد الأربع حول الخزان -->
              <g class="svg-hot ${visState.qullaKey === "tank_qulla" ? "active" : ""}" data-v1qulla="tank_qulla" tabindex="0" role="button" aria-label="القلتان">
                <rect x="26" y="40" width="204" height="58" rx="11" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.6"></rect>
                <circle cx="52" cy="69" r="14" fill="var(--ok-bg)"></circle>
                <path d="M46 69 l4 4 8 -9" fill="none" stroke="var(--ok-ink)" stroke-width="2" stroke-linecap="round"></path>
                <text x="148" y="64" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">١٦٠–٢٧٠ ل (م٣، م٦)</text>
                <text x="148" y="82" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">تقريب لا تحديد</text>
              </g>

              <g class="svg-hot ${visState.qullaKey === "tank_river" ? "active" : ""}" data-v1qulla="tank_river" tabindex="0" role="button" aria-label="الماء الجاري">
                <rect x="26" y="114" width="204" height="58" rx="11" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.6"></rect>
                <path class="flow" d="M38 143 H66" fill="none" stroke="var(--royal)" stroke-width="2.5" stroke-linecap="round"></path>
                <polygon points="36,143 44,138 44,148" fill="var(--royal)"></polygon>
                <text x="148" y="138" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">الماء الجاري (م٣)</text>
                <text x="148" y="156" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">لا ينجس ما لم يتغيّر</text>
              </g>

              <g class="svg-hot ${visState.qullaKey === "tank_change" ? "active" : ""}" data-v1qulla="tank_change" tabindex="0" role="button" aria-label="تغير الأوصاف">
                <rect x="26" y="188" width="204" height="58" rx="11" fill="var(--surface)" stroke="var(--hadith)" stroke-width="1.6"></rect>
                <circle cx="52" cy="217" r="14" fill="var(--bad-bg)"></circle>
                <text x="52" y="222" text-anchor="middle" font-family="${UI_FONT}" font-size="13" font-weight="700" fill="var(--bad-ink)">!</text>
                <text x="148" y="212" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">التغيّر بالنجاسة (م٤)</text>
                <text x="148" y="230" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">لون · طعم · ريح (إجماع)</text>
              </g>

              <!-- أيقونة إناء قليل راكد -->
              <g class="svg-hot ${visState.qullaKey === "tank_small" ? "active" : ""}" data-v1qulla="tank_small" tabindex="0" role="button" aria-label="ماء قليل راكد">
                <rect x="652" y="96" width="144" height="150" rx="12" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.5"></rect>
                <rect x="574" y="130" width="64" height="78" rx="9" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="1.5"></rect>
                <g clip-path="url(#v1SmallIconClip)">
                  <g class="wave"><path d="${wavePath(576, 174, 60, 206, 2.5)}" fill="var(--royal)" opacity="0.65"></path></g>
                </g>
                <text x="606" y="122" text-anchor="middle" font-family="${UI_FONT}" font-size="9.5" font-weight="700" fill="var(--ink-soft)">قليل ٥ ل</text>
                <text x="724" y="130" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">دون القلتين</text>
                <text x="724" y="150" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">المذهب: ينجس</text>
                <text x="724" y="168" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">بالملاقاة (م٥)</text>
                <rect x="668" y="184" width="112" height="44" rx="8" fill="var(--surface-2)"></rect>
                <text x="724" y="203" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="var(--teal)">الرواية الثانية:</text>
                <text x="724" y="219" text-anchor="middle" font-family="${UI_FONT}" font-size="10" fill="var(--ink-soft)">بالتغيّر فقط</text>
              </g>

              <!-- قارورة 19L المرجعية -->
              <rect x="582" y="216" width="48" height="28" rx="5" fill="var(--surface)" stroke="var(--line)"></rect>
              <text x="606" y="234" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="var(--ink-soft)">١٩ ل</text>
            </svg>
          </div>
          <div class="vis-info" id="v1QullaInfo" aria-live="polite">
            ${renderInfoCard(d.badge, d.tone, d.title, d.body, d.rule)}
          </div>
        </div>

        <div class="v1-verdict-banner tone-${v.tone}" id="v1QullaVerdict">
          <strong>${esc(v.badge)}:</strong> ${esc(v.text)}
        </div>
      </figure>`;
  }

  /* =========================================================================
   * المشهد ٥: سوالب الطهورية (م٧) — ٤ أوعية + مختبر المزج التفاعلي
   * ========================================================================= */
  const SALB_HOT = {
    tabkh: { badge: "طاهر غير مطهّر · إجماع", tone: "bad", title: "١. الطبخ بغير الطهور", body: "كالشاي والمرق والقهوة واليانسون المغلي؛ يُسلب الماء طهوريته إجماعاً لزوال اسم الماء المطلق وصيرورته اسماً آخر.", rule: "يباح شربه والانتفاع به ولا يرفع حدثاً ولا يزيل نجساً." },
    ghalaba: { badge: "طاهر غير مطهّر", tone: "bad", title: "٢. المخالطة الغالبة على الاسم", body: "كالحبر والصبغ والعصير المركز إذا غلب على اسم الماء فأخرجه عن الإطلاق. أما القليل كالكلور اليسير للتعقيم فلا يضر.", rule: "المناط الفقهي: بقاء إطلاق اسم الماء المطلق." },
    mustamal: { badge: "خلاف فقهي معتبر", tone: "mid", title: "٣. الماء المستعمل في رفع الحدث", body: "المعتمد في المذهب: طاهر غير مطهّر (للقليل المتقاطر من أعضاء المتوضئ). وفي الرواية الثانية عن أحمد: يبقى طهوراً كالمستعمل في التبرّد.", rule: "المستعمل للتنظف أو التبرّد طهور اتفاقاً." },
    treated: { badge: "طهور مطلق", tone: "ok", title: "٤. المياه المحلاة والمعالجة ثلاثياً", body: "إذا أُزيلت الشوائب والأوصاف تماماً بالتناضح العكسي أو المعالجة الثلاثية المتطورة وعاد اسم الماء المطلق، عادت طهوراً.", rule: "بقرار المجامع الفقهية وهيئة كبار العلماء." }
  };

  const MIXER_OPTIONS = {
    pure: { lbl: "صافي (بلا إضافة)", nameKept: "نعم — ماء مطلق", color: "var(--teal)", tone: "ok", badge: "طهور", desc: "باقٍ على أصل خلقته؛ يرفع الحدث ويزيل النجاسة." },
    chlorine: { lbl: "+ كلور تعقيم يسير", nameKept: "نعم — ما زال يُسمى ماءً", color: "var(--teal)", tone: "ok", badge: "طهور", desc: "التغيّر اليسير الذي لا يغلب على اسم الماء لا يسلب الطهورية." },
    tea: { lbl: "+ طبخ بشاي أو مرق", nameKept: "لا — صار اسمه شاياً أو مرقاً", color: "var(--hadith)", tone: "bad", badge: "طاهر غير مطهّر (إجماع)", desc: "سُلب اسم الماء المطلق بالطبخ، فلا يصح الوضوء ولا الغسل به." },
    ink: { lbl: "+ حبر أو صبغ غالب", nameKept: "لا — صار اسمه حبراً/صبغاً", color: "var(--brand)", tone: "bad", badge: "طاهر غير مطهّر", desc: "غلب الطاهر على اسم الماء وأخرجه عن الإطلاق (مسألة ٧)." },
    used: { lbl: "مستعمل في رفع حدث", nameKept: "خلاف في الاستعمال القليل", color: "var(--royal)", tone: "mid", badge: "المذهب: غير مطهّر · رواية: طهور", desc: "على المذهب يُمنع الوضوء به ثانياً، وفي الرواية الثانية يبقى طهوراً." },
    ro: { lbl: "بعد معالجة ثلاثية/تحلية", nameKept: "نعم — عاد ماءً مطلقاً", color: "var(--teal)", tone: "ok", badge: "طهور", desc: "تعود الطهورية بزوال أوصاف التغيّر وعودة إطلاق اسم الماء." }
  };

  function scene5Html() {
    const d = SALB_HOT[visState.salbKey] || SALB_HOT.tabkh;
    const mx = MIXER_OPTIONS[visState.mixerKey] || MIXER_OPTIONS.pure;
    return `
      <figure class="v1-visual-card" id="visSalbCard">
        <div class="vis-head">
          <div>
            <span class="vis-kicker">مشهد ومختبر تفاعلي ٥ · مسألة ٧</span>
            <h3>سوالب الطهورية (٤ أوعية) ومعمل المزج التطبيقي</h3>
          </div>
          <span class="vis-hint">انقر أي وعاء أو جرّب إضافة مادة</span>
        </div>

        <div class="vis-grid">
          <div class="vis-svg-wrap">
            <svg id="v1SalbSvg" viewBox="0 0 820 264" role="img" aria-label="الأوعية الأربعة لسوالب الطهورية" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="v1Salb1Clip"><rect x="632" y="72" width="150" height="114" rx="12"></rect></clipPath>
                <clipPath id="v1Salb2Clip"><rect x="434" y="72" width="150" height="114" rx="12"></rect></clipPath>
                <clipPath id="v1Salb3Clip"><rect x="236" y="72" width="150" height="114" rx="12"></rect></clipPath>
                <clipPath id="v1Salb4Clip"><rect x="38" y="72" width="150" height="114" rx="12"></rect></clipPath>
              </defs>

              <rect x="8" y="8" width="804" height="248" rx="14" fill="var(--surface-2)" stroke="var(--line)"></rect>
              <text x="410" y="34" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">قارن الأوعية الأربعة: متى يسقط حكم الطهورية ومتى يبقى؟</text>

              <!-- ١. الطبخ (يمين) -->
              <g class="svg-hot ${visState.salbKey === "tabkh" ? "active" : ""}" data-v1salb="tabkh" tabindex="0" role="button" aria-label="الطبخ بغير الطهور">
                <rect x="622" y="54" width="170" height="184" rx="14" fill="var(--surface)" stroke="var(--hadith)" stroke-width="1.8"></rect>
                <!-- بخار متحرك -->
                <path class="flow" d="M680 66 Q674 56 680 48" fill="none" stroke="var(--hadith)" stroke-width="1.8" stroke-linecap="round"></path>
                <path class="flow" d="M707 66 Q701 56 707 48" fill="none" stroke="var(--hadith)" stroke-width="1.8" stroke-linecap="round" style="animation-delay:.3s"></path>
                <path class="flow" d="M734 66 Q728 56 734 48" fill="none" stroke="var(--hadith)" stroke-width="1.8" stroke-linecap="round" style="animation-delay:.6s"></path>
                <line x1="654" y1="192" x2="760" y2="192" stroke="var(--hadith)" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 4"></line>
                <rect x="630" y="70" width="154" height="118" rx="13" fill="var(--surface-2)" stroke="var(--line)"></rect>
                <g clip-path="url(#v1Salb1Clip)">
                  <g class="wave"><path d="${wavePath(632, 118, 150, 186, 4)}" fill="var(--hadith)" opacity="0.72"></path></g>
                  <circle cx="678" cy="158" r="3.5" fill="#fff" opacity="0.4"></circle>
                  <circle cx="716" cy="146" r="4" fill="#fff" opacity="0.35"></circle>
                  <circle cx="744" cy="164" r="2.8" fill="#fff" opacity="0.4"></circle>
                </g>
                <rect x="646" y="196" width="122" height="22" rx="11" fill="var(--bad-bg)"></rect>
                <text x="707" y="211" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--bad-ink)">١. مطبوخ (شاي/مرق)</text>
                <text x="707" y="232" text-anchor="middle" font-family="${UI_FONT}" font-size="10" fill="var(--ink-soft)">غير مطهّر (إجماع)</text>
              </g>

              <!-- ٢. المخالطة الغالبة -->
              <g class="svg-hot ${visState.salbKey === "ghalaba" ? "active" : ""}" data-v1salb="ghalaba" tabindex="0" role="button" aria-label="المخالطة الغالبة">
                <rect x="424" y="54" width="170" height="184" rx="14" fill="var(--surface)" stroke="var(--brand)" stroke-width="1.8"></rect>
                <line x1="470" y1="62" x2="548" y2="62" stroke="var(--brand)" stroke-width="2.2" stroke-linecap="round"></line>
                <rect x="432" y="70" width="154" height="118" rx="13" fill="var(--surface-2)" stroke="var(--line)"></rect>
                <g clip-path="url(#v1Salb2Clip)">
                  <g class="wave"><path d="${wavePath(434, 114, 150, 186, 4)}" fill="var(--brand)" opacity="0.78"></path></g>
                  <circle cx="480" cy="146" r="5" fill="#fff" opacity="0.35"></circle>
                  <circle cx="534" cy="158" r="7" fill="#fff" opacity="0.28"></circle>
                  <circle cx="508" cy="136" r="3.5" fill="#fff" opacity="0.32"></circle>
                  <circle cx="462" cy="166" r="4" fill="#fff" opacity="0.26"></circle>
                </g>
                <rect x="448" y="196" width="122" height="22" rx="11" fill="var(--bad-bg)"></rect>
                <text x="509" y="211" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--bad-ink)">٢. حبر / صبغ غالب</text>
                <text x="509" y="232" text-anchor="middle" font-family="${UI_FONT}" font-size="10" fill="var(--ink-soft)">زال اسم الماء</text>
              </g>

              <!-- ٣. المستعمل -->
              <g class="svg-hot ${visState.salbKey === "mustamal" ? "active" : ""}" data-v1salb="mustamal" tabindex="0" role="button" aria-label="الماء المستعمل">
                <rect x="226" y="54" width="170" height="184" rx="14" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.8"></rect>
                <circle class="rain" cx="294" cy="68" r="3" fill="var(--royal)"></circle>
                <circle class="rain" cx="311" cy="62" r="2.6" fill="var(--teal)" style="animation-delay:.3s"></circle>
                <circle class="rain" cx="326" cy="72" r="2.8" fill="var(--royal)" style="animation-delay:.6s"></circle>
                <rect x="234" y="70" width="154" height="118" rx="13" fill="var(--surface-2)" stroke="var(--line)"></rect>
                <g clip-path="url(#v1Salb3Clip)">
                  <g class="wave"><path d="${wavePath(236, 134, 150, 186, 3.5)}" fill="var(--royal)" opacity="0.62"></path></g>
                  <line x1="252" y1="154" x2="366" y2="154" stroke="#fff" stroke-width="1.4" opacity="0.35" stroke-dasharray="5 5"></line>
                  <line x1="266" y1="170" x2="352" y2="170" stroke="#fff" stroke-width="1.2" opacity="0.3" stroke-dasharray="4 4"></line>
                </g>
                <rect x="248" y="196" width="126" height="22" rx="11" fill="var(--surface-2)" stroke="var(--royal)"></rect>
                <text x="311" y="211" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--royal)">٣. مستعمل في حدث</text>
                <text x="311" y="232" text-anchor="middle" font-family="${UI_FONT}" font-size="10" fill="var(--ink-soft)">خلاف (روايتان)</text>
              </g>

              <!-- ٤. المحلاة والمعالجة ثلاثياً (يسار) -->
              <g class="svg-hot ${visState.salbKey === "treated" ? "active" : ""}" data-v1salb="treated" tabindex="0" role="button" aria-label="المياه المحلاة والمعالجة">
                <rect x="28" y="54" width="170" height="184" rx="14" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.8"></rect>
                <line x1="74" y1="62" x2="152" y2="62" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round"></line>
                <rect x="36" y="70" width="154" height="118" rx="13" fill="var(--surface-2)" stroke="var(--line)"></rect>
                <g clip-path="url(#v1Salb4Clip)">
                  <g class="wave"><path d="${wavePath(38, 108, 150, 186, 4.5)}" fill="var(--teal)" opacity="0.72"></path></g>
                  <line x1="82" y1="78" x2="82" y2="178" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"></line>
                  <line x1="113" y1="78" x2="113" y2="178" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"></line>
                  <line x1="144" y1="78" x2="144" y2="178" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"></line>
                  <circle cx="62" cy="146" r="3" fill="#fff" opacity="0.5"></circle>
                  <circle cx="164" cy="156" r="3" fill="#fff" opacity="0.45"></circle>
                </g>
                <rect x="52" y="196" width="122" height="22" rx="11" fill="var(--ok-bg)"></rect>
                <text x="113" y="211" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" font-weight="700" fill="var(--ok-ink)">٤. معالجة / تحلية</text>
                <text x="113" y="232" text-anchor="middle" font-family="${UI_FONT}" font-size="10" fill="var(--ink-soft)">تعود طهوراً</text>
              </g>
            </svg>
          </div>
          <div class="vis-info" id="v1SalbInfo" aria-live="polite">
            ${renderInfoCard(d.badge, d.tone, d.title, d.body, d.rule)}
          </div>
        </div>

        <!-- معمل المزج التفاعلي -->
        <div class="v1-mixer-box">
          <div class="mixer-head"><strong>معمل المزج السريع (اختر مادة مضافة إلى الماء المطلق):</strong></div>
          <div class="preset-row">
            ${Object.entries(MIXER_OPTIONS).map(([k, o]) => `<button type="button" class="preset-btn ${visState.mixerKey === k ? "active" : ""}" data-v1mix="${k}">${esc(o.lbl)}</button>`).join("")}
          </div>
          <div class="mixer-result tone-${mx.tone}" id="v1MixerResult">
            <span class="mixer-swatch" style="background:${mx.color}" aria-hidden="true"></span>
            <div class="mixer-copy">
              <div><strong>${esc(mx.badge)}</strong> · <span class="muted">بقاء اسم الماء: ${esc(mx.nameKept)}</span></div>
              <div>${esc(mx.desc)}</div>
            </div>
          </div>
        </div>
      </figure>`;
  }

  /* =========================================================================
   * المشهد ٦: مصفوفة الشك والاشتباه (م٨–م١٢) + حاسبة الثياب (N + 1)
   * ========================================================================= */
  const DOUBT_DATA = {
    m8: {
      badge: "م٨ · اليقين", tone: "ok", title: "الشك في طهارة ماء أو ثوب",
      madhhab: "من تيقّن الطهارة ثم شكّ في النجاسة (أو العكس) بنى على اليقين السابق ولم يلتفت للشك.",
      usul: "القاعدة الكبرى: «اليقين لا يزول بالشك»؛ لقطع الوسواس وحفظ استقرار العبادة."
    },
    m9: {
      badge: "م٩ · الغسل اليقيني", tone: "mid", title: "خفاء موضع النجاسة في الثوب",
      madhhab: "يغسل ما يتيقّن به زوال النجاسة (إن خفيت بأحد الكمّين غسلهما معاً، وإن عمّت الثوب غسله كله).",
      usul: "قاعدة: «ما لا يتم الواجب إلا به فهو واجب»؛ لأن أصل النجاسة متيقّن فلا يزول إلا بيقين."
    },
    m10: {
      badge: "م١٠ · التيمم", tone: "bad", title: "اشتباه إناء طهور بإناء نجس",
      madhhab: "يتركهما جميعاً ويتيمم على المعتمد في العدة درءاً للتلوّث بالنجس.",
      usul: "اختار الشافعية وابن تيمية جواز التحرّي بالقرائن والعمل بغالب الظن عند عدم وجود غيرهما."
    },
    m11: {
      badge: "م١١ · وضوءان", tone: "ok", title: "اشتباه طهور بطاهر غير مطهّر",
      madhhab: "يتوضأ من كل إناء منهما وضوءاً واحداً ويصلي صلاةً واحدة بلا تيمم.",
      usul: "الفرق عن م١٠: كلا الإناءين طاهر لا يُنجّس البدن؛ فتتحقق الطهارة بيقين دون مفسدة."
    },
    m12: {
      badge: "م١٢ · N + 1", tone: "mid", title: "اشتباه الثياب الطاهرة بالنجسة",
      madhhab: "يصلي بعدد الثياب النجسة + ١ في أثواب مختلفة لتحصيل صلاة واحدة طاهرة بيقين.",
      usul: "قيس على م١١ لإمكان تحصيل اليقين؛ وعند ابن تيمية يتحرّى ويصلي صلاةً واحدة."
    }
  };

  function renderGarmentsRack(cleanCount, impureCount) {
    const total = cleanCount + impureCount;
    const needed = impureCount + 1;
    const items = [];
    for (let i = 1; i <= total; i++) {
      const isChecked = i <= needed;
      items.push(`
        <div class="garment-chip ${isChecked ? "is-prayed" : ""}" title="ثوب رقم ${formatArNum(i)}">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <path d="M13 5 Q18 9 23 5 L28 8 L33 16 L29 19 L25 14 L25 31 H11 V14 L7 19 L3 16 L8 8 Z" fill="var(--surface)" stroke="${isChecked ? "var(--royal)" : "var(--line)"}" stroke-width="2" stroke-linejoin="round"></path>
          </svg>
          <span>ثوب ${formatArNum(i)}</span>
          ${isChecked ? `<b>صلاة ${formatArNum(i)}</b>` : `<b class="muted">لا يلزم</b>`}
        </div>`);
    }
    return items.join("");
  }

  function scene6Html() {
    const d = DOUBT_DATA[visState.doubtKey] || DOUBT_DATA.m12;
    const bodyText = visState.doubtView === "madhhab" ? d.madhhab : d.usul;
    const clean = visState.cleanCount;
    const impure = visState.impureCount;
    const total = clean + impure;
    const needed = impure + 1;

    return `
      <figure class="v1-visual-card" id="visDoubtCard">
        <div class="vis-head">
          <div>
            <span class="vis-kicker">مشهد وحاسبة تفاعلية ٦ · المسائل ٨–١٢</span>
            <h3>مصفوفة القرار في الشك والاشتباه وحاسبة الثياب (N + 1)</h3>
          </div>
          <div class="tog-row" role="group" aria-label="عدسة عرض المسألة">
            <button type="button" class="sim-chip ${visState.doubtView === "madhhab" ? "active" : ""}" data-v1dview="madhhab">المذهب (العدة)</button>
            <button type="button" class="sim-chip ${visState.doubtView === "usul" ? "active" : ""}" data-v1dview="usul">التعليل والخلاف</button>
          </div>
        </div>

        <div class="vis-grid">
          <div class="vis-svg-wrap">
            <svg id="v1DoubtSvg" viewBox="0 0 820 262" role="img" aria-label="مصفوفة قرار المسائل 8 إلى 12" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="v1M10a"><rect x="348" y="102" width="38" height="48" rx="6"></rect></clipPath>
                <clipPath id="v1M10b"><rect x="398" y="102" width="38" height="48" rx="6"></rect></clipPath>
                <clipPath id="v1M11a"><rect x="192" y="102" width="38" height="48" rx="6"></rect></clipPath>
                <clipPath id="v1M11b"><rect x="242" y="102" width="38" height="48" rx="6"></rect></clipPath>
              </defs>

              <rect x="8" y="8" width="804" height="246" rx="14" fill="var(--surface-2)" stroke="var(--line)"></rect>
              <line class="flow" x1="104" y1="54" x2="716" y2="54" stroke="var(--line)" stroke-width="2"></line>

              <!-- م٨ -->
              <g class="svg-hot ${visState.doubtKey === "m8" ? "active" : ""}" data-v1doubt="m8" tabindex="0" role="button" aria-label="المسألة 8">
                <rect x="652" y="34" width="140" height="198" rx="12" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.8"></rect>
                <rect x="676" y="48" width="92" height="22" rx="11" fill="var(--ok-bg)"></rect>
                <text x="722" y="63" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--ok-ink)">مسألة ٨</text>
                <line x1="722" y1="98" x2="722" y2="146" stroke="var(--brand)" stroke-width="2.2"></line>
                <line x1="690" y1="106" x2="754" y2="96" stroke="var(--brand)" stroke-width="2.2"></line>
                <circle cx="722" cy="96" r="4" fill="var(--teal)"></circle>
                <path d="M684 128 Q694 136 704 128 Z" fill="var(--line)"></path>
                <path d="M740 118 Q750 126 760 118 Z" fill="var(--teal)"></path>
                <rect x="706" y="146" width="32" height="5" rx="2.5" fill="var(--brand)"></rect>
                <text x="722" y="176" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">الشك الطارئ</text>
                <text x="722" y="196" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">يبنى على اليقين</text>
                <text x="722" y="216" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="var(--teal)">الأصل الطهارة</text>
              </g>

              <!-- م٩ -->
              <g class="svg-hot ${visState.doubtKey === "m9" ? "active" : ""}" data-v1doubt="m9" tabindex="0" role="button" aria-label="المسألة 9">
                <rect x="494" y="34" width="140" height="198" rx="12" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.8"></rect>
                <rect x="518" y="48" width="92" height="22" rx="11" fill="var(--surface-2)"></rect>
                <text x="564" y="63" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--royal)">مسألة ٩</text>
                <path d="M554 90 Q564 96 574 90 L584 95 L594 114 L586 119 L579 110 L579 144 H549 V110 L542 119 L534 114 L544 95 Z" fill="var(--surface-2)" stroke="var(--brand)" stroke-width="1.8" stroke-linejoin="round"></path>
                <circle cx="586" cy="112" r="8" fill="var(--ok-bg)" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="2 2"></circle>
                <circle cx="542" cy="112" r="8" fill="var(--ok-bg)" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="2 2"></circle>
                <text x="564" y="176" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">خفاء الموضع</text>
                <text x="564" y="196" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">غسل الكل المحتمل</text>
                <text x="564" y="216" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="var(--royal)">تحصيل اليقين</text>
              </g>

              <!-- م١٠ -->
              <g class="svg-hot ${visState.doubtKey === "m10" ? "active" : ""}" data-v1doubt="m10" tabindex="0" role="button" aria-label="المسألة 10">
                <rect x="330" y="34" width="146" height="198" rx="12" fill="var(--surface)" stroke="var(--hadith)" stroke-width="1.8"></rect>
                <rect x="357" y="48" width="92" height="22" rx="11" fill="var(--bad-bg)"></rect>
                <text x="403" y="63" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--bad-ink)">مسألة ١٠</text>
                <rect x="346" y="100" width="42" height="52" rx="7" fill="var(--surface-2)" stroke="var(--teal)" stroke-width="1.5"></rect>
                <g clip-path="url(#v1M10a)"><g class="wave"><path d="${wavePath(348, 122, 38, 150, 2)}" fill="var(--teal)" opacity="0.72"></path></g></g>
                <rect x="396" y="100" width="42" height="52" rx="7" fill="var(--surface-2)" stroke="var(--hadith)" stroke-width="1.5"></rect>
                <g clip-path="url(#v1M10b)"><g class="wave"><path d="${wavePath(398, 122, 38, 150, 2)}" fill="var(--hadith)" opacity="0.72"></path></g></g>
                <text x="403" y="176" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">طهور × نجس</text>
                <text x="403" y="196" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">يتركهما ويتيمم</text>
                <text x="403" y="216" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="var(--bad-ink)">المذهب: بلا تحرٍّ</text>
              </g>

              <!-- م١١ -->
              <g class="svg-hot ${visState.doubtKey === "m11" ? "active" : ""}" data-v1doubt="m11" tabindex="0" role="button" aria-label="المسألة 11">
                <rect x="172" y="34" width="142" height="198" rx="12" fill="var(--surface)" stroke="var(--teal)" stroke-width="1.8"></rect>
                <rect x="197" y="48" width="92" height="22" rx="11" fill="var(--ok-bg)"></rect>
                <text x="243" y="63" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--ok-ink)">مسألة ١١</text>
                <rect x="190" y="100" width="42" height="52" rx="7" fill="var(--surface-2)" stroke="var(--teal)" stroke-width="1.5"></rect>
                <g clip-path="url(#v1M11a)"><g class="wave"><path d="${wavePath(192, 122, 38, 150, 2)}" fill="var(--teal)" opacity="0.72"></path></g></g>
                <rect x="240" y="100" width="42" height="52" rx="7" fill="var(--surface-2)" stroke="var(--royal)" stroke-width="1.5"></rect>
                <g clip-path="url(#v1M11b)"><g class="wave"><path d="${wavePath(242, 122, 38, 150, 2)}" fill="var(--royal)" opacity="0.58"></path></g></g>
                <text x="243" y="176" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">طهور × طاهر</text>
                <text x="243" y="196" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">يتوضأ منهما معاً</text>
                <text x="243" y="216" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="var(--ok-ink)">صلاة واحدة</text>
              </g>

              <!-- م١٢ -->
              <g class="svg-hot ${visState.doubtKey === "m12" ? "active" : ""}" data-v1doubt="m12" tabindex="0" role="button" aria-label="المسألة 12">
                <rect x="22" y="34" width="134" height="198" rx="12" fill="var(--surface)" stroke="var(--royal)" stroke-width="1.8"></rect>
                <rect x="43" y="48" width="92" height="22" rx="11" fill="var(--surface-2)"></rect>
                <text x="89" y="63" text-anchor="middle" font-family="${UI_FONT}" font-size="11" font-weight="700" fill="var(--royal)">مسألة ١٢</text>
                <line x1="38" y1="92" x2="140" y2="92" stroke="var(--brand)" stroke-width="2" stroke-linecap="round"></line>
                <rect x="44" y="100" width="22" height="34" rx="4" fill="var(--ok-bg)" stroke="var(--teal)"></rect>
                <rect x="78" y="100" width="22" height="34" rx="4" fill="var(--bad-bg)" stroke="var(--hadith)"></rect>
                <rect x="112" y="100" width="22" height="34" rx="4" fill="var(--surface-2)" stroke="var(--royal)"></rect>
                <rect x="48" y="142" width="82" height="20" rx="10" fill="var(--royal)"></rect>
                <text x="89" y="156" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="#fff">N + 1</text>
                <text x="89" y="182" text-anchor="middle" font-family="${UI_FONT}" font-size="12" font-weight="700" fill="var(--brand)">اشتباه الثياب</text>
                <text x="89" y="200" text-anchor="middle" font-family="${UI_FONT}" font-size="10.5" fill="var(--ink-soft)">النجس + ١ صلاة</text>
                <text x="89" y="218" text-anchor="middle" font-family="${UI_FONT}" font-size="10" font-weight="700" fill="var(--royal)">قيس على م١١</text>
              </g>
            </svg>
          </div>
          <div class="vis-info" id="v1DoubtInfo" aria-live="polite">
            ${renderInfoCard(d.badge, d.tone, d.title, esc(bodyText), visState.doubtView === "madhhab" ? "اضغط «التعليل والخلاف» لبيان القاعدة الأصولية والرأي المقارن." : "معتمد العدة شرح العمدة يقدّم تحصيل اليقين.")}
          </div>
        </div>

        <!-- حاسبة الثياب التفاعلية (N + 1) -->
        <div class="v1-calc-box">
          <div class="calc-head">
            <strong>حاسبة اشتباه الثياب التفاعلية (المسألة ١٢: قاعدة النجس + ١)</strong>
            <span class="calc-formula" id="v1CalcSummary">${formatArNum(impure)} نجس + ${formatArNum(clean)} طاهر = ${formatArNum(total)} ثياب ← <b>${formatArNum(needed)} صلوات</b></span>
          </div>
          <div class="calc-controls">
            <label class="stepper-lbl">الثياب النجسة (N):
              <span class="stepper">
                <button type="button" data-v1step="impure" data-delta="-1" aria-label="إنقاص النجس">−</button>
                <output id="v1ImpureOut">${formatArNum(impure)}</output>
                <button type="button" data-v1step="impure" data-delta="1" aria-label="زيادة النجس">+</button>
              </span>
            </label>
            <label class="stepper-lbl">الثياب الطاهرة:
              <span class="stepper">
                <button type="button" data-v1step="clean" data-delta="-1" aria-label="إنقاص الطاهر">−</button>
                <output id="v1CleanOut">${formatArNum(clean)}</output>
                <button type="button" data-v1step="clean" data-delta="1" aria-label="زيادة الطاهر">+</button>
              </span>
            </label>
          </div>
          <div class="garment-rack" id="v1GarmentRack">${renderGarmentsRack(clean, impure)}</div>
          <p class="calc-proof" id="v1CalcProof"><b>برهان أسوأ احتمال:</b> لو فُرض أن الصلوات الـ (${formatArNum(impure)}) الأولى كانت في الثياب النجسة جميعاً، فإن الصلاة رقم (<b>${formatArNum(needed)}</b>) تقع في ثوب طاهر يقيناً فتبرأ الذمة. (وعلى قول ابن تيمية: يتحرّى ويصلي صلاةً واحدة).</p>
        </div>
      </figure>`;
  }

  /* =========================================================================
   * ربط جميع التفاعلات الحية بدون إعادة بناء كامل الصفحة
   * ========================================================================= */
  function bindHotGroup(root, svgSel, attrName, stateKey, dataMap, infoId, formatFn) {
    const svg = root.querySelector(svgSel);
    const info = root.querySelector(`#${infoId}`);
    if (!svg || !info) return;
    const hots = [...svg.querySelectorAll(`[${attrName}]`)];
    const dataAttr = attrName.replace(/^data-/, "").replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());

    const select = (el) => {
      const k = el.dataset[dataAttr];
      const d = dataMap[k];
      if (!d) return;
      visState[stateKey] = k;
      hots.forEach((h) => h.classList.toggle("active", h === el));
      info.innerHTML = formatFn ? formatFn(d) : renderInfoCard(d.badge, d.tone, d.title, d.body, d.rule);
    };

    hots.forEach((el, idx) => {
      el.addEventListener("click", () => select(el));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(el); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const dir = e.key === "ArrowLeft" ? 1 : -1;
          const next = hots[(idx + dir + hots.length) % hots.length];
          if (next.focus) next.focus();
          select(next);
        }
      });
    });
  }

  function updateQullaVisuals(root) {
    const slider = root.querySelector("#v1LiterSlider");
    const lOut = root.querySelector("#v1LiterOut");
    const jOut = root.querySelector("#v1JugOut");
    const title = root.querySelector("#v1TankTitle");
    const stateLbl = root.querySelector("#v1TankStateLbl");
    const wMain = root.querySelector("#v1TankWaveMain");
    const wBack = root.querySelector("#v1TankWaveBack");
    const streams = root.querySelector("#v1RiverStreams");
    const verdict = root.querySelector("#v1QullaVerdict");

    const v = computeQullaVerdict(visState.liters, visState.flow, visState.clarity);
    const g = tankGeometry(visState.liters);
    const fill = visState.clarity === "changed" ? "var(--hadith)" : (visState.flow === "river" || visState.liters >= 152 ? "var(--teal)" : "var(--royal)");

    if (slider) slider.value = String(visState.liters);
    if (lOut) lOut.textContent = `${formatArNum(visState.liters)} لتر`;
    if (jOut) jOut.textContent = `(≈ ${formatArNum(v.jugs)} قارورة سعة ١٩ لتر)`;
    if (title) title.textContent = `الخزان الحي (${formatArNum(visState.liters)} لتر)`;
    if (stateLbl) stateLbl.textContent = visState.clarity === "changed" ? "متغيّر بالنجاسة" : (visState.flow === "river" ? "جارٍ متجدّد" : "راكد غير متغيّر");
    if (wMain) {
      wMain.setAttribute("d", wavePath(264, g.waterY, 236, 244, visState.flow === "river" ? 5.5 : 3.5));
      wMain.setAttribute("fill", fill);
    }
    if (wBack) wBack.setAttribute("d", wavePath(264, g.waterY + 7, 236, 244, 3));
    if (streams) streams.setAttribute("opacity", visState.flow === "river" ? "1" : "0.12");
    if (verdict) {
      verdict.className = `v1-verdict-banner tone-${v.tone}`;
      verdict.innerHTML = `<strong>${esc(v.badge)}:</strong> ${esc(v.text)}`;
    }
    root.querySelectorAll("[data-v1preset]").forEach((b) => b.classList.toggle("active", Number(b.dataset.v1preset) === visState.liters));
    root.querySelectorAll("[data-v1flow]").forEach((b) => b.classList.toggle("active", b.dataset.v1flow === visState.flow));
    root.querySelectorAll("[data-v1clarity]").forEach((b) => b.classList.toggle("active", b.dataset.v1clarity === visState.clarity));
  }

  function updateHflowDom(root, flowKey) {
    const isAsma = flowKey === "asma";
    const id = isAsma ? "v1AsmaFlow" : "v1QiyasFlow";
    const cards = isAsma ? ASMA_CARDS : QIYAS_CARDS;
    const step = isAsma ? visState.asmaStep : visState.qiyasStep;
    const el = root.querySelector(`#${id}`);
    if (!el) return;
    el.innerHTML = renderHflowCards(cards, step, flowKey);
    el.querySelectorAll("[data-hjump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isAsma) visState.asmaStep = Number(btn.dataset.hjump);
        else visState.qiyasStep = Number(btn.dataset.hjump);
        updateHflowDom(root, flowKey);
      });
    });
  }

  function updateCalcDom(root) {
    const clean = visState.cleanCount;
    const impure = visState.impureCount;
    const total = clean + impure;
    const needed = impure + 1;
    const outC = root.querySelector("#v1CleanOut");
    const outI = root.querySelector("#v1ImpureOut");
    const sum = root.querySelector("#v1CalcSummary");
    const rack = root.querySelector("#v1GarmentRack");
    const proof = root.querySelector("#v1CalcProof");
    if (outC) outC.textContent = formatArNum(clean);
    if (outI) outI.textContent = formatArNum(impure);
    if (sum) sum.innerHTML = `${formatArNum(impure)} نجس + ${formatArNum(clean)} طاهر = ${formatArNum(total)} ثياب ← <b>${formatArNum(needed)} صلوات</b>`;
    if (rack) rack.innerHTML = renderGarmentsRack(clean, impure);
    if (proof) proof.innerHTML = `<b>برهان أسوأ احتمال:</b> لو فُرض أن الصلوات الـ (${formatArNum(impure)}) الأولى كانت في الثياب النجسة جميعاً، فإن الصلاة رقم (<b>${formatArNum(needed)}</b>) تقع في ثوب طاهر يقيناً فتبرأ الذمة. (وعلى قول ابن تيمية: يتحرّى ويصلي صلاةً واحدة).`;
  }

  function bind(root) {
    if (!root) return;
    bindHotGroup(root, "#v1PuritySvg", "data-v1purity", "purityKey", PURITY_DATA, "v1PurityInfo");
    bindHotGroup(root, "#v1SourcesSvg", "data-v1src", "srcKey", SRC_DATA, "v1SrcInfo");
    bindHotGroup(root, "#v1QiyasSvg", "data-v1qiyas", "qiyasKey", QIYAS_DATA, "v1QiyasInfo");
    bindHotGroup(root, "#v1QullaSvg", "data-v1qulla", "qullaKey", QULLA_HOT, "v1QullaInfo");
    bindHotGroup(root, "#v1SalbSvg", "data-v1salb", "salbKey", SALB_HOT, "v1SalbInfo");
    bindHotGroup(root, "#v1DoubtSvg", "data-v1doubt", "doubtKey", DOUBT_DATA, "v1DoubtInfo", (d) =>
      renderInfoCard(d.badge, d.tone, d.title, esc(visState.doubtView === "madhhab" ? d.madhhab : d.usul),
        visState.doubtView === "madhhab" ? "اضغط «التعليل والخلاف» لبيان القاعدة الأصولية والرأي المقارن." : "معتمد العدة شرح العمدة يقدّم تحصيل اليقين.")
    );

    // أزرار المسارين المتدرجين
    root.querySelectorAll("[data-hdir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.hflow;
        const max = key === "asma" ? ASMA_CARDS.length : QIYAS_CARDS.length;
        const dir = btn.dataset.hdir;
        let cur = key === "asma" ? visState.asmaStep : visState.qiyasStep;
        if (dir === "all") cur = max;
        else if (dir === "0") cur = 1;
        else cur = Math.min(max, cur + 1);
        if (key === "asma") visState.asmaStep = cur; else visState.qiyasStep = cur;
        updateHflowDom(root, key);
      });
    });
    updateHflowDom(root, "asma");
    updateHflowDom(root, "qiyas");

    // سلايدر ومفاتيح القلتين
    const slider = root.querySelector("#v1LiterSlider");
    if (slider) {
      slider.addEventListener("input", () => {
        visState.liters = Number(slider.value);
        updateQullaVisuals(root);
      });
    }
    root.querySelectorAll("[data-v1preset]").forEach((b) => {
      b.addEventListener("click", () => {
        visState.liters = Number(b.dataset.v1preset);
        updateQullaVisuals(root);
      });
    });
    root.querySelectorAll("[data-v1flow]").forEach((b) => {
      b.addEventListener("click", () => {
        visState.flow = b.dataset.v1flow;
        updateQullaVisuals(root);
      });
    });
    root.querySelectorAll("[data-v1clarity]").forEach((b) => {
      b.addEventListener("click", () => {
        visState.clarity = b.dataset.v1clarity;
        updateQullaVisuals(root);
      });
    });

    // مختبر المزج (مسألة ٧)
    root.querySelectorAll("[data-v1mix]").forEach((b) => {
      b.addEventListener("click", () => {
        visState.mixerKey = b.dataset.v1mix;
        const mx = MIXER_OPTIONS[visState.mixerKey];
        if (!mx) return;
        root.querySelectorAll("[data-v1mix]").forEach((x) => x.classList.toggle("active", x === b));
        const res = root.querySelector("#v1MixerResult");
        if (res) {
          res.className = `mixer-result tone-${mx.tone}`;
          res.innerHTML = `
            <span class="mixer-swatch" style="background:${mx.color}" aria-hidden="true"></span>
            <div class="mixer-copy">
              <div><strong>${esc(mx.badge)}</strong> · <span class="muted">بقاء اسم الماء: ${esc(mx.nameKept)}</span></div>
              <div>${esc(mx.desc)}</div>
            </div>`;
        }
      });
    });

    // تبديل عدسة المسائل ٨-١٢ + حاسبة الثياب
    root.querySelectorAll("[data-v1dview]").forEach((b) => {
      b.addEventListener("click", () => {
        visState.doubtView = b.dataset.v1dview;
        root.querySelectorAll("[data-v1dview]").forEach((x) => x.classList.toggle("active", x === b));
        const d = DOUBT_DATA[visState.doubtKey] || DOUBT_DATA.m12;
        const info = root.querySelector("#v1DoubtInfo");
        if (info) {
          info.innerHTML = renderInfoCard(d.badge, d.tone, d.title, esc(visState.doubtView === "madhhab" ? d.madhhab : d.usul),
            visState.doubtView === "madhhab" ? "اضغط «التعليل والخلاف» لبيان القاعدة الأصولية والرأي المقارن." : "معتمد العدة شرح العمدة يقدّم تحصيل اليقين.");
        }
      });
    });
    root.querySelectorAll("[data-v1step]").forEach((b) => {
      b.addEventListener("click", () => {
        const target = b.dataset.v1step;
        const delta = Number(b.dataset.delta);
        if (target === "impure") visState.impureCount = Math.max(1, Math.min(5, visState.impureCount + delta));
        else visState.cleanCount = Math.max(1, Math.min(6, visState.cleanCount + delta));
        updateCalcDom(root);
      });
    });
  }

  window.V1StudyVisuals = {
    scene1Html,
    scene2Html,
    scene3Html,
    scene4Html,
    scene5Html,
    scene6Html,
    bind
  };
})();
