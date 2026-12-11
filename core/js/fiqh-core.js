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

  function hasSupabaseConfig() {
    return (
      CFG.mode !== "local" &&
      Boolean(CFG.supabaseUrl && CFG.supabaseAnonKey) &&
      typeof window.supabase !== "undefined" &&
      typeof window.supabase.createClient === "function"
    );
  }

  const engineMode = hasSupabaseConfig() ? "supabase" : "local";
  const sb = engineMode === "supabase"
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey)
    : null;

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
    Object.assign(state, patch);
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
    getState: () => state,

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
      if (engineMode === "local") return { email: "local@taibah.edu.sa", local: true };
      const { data } = await sb.auth.getUser();
      return data ? data.user : null;
    },

    async signInInstructor(email, password) {
      if (engineMode === "local") return { ok: true };
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: error.message };
      return { ok: true, user: data.user };
    },

    async signOutInstructor() {
      if (engineMode === "supabase") await sb.auth.signOut();
      clearSupabaseChannels();
    },

    async listSavedSessions() {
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
      const code = String(sessionCode || state.sessionCode || CFG.defaultSessionCode || "4829").trim();
      state.sessionCode = code;
      state.lessonId = lessonId;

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
      state.responses = {};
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
      const code = String(sessionCode || "").trim();
      const cleanId = String(studentId || "").trim();
      const cleanName = String(studentName || "").trim();

      if (!code || !cleanId) return { ok: false, reason: "missing_fields" };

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
      if (state.isLocked) return { ok: false, reason: "locked" };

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
