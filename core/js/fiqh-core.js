/* FiqhCore — النواة المشتركة لمنصة دروس الفقه التفاعلية
 * العقد البرمجي الموحّد بين النواة وأي درس أو مكوّن تفاعلي خاص:
 *   - FiqhCore.submitResponse(activityId, payload, isCorrect)
 *   - FiqhCore.onAggregate(activityId, callback)
 *   - FiqhCore.onSessionState(callback)
 */
(function () {
  "use strict";

  const CHANNEL_NAME = "fiqh-live-classroom-v1";
  const STORAGE_KEY = "fiqh_live_state_v1";

  const defaultState = {
    sessionCode: (window.FIQH_CONFIG && window.FIQH_CONFIG.defaultSessionCode) || "4829",
    lessonId: "lesson-01",
    currentStation: 0,
    isLocked: false,
    revealAnswer: false,
    roster: [
      { student_id: "4410101", username: "s4410101", name: "عبدالله محمد الحربي" },
      { student_id: "4410102", username: "s4410102", name: "سلمان فهد الجهني" },
      { student_id: "4410103", username: "s4410103", name: "خالد عبدالرحمن العوفي" },
      { student_id: "4410104", username: "s4410104", name: "عمر سعيد الصاعدي" }
    ],
    responses: {} // key: `${student_id}::${activity_id}` -> { student_id, student_name, activity_id, payload, is_correct, ts }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? Object.assign({}, defaultState, JSON.parse(raw)) : structuredClone(defaultState);
    } catch {
      return structuredClone(defaultState);
    }
  }

  let state = loadState();
  const stateListeners = new Set();
  const aggListeners = new Map();
  const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

  function saveAndBroadcast() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    if (bc) bc.postMessage({ type: "STATE_SYNC", state });
    notifyAll();
  }

  function notifyAll() {
    stateListeners.forEach(fn => fn(state));
    aggListeners.forEach((callbacks, activityId) => {
      const list = Object.values(state.responses).filter(r => r.activity_id === activityId);
      callbacks.forEach(fn => fn(list, state));
    });
  }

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
      state = loadState();
      notifyAll();
    }
  });

  window.FiqhCore = {
    getState: () => state,
    onSessionState(cb) {
      stateListeners.add(cb);
      cb(state);
      return () => stateListeners.delete(cb);
    },
    onAggregate(activityId, cb) {
      if (!aggListeners.has(activityId)) aggListeners.set(activityId, new Set());
      aggListeners.get(activityId).add(cb);
      const list = Object.values(state.responses).filter(r => r.activity_id === activityId);
      cb(list, state);
      return () => aggListeners.get(activityId).delete(cb);
    },
    setStation(index) {
      state.currentStation = index;
      state.revealAnswer = false;
      saveAndBroadcast();
    },
    toggleLock() {
      state.isLocked = !state.isLocked;
      saveAndBroadcast();
    },
    toggleReveal() {
      state.revealAnswer = !state.revealAnswer;
      saveAndBroadcast();
    },
    setRoster(rosterArray) {
      state.roster = rosterArray;
      saveAndBroadcast();
    },
    resetResponses() {
      state.responses = {};
      saveAndBroadcast();
    },
    verifyStudent(studentId) {
      const clean = String(studentId || "").trim();
      return state.roster.find(s => s.student_id === clean) || null;
    },
    submitResponse(student, activityId, payload, isCorrect = null) {
      if (state.isLocked) return { ok: false, reason: "locked" };
      const key = `${student.student_id}::${activityId}`;
      state.responses[key] = {
        student_id: student.student_id,
        student_name: student.name,
        activity_id: activityId,
        payload,
        is_correct: isCorrect,
        ts: new Date().toISOString()
      };
      saveAndBroadcast();
      return { ok: true };
    }
  };
})();
