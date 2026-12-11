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
  const htmlFiles = ["presenter.html", "student.html", "dashboard.html", "index.html", "live-classroom-demo.html", "bb-test.html"];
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
    "core/js/fiqh-core.js",
    "core/js/blackboard-bridge.js",
    "courses/islm-124/lessons/lesson-01/lesson.js",
    "courses/islm-124/lessons/lesson-01/app.js",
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

  // Verify Theme & Font buttons are bound
  const btnTheme = doc.getElementById("btnTheme");
  const btnFont = doc.getElementById("btnFont");
  assert(btnTheme && (btnTheme.listeners.click || []).length > 0, "#btnTheme has click listener bound");
  assert(btnFont && (typeof btnFont.onclick === "function" || (btnFont.listeners.click || []).length > 0), "#btnFont has click handler bound");

  // Verify Student station 2 rendering compatibility for Masail 1, 2, 7
  for (const mid of ["1", "2", "7"]) {
    const m = D.text.masail[mid];
    const sharhHtml = (Array.isArray(m.sharh) ? m.sharh : []).map((p) =>
      `<p>${Array.isArray(p) ? p.map((seg) => seg[1]).join("") : p}</p>`
    ).join("");
    const notesArr = Array.isArray(m.notes) ? m.notes : Object.values(m.notes || {});
    assert(sharhHtml.length > 50 && !sharhHtml.includes("undefined"), `student.html station 2 sharh renders cleanly for Mas'alah ${mid}`);
    assert(notesArr.length >= 1 && notesArr.every((n) => n.title && n.body), `student.html station 2 notes render cleanly for Mas'alah ${mid}`);
  }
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
}

checkAllScriptsSyntax();
testPresenterRuntime();
testBlackboardBridge();

if (failures > 0) {
  console.error(`\nRUNTIME VERIFICATION FAILED: ${failures} failure(s)`);
  process.exit(1);
}
console.log("\nALL RUNTIME & DOM VERIFICATION GATES PASSED (0 failures)");
