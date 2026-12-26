/* FiqhCore v5 — النواة المشتركة لمنصة دروس الفقه التفاعلية (v21.0)
 * - عزل تام متعدد الأساتذة (Multi-Tenant RLS) + شعب دائمة طوال الفصل + جلسات دروس مستقلة.
 * - زر القفل الموحّد: قفل الإجابات يكشف الصواب تلقائيًّا، وفتحها يخفيه لجولة جديدة.
 * - دعم ريموت الأستاذ الآمن من الجوال (remote_token) + الدخول السهل (بريد/رابط سحري/تسجيل أستاذ جديد).
 * - دعم ثلاثي الأوضاع: Supabase السحابي، البث المحلي Wi-Fi (lan-live)، والوضع المحلي (local/demo).
 */
(function () {
  "use strict";

  const CHANNEL_NAME = "fiqh-live-classroom-v4";
  const STORAGE_KEY = "fiqh_live_state_v4";
  const LOCAL_SECTIONS_KEY = "fiqh_local_sections_v5";
  const LOCAL_SESSIONS_KEY = "fiqh_local_sessions_v5";
  const CFG = window.FIQH_CONFIG || {};

  const defaultState = {
    sessionCode: CFG.defaultSessionCode || "4829",
    sectionId: null,
    courseCode: "ISLM 124",
    lessonId: "lesson-01",
    sessionTitle: "",
    currentStation: 0,
    isLocked: false,
    revealAnswer: false,
    allowOpenJoin: true,
    roster: [],
    responses: {} // key: `${student_id}::${activity_id}`
  };

  function getUrlMode() {
    try {
      return (typeof window !== "undefined" && window.location && window.location.search)
        ? new URLSearchParams(window.location.search).get("mode")
        : null;
    } catch {
      return null;
    }
  }

  function isPrivateHost(hostname) {
    const h = String(hostname || "").toLowerCase();
    if (!h) return false;
    if (h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "[::1]") return true;
    if (h.startsWith("192.168.") || h.startsWith("10.")) return true;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
    if (h.startsWith("100.")) return true;
    return false;
  }

  function hasSupabaseConfig() {
    const urlMode = getUrlMode();
    if (urlMode === "local" || urlMode === "lan") return false;
    return (
      CFG.mode !== "local" &&
      Boolean(CFG.supabaseUrl && CFG.supabaseAnonKey) &&
      typeof window.supabase !== "undefined" &&
      typeof window.supabase.createClient === "function"
    );
  }

  const PUBLIC_SESSION_COLS = [
    "id",
    "session_code",
    "course_code",
    "lesson_id",
    "session_title",
    "current_station",
    "is_locked",
    "reveal_answer",
    "allow_open_join",
    "is_active",
    "created_at",
    "updated_at"
  ];
  const PUBLIC_SESSION_SELECT = PUBLIC_SESSION_COLS.join(",");

  let engineMode = hasSupabaseConfig() ? "supabase" : "local";
  let lanOrigin = null;
  let lanEventSource = null;
  let lanPollTimer = null;
  let supabasePollTimer = null;
  let modeReadyPromise = null;
  let currentRemoteToken = "";
  const sb = hasSupabaseConfig()
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey)
    : null;

  function applySessionSnapshot(sess) {
    if (!sess || typeof sess !== "object") return;
    state.sessionCode = sess.sessionCode || sess.session_code || state.sessionCode;
    state.sectionId = sess.sectionId ?? sess.section_id ?? state.sectionId ?? null;
    state.courseCode = sess.courseCode || sess.course_code || state.courseCode || "ISLM 124";
    state.lessonId = sess.lessonId || sess.lesson_id || state.lessonId || "lesson-01";
    state.sessionTitle = sess.sessionTitle ?? sess.session_title ?? state.sessionTitle ?? "";
    state.currentStation = Number(sess.currentStation ?? sess.current_station ?? 0);
    state.isLocked = Boolean(sess.isLocked ?? sess.is_locked);
    state.revealAnswer = Boolean(sess.revealAnswer ?? sess.reveal_answer ?? state.isLocked);
    state.allowOpenJoin = (sess.allowOpenJoin ?? sess.allow_open_join) !== false;
    if (Array.isArray(sess.roster)) {
      state.roster = sess.roster;
    }
    if (sess.responses && typeof sess.responses === "object") {
      state.responses = sess.responses;
    }
    notifyAll();
  }

  function clearLanSync() {
    if (lanEventSource) {
      try { lanEventSource.close(); } catch {}
      lanEventSource = null;
    }
    if (lanPollTimer) {
      try { clearInterval(lanPollTimer); } catch {}
      lanPollTimer = null;
    }
  }

  function subscribeLan(sessionCode) {
    clearLanSync();
    const code = encodeURIComponent(sessionCode);
    if (typeof EventSource !== "undefined") {
      try {
        lanEventSource = new EventSource(`/api/local-sync/events?code=${code}`);
        lanEventSource.onmessage = (ev) => {
          try {
            const snap = JSON.parse(ev.data);
            applySessionSnapshot(snap);
          } catch {}
        };
      } catch {}
    }
    if (typeof fetch === "function" && typeof setInterval === "function") {
      lanPollTimer = setInterval(async () => {
        try {
          const r = await fetch(`/api/local-sync/state?code=${code}`, { cache: "no-store" });
          if (!r.ok) return;
          const j = await r.json();
          if (j && j.ok && j.session) applySessionSnapshot(j.session);
        } catch {}
      }, 2500);
    }
  }

  async function lanPost(endpoint, payload) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify(payload || {})
    });
    const data = await res.json().catch(() => ({ ok: false, error: "Invalid server response" }));
    return data;
  }

  function ensureReady() {
    if (modeReadyPromise) return modeReadyPromise;
    modeReadyPromise = (async () => {
      const urlMode = getUrlMode();
      if (
        urlMode !== "supabase" &&
        urlMode !== "local" &&
        typeof window !== "undefined" &&
        window.location &&
        isPrivateHost(window.location.hostname) &&
        typeof fetch === "function"
      ) {
        let timer = null;
        try {
          const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
          if (ctrl) timer = setTimeout(() => { try { ctrl.abort(); } catch {} }, 1200);
          const res = await fetch("/api/local-sync/ping", {
            cache: "no-store",
            signal: ctrl ? ctrl.signal : undefined
          });
          if (res && res.ok) {
            const data = await res.json();
            if (data && data.ok && data.mode === "lan-live") {
              engineMode = "lan-live";
              lanOrigin = data.origin || window.location.origin;
              clearSupabaseChannels();
            }
          }
        } catch {
          // Static server or offline — keep existing supabase/local mode
        } finally {
          if (timer) clearTimeout(timer);
        }
      }
      return engineMode;
    })();
    return modeReadyPromise;
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return Object.assign(structuredClone(defaultState), JSON.parse(raw));
    } catch {
      return structuredClone(defaultState);
    }
  }

  function loadLocalJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveLocalJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  let state = loadLocalState();
  let activeChannels = [];
  const stateListeners = new Set();
  const aggListeners = new Map();
  const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

  function notifyAll() {
    stateListeners.forEach((fn) => fn(state));
    aggListeners.forEach((callbacks, activityId) => {
      const list = Object.values(state.responses).filter((r) => r.activity_id === activityId);
      callbacks.forEach((fn) => fn(list, state));
    });
  }

  function saveLocalAndBroadcast() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    if (bc) bc.postMessage({ type: "STATE_SYNC", state });
    notifyAll();
  }

  if (engineMode === "local") {
    if (bc) {
      bc.onmessage = (ev) => {
        if (ev.data && ev.data.type === "STATE_SYNC") {
          state = ev.data.state;
          notifyAll();
        }
      };
    }
    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("storage", (ev) => {
        if (ev.key === STORAGE_KEY) {
          state = loadLocalState();
          notifyAll();
        }
      });
    }
  }

  function clearSupabaseChannels() {
    if (supabasePollTimer) {
      try { clearInterval(supabasePollTimer); } catch {}
      supabasePollTimer = null;
    }
    if (!sb) return;
    activeChannels.forEach((ch) => {
      try { sb.removeChannel(ch); } catch {}
    });
    activeChannels = [];
  }

  async function syncSessionFromSupabase(sessionCode, includeResponses) {
    if (!sb) return;
    let { data: sess, error: sessErr } = await sb
      .from("live_sessions")
      .select(includeResponses ? "*" : PUBLIC_SESSION_SELECT)
      .eq("session_code", sessionCode)
      .maybeSingle();

    if ((!sess && sessErr) && includeResponses) {
      const pubRes = await sb
        .from("live_sessions")
        .select(PUBLIC_SESSION_SELECT)
        .eq("session_code", sessionCode)
        .maybeSingle();
      sess = pubRes.data || null;
    }

    if (sess) {
      state.sessionCode = sess.session_code;
      state.sectionId = sess.section_id || null;
      state.courseCode = sess.course_code || "ISLM 124";
      state.lessonId = sess.lesson_id || "lesson-01";
      state.sessionTitle = sess.session_title || "";
      state.currentStation = Number(sess.current_station || 0);
      state.isLocked = Boolean(sess.is_locked);
      state.revealAnswer = Boolean(sess.reveal_answer || sess.is_locked);
      state.allowOpenJoin = sess.allow_open_join !== false;
      state.roster = Array.isArray(sess.roster) ? sess.roster : [];

      // If linked to a persistent section, pull the authoritative section roster for the instructor dashboard
      if (sess.section_id && includeResponses) {
        const { data: sec } = await sb
          .from("sections")
          .select("roster, allow_open_join")
          .eq("id", sess.section_id)
          .maybeSingle();
        if (sec) {
          if (Array.isArray(sec.roster) && sec.roster.length > 0) state.roster = sec.roster;
          state.allowOpenJoin = sec.allow_open_join !== false;
        }
      }
    }

    if (includeResponses) {
      const { data: rows } = await sb
        .from("responses")
        .select("*")
        .eq("session_code", sessionCode);
      const map = {};
      (rows || []).forEach((r) => {
        map[`${r.student_id}::${r.activity_id}`] = {
          student_id: r.student_id,
          student_name: r.student_name,
          activity_id: r.activity_id,
          payload: r.payload,
          is_correct: r.is_correct,
          ts: r.updated_at
        };
      });
      state.responses = map;
    }
    notifyAll();
  }

  function subscribeSupabase(sessionCode, includeResponses) {
    if (!sb) return;
    clearSupabaseChannels();

    const pgOpts = {
      event: "*",
      schema: "public",
      table: "live_sessions",
      filter: `session_code=eq.${sessionCode}`
    };
    if (!includeResponses) {
      pgOpts.select = PUBLIC_SESSION_COLS;
    }

    const sessCh = sb
      .channel(`fiqh-session-${sessionCode}`)
      .on(
        "postgres_changes",
        pgOpts,
        (payload) => {
          const row = payload.new;
          if (!row) return;
          state.sessionCode = row.session_code;
          state.sectionId = row.section_id || state.sectionId || null;
          state.courseCode = row.course_code || state.courseCode || "ISLM 124";
          state.lessonId = row.lesson_id || "lesson-01";
          state.sessionTitle = row.session_title || state.sessionTitle || "";
          state.currentStation = Number(row.current_station || 0);
          state.isLocked = Boolean(row.is_locked);
          state.revealAnswer = Boolean(row.reveal_answer || row.is_locked);
          state.allowOpenJoin = row.allow_open_join !== false;
          if (Array.isArray(row.roster) && row.roster.length > 0) {
            state.roster = row.roster;
          }
          notifyAll();
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          if (supabasePollTimer) {
            try { clearInterval(supabasePollTimer); } catch {}
            supabasePollTimer = null;
          }
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          if (!supabasePollTimer) {
            supabasePollTimer = setInterval(() => {
              syncSessionFromSupabase(sessionCode, includeResponses).catch(() => {});
            }, 3000);
          }
        }
      });
    activeChannels.push(sessCh);

    if (includeResponses) {
      const respCh = sb
        .channel(`fiqh-responses-${sessionCode}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "responses", filter: `session_code=eq.${sessionCode}` },
          (payload) => {
            if (payload.eventType === "DELETE") {
              const oldRow = payload.old;
              if (oldRow && oldRow.student_id && oldRow.activity_id) {
                delete state.responses[`${oldRow.student_id}::${oldRow.activity_id}`];
              } else {
                syncSessionFromSupabase(sessionCode, true);
                return;
              }
            } else if (payload.new) {
              const r = payload.new;
              state.responses[`${r.student_id}::${r.activity_id}`] = {
                student_id: r.student_id,
                student_name: r.student_name,
                activity_id: r.activity_id,
                payload: r.payload,
                is_correct: r.is_correct,
                ts: r.updated_at
              };
            }
            notifyAll();
          }
        )
        .subscribe();
      activeChannels.push(respCh);
    }
  }

  async function pushSessionPatch(patch) {
    await ensureReady();
    Object.assign(state, patch);
    if (engineMode === "lan-live") {
      const data = await lanPost("/api/local-sync/patch", { sessionCode: state.sessionCode, patch });
      if (data && data.ok && data.session) applySessionSnapshot(data.session);
      else notifyAll();
      return data && data.ok ? { ok: true } : { ok: false, error: (data && data.error) || "sync_error" };
    }
    if (engineMode === "local") {
      saveLocalAndBroadcast();
      return { ok: true };
    }
    const dbPatch = {};
    if ("lessonId" in patch) dbPatch.lesson_id = patch.lessonId;
    if ("courseCode" in patch) dbPatch.course_code = patch.courseCode;
    if ("sessionTitle" in patch) dbPatch.session_title = patch.sessionTitle;
    if ("currentStation" in patch) dbPatch.current_station = patch.currentStation;
    if ("isLocked" in patch) dbPatch.is_locked = patch.isLocked;
    if ("revealAnswer" in patch) dbPatch.reveal_answer = patch.revealAnswer;
    if ("allowOpenJoin" in patch) dbPatch.allow_open_join = patch.allowOpenJoin;
    if ("roster" in patch && !state.sectionId) dbPatch.roster = patch.roster;
    dbPatch.updated_at = new Date().toISOString();

    const { error } = await sb
      .from("live_sessions")
      .update(dbPatch)
      .eq("session_code", state.sessionCode);

    // If session belongs to a persistent section, persist roster/openJoin on the section privately
    if (state.sectionId && ("roster" in patch || "allowOpenJoin" in patch)) {
      const secPatch = { updated_at: new Date().toISOString() };
      if ("roster" in patch) secPatch.roster = patch.roster;
      if ("allowOpenJoin" in patch) secPatch.allow_open_join = patch.allowOpenJoin;
      await sb.from("sections").update(secPatch).eq("id", state.sectionId);
    }

    notifyAll();
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  window.FiqhCore = {
    getMode: () => engineMode,
    getLanOrigin: () => lanOrigin,
    getState: () => state,
    getRemoteToken: () => currentRemoteToken,
    ensureReady,

    onSessionState(cb) {
      stateListeners.add(cb);
      cb(state);
      return () => stateListeners.delete(cb);
    },

    onAggregate(activityId, cb) {
      if (!aggListeners.has(activityId)) aggListeners.set(activityId, new Set());
      aggListeners.get(activityId).add(cb);
      const list = Object.values(state.responses).filter((r) => r.activity_id === activityId);
      cb(list, state);
      return () => aggListeners.get(activityId).delete(cb);
    },

    async getInstructorUser() {
      await ensureReady();
      if (engineMode === "lan-live") return { email: "lan@taibah.edu.sa", local: true };
      if (engineMode === "local") return { email: "local@taibah.edu.sa", local: true };
      const { data } = await sb.auth.getUser();
      return data ? data.user : null;
    },

    async signInInstructor(email, password) {
      await ensureReady();
      if (engineMode === "lan-live" || engineMode === "local") return { ok: true };
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: error.message };
      return { ok: true, user: data.user };
    },

    async signUpInstructor(email, password, fullName = "") {
      await ensureReady();
      if (engineMode === "lan-live" || engineMode === "local") return { ok: true, needsConfirm: false };
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName || email.split("@")[0] },
          emailRedirectTo: typeof location !== "undefined" ? location.href : undefined
        }
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true, user: data.user, needsConfirm: !data.session };
    },

    async sendMagicLink(email) {
      await ensureReady();
      if (engineMode === "lan-live" || engineMode === "local") return { ok: true };
      const { error } = await sb.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: typeof location !== "undefined" ? location.href : undefined }
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },

    async signOutInstructor() {
      clearLanSync();
      currentRemoteToken = "";
      if (engineMode === "supabase" && sb) await sb.auth.signOut();
      clearSupabaseChannels();
    },

    // --- Persistent Semester Sections API (v20.1) ---
    async listSections() {
      await ensureReady();
      if (engineMode !== "supabase") {
        return loadLocalJSON(LOCAL_SECTIONS_KEY, []);
      }
      const user = await this.getInstructorUser();
      if (!user) return [];
      const { data, error } = await sb
        .from("sections")
        .select("*")
        .eq("instructor_id", user.id)
        .order("updated_at", { ascending: false });
      if (error || !Array.isArray(data)) return [];
      return data;
    },

    async createSection({ courseCode = "ISLM 124", sectionCode, term = "1448-1", title = "", roster = [], allowOpenJoin = true }) {
      await ensureReady();
      const cleanCode = String(sectionCode || "").trim();
      if (!cleanCode) return { ok: false, error: "يرجى إدخال رقم الشعبة" };

      if (engineMode !== "supabase") {
        const list = loadLocalJSON(LOCAL_SECTIONS_KEY, []);
        const rec = {
          id: "sec-" + Date.now(),
          course_code: courseCode,
          section_code: cleanCode,
          term,
          title: title || `شعبة ${cleanCode}`,
          roster: Array.isArray(roster) ? roster : [],
          allow_open_join: Boolean(allowOpenJoin),
          updated_at: new Date().toISOString()
        };
        list.unshift(rec);
        saveLocalJSON(LOCAL_SECTIONS_KEY, list);
        return { ok: true, section: rec };
      }

      const user = await this.getInstructorUser();
      if (!user) return { ok: false, reason: "auth_required" };

      const { data, error } = await sb
        .from("sections")
        .insert({
          instructor_id: user.id,
          course_code: courseCode,
          section_code: cleanCode,
          term,
          title: title || `شعبة ${cleanCode}`,
          roster: Array.isArray(roster) ? roster : [],
          allow_open_join: Boolean(allowOpenJoin),
          updated_at: new Date().toISOString()
        })
        .select("*")
        .single();
      if (error) return { ok: false, error: error.message };
      return { ok: true, section: data };
    },

    async updateSection(sectionId, patch) {
      await ensureReady();
      if (engineMode !== "supabase") {
        const list = loadLocalJSON(LOCAL_SECTIONS_KEY, []);
        const idx = list.findIndex((s) => s.id === sectionId);
        if (idx === -1) return { ok: false, error: "not_found" };
        list[idx] = Object.assign({}, list[idx], patch, { updated_at: new Date().toISOString() });
        saveLocalJSON(LOCAL_SECTIONS_KEY, list);
        return { ok: true, section: list[idx] };
      }
      const dbPatch = Object.assign({}, patch, { updated_at: new Date().toISOString() });
      const { data, error } = await sb
        .from("sections")
        .update(dbPatch)
        .eq("id", sectionId)
        .select("*")
        .single();
      if (error) return { ok: false, error: error.message };
      return { ok: true, section: data };
    },

    async startSectionLessonSession({ sectionId = null, courseCode = "ISLM 124", lessonId = "lesson-01", sessionTitle = "" }) {
      await ensureReady();
      if (engineMode !== "supabase") {
        const code = this.generateSessionCode();
        const sections = loadLocalJSON(LOCAL_SECTIONS_KEY, []);
        const sec = sections.find((s) => s.id === sectionId);
        state.sessionCode = code;
        state.sectionId = sectionId;
        state.courseCode = courseCode;
        state.lessonId = lessonId;
        state.sessionTitle = sessionTitle;
        state.currentStation = 0;
        state.isLocked = false;
        state.revealAnswer = false;
        state.roster = sec ? (sec.roster || []) : [];
        state.allowOpenJoin = sec ? sec.allow_open_join !== false : true;
        state.responses = {};
        if (engineMode === "lan-live") {
          await lanPost("/api/local-sync/init", { sessionCode: code, lessonId });
          subscribeLan(code);
        } else {
          saveLocalAndBroadcast();
        }
        const sessList = loadLocalJSON(LOCAL_SESSIONS_KEY, []);
        sessList.unshift({
          session_code: code,
          section_id: sectionId,
          course_code: courseCode,
          lesson_id: lessonId,
          session_title: sessionTitle,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
        saveLocalJSON(LOCAL_SESSIONS_KEY, sessList);
        return { ok: true, sessionCode: code, remoteToken: "" };
      }

      const { data, error } = await sb.rpc("start_section_lesson_session", {
        p_section_id: sectionId || null,
        p_course_code: courseCode,
        p_lesson_id: lessonId,
        p_session_title: sessionTitle
      });
      if (error) return { ok: false, error: error.message };
      if (!data || !data.ok) return data || { ok: false, error: "failed_to_start" };
      currentRemoteToken = data.remote_token || "";
      await syncSessionFromSupabase(data.session_code, true);
      subscribeSupabase(data.session_code, true);
      return { ok: true, sessionCode: data.session_code, remoteToken: currentRemoteToken };
    },

    async ensureRemoteToken(sessionCode) {
      await ensureReady();
      if (engineMode !== "supabase" || !sb) return "";
      const { data, error } = await sb.rpc("ensure_session_remote", {
        p_session_code: String(sessionCode || state.sessionCode || "").trim()
      });
      if (!error && data && data.ok && data.remote_token) {
        currentRemoteToken = data.remote_token;
        return currentRemoteToken;
      }
      return "";
    },

    async rotateRemoteToken(sessionCode) {
      await ensureReady();
      if (engineMode !== "supabase" || !sb) return "";
      const { data, error } = await sb.rpc("rotate_session_remote", {
        p_session_code: String(sessionCode || state.sessionCode || "").trim()
      });
      if (!error && data && data.ok && data.remote_token) {
        currentRemoteToken = data.remote_token;
        return currentRemoteToken;
      }
      return "";
    },

    async remoteGetState(sessionCode, remoteToken) {
      await ensureReady();
      if (engineMode !== "supabase" || !sb) {
        return {
          ok: true,
          participants: new Set(Object.values(state.responses || {}).map((r) => r.student_id)).size,
          session: {
            session_code: state.sessionCode,
            lesson_id: state.lessonId,
            current_station: state.currentStation,
            is_locked: state.isLocked,
            reveal_answer: state.revealAnswer
          }
        };
      }
      const { data, error } = await sb.rpc("remote_get_state", {
        p_session_code: String(sessionCode || "").trim(),
        p_remote_token: String(remoteToken || "").trim()
      });
      if (error) return { ok: false, error: error.message };
      return data || { ok: false, reason: "unknown" };
    },

    async remoteUpdateSession(sessionCode, remoteToken, station, isLocked, revealAnswer) {
      await ensureReady();
      if (engineMode !== "supabase" || !sb) {
        return pushSessionPatch({
          currentStation: station,
          isLocked: Boolean(isLocked),
          revealAnswer: Boolean(revealAnswer ?? isLocked)
        });
      }
      const { data, error } = await sb.rpc("remote_update_session", {
        p_session_code: String(sessionCode || "").trim(),
        p_remote_token: String(remoteToken || "").trim(),
        p_station: station,
        p_is_locked: isLocked,
        p_reveal_answer: revealAnswer
      });
      if (error) return { ok: false, error: error.message };
      return data || { ok: false, reason: "unknown" };
    },

    async getSectionSemesterData(sectionId) {
      await ensureReady();
      if (engineMode !== "supabase" || !sb) {
        const sections = loadLocalJSON(LOCAL_SECTIONS_KEY, []);
        const sec = sections.find((s) => s.id === sectionId) || { id: sectionId, section_code: state.sessionCode, roster: state.roster || [] };
        const sessions = loadLocalJSON(LOCAL_SESSIONS_KEY, []).filter((x) => !sectionId || x.section_id === sectionId);
        const byCode = {};
        byCode[state.sessionCode] = Object.values(state.responses || {});
        return { ok: true, section: sec, sessions, responsesBySession: byCode };
      }
      const { data: sec } = await sb.from("sections").select("*").eq("id", sectionId).maybeSingle();
      if (!sec) return { ok: false, error: "section_not_found" };
      const { data: sessions } = await sb
        .from("live_sessions")
        .select("session_code, course_code, lesson_id, session_title, created_at, updated_at")
        .eq("section_id", sectionId)
        .order("created_at", { ascending: true });
      const codes = (sessions || []).map((s) => s.session_code);
      const responsesBySession = {};
      if (codes.length) {
        const { data: allResp } = await sb
          .from("responses")
          .select("*")
          .in("session_code", codes);
        (allResp || []).forEach((r) => {
          (responsesBySession[r.session_code] ||= []).push(r);
        });
      }
      return { ok: true, section: sec, sessions: sessions || [], responsesBySession };
    },

    async listSavedSessions(sectionId = null) {
      await ensureReady();
      if (engineMode === "lan-live") {
        try {
          const r = await fetch("/api/local-sync/sessions", { cache: "no-store" });
          const j = await r.json();
          if (j && j.ok && Array.isArray(j.sessions)) return j.sessions;
        } catch {}
        return [];
      }
      if (engineMode === "local") {
        return [{
          session_code: state.sessionCode,
          section_id: state.sectionId,
          lesson_id: state.lessonId,
          session_title: state.sessionTitle,
          roster_count: (state.roster || []).length,
          allow_open_join: state.allowOpenJoin !== false,
          updated_at: new Date().toISOString()
        }];
      }
      const user = await this.getInstructorUser();
      if (!user) return [];
      let q = sb
        .from("live_sessions")
        .select("session_code, section_id, course_code, lesson_id, session_title, roster, allow_open_join, is_active, created_at, updated_at")
        .eq("instructor_id", user.id)
        .eq("is_active", true)
        .order("updated_at", { ascending: false })
        .limit(40);
      if (sectionId) q = q.eq("section_id", sectionId);
      const { data, error } = await q;
      if (error || !Array.isArray(data)) return [];
      return data.map((row) => ({
        session_code: row.session_code,
        section_id: row.section_id || null,
        course_code: row.course_code || "ISLM 124",
        lesson_id: row.lesson_id || "lesson-01",
        session_title: row.session_title || "",
        roster_count: Array.isArray(row.roster) ? row.roster.length : 0,
        allow_open_join: row.allow_open_join !== false,
        created_at: row.created_at,
        updated_at: row.updated_at
      }));
    },

    async initInstructorSession(sessionCode, lessonId = "lesson-01") {
      await ensureReady();
      const code = String(sessionCode || state.sessionCode || CFG.defaultSessionCode || "4829").trim();
      state.sessionCode = code;
      state.lessonId = lessonId;

      if (engineMode === "lan-live") {
        const data = await lanPost("/api/local-sync/init", { sessionCode: code, lessonId });
        if (!data || !data.ok) return { ok: false, error: (data && data.error) || "lan_init_failed" };
        applySessionSnapshot(data.session);
        subscribeLan(code);
        return { ok: true, sessionCode: code, mode: "lan-live" };
      }

      if (engineMode === "local") {
        saveLocalAndBroadcast();
        return { ok: true, sessionCode: code };
      }

      const user = await this.getInstructorUser();
      if (!user) return { ok: false, reason: "auth_required" };

      const { data: existing } = await sb
        .from("live_sessions")
        .select("*")
        .eq("session_code", code)
        .maybeSingle();

      if (!existing) {
        const { error } = await sb.from("live_sessions").insert({
          session_code: code,
          instructor_id: user.id,
          course_code: "ISLM 124",
          lesson_id: lessonId,
          current_station: 0,
          is_locked: false,
          reveal_answer: false,
          allow_open_join: true,
          roster: [],
          is_active: true
        });
        if (error) return { ok: false, error: error.message };
      } else if (existing.instructor_id && existing.instructor_id !== user.id) {
        return { ok: false, error: "هذا الكود مستخدم لدى أستاذ آخر — يرجى اختيار كود جديد أو بدء جلسة من لوحة الأستاذ." };
      }

      await syncSessionFromSupabase(code, true);
      await this.ensureRemoteToken(code);
      subscribeSupabase(code, true);
      return { ok: true, sessionCode: code, remoteToken: currentRemoteToken };
    },

    generateSessionCode() {
      return String(Math.floor(1000 + Math.random() * 9000));
    },

    async setStation(index) {
      return pushSessionPatch({ currentStation: index, isLocked: false, revealAnswer: false });
    },

    async toggleLock() {
      const nextLocked = !state.isLocked;
      return pushSessionPatch({ isLocked: nextLocked, revealAnswer: nextLocked });
    },

    async toggleReveal() {
      const nextRev = !state.revealAnswer;
      return pushSessionPatch({ revealAnswer: nextRev, isLocked: nextRev });
    },

    async setOpenJoin(allowed) {
      return pushSessionPatch({ allowOpenJoin: Boolean(allowed) });
    },

    async setRoster(rosterArray) {
      return pushSessionPatch({ roster: Array.isArray(rosterArray) ? rosterArray : [] });
    },

    async resetResponses() {
      await ensureReady();
      state.responses = {};
      if (engineMode === "lan-live") {
        const data = await lanPost("/api/local-sync/reset", { sessionCode: state.sessionCode });
        notifyAll();
        return data && data.ok ? { ok: true } : { ok: false, error: (data && data.error) || "lan_reset_failed" };
      }
      if (engineMode === "local") {
        saveLocalAndBroadcast();
        return { ok: true };
      }
      const { error } = await sb
        .from("responses")
        .delete()
        .eq("session_code", state.sessionCode);
      notifyAll();
      return error ? { ok: false, error: error.message } : { ok: true };
    },

    async joinAsStudent(sessionCode, studentId, studentName = "") {
      await ensureReady();
      const code = String(sessionCode || "").trim();
      const cleanId = String(studentId || "").trim();
      const cleanName = String(studentName || "").trim();

      if (!code || !cleanId) return { ok: false, reason: "missing_fields" };

      if (engineMode === "lan-live") {
        const data = await lanPost("/api/local-sync/join", {
          sessionCode: code,
          studentId: cleanId,
          studentName: cleanName
        });
        if (!data || !data.ok) return data || { ok: false, reason: "unknown" };
        applySessionSnapshot(data.session);
        subscribeLan(code);
        return { ok: true, student: data.student, session: state };
      }

      if (engineMode === "local") {
        state = loadLocalState();
        if (code !== state.sessionCode) return { ok: false, reason: "session_not_found" };
        const match = (state.roster || []).find((s) => s.student_id === cleanId);
        if (match) return { ok: true, student: match, session: state };
        if (!state.allowOpenJoin) return { ok: false, reason: "not_in_roster" };
        return {
          ok: true,
          student: { student_id: cleanId, username: "s" + cleanId, name: cleanName || `طالب #${cleanId}` },
          session: state
        };
      }

      const { data, error } = await sb.rpc("join_live_session", {
        p_session_code: code,
        p_student_id: cleanId,
        p_student_name: cleanName
      });

      if (error) return { ok: false, error: error.message };
      if (!data || !data.ok) return data || { ok: false, reason: "unknown" };

      state.sessionCode = data.session.session_code;
      state.courseCode = data.session.course_code || "ISLM 124";
      state.lessonId = data.session.lesson_id;
      state.currentStation = Number(data.session.current_station || 0);
      state.isLocked = Boolean(data.session.is_locked);
      state.revealAnswer = Boolean(data.session.reveal_answer || data.session.is_locked);

      subscribeSupabase(code, false);
      notifyAll();
      return { ok: true, student: data.student, session: state };
    },

    async submitResponse(student, activityId, payload, isCorrect = null) {
      await ensureReady();
      if (state.isLocked) return { ok: false, reason: "locked" };

      if (engineMode === "lan-live") {
        return lanPost("/api/local-sync/submit", {
          sessionCode: state.sessionCode,
          student,
          activityId,
          payload,
          isCorrect
        });
      }

      if (engineMode === "local") {
        const key = `${student.student_id}::${activityId}`;
        state.responses[key] = {
          student_id: student.student_id,
          student_name: student.name,
          activity_id: activityId,
          payload,
          is_correct: isCorrect,
          ts: new Date().toISOString()
        };
        saveLocalAndBroadcast();
        return { ok: true };
      }

      const { data, error } = await sb.rpc("submit_student_response", {
        p_session_code: state.sessionCode,
        p_student_id: student.student_id,
        p_student_name: student.name,
        p_activity_id: activityId,
        p_payload: payload,
        p_is_correct: isCorrect
      });

      if (error) return { ok: false, error: error.message };
      return data || { ok: true };
    }
  };
})();
