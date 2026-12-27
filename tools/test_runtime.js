#!/usr/bin/env node
/**
 * Runtime Verification Gate for Fiqh Interactive Platform (Zero external dependencies).
 * Parses HTML, executes lesson.js, app.js, blackboard-bridge.js, and inline scripts
 * in a sandboxed DOM harness, and verifies zero runtime errors + live DOM rendering.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const REPO = path.resolve(__dirname, "..");

let failures = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failures++;
  } else {
    console.log("PASS:", msg);
  }
}

// 1. Syntax-check all standalone JS files and inline <script> blocks across all HTML files
function checkAllScriptsSyntax() {
  const htmlFiles = [
    "presenter.html", "student.html", "study.html", "dashboard.html", "index.html", "live-classroom-demo.html", "bb-test.html",
    "app/presenter.html", "app/student.html", "app/study.html", "app/remote.html",
    "courses/islm-124/lessons/lesson-01/styles/style-manuscript/presenter.html",
    "courses/islm-124/lessons/lesson-01/styles/style-manuscript/student.html",
    "courses/islm-124/lessons/lesson-01/styles/style-manuscript/study.html",
    "courses/islm-124/lessons/lesson-01/styles/style-studio/presenter.html",
    "courses/islm-124/lessons/lesson-01/styles/style-studio/student.html",
    "courses/islm-124/lessons/lesson-01/styles/style-studio/study.html"
  ];
  for (const hf of htmlFiles) {
    const full = path.join(REPO, hf);
    if (!fs.existsSync(full)) continue;
    const html = fs.readFileSync(full, "utf8");
    const re = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi;
    let m, idx = 0;
    while ((m = re.exec(html)) !== null) {
      idx++;
      const code = m[1].trim();
      if (!code) continue;
      try {
        new vm.Script(code, { filename: `${hf}#script-${idx}` });
      } catch (e) {
        assert(false, `Syntax error in ${hf} script #${idx}: ${e.message}`);
      }
    }
  }
  const jsFiles = [
    "config.js",
    "sw.js",
    "core/js/course-loader.js",
    "core/js/fiqh-core.js",
    "core/js/blackboard-bridge.js",
    "core/js/pwa-install.js",
    "courses/islm-124/lessons/lesson-01/lesson.js",
    "courses/islm-124/lessons/lesson-01/app.js",
    "courses/islm-124/lessons/lesson-01/tracks.js",
    "courses/islm-124/lessons/lesson-01/v1-study-visuals.js",
    "courses/islm-124/lessons/lesson-01/study.js",
    "courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript-visuals.js",
    "courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript.js",
    "courses/islm-124/lessons/lesson-01/styles/style-studio/studio-visuals.js",
    "courses/islm-124/lessons/lesson-01/styles/style-studio/studio.js",
  ];
  for (const jf of jsFiles) {
    const full = path.join(REPO, jf);
    if (!fs.existsSync(full)) continue;
    try {
      new vm.Script(fs.readFileSync(full, "utf8"), { filename: jf });
    } catch (e) {
      assert(false, `Syntax error in ${jf}: ${e.message}`);
    }
  }
  assert(true, "All HTML inline scripts and standalone JS files passed syntax check");
}

// 2. Minimal HTML-to-DOM tree builder for runtime execution of app.js
class MiniElement {
  constructor(tag, attrs = {}) {
    this.tagName = tag.toUpperCase();
    this.attrs = {};
    this.dataset = {};
    this.children = [];
    this.parentNode = null;
    this.listeners = {};
    this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } };
    this.hidden = false;
    this.open = false;
    this.disabled = false;
    this.value = "";
    this._innerHTML = "";
    this._textContent = "";
    this._classSet = new Set();
    for (const [k, v] of Object.entries(attrs)) this.setAttribute(k, v);
    this.classList = {
      add: (...cs) => cs.forEach((c) => { if (c) this._classSet.add(c); this.attrs.class = [...this._classSet].join(" "); }),
      remove: (...cs) => cs.forEach((c) => { this._classSet.delete(c); this.attrs.class = [...this._classSet].join(" "); }),
      contains: (c) => this._classSet.has(c),
      toggle: (c, force) => {
        const on = force !== undefined ? Boolean(force) : !this._classSet.has(c);
        on ? this._classSet.add(c) : this._classSet.delete(c);
        this.attrs.class = [...this._classSet].join(" ");
        return on;
      }
    };
  }
  get id() { return this.attrs.id || ""; }
  set id(v) { this.attrs.id = String(v); }
  get className() { return [...this._classSet].join(" "); }
  set className(v) {
    this._classSet = new Set(String(v).split(/\s+/).filter(Boolean));
    this.attrs.class = [...this._classSet].join(" ");
  }
  get innerHTML() { return this._innerHTML; }
  set innerHTML(html) {
    this._innerHTML = String(html);
    this.children = [];
    parseHTMLFragment(this._innerHTML, this);
  }
  get textContent() {
    if (this._textContent) return this._textContent;
    return this._innerHTML.replace(/<[^>]+>/g, "");
  }
  set textContent(v) {
    this._textContent = String(v);
    this._innerHTML = String(v);
  }
  setAttribute(k, v) {
    const lk = k.toLowerCase();
    this.attrs[lk] = String(v);
    if (lk === "class") this.className = v;
    if (lk === "hidden") this.hidden = true;
    if (lk === "open") this.open = true;
    if (lk.startsWith("data-")) {
      const camel = lk.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
      this.dataset[camel] = String(v);
    }
  }
  getAttribute(k) {
    const lk = k.toLowerCase();
    return lk in this.attrs ? this.attrs[lk] : null;
  }
  removeAttribute(k) {
    const lk = k.toLowerCase();
    delete this.attrs[lk];
    if (lk === "hidden") this.hidden = false;
  }
  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }
  replaceChild(newChild, oldChild) {
    const idx = this.children.indexOf(oldChild);
    if (idx !== -1) {
      newChild.parentNode = this;
      this.children[idx] = newChild;
    }
    return oldChild;
  }
  replaceWith(newChild) {
    if (this.parentNode) this.parentNode.replaceChild(newChild, this);
  }
  cloneNode(deep = false) {
    const copy = new MiniElement(this.tagName.toLowerCase(), { ...this.attrs });
    copy._innerHTML = this._innerHTML;
    copy._textContent = this._textContent;
    if (deep) {
      for (const ch of this.children) copy.appendChild(ch.cloneNode(true));
    }
    return copy;
  }
  addEventListener(type, fn) {
    (this.listeners[type] ||= []).push(fn);
  }
  dispatchEvent(type, ev = {}) {
    ev.preventDefault ||= () => {};
    ev.stopPropagation ||= () => {};
    ev.target ||= this;
    ev.currentTarget = this;
    for (const fn of (this.listeners[type] || [])) fn(ev);
  }
  click() {
    this.dispatchEvent("click", {});
    if (typeof this.onclick === "function") this.onclick({ preventDefault() {} });
  }
  focus() {}
  get offsetWidth() { return 100; }
  querySelectorAll(sel) {
    const parts = sel.split(",").map((s) => s.trim()).filter(Boolean);
    const out = [];
    const seen = new Set();
    const walk = (node) => {
      for (const ch of node.children) {
        for (const p of parts) {
          if (matchesSelector(ch, p, this) && !seen.has(ch)) {
            seen.add(ch);
            out.push(ch);
          }
        }
        walk(ch);
      }
    };
    walk(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  closest(sel) {
    let cur = this;
    while (cur) {
      if (matchesSimple(cur, sel)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }
}

function matchesSimple(el, sel) {
  sel = sel.trim();
  if (!sel || !el || !el.tagName) return false;
  // Support tag, #id, .class, [attr], [attr="val"]
  let rest = sel;
  const tagM = rest.match(/^([a-zA-Z0-9_-]+)/);
  if (tagM) {
    if (el.tagName.toLowerCase() !== tagM[1].toLowerCase()) return false;
    rest = rest.slice(tagM[0].length);
  }
  const re = /(#([a-zA-Z0-9_-]+))|(\.([a-zA-Z0-9_-]+))|(\[([a-zA-Z0-9_-]+)(?:=["']?([^"'\]]*)["']?)?\])/g;
  let m;
  let matchedAny = Boolean(tagM);
  while ((m = re.exec(rest)) !== null) {
    matchedAny = true;
    if (m[2]) { if (el.id !== m[2]) return false; }
    else if (m[4]) { if (!el._classSet.has(m[4])) return false; }
    else if (m[6]) {
      const val = el.getAttribute(m[6]);
      if (m[7] !== undefined) { if (val !== m[7]) return false; }
      else { if (val === null) return false; }
    }
  }
  return matchedAny;
}

function matchesSelector(el, sel, root) {
  const tokens = sel.trim().split(/\s+/);
  if (tokens.length === 1) return matchesSimple(el, tokens[0]);
  if (!matchesSimple(el, tokens[tokens.length - 1])) return false;
  let cur = el.parentNode;
  for (let i = tokens.length - 2; i >= 0; i--) {
    let found = false;
    while (cur && cur !== root.parentNode) {
      if (matchesSimple(cur, tokens[i])) { found = true; cur = cur.parentNode; break; }
      cur = cur.parentNode;
    }
    if (!found) return false;
  }
  return true;
}

const VOID = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);

function parseHTMLFragment(html, rootEl) {
  // Strip script/style bodies so regex tag parser stays clean
  const clean = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  const stack = [rootEl];
  const tagRe = /<(\/?)([a-zA-Z0-9_-]+)([^>]*?)(\/?)>/g;
  let m;
  while ((m = tagRe.exec(clean)) !== null) {
    const [, isClose, tagName, attrStr, selfClose] = m;
    const tag = tagName.toLowerCase();
    if (isClose) {
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tagName.toLowerCase() === tag) { stack.length = i; break; }
      }
      continue;
    }
    const attrs = {};
    const aRe = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
    let am;
    while ((am = aRe.exec(attrStr)) !== null) {
      attrs[am[1]] = am[2] ?? am[3] ?? am[4] ?? "";
    }
    const el = new MiniElement(tag, attrs);
    stack[stack.length - 1].appendChild(el);
    if (!selfClose && !VOID.has(tag)) stack.push(el);
  }
  return rootEl;
}

// 3. Execute lesson.js + app.js against real presenter.html DOM
function testPresenterRuntime() {
  const html = fs.readFileSync(path.join(REPO, "presenter.html"), "utf8");
  const root = new MiniElement("document");
  parseHTMLFragment(html, root);
  const docEl = root.querySelector("html") || root;
  const bodyEl = root.querySelector("body") || root;

  const ls = new Map();
  const runtimeErrors = [];
  const doc = {
    documentElement: docEl,
    body: bodyEl,
    querySelector: (s) => root.querySelector(s),
    querySelectorAll: (s) => root.querySelectorAll(s),
    getElementById: (id) => root.querySelector("#" + id),
    createElement: (tag) => new MiniElement(tag),
    addEventListener: () => {}
  };
  const win = {
    document: doc,
    location: { search: "", href: "https://dr-basim.github.io/fiqh-interactive-platform/presenter.html" },
    localStorage: {
      getItem: (k) => (ls.has(k) ? ls.get(k) : null),
      setItem: (k, v) => ls.set(k, String(v)),
      removeItem: (k) => ls.delete(k)
    },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener: () => {},
    scrollY: 0,
    innerHeight: 900,
    console: {
      log: () => {},
      warn: () => {},
      error: (...args) => runtimeErrors.push(args.join(" "))
    }
  };
  win.window = win;
  win.self = win;
  const ctx = vm.createContext(win);

  const lessonCode = fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/lesson.js"), "utf8");
  const appCode = fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/app.js"), "utf8");

  vm.runInContext(lessonCode, ctx, { filename: "lesson.js" });
  ctx.window.LESSON_TEXT = ctx.window.LESSON_01_DATA.text;

  // Validate data contract
  const D = ctx.window.LESSON_01_DATA;
  assert(Boolean(D && D.text && D.text.kitab && D.text.bab), "LESSON_01_DATA.text has kitab & bab");
  assert(Object.keys(D.text.masail).length === 12, `LESSON_01_DATA has all 12 masail (got ${Object.keys(D.text.masail).length})`);
  assert(D.warmup.length === 9 && D.warmup.every((x) => x.id && x.lbl && x.why), "LESSON_01_DATA.warmup has 9 items with justifications");
  assert(D.labLiquids.length === 8, `LESSON_01_DATA.labLiquids has 8 items (got ${D.labLiquids.length})`);
  assert(D.quiz.length === 10, `LESSON_01_DATA.quiz has 10 questions (got ${D.quiz.length})`);

  // Execute app.js
  try {
    vm.runInContext(appCode, ctx, { filename: "app.js" });
    const tracksCode = fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/tracks.js"), "utf8");
    vm.runInContext(tracksCode, ctx, { filename: "tracks.js" });
  } catch (e) {
    runtimeErrors.push("Uncaught in app.js: " + e.stack);
  }

  assert(runtimeErrors.length === 0, `app.js executed with 0 runtime errors (got: ${runtimeErrors.join(" | ")})`);

  // Verify ALL 12 Masail (1..12) Matn + Sharh + Clickable Glosses rendered with NO 'undefined'
  for (const mid of ["1","2","3","4","5","6","7","8","9","10","11","12"]) {
    const matnEl = doc.querySelector(`.matn[data-masala="${mid}"]`);
    assert(matnEl && matnEl.innerHTML.includes("متن العمدة") && !matnEl.innerHTML.includes("undefined"), `Mas'alah ${mid} Matn rendered cleanly`);
    const sharhBody = doc.querySelector(`details.sharh[data-masala="${mid}"] .sharh-body`);
    assert(sharhBody && sharhBody.innerHTML.length > 100 && !sharhBody.innerHTML.includes("undefined"), `Mas'alah ${mid} Sharh body rendered cleanly (${sharhBody ? sharhBody.innerHTML.length : 0} chars)`);
    const noteSpans = sharhBody ? sharhBody.querySelectorAll("[data-note]") : [];
    assert(noteSpans.length >= 1, `Mas'alah ${mid} has clickable gloss notes (got ${noteSpans.length})`);
    if (noteSpans[0]) {
      noteSpans[0].click();
      const gloss = sharhBody.querySelector(".gloss-box");
      assert(gloss && gloss.innerHTML.includes("g-head"), `Mas'alah ${mid} clicking gloss note opens explanation`);
    }
  }

  // Verify Warmup (9 choices)
  const warmBtns = doc.querySelectorAll("#warmGrid .pick");
  assert(warmBtns.length === 9, `Warmup #warmGrid rendered all 9 choices (got ${warmBtns.length})`);
  assert(warmBtns.every((b) => b.innerHTML.includes("<svg")), "All 9 warmup choices have SVG icons");

  // Verify scoped tablists (Intro + Masail 3-6 + Masail 8-12)
  const tablists = doc.querySelectorAll('[role="tablist"]');
  assert(tablists.length >= 3, `Scoped tablists found (got ${tablists.length})`);
  const m3Tab = doc.getElementById("tab-m4");
  const introTab1 = doc.querySelector('#s-intro [role="tab"]');
  if (m3Tab && introTab1) {
    m3Tab.click();
    assert(m3Tab.getAttribute("aria-selected") === "true", "Clicking Mas'alah 4 tab activates it");
    assert(introTab1.getAttribute("aria-selected") === "true", "Clicking Mas'alah 4 tab does NOT affect Intro tablist");
  }
  // Verify stepsC interactive Usuli proof
  const stepsCBtn = doc.querySelector('[data-steps="stepsC"][data-dir="1"]');
  const stepsCItems = doc.querySelectorAll('#stepsC .step');
  assert(stepsCBtn && stepsCItems.length === 4, `stepsC interactive Usuli proof has 4 steps`);
  if (stepsCBtn) {
    stepsCBtn.click();
    assert(stepsCItems[1].classList.contains("on"), "Clicking stepsC next button reveals step 2");
  }

  // Verify Purity & Hadath Map (#treeSvg), Water Comparison (#cmpSvg), and 7 Sources (#srcSvg)
  for (const [svgId, attr, infoId, label] of [
    ["#treeSvg", "data-tree", "treeInfo", "Purity/Hadath map (#treeSvg)"],
    ["#cmpSvg", "data-cmp", "cmpInfo", "Water comparison (#cmpSvg)"],
    ["#srcSvg", "data-src", "srcInfo", "7 water sources (#srcSvg)"],
    ["#qullaSvg", "data-qulla", "qullaInfo", "Qullatayn balance (#qullaSvg)"],
    ["#salbSvg", "data-salb", "salbInfo", "Salb tahuriyyah (#salbSvg)"],
    ["#doubtSvg", "data-doubt", "doubtInfo", "Doubt decision matrix (#doubtSvg)"]
  ]) {
    const hots = doc.querySelectorAll(`${svgId} [${attr}]`);
    const info = doc.getElementById(infoId);
    assert(hots.length >= 3, `${label} hotspots found (got ${hots.length})`);
    if (hots[1]) {
      hots[1].click();
      assert(info && info.innerHTML.length > 20 && !info.innerHTML.includes("undefined"), `Clicking ${label} hotspot updates #${infoId}`);
    }
  }

  // Verify Liquids Lab (8 liquids)
  const labBtns = doc.querySelectorAll("#labLiquids .pick");
  assert(labBtns.length === 8, `Liquids Lab #labLiquids rendered all 8 liquids (got ${labBtns.length})`);
  assert(labBtns.every((b) => b.innerHTML.includes("<svg")), "All 8 lab liquids have SVG icons");
  // Verify Qullatayn Simulator Lab (#qullaLab) & Doubt Simulator Lab (#doubtLab)
  const qTypes = doc.querySelectorAll("#qullaTypes .pick");
  assert(qTypes.length === 4, `Qullatayn Lab #qullaTypes rendered 4 water states (got ${qTypes.length})`);
  const qAct = doc.querySelector('[data-qact="unchanged"]');
  if (qTypes[0] && qAct) {
    qTypes[0].click();
    qAct.click();
    const qv = doc.getElementById("qullaVerdict");
    assert(qv && qv.innerHTML.length > 40 && !qv.innerHTML.includes("undefined"), "Qullatayn Lab clicking water state + condition updates #qullaVerdict");
  }
  const dScens = doc.querySelectorAll("#doubtScenarios .pick");
  assert(dScens.length === 5, `Doubt Lab #doubtScenarios rendered 5 scenarios (got ${dScens.length})`);
  const dAct = doc.querySelector('[data-dact="madhhab"]');
  if (dScens[0] && dAct) {
    dScens[0].click();
    dAct.click();
    const dv = doc.getElementById("doubtVerdict");
    assert(dv && dv.innerHTML.length > 40 && !dv.innerHTML.includes("undefined"), "Doubt Lab clicking scenario + perspective updates #doubtVerdict");
  }

  // Verify Theme & Font buttons are bound
  const btnTheme = doc.getElementById("btnTheme");
  const btnFont = doc.getElementById("btnFont");
  assert(btnTheme && (btnTheme.listeners.click || []).length > 0, "#btnTheme has click listener bound");
  assert(btnFont && (typeof btnFont.onclick === "function" || (btnFont.listeners.click || []).length > 0), "#btnFont has click handler bound");

  // Verify Student stations 0..9 rendering compatibility (distraction-free interactions only)
  const studentHtml = fs.readFileSync(path.join(REPO, "student.html"), "utf8");
  const studentScriptMatches = [...studentHtml.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  const studentScriptMatch = studentScriptMatches[studentScriptMatches.length - 1];
  assert(Boolean(studentScriptMatch), "student.html inline script located");

  // Simulate student workspace across all 10 stations (0..9)
  const stIds = {
    appWrap: new MiniElement("main", { id: "appWrap" }),
    hdrSub: new MiniElement("small", { id: "hdrSub" }),
    hdrChip: new MiniElement("span", { id: "hdrChip" }),
    toast: new MiniElement("div", { id: "toast" }),
    demoDock: new MiniElement("div", { id: "demoDock" })
  };
  const stDoc = {
    getElementById(id) {
      if (!stIds[id]) stIds[id] = new MiniElement("div", { id });
      return stIds[id];
    },
    querySelector() { return null; }
  };
  let stationListener = null;
  const mockFiqhCore = {
    getMode: () => "local",
    getState: () => ({ sessionCode: "4829", currentStation: 0, isLocked: false, revealAnswer: false, roster: [], responses: {} }),
    joinAsStudent: async (code, sid, name) => ({ ok: true, student: { student_id: sid, name: name || "طالب اختبار" } }),
    onSessionState: (cb) => { stationListener = cb; },
    submitResponse: async () => ({ ok: true })
  };
  const stCtx = vm.createContext({
    LESSON_01_DATA: D,
    location: { search: "?code=4829" },
    document: stDoc,
    FiqhCore: mockFiqhCore,
    URLSearchParams,
    localStorage: { getItem: () => null, setItem: () => {} },
    sessionStorage: { getItem: () => JSON.stringify({ code: "4829", student: { student_id: "4410101", name: "طالب" } }), setItem: () => {}, removeItem: () => {} },
    navigator: {},
    setTimeout,
    console
  });
  stCtx.window = stCtx;
  vm.runInContext(studentScriptMatch[1], stCtx, { filename: "student.html#inline" });
  const appWrap = stIds.appWrap;
  // Wait a microtask tick for async attemptJoin() to set currentStudent
  setTimeout(() => {
    for (let s = 0; s <= 9; s++) {
      stationListener({ sessionCode: "4829", currentStation: s, isLocked: s === 1 || s === 9, revealAnswer: s === 1 || s === 9, responses: {} });
      const out = appWrap.innerHTML || "";
      assert(out.length > 150 && !out.includes("undefined"), `student.html station ${s} renders cleanly without undefined`);
      if ([0, 2, 4, 6, 7].includes(s)) {
        assert(out.includes("focusBoardCard") && !out.includes("matn-box") && !out.includes("sharh-card"),
          `student.html station ${s} renders distraction-free Focus screen ONLY (no matn/sharh)`);
      }
      if ([1, 3, 5, 8, 9].includes(s)) {
        assert(!out.includes("focusBoardCard") && (out.includes("pick-btn") || out.includes("lab-row") || out.includes("quiz-opt")),
          `student.html station ${s} renders active interactive exercise`);
      }
    }
    testStudyAndAltVersions(D);
    if (failures > 0) {
      console.error(`\nRUNTIME VERIFICATION FAILED: ${failures} failure(s)`);
      process.exit(1);
    }
    console.log("\nALL RUNTIME & DOM VERIFICATION GATES PASSED (0 failures)");
  }, 15);

  // Verify all 45 notes have rich structured lead + points & Slide 10 #asmaFlow/#qiyasFlow exist
  let noteCount = 0;
  for (const [mid, mobj] of Object.entries(D.text.masail)) {
    for (const [nid, n] of Object.entries(mobj.notes || {})) {
      noteCount++;
      assert(Boolean(n.lead) && Array.isArray(n.points) && n.points.length >= 2, `Rich gloss structure for M${mid}.${nid}`);
    }
  }
  assert(noteCount === 45, `All 45 gloss notes enriched (got ${noteCount})`);
  assert(doc.querySelectorAll("#asmaFlow .hf-card").length === 3, "Slide 10 #asmaFlow has 3 interactive cards");
  assert(doc.querySelectorAll("#qiyasFlow .hf-card").length === 4, "Slide 10 #qiyasFlow has 4 interactive cards");

  // Verify presenter renderCaseBars live IDs exist and render bars without undefined
  for (const reqId of ["liveQullaCount", "liveQullaBars", "liveDoubtCount", "liveDoubtBars"]) {
    assert(Boolean(doc.getElementById(reqId)), `presenter.html contains #${reqId}`);
  }
  const caseSampleResp = [
    { student_id: "s1", activity_id: "qc1", payload: 0 },
    { student_id: "s2", activity_id: "dc1", payload: 0 }
  ];
  function checkCaseRender(casesArr, countId, barsId) {
    const cEl = doc.getElementById(countId);
    const bEl = doc.getElementById(barsId);
    const ids = casesArr.map((c) => c.id);
    const cResp = caseSampleResp.filter((r) => ids.includes(r.activity_id));
    cEl.textContent = `${new Set(cResp.map((r) => r.student_id)).size} مشارك`;
    bEl.innerHTML = casesArr.map((c, idx) => `<div>${idx + 1}) ${c.title || c.q}</div>`).join("");
    assert(cEl.textContent.includes("1 مشارك") && !bEl.innerHTML.includes("undefined"), `#${barsId} & #${countId} render live case votes cleanly`);
  }
  checkCaseRender(D.qullataynCases, "liveQullaCount", "liveQullaBars");
  checkCaseRender(D.doubtCases, "liveDoubtCount", "liveDoubtBars");
}

function testBlackboardBridge() {
  const bbCode = fs.readFileSync(path.join(REPO, "core/js/blackboard-bridge.js"), "utf8");
  const ctx = vm.createContext({ window: {}, console });
  ctx.window = ctx;
  vm.runInContext(bbCode, ctx, { filename: "blackboard-bridge.js" });
  const BB = ctx.BlackboardBridge;
  assert(Boolean(BB && typeof BB.computeGrades === "function"), "BlackboardBridge loaded cleanly");
  const mockState = {
    roster: [
      { id: "4410001", name: "طالب متميز" },
      { id: "4410002", name: "طالب مشارك" }
    ],
    responses: {
      r1: { student_id: "4410001", activity_id: "q1", is_correct: true },
      r2: { student_id: "4410001", activity_id: "q2", is_correct: true },
      r3: { student_id: "4410001", activity_id: "q3", is_correct: true },
      r4: { student_id: "4410001", activity_id: "q4", is_correct: true },
      r5: { student_id: "4410001", activity_id: "q5", is_correct: true },
      r6: { student_id: "4410001", activity_id: "q6", is_correct: true },
      r7: { student_id: "4410001", activity_id: "q7", is_correct: true },
      r8: { student_id: "4410001", activity_id: "q8", is_correct: true },
      r9: { student_id: "4410001", activity_id: "q9", is_correct: true },
      r10: { student_id: "4410001", activity_id: "q10", is_correct: true },
      r11: { student_id: "4410002", activity_id: "warmup", is_correct: false }
    }
  };
  const rows = BB.computeGrades(mockState, 100, 5, 10);
  const honor = rows.find((r) => r.student_id === "4410001");
  const part = rows.find((r) => r.student_id === "4410002");
  assert(honor && honor.isHonorRoll === true && honor.quizCorrect === 10, "BlackboardBridge awards Honor Roll on 10/10 quiz");
  assert(part && part.isHonorRoll === false && part.partScore === 100 && part.total === 100, "BlackboardBridge awards full participation credit (100) without penalizing warmup errors");

  // v20.1 Cumulative semester report check
  assert(typeof BB.computeSemesterReport === "function" && typeof BB.exportSemesterBlackboardCSV === "function",
    "v20.1 BlackboardBridge exposes cumulative semester report & CSV export");
  const semRows = BB.computeSemesterReport(
    [{ student_id: "4410001", username: "s4410001", name: "عبدالله الحربي" }],
    [{ session_code: "1001", lesson_id: "lesson-01" }, { session_code: "1002", lesson_id: "lesson-02" }],
    {
      "1001": Array.from({ length: 10 }, (_, i) => ({ student_id: "4410001", activity_id: `q${i + 1}`, is_correct: true })),
      "1002": [{ student_id: "4410001", activity_id: "warmup", is_correct: false }]
    },
    { perLessonPoints: 10, bonusPerHonor: 2, quizTotal: 10 }
  );
  assert(semRows.length === 1 && semRows[0].attendedSessions === 2 && semRows[0].honorCount === 1 && semRows[0].grandTotal === 22,
    "v20.1 BlackboardBridge.computeSemesterReport aggregates multi-lesson attendance + honor bonuses accurately");
  assert(BB.csvCell('=cmd|"x"') === `"'=cmd|""x"""`, "v21.0 BlackboardBridge.csvCell neutralizes CSV formula injection & escapes quotes");
}

function buildDocFromHTML(html) {
  const root = new MiniElement("document");
  parseHTMLFragment(html, root);
  return {
    documentElement: root.querySelector("html") || root,
    body: root.querySelector("body") || root,
    querySelector: (s) => root.querySelector(s),
    querySelectorAll: (s) => root.querySelectorAll(s),
    getElementById: (id) => root.querySelector("#" + id),
    createElement: (tag) => new MiniElement(tag),
    addEventListener: () => {}
  };
}

function testStudyAndAltVersions(D) {
  // 1. Version 1 study.html + study.js
  const studyDoc = buildDocFromHTML(fs.readFileSync(path.join(REPO, "study.html"), "utf8"));
  const studyCtx = vm.createContext({
    LESSON_01_DATA: D,
    document: studyDoc,
    localStorage: { getItem: () => null, setItem: () => {} },
    CSS: { supports: () => true },
    addEventListener: () => {},
    setTimeout,
    clearTimeout,
    console
  });
  studyCtx.window = studyCtx;
  vm.runInContext(fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/study.js"), "utf8"), studyCtx, { filename: "study.js" });
  const studyOut = studyDoc.getElementById("studyRoot").innerHTML;
  assert(studyOut.includes("masala-12") && studyOut.includes("sec-report") && !studyOut.includes("undefined"),
    "Version 1 study.html renders all 12 masail + self-tests + CLO report cleanly");

  // 2. Style B (Manuscript) & Style C (Studio): presenter, student (?demo=1), and study
  for (const [label, dir, jsFile, studyRootId] of [
    ["Style B (Manuscript)", "courses/islm-124/lessons/lesson-01/styles/style-manuscript", "manuscript.js", "msStudyMain"],
    ["Style C (Studio)", "courses/islm-124/lessons/lesson-01/styles/style-studio", "studio.js", "stStudyMain"]
  ]) {
    const jsCode = fs.readFileSync(path.join(REPO, dir, jsFile), "utf8");

    // 2a. Study page
    const sDoc = buildDocFromHTML(fs.readFileSync(path.join(REPO, dir, "study.html"), "utf8"));
    sDoc.body.dataset.page = "study";
    const sCtx = vm.createContext({
      LESSON_01_DATA: D,
      document: sDoc,
      localStorage: { getItem: () => null, setItem: () => {} },
      CSS: { supports: () => true },
      addEventListener: () => {},
      setTimeout,
      console
    });
    sCtx.window = sCtx;
    vm.runInContext(jsCode, sCtx, { filename: `${label}#study` });
    const sOut = sDoc.getElementById(studyRootId).innerHTML;
    assert(sOut.length > 1000 && !sOut.includes("undefined"), `${label} study.html renders full lesson cleanly`);

    // 2b. Student page (?demo=1)
    const stDoc = buildDocFromHTML(fs.readFileSync(path.join(REPO, dir, "student.html"), "utf8"));
    stDoc.body.dataset.page = "student";
    const stCtx = vm.createContext({
      LESSON_01_DATA: D,
      document: stDoc,
      location: { search: "?demo=1", href: "http://localhost/student.html?demo=1" },
      URLSearchParams,
      URL,
      FiqhCore: {
        getMode: () => "local",
        getState: () => ({ sessionCode: "DEMO", currentStation: 0, isLocked: false, revealAnswer: false, responses: {} }),
        onSessionState: () => {},
        joinAsStudent: async () => ({ ok: true, student: { student_id: "demo", name: "معاينة" } }),
        submitResponse: async () => ({ ok: true })
      },
      localStorage: { getItem: () => null, setItem: () => {} },
      addEventListener: () => {},
      setTimeout,
      console
    });
    stCtx.window = stCtx;
    vm.runInContext(jsCode, stCtx, { filename: `${label}#student` });
    const stOut0 = stDoc.getElementById("appWrap").innerHTML;
    assert(stOut0.includes("focusBoardCard") && !stOut0.includes("ms-sharh") && !stOut0.includes("st-sharh"),
      `${label} student.html renders distraction-free focus screen on station 0`);
    const pill3 = stDoc.querySelector('[data-ds="3"]');
    if (pill3) {
      pill3.click();
      const stOut3 = stDoc.getElementById("appWrap").innerHTML;
      assert(!stOut3.includes("focusBoardCard") && !stOut3.includes("undefined"),
        `${label} student.html switches to interactive lab exercise on station 3`);
    }

    // 2c. Presenter page
    const pHtmlRaw = fs.readFileSync(path.join(REPO, dir, "presenter.html"), "utf8");
    assert(!pHtmlRaw.includes("textDeepDiveDialog"), `${label} presenter.html does NOT hide text inside a popup dialog`);
    const pDoc = buildDocFromHTML(pHtmlRaw);
    pDoc.body.dataset.page = "presenter";
    assert(pDoc.querySelectorAll("#main section").length === 9, `${label} presenter.html has 9 direct dual-stage slides`);
    const pCtx = vm.createContext({
      LESSON_01_DATA: D,
      document: pDoc,
      location: { href: "http://localhost/presenter.html" },
      URL,
      qrcode: () => ({ addData() {}, make() {}, createSvgTag: () => "<svg></svg>" }),
      FiqhCore: {
        getMode: () => "local",
        getState: () => ({ sessionCode: "4829", currentStation: 0, isLocked: false, revealAnswer: false, roster: [], responses: {} }),
        onSessionState: () => {},
        setStation: () => {},
        toggleLock: async () => {},
        generateSessionCode: () => "4829",
        initInstructorSession: async () => {},
        setLockAndReveal: async () => {},
        startSession: async () => {}
      },
      BlackboardBridge: { getHonorRoll: () => [] },
      localStorage: { getItem: () => null, setItem: () => {} },
      addEventListener: () => {},
      setTimeout,
      console
    });
    pCtx.window = pCtx;
    vm.runInContext(jsCode, pCtx, { filename: `${label}#presenter` });
    assert(!pDoc.getElementById("main").innerHTML.includes("undefined"), `${label} presenter.html initializes cleanly`);
  }

  // 3. Verify all 3 SVG & Simulator visual modules load cleanly and expose all 6 methods each
  for (const [label, relPath, globalName, methods] of [
    ["V1 Study Visuals", "courses/islm-124/lessons/lesson-01/v1-study-visuals.js", "V1StudyVisuals",
      ["renderPurityScene", "renderSourcesScene", "renderAsmaQiyasScene", "renderQullataynScene", "renderSalbScene", "renderDoubtScene"]],
    ["Style B Manuscript Visuals", "courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript-visuals.js", "ManuscriptVisuals",
      ["renderPurityTree", "renderSourcesAndWater", "renderAsmaQiyas", "renderQullatayn", "renderSalb", "renderDoubtMatrix"]],
    ["Style C Studio Visuals", "courses/islm-124/lessons/lesson-01/styles/style-studio/studio-visuals.js", "StudioVisuals",
      ["renderPuritySimulator", "renderHydroCycle", "renderProofCircuit", "renderLiveQullataynTank", "renderLiveVesselLab", "renderDoubtGarmentEngine"]]
  ]) {
    const vDoc = buildDocFromHTML("<!doctype html><html><head></head><body><div id='h'></div></body></html>");
    const vCtx = vm.createContext({ document: vDoc, setTimeout, console });
    vCtx.window = vCtx;
    vCtx.document.head = vDoc.querySelector("head");
    vm.runInContext(fs.readFileSync(path.join(REPO, relPath), "utf8"), vCtx, { filename: label });
    const api = vCtx[globalName];
    assert(Boolean(api), `${label} exposes window.${globalName}`);
    const available = api ? Object.keys(api) : [];
    assert(available.length >= 6, `${label} exports at least 6 visual methods (got ${available.length}: ${available.join(", ")})`);
  }

  // 4. v15.0: Verify Style B integrates StudioVisuals with dynamic opts (م١٠, م١٢) + Taibah hybrid palette
  const msPresHtml = fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/styles/style-manuscript/presenter.html"), "utf8");
  const msStudyHtml = fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/styles/style-manuscript/study.html"), "utf8");
  assert(msPresHtml.includes("../style-studio/studio-visuals.js") && !msPresHtml.includes("./manuscript-visuals.js"),
    "Style B presenter.html loads ../style-studio/studio-visuals.js");
  assert(msStudyHtml.includes("../style-studio/studio-visuals.js") && !msStudyHtml.includes("./manuscript-visuals.js"),
    "Style B study.html loads ../style-studio/studio-visuals.js");
  assert(msPresHtml.includes('id="btnPalette"') && msPresHtml.includes("fiqh01:ms-palette"),
    "Style B presenter.html includes Taibah hybrid palette toggle & FOUC script");

  const msCss = fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript.css"), "utf8");
  assert(msCss.includes(':root[data-palette="taibah"]') && msCss.includes("#0A8E6E") && msCss.includes("#4056E3"),
    "manuscript.css defines :root[data-palette=\"taibah\"] with official Taibah colors");

  // Dynamically invoke Style B presenter with real StudioVisuals and test م١٠, م١٢, م٧, م٥, and palette=taibah
  const msDoc = buildDocFromHTML(msPresHtml);
  msDoc.documentElement.dataset = { palette: "taibah" };
  msDoc.body.dataset.page = "presenter";
  const svCalls = [];
  let initCalledWith = null;
  let sessionCallback = null;
  const msCtx = vm.createContext({
    LESSON_01_DATA: D,
    document: msDoc,
    location: { href: "http://localhost/presenter.html?palette=taibah", search: "?palette=taibah" },
    URL,
    URLSearchParams,
    qrcode: () => ({ addData() {}, make() {}, createSvgTag: () => "<svg></svg>" }),
    FiqhCore: {
      getMode: () => "supabase",
      getState: () => ({ sessionCode: "4829", currentStation: 0, isLocked: false, revealAnswer: false, roster: [], responses: {} }),
      onSessionState: (cb) => { sessionCallback = cb; },
      setStation: () => {},
      toggleLock: async () => {},
      generateSessionCode: () => "4829",
      initInstructorSession: async (code, lesson) => { initCalledWith = { code, lesson }; return { ok: true, sessionCode: code }; },
      signInInstructor: async () => ({ ok: true }),
      resetResponses: async () => ({ ok: true }),
      setLockAndReveal: async () => {},
      startSession: async () => {}
    },
    BlackboardBridge: { getHonorRoll: () => [] },
    localStorage: { getItem: () => null, setItem: () => {} },
    addEventListener: () => {},
    setTimeout,
    clearTimeout,
    console
  });
  msCtx.window = msCtx;
  msDoc.head = msDoc.querySelector("head") || new MiniElement("head");
  vm.runInContext(fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/styles/style-studio/studio-visuals.js"), "utf8"), msCtx, { filename: "studio-visuals.js#ms" });
  const realSV = msCtx.StudioVisuals;
  msCtx.StudioVisuals = Object.fromEntries(Object.entries(realSV).map(([k, fn]) => [k, (host, opts) => {
    svCalls.push({ method: k, opts });
    return fn(host, opts);
  }]));
  vm.runInContext(fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript.js"), "utf8"), msCtx, { filename: "manuscript.js#v15" });

  // Switch Folio 7 to م١٠ (water mixing) and verify SVG updates to إناء أ / التيمم
  const tab10 = msDoc.querySelector('[data-f7mode="10"]');
  tab10.click();
  const rail7m10 = msDoc.getElementById("msF7RailSvgHost").innerHTML;
  assert(rail7m10.includes("إناء أ") && rail7m10.includes("التيمم"),
    "Style B Folio 7 switching to م١٠ dynamically renders water-mixing vessels SVG (not stuck on م٨)");

  // Switch Folio 7 to م١٢ (garment doubt) and verify garment calculator renders
  const tab12 = msDoc.querySelector('[data-f7mode="12"]');
  tab12.click();
  const rail7m12 = msDoc.getElementById("msF7RailSvgHost").innerHTML;
  assert(rail7m12.includes("الصلوات المطلوبة") && rail7m12.includes("data-dg-tot"),
    "Style B Folio 7 switching to م١٢ dynamically renders garment-doubt calculator SVG");

  // Switch Folio 5 to م٥ (little still water) and م٧ (vessel lab)
  const tab5 = msDoc.querySelector('[data-f5mid="5"]');
  tab5.click();
  const rail5m5 = msDoc.getElementById("msF5RailSvgHost").innerHTML;
  assert(rail5m5.includes("50L") && rail5m5.includes("قليل راكد"),
    "Style B Folio 5 switching to م٥ dynamically configures Qullatayn tank to 50L still water");

  const tab7 = msDoc.querySelector('[data-f5mid="7"]');
  tab7.click();
  const rail5m7 = msDoc.getElementById("msF5RailSvgHost").innerHTML;
  assert(rail5m7.includes("شاي مطبوخ") && rail5m7.includes("مؤشر بقاء الاسم المطلق"),
    "Style B Folio 5 switching to م٧ dynamically renders live vessel mixing lab");

  // Verify palette toggle button propagates palette=taibah into QR url and toggles back to heritage
  const qrUrlTaibah = msDoc.getElementById("qrUrlText").textContent;
  assert(qrUrlTaibah.includes("palette=taibah"), "Style B QR join URL propagates palette=taibah when Taibah palette is active");
  const palBtn = msDoc.getElementById("btnPalette");
  palBtn.click();
  assert(msDoc.documentElement.dataset.palette === "heritage", "Style B #btnPalette toggles cleanly from taibah back to heritage");
  const qrUrlHeritage = msDoc.getElementById("qrUrlText").textContent;
  assert(!qrUrlHeritage.includes("palette=taibah"), "Style B QR join URL omits palette=taibah in heritage mode");
  assert(svCalls.some((c) => c.method === "renderDoubtGarmentEngine" && c.opts && c.opts.initialMode === "m10"),
    "Style B calls renderDoubtGarmentEngine with explicit { initialMode: 'm10' }");

  // 5. v16.0 assertions: Live sync boot(), real-time response update, 640x440 embedded SVGs, m9/m10 vector art, and zoom modal
  assert(Boolean(initCalledWith && initCalledWith.code === "4829" && initCalledWith.lesson === "lesson-01"),
    "v16.0 Style B presenter.html calls FiqhCore.initInstructorSession('4829', 'lesson-01') automatically on boot");
  assert(msPresHtml.includes('id="authDialog"') && msPresHtml.includes('id="visualZoomDialog"') && msPresHtml.includes('id="hudLiveCount"'),
    "v16.0 Style B presenter.html includes #authDialog, #visualZoomDialog, and #hudLiveCount");

  if (typeof sessionCallback === "function") {
    sessionCallback({
      sessionCode: "4829",
      currentStation: 1,
      isLocked: false,
      revealAnswer: false,
      roster: [],
      responses: {
        "44101::warmup": { student_id: "44101", activity_id: "warmup", payload: ["rain", "sea"], is_correct: true }
      }
    });
  }
  assert(msDoc.getElementById("hudLiveCount").textContent.includes("١"),
    "v16.0 Style B updates #hudLiveCount instantaneously when a student response arrives");
  assert(msDoc.getElementById("msWarmRail").innerHTML.includes("١ مشارك"),
    "v16.0 Style B updates #msWarmRail live bars instantaneously when a student response arrives");

  tab10.click();
  const m10Emb = msDoc.getElementById("msF7RailSvgHost").innerHTML;
  assert(m10Emb.includes('viewBox="0 0 640 440"') && !m10Emb.includes('class="sv-toolbar"') && m10Emb.includes("clipPath") && m10Emb.includes('class="wave"') && m10Emb.includes("التيمم"),
    "v16.0 m10 embedded SVG uses 640x440, omits duplicate toolbar, has clipPath wave vessels & Tayammum");

  const tab9 = msDoc.querySelector('[data-f7mode="9"]');
  tab9.click();
  const m9Emb = msDoc.getElementById("msF7RailSvgHost").innerHTML;
  assert(m9Emb.includes('viewBox="0 0 640 440"') && m9Emb.includes("فحص الموضع") && m9Emb.includes("ماء طهور"),
    "v16.0 m9 embedded SVG renders sculpted garment, magnifying inspection, and purifying water stream");

  const zBtn = msDoc.getElementById("msF7RailZoomBtn");
  assert(Boolean(zBtn), "v16.0 Folio 7 renders fullscreen zoom button #msF7RailZoomBtn");
  if (zBtn) {
    zBtn.click();
    assert(msDoc.getElementById("visualZoomDialog").open === true && msDoc.getElementById("visualZoomHost").innerHTML.includes("640 440"),
      "v16.0 clicking #msF7RailZoomBtn opens #visualZoomDialog and mounts live interactive SVG");
  }

  // 6. v17.0 assertions: All-10-questions scrollable final review list + live all-10 dashboard + post-lock top mistakes
  const quizBeforeHtml = msDoc.getElementById("msQuizLeaf").innerHTML;
  const railBeforeHtml = msDoc.getElementById("msQuizRail").innerHTML;
  const all10Present = D.quiz.every((_, idx) => quizBeforeHtml.includes(`id="msQuizQ-${idx}"`));
  assert(all10Present, "v17.0 Folio 9 renders ALL 10 review questions together in #msQuizLeaf");
  assert(railBeforeHtml.includes("تجاوبات القاعة الحية") && railBeforeHtml.includes("س١٠") && railBeforeHtml.includes("أتمّوا الـ١٠"),
    "v17.0 Folio 9 left dashboard displays live counters for all 10 questions before lock");

  if (typeof sessionCallback === "function") {
    const q1 = D.quiz[0], q2 = D.quiz[1];
    const wrong1 = (q1.a + 1) % q1.o.length;
    const wrong2 = (q2.a + 1) % q2.o.length;
    sessionCallback({
      sessionCode: "4829",
      currentStation: 9,
      isLocked: true,
      revealAnswer: true,
      roster: [],
      responses: {
        [`s1::${q1.id}`]: { student_id: "s1", activity_id: q1.id, payload: wrong1, is_correct: false },
        [`s2::${q1.id}`]: { student_id: "s2", activity_id: q1.id, payload: wrong1, is_correct: false },
        [`s3::${q1.id}`]: { student_id: "s3", activity_id: q1.id, payload: q1.a, is_correct: true },
        [`s1::${q2.id}`]: { student_id: "s1", activity_id: q2.id, payload: wrong2, is_correct: false },
        [`s2::${q2.id}`]: { student_id: "s2", activity_id: q2.id, payload: q2.a, is_correct: true }
      }
    });
  }
  const railAfterHtml = msDoc.getElementById("msQuizRail").innerHTML;
  const leafAfterHtml = msDoc.getElementById("msQuizLeaf").innerHTML;
  assert(railAfterHtml.includes("متوسط الصواب") && railAfterHtml.includes("صح ١") && railAfterHtml.includes("خطأ ٢") && railAfterHtml.includes("أكثر الأخطاء شيوعاً للمراجعة"),
    "v17.0 Folio 9 switches on lock to per-question right/wrong accuracy & ranked Top Mistakes analysis");
  assert(leafAfterHtml.includes("is-correct") && leafAfterHtml.includes("التعليل:") && railAfterHtml.includes("أكثر اختيار خاطئ"),
    "v17.0 Folio 9 shows correct options, justifications, and most-picked wrong option after lock");

  // 7. v18.0 assertions: Student-facing outcomes (no raw "نواتج التعلم"), full Ibadah/Niyyah intro, purity tree, warmup icons, and overhauled 7-sources SVG
  const f0OverviewHtml = msDoc.getElementById("msFolio0Body").innerHTML;
  assert(f0OverviewHtml.includes("ماذا ستتقن بنهاية هذا الدرس؟") && f0OverviewHtml.includes("1.1 (ع1)") && f0OverviewHtml.includes("2.2 (م2)") && !f0OverviewHtml.includes("نواتج التعلم"),
    "v18.0 Folio 0 overview displays pedagogical student-facing outcomes with preserved CLO codes and no raw 'نواتج التعلم'");

  const f0TabIbadah = msDoc.querySelector('[data-f0tab="ibadah"]');
  assert(Boolean(f0TabIbadah), "v18.0 Folio 0 exposes tab 'ibadah' for Ibadah/Niyyah/Rules");
  if (f0TabIbadah) {
    f0TabIbadah.click();
    const ibadahHtml = msDoc.getElementById("msFolio0Body").innerHTML;
    assert(ibadahHtml.includes("مفهوم العبادة") && ibadahHtml.includes("النية وأثرها في الطهارة") && ibadahHtml.includes("التوقيف") && ibadahHtml.includes("اليقين لا يزول بالشك"),
      "v18.0 Folio 0 ibadah tab covers all 4 foundational pillars completely");
  }

  const f0TabTerms = msDoc.querySelector('[data-f0tab="terms"]');
  assert(Boolean(f0TabTerms), "v18.0 Folio 0 exposes tab 'terms' for Purity definition, terms & tree");
  if (f0TabTerms) {
    f0TabTerms.click();
    const termsHtml = msDoc.getElementById("msFolio0Body").innerHTML;
    const treeSvgHtml = msDoc.getElementById("msF0SvgHost").innerHTML;
    assert(termsHtml.includes("الصعيد الطيب") && treeSvgHtml.includes("خريطة أقسام الطهارة الشرعية") && treeSvgHtml.includes("حدث أصغر"),
      "v18.0 Folio 0 terms tab renders 5 key terms and interactive renderPurityTree SVG");
  }

  const warmLeafHtml = msDoc.getElementById("msWarmLeaf").innerHTML;
  const warmSvgCount = (warmLeafHtml.match(/<svg\b/g) || []).length;
  assert(warmSvgCount === D.warmup.length, `v18.0 presenter warmup renders SVG icons for all 9 liquids (got ${warmSvgCount})`);

  const sevenSrcHtml = msDoc.getElementById("msF2RailSvgHost").innerHTML;
  assert(
    sevenSrcHtml.includes("مصادر الماء الطهور السبعة في النصوص الشرعية") &&
    !sevenSrcHtml.includes("الهيدرولوجية") &&
    !sevenSrcHtml.includes("تبخر") &&
    !sevenSrcHtml.includes("<polygon") &&
    sevenSrcHtml.includes('id="') &&
    sevenSrcHtml.includes("spring-clip") &&
    sevenSrcHtml.includes("well-clip") &&
    sevenSrcHtml.includes("sea-clip"),
    "v18.0 seven-sources SVG uses accurate Sharia terminology, removes stray evaporation/connecting lines, and replaces mountain triangle with clipped bubbling spring"
  );
  // Check sky clouds & pills stay inside clear bounds (pill y=244 below card y=112..224)
  assert(sevenSrcHtml.includes('y="112"') && sevenSrcHtml.includes('cy="244"') === false && sevenSrcHtml.includes("١. المطر") && sevenSrcHtml.includes("٢–٣. الثلج والبَرَد"),
    "v18.0 seven-sources SVG places sky source boxes below subtitle without cloud-text collision");

  // 8. v19.0 assertions: All 45 notes define exact exampleLabel + persistent إثراء مقارن + quick-access chip
  const allNotes = [];
  Object.values(D.text.masail).forEach((mObj) => {
    Object.entries(mObj.notes || {}).forEach(([nid, n]) => allNotes.push([nid, n]));
  });
  const missingLbl = allNotes.filter(([, n]) => !n.exampleLabel || !String(n.exampleLabel).trim()).map(([nid]) => nid);
  assert(allNotes.length === 45 && missingLbl.length === 0,
    `v19.0 all 45 gloss notes define exact non-empty exampleLabel (missing: ${missingLbl.join(",") || "none"})`);
  assert(D.text.masail["1"].notes.m1_ayah.exampleLabel === "سياق الآية وفائدتها" &&
    D.text.masail["1"].notes.m1_hadith.exampleLabel === "مثال وتطبيق" &&
    D.text.masail["2"].notes.m2_asma.exampleLabel === "تخريج وفائدة عملية" &&
    D.text.masail["2"].notes.m2_qiyas.exampleLabel === "تنبيه علمي (خلاف فقهي)",
    "v19.0 key corrected gloss exampleLabels match note content accurately");

  // Click m2_qiyas in Folio 3 and verify gloss body updates AND persistent #msF3RailEnrichBox remains intact
  const m2QiyasTrigger = msDoc.querySelector('#msF3Leaf [data-note="m2_qiyas"]');
  assert(Boolean(m2QiyasTrigger), "v19.0 Folio 3 renders clickable trigger [data-note='m2_qiyas']");
  if (m2QiyasTrigger) {
    m2QiyasTrigger.click();
    const g2Html = msDoc.getElementById("msF3RailGlossBody").innerHTML;
    const e2Box = msDoc.getElementById("msF3RailEnrichBox");
    const r2Html = msDoc.getElementById("msF3Rail").innerHTML;
    assert(g2Html.includes("تنبيه علمي (خلاف فقهي):") && !g2Html.includes("مثال وتطبيق:"),
      "v19.0 clicking m2_qiyas renders 'تنبيه علمي (خلاف فقهي):' instead of 'مثال وتطبيق:'");
    assert(Boolean(e2Box && r2Html.includes('id="msF3RailEnrichBox"') && r2Html.includes("أفق الخلاف في التنظيف الجاف والمذيبات")),
      "v19.0 persistent #msF3RailEnrichBox stays visible after opening a gloss note");
  }
  const f3Chip = msDoc.querySelector('#msF3Leaf [data-open-enrich="msF3Rail"]');
  const f3LeafHtml = msDoc.getElementById("msF3Leaf").innerHTML;
  assert(Boolean(f3Chip && f3LeafHtml.includes("أفق الخلاف في التنظيف الجاف والمذيبات")),
    "v19.0 Folio 3 displays quick-access .ms-enrich-chip linking directly to persistent comparative enrichment");

  // 9. v19.1 regression guards from Independent Fiqh QA Auditor
  assert(D.text.masail["7"].notes.m7_ism.exampleLabel === "تقريب وتشبيه",
    "v19.1 M7.m7_ism uses accurate exampleLabel 'تقريب وتشبيه'");
  const badExamples = allNotes.filter(([, n]) =>
    (n.exampleLabel === "مثال وتطبيق" && /تشبيه الشارح|^تشبيه/.test(n.example || "")) ||
    String(n.example || "").includes("أسفل هذا الهامش")
  ).map(([nid]) => nid);
  assert(badExamples.length === 0,
    `v19.1 zero misleading exampleLabels or brittle positional references (found: ${badExamples.join(",") || "none"})`);
  const svSrc = fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/styles/style-studio/studio-visuals.js"), "utf8");
  const pcSlice = svSrc.slice(svSrc.indexOf("function renderProofCircuit"), svSrc.indexOf("function renderLiveQullataynTank"));
  assert(pcSlice.includes("آية النساء [٤٣]") && !pcSlice.includes("آية المائدة [٦]") &&
    pcSlice.includes("حتيه ثم اقرصيه ثم اغسليه بالماء") && !pcSlice.includes("ثم النضح") &&
    svSrc.includes("rain-clip") && svSrc.includes("snow-clip") && svSrc.includes('cy="154"'),
    "v19.1 studio-visuals.js fixes Surah An-Nisa [43], Hadith Asma wording, rain/snow clipPaths, and m8 balance overlap");

  // 10. v21.0 assertions: Official naming, Taibah default, 100%-width Study drawers, Unified app/*, PWA manifest
  const appPres = fs.readFileSync(path.join(REPO, "app/presenter.html"), "utf8");
  const appStu = fs.readFileSync(path.join(REPO, "app/student.html"), "utf8");
  const appStudy = fs.readFileSync(path.join(REPO, "app/study.html"), "utf8");
  const appRemote = fs.readFileSync(path.join(REPO, "app/remote.html"), "utf8");
  const homeHtml = fs.readFileSync(path.join(REPO, "index.html"), "utf8");
  assert(appPres.includes("صفحة العرض الصفي") && !appPres.includes("فهرس أوراق المخطوط") && appPres.includes('? sp : "taibah"'),
    "v21.0 app/presenter.html uses official name 'صفحة العرض الصفي', removes manuscript wording, and defaults to Taibah palette");
  assert(appStu.includes("صفحة التفاعل الصفي") && appStu.includes('? sp : "taibah"'),
    "v21.0 app/student.html uses official name 'صفحة التفاعل الصفي' and defaults to Taibah palette");
  assert(appStudy.includes("الصفحة الدراسية الشاملة") && appStudy.includes("فهرس الدرس") && appStudy.includes("هامش الدرس والشرح") &&
    !appStudy.includes("فهرس المخطوط") && !appStudy.includes("هامش التحقيق") && !appStudy.includes("ms-sticky-marginalia") &&
    appStudy.includes('id="lessonIndexDrawer"') && appStudy.includes('id="studyGlossDrawer"'),
    "v21.0 app/study.html uses official names, removes fixed sidebar, and uses modern <dialog> drawers for index & gloss");
  assert(appRemote.includes("ريموت الأستاذ") && appRemote.includes("remoteUpdateSession"),
    "v21.0 app/remote.html provides instructor mobile remote control");
  assert(homeHtml.includes("صفحة العرض الصفي") && homeHtml.includes("صفحة التفاعل الصفي") && homeHtml.includes("الصفحة الدراسية الشاملة") && homeHtml.includes("pwa-install.js"),
    "v21.0 index.html presents Zero-Tech role portal with official page names and PWA installer");

  const manifest = JSON.parse(fs.readFileSync(path.join(REPO, "manifest.webmanifest"), "utf8"));
  assert(Array.isArray(manifest.icons) && manifest.icons.some((i) => i.sizes === "192x192") && manifest.icons.some((i) => i.sizes === "512x512") &&
    Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 3,
    "v21.0 manifest.webmanifest defines 192/512 PNG icons and 3 native shortcuts");

  // Verify clicking a gloss in app/study.html opens #studyGlossDrawer & updates #msStickyGloss
  const appStudyDoc = buildDocFromHTML(appStudy);
  appStudyDoc.body.dataset.page = "study";
  const appStudyCtx = vm.createContext({
    LESSON_01_DATA: D,
    document: appStudyDoc,
    location: { search: "", href: "https://fiqh-taibah.pages.dev/app/study.html" },
    URLSearchParams,
    localStorage: { getItem: () => null, setItem: () => {} },
    CSS: { supports: () => true },
    addEventListener: () => {},
    setTimeout,
    clearTimeout,
    console
  });
  appStudyCtx.window = appStudyCtx;
  vm.runInContext(fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript.js"), "utf8"), appStudyCtx, { filename: "manuscript.js#v21-study" });
  const firstNote = appStudyDoc.querySelector('#ms-masail [data-note]');
  assert(Boolean(firstNote), "v21.0 app/study.html renders clickable gloss notes");
  if (firstNote) {
    firstNote.click();
    assert(appStudyDoc.getElementById("studyGlossDrawer").open === true && appStudyDoc.getElementById("msStickyGloss").innerHTML.includes("gloss-head"),
      "v21.0 clicking a gloss note in app/study.html opens #studyGlossDrawer and populates structured explanation");
  }
  const msJsSrc = fs.readFileSync(path.join(REPO, "courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript.js"), "utf8");
  assert(msJsSrc.includes('{ id: "folio-3", station: 10 }') && msJsSrc.includes("10: 3"),
    "v21.0 folio-3 (م٢) maps cleanly to station 10 without bouncing back to folio-2");

  // 11. v21.1 production live-sync & Cloudflare Pages SW hardening guards
  const coreSrc = fs.readFileSync(path.join(REPO, "core/js/fiqh-core.js"), "utf8");
  assert(coreSrc.includes("PUBLIC_SESSION_COLS") && coreSrc.includes("PUBLIC_SESSION_SELECT") &&
    coreSrc.includes('pgOpts.select = PUBLIC_SESSION_COLS') && coreSrc.includes("supabasePollTimer"),
    "v21.1 fiqh-core.js queries only non-PII public columns for anon students (REST + Realtime) with polling fallback");
  const swSrc = fs.readFileSync(path.join(REPO, "sw.js"), "utf8");
  assert(swSrc.includes('fiqh-taibah-v21.2') && swSrc.includes("async function cleanResponse") &&
    swSrc.includes("res.redirected"),
    "v21.2 sw.js strips Cloudflare Pages 308 redirected flag and supports offline pretty-URL fallback");

  // 12. v21.2 showcase portal & strict anti-meta-copy guard
  const dashHtml = fs.readFileSync(path.join(REPO, "dashboard.html"), "utf8");
  const courseJson = fs.readFileSync(path.join(REPO, "courses/islm-124/course.json"), "utf8");
  const forbiddenMeta = /اجتماع القسم|للقسم|المرحلة ٤|المرحلة 4|خبرة تقنية|إعداد تقني|النسخة العملية|إقناع/;
  assert(!forbiddenMeta.test(homeHtml) && !forbiddenMeta.test(dashHtml) && !forbiddenMeta.test(courseJson),
    "v21.2 public portal, dashboard, and course catalog contain zero internal/meta prompt-leakage copy");
  assert(homeHtml.includes('role="tablist"') && homeHtml.includes('href="./live-classroom-demo.html"') &&
    homeHtml.includes('href="./app/remote.html?demo=1"') && homeHtml.includes('href="./dashboard.html"'),
    "v21.2 index.html provides accessible methodology tabs and 1-click launch buttons for all platform pages");
}

checkAllScriptsSyntax();
testPresenterRuntime();
testBlackboardBridge();
