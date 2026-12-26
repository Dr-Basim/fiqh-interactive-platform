/* FiqhCore v4 — النواة المشتركة لمنصة دروس الفقه التفاعلية
 * - في وضع الإنتاج يبدأ كشف الشعبة فارغًا تمامًا [] دون أي أسماء تجريبية افتراضية.
 * - زر القفل الموحّد: قفل الإجابات يكشف الصواب تلقائيًّا، وفتحها يخفيه لجولة جديدة.
 * - دعم قائمة القاعات/الشعب المحفوظة في Supabase للتبديل بضغطة واحدة.
 */
(function () {
  "use strict";

  const CHANNEL_NAME = "fiqh-live-classroom-v4";
  const STORAGE_KEY = "fiqh_live_state_v4";
  const CFG = window.FIQH_CONFIG || {};

  const defaultState = {
    sessionCode: CFG.defaultSessionCode || "4829",
    lessonId: "lesson-01",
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

  let engineMode = hasSupabaseConfig() ? "supabase" : "local";
  let lanOrigin = null;
  let lanEventSource = null;
  let lanPollTimer = null;
  let modeReadyPromise = null;
  const sb = hasSupabaseConfig()
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey)
    : null;

  function applySessionSnapshot(sess) {
    if (!sess || typeof sess !== "object") return;
    state.sessionCode = sess.sessionCode || sess.session_code || state.sessionCode;
    state.lessonId = sess.lessonId || sess.lesson_id || state.lessonId || "lesson-01";
    state.currentStation = Number(sess.currentStation ?? sess.current_station ?? 0);
    state.isLocked = Boolean(sess.isLocked ?? sess.is_locked);
    state.revealAnswer = Boolean(sess.revealAnswer ?? sess.reveal_answer ?? state.isLocked);
    state.allowOpenJoin = (sess.allowOpenJoin ?? sess.allow_open_join) !== false;
    state.roster = Array.isArray(sess.roster) ? sess.roster : [];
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
    window.addEventListener("storage", (ev) => {
      if (ev.key === STORAGE_KEY) {
        state = loadLocalState();
        notifyAll();
      }
    });
  }

  function clearSupabaseChannels() {
    if (!sb) return;
    activeChannels.forEach((ch) => {
      try { sb.removeChannel(ch); } catch {}
    });
    activeChannels = [];
  }

  async function syncSessionFromSupabase(sessionCode, includeResponses) {
    if (!sb) return;
    const { data: sess } = await sb
      .from("live_sessions")
      .select("*")
      .eq("session_code", sessionCode)
      .maybeSingle();

    if (sess) {
      state.sessionCode = sess.session_code;
      state.lessonId = sess.lesson_id || "lesson-01";
      state.currentStation = Number(sess.current_station || 0);
      state.isLocked = Boolean(sess.is_locked);
      state.revealAnswer = Boolean(sess.reveal_answer || sess.is_locked);
      state.allowOpenJoin = sess.allow_open_join !== false;
      state.roster = Array.isArray(sess.roster) ? sess.roster : [];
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

    const sessCh = sb
      .channel(`fiqh-session-${sessionCode}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "live_sessions", filter: `session_code=eq.${sessionCode}` },
        (payload) => {
          const row = payload.new;
          if (!row) return;
          state.sessionCode = row.session_code;
          state.lessonId = row.lesson_id || "lesson-01";
          state.currentStation = Number(row.current_station || 0);
          state.isLocked = Boolean(row.is_locked);
          state.revealAnswer = Boolean(row.reveal_answer || row.is_locked);
          state.allowOpenJoin = row.allow_open_join !== false;
          state.roster = Array.isArray(row.roster) ? row.roster : [];
          notifyAll();
        }
      )
      .subscribe();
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
    if ("currentStation" in patch) dbPatch.current_station = patch.currentStation;
    if ("isLocked" in patch) dbPatch.is_locked = patch.isLocked;
    if ("revealAnswer" in patch) dbPatch.reveal_answer = patch.revealAnswer;
    if ("allowOpenJoin" in patch) dbPatch.allow_open_join = patch.allowOpenJoin;
    if ("roster" in patch) dbPatch.roster = patch.roster;
    dbPatch.updated_at = new Date().toISOString();

    const { error } = await sb
      .from("live_sessions")
      .update(dbPatch)
      .eq("session_code", state.sessionCode);
    notifyAll();
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  window.FiqhCore = {
    getMode: () => engineMode,
    getLanOrigin: () => lanOrigin,
    getState: () => state,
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

    async signOutInstructor() {
      clearLanSync();
      if (engineMode === "supabase" && sb) await sb.auth.signOut();
      clearSupabaseChannels();
    },

    async listSavedSessions() {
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
          lesson_id: state.lessonId,
          roster_count: (state.roster || []).length,
          allow_open_join: state.allowOpenJoin !== false,
          updated_at: new Date().toISOString()
        }];
      }
      const { data, error } = await sb
        .from("live_sessions")
        .select("session_code, lesson_id, roster, allow_open_join, is_active, updated_at")
        .eq("is_active", true)
        .order("updated_at", { ascending: false })
        .limit(30);
      if (error || !Array.isArray(data)) return [];
      return data.map((row) => ({
        session_code: row.session_code,
        lesson_id: row.lesson_id || "lesson-01",
        roster_count: Array.isArray(row.roster) ? row.roster.length : 0,
        allow_open_join: row.allow_open_join !== false,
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
          lesson_id: lessonId,
          current_station: 0,
          is_locked: false,
          reveal_answer: false,
          allow_open_join: true,
          roster: [],
          is_active: true
        });
        if (error) return { ok: false, error: error.message };
      }

      await syncSessionFromSupabase(code, true);
      subscribeSupabase(code, true);
      return { ok: true, sessionCode: code };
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
