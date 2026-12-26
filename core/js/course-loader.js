/* ==========================================================================
   FiqhCatalog — محمّل المقررات والدروس الموحد (v20.0)
   يدعم توحيد المحرك لكامل المقرر والمقررات المستقبلية دون تكرار ملفات الواجهة.
   ========================================================================== */
(function () {
  "use strict";

  const FALLBACK_CATALOG = {
    defaultCourse: "islm-124",
    defaultPalette: "taibah",
    courses: [
      {
        id: "islm-124",
        code: "ISLM 124",
        title: "فقه الطهارة والصلاة",
        department: "قسم الدراسات الإسلامية",
        institution: "جامعة طيبة",
        reference: "العدة شرح العمدة — بهاء الدين المقدسي",
        courseFile: "courses/islm-124/course.json",
        readyLessonsCount: 1,
        plannedLessonsCount: 14
      }
    ]
  };

  const FALLBACK_COURSE = {
    id: "islm-124",
    code: "ISLM 124",
    title: "فقه الطهارة والصلاة",
    institution: "جامعة طيبة — قسم الدراسات الإسلامية",
    reference: "العدة شرح العمدة — بهاء الدين المقدسي",
    lessons: [
      {
        id: "lesson-01",
        number: 1,
        title: "كتاب الطهارة وباب أحكام المياه (المسائل ١–١٢)",
        shortTitle: "الدرس الأول: أحكام المياه",
        masailRange: "المسائل ١–١٢",
        hours: "ساعتان",
        dataVar: "LESSON_01_DATA",
        dataPath: "courses/islm-124/lessons/lesson-01/lesson.js",
        visualsPath: "courses/islm-124/lessons/lesson-01/styles/style-studio/studio-visuals.js",
        status: "ready"
      }
    ]
  };

  function getRootPrefix() {
    if (typeof document !== "undefined" && document.body && document.body.dataset && document.body.dataset.root) {
      return document.body.dataset.root;
    }
    return "./";
  }

  function joinRoot(relPath, customRoot) {
    const base = customRoot != null ? customRoot : getRootPrefix();
    const cleanBase = String(base || "./").replace(/\/+$/, "");
    const cleanRel = String(relPath || "").replace(/^\/+/, "");
    return cleanBase ? `${cleanBase}/${cleanRel}` : cleanRel;
  }

  function getParams() {
    try {
      const sp = new URLSearchParams((typeof location !== "undefined" && location.search) || "");
      return {
        course: (sp.get("course") || "islm-124").trim() || "islm-124",
        lesson: (sp.get("lesson") || "lesson-01").trim() || "lesson-01",
        palette: sp.get("palette") || "",
        code: (sp.get("code") || "").trim(),
        demo: sp.get("demo") === "1",
        mode: sp.get("mode") || ""
      };
    } catch {
      return { course: "islm-124", lesson: "lesson-01", palette: "", code: "", demo: false, mode: "" };
    }
  }

  async function fetchJSON(relPath, fallback, customRoot) {
    try {
      if (typeof fetch !== "function") return fallback;
      const res = await fetch(joinRoot(relPath, customRoot), { cache: "no-cache" });
      if (!res.ok) return fallback;
      return await res.json();
    } catch {
      return fallback;
    }
  }

  async function loadCatalog(customRoot) {
    return fetchJSON("courses/catalog.json", FALLBACK_CATALOG, customRoot);
  }

  async function loadCourse(courseId = "islm-124", customRoot) {
    const safeId = String(courseId || "islm-124").replace(/[^a-z0-9_-]/gi, "");
    return fetchJSON(`courses/${safeId}/course.json`, FALLBACK_COURSE, customRoot);
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (typeof document === "undefined") { resolve(false); return; }
      const existing = document.querySelector(`script[data-dynamic-src="${src}"]`);
      if (existing) { resolve(true); return; }
      const s = document.createElement("script");
      s.src = src;
      s.dataset.dynamicSrc = src;
      s.onload = () => resolve(true);
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  async function resolveLessonData(courseId = "islm-124", lessonId = "lesson-01", customRoot) {
    if (window.ACTIVE_LESSON_DATA && window.ACTIVE_LESSON_DATA._lessonId === lessonId) {
      return window.ACTIVE_LESSON_DATA;
    }
    if (lessonId === "lesson-01" && window.LESSON_01_DATA) {
      window.LESSON_01_DATA._courseId = courseId;
      window.LESSON_01_DATA._lessonId = lessonId;
      window.ACTIVE_LESSON_DATA = window.LESSON_01_DATA;
      return window.LESSON_01_DATA;
    }
    const course = await loadCourse(courseId, customRoot);
    const meta = (course.lessons || []).find((l) => l.id === lessonId && l.status === "ready")
      || (course.lessons || []).find((l) => l.status === "ready");
    if (!meta) return window.LESSON_01_DATA || null;

    if (meta.visualsPath && !window.StudioVisuals) {
      await loadScriptOnce(joinRoot(meta.visualsPath, customRoot)).catch(() => {});
    }
    if (meta.dataPath && !(meta.dataVar && window[meta.dataVar])) {
      await loadScriptOnce(joinRoot(meta.dataPath, customRoot)).catch(() => {});
    }
    const dataObj = (meta.dataVar && window[meta.dataVar]) || window.LESSON_01_DATA || null;
    if (dataObj) {
      dataObj._courseId = course.id || courseId;
      dataObj._lessonId = meta.id;
      window.ACTIVE_LESSON_DATA = dataObj;
    }
    return dataObj;
  }

  function buildPageUrl(pageName, opts = {}) {
    const p = Object.assign({ course: "islm-124", lesson: "lesson-01" }, opts);
    const root = opts.root != null ? opts.root : getRootPrefix();
    let target = "index.html";
    if (pageName === "presenter") target = "app/presenter.html";
    else if (pageName === "student") target = "app/student.html";
    else if (pageName === "study") target = "app/study.html";
    else if (pageName === "remote") target = "app/remote.html";
    else if (pageName === "dashboard") target = "dashboard.html";
    else if (pageName === "home") target = "index.html";

    const q = new URLSearchParams();
    if (pageName !== "home" && pageName !== "dashboard") {
      if (p.course && p.course !== "islm-124") q.set("course", p.course);
      if (p.lesson && p.lesson !== "lesson-01") q.set("lesson", p.lesson);
    }
    if (p.code) q.set("code", p.code);
    if (p.rt) q.set("rt", p.rt);
    if (p.sectionId) q.set("section", p.sectionId);
    if (p.palette) q.set("palette", p.palette);
    if (p.demo) q.set("demo", "1");
    if (p.mode) q.set("mode", p.mode);

    const qs = q.toString();
    return `${joinRoot(target, root)}${qs ? `?${qs}` : ""}`;
  }

  function readStudyProgress(lessonId = "lesson-01") {
    try {
      const map = JSON.parse(localStorage.getItem("fiqh_progress_summary_v1") || "{}");
      if (map[lessonId]) return map[lessonId];
      if (lessonId === "lesson-01") {
        const legacy = JSON.parse(localStorage.getItem("fiqh01:study_manuscript") || "null");
        if (legacy && typeof legacy === "object") {
          const answered = (legacy.warmup || []).length + Object.keys(legacy.quiz || {}).length;
          return { pct: answered > 0 ? Math.min(100, Math.round((answered / 19) * 100)) : 0, updatedAt: null };
        }
      }
      return { pct: 0, updatedAt: null };
    } catch {
      return { pct: 0, updatedAt: null };
    }
  }

  function saveStudyProgress(lessonId, pct) {
    try {
      const map = JSON.parse(localStorage.getItem("fiqh_progress_summary_v1") || "{}");
      map[lessonId || "lesson-01"] = { pct: Math.max(0, Math.min(100, Number(pct) || 0)), updatedAt: new Date().toISOString() };
      localStorage.setItem("fiqh_progress_summary_v1", JSON.stringify(map));
    } catch {}
  }

  window.FiqhCatalog = {
    getRootPrefix,
    joinRoot,
    getParams,
    loadCatalog,
    loadCourse,
    resolveLessonData,
    buildPageUrl,
    readStudyProgress,
    saveStudyProgress
  };
})();
