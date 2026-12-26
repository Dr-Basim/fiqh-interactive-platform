/* جسر البلاك بورد v4 — درجة المشاركة الكاملة + لوحة المتميزين (١٠٠٪) + التقرير الفصلي التراكمي للشعبة */
window.BlackboardBridge = {
  splitCSVLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  },

  parseRosterCSV(csvText) {
    const cleanText = String(csvText || "").replace(/^\uFEFF/, "");
    const lines = cleanText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return [];

    const headers = this.splitCSVLine(lines[0]).map((h) => h.toLowerCase());
    const idxLast = headers.findIndex((h) => h.includes("last name") || h.includes("اسم العائلة") || h.includes("الأخير"));
    const idxFirst = headers.findIndex((h) => h.includes("first name") || h.includes("الاسم الأول"));
    const idxUser = headers.findIndex((h) => h.includes("username") || h.includes("اسم المستخدم"));
    const idxSid = headers.findIndex((h) => h.includes("student id") || h.includes("الرقم الجامعي") || h === "id");

    const out = [];
    const seen = new Set();

    for (let i = 1; i < lines.length; i++) {
      const cols = this.splitCSVLine(lines[i]);
      if (cols.length < 2) continue;

      const last = idxLast >= 0 ? cols[idxLast] : cols[0] || "";
      const first = idxFirst >= 0 ? cols[idxFirst] : cols[1] || "";
      const username = idxUser >= 0 ? cols[idxUser] : (cols[2] || cols[0] || "");
      const student_id = (idxSid >= 0 ? cols[idxSid] : (cols[3] || username || cols[0] || "")).trim();

      if (!student_id || seen.has(student_id)) continue;
      seen.add(student_id);

      const fullName = `${first} ${last}`.replace(/\s+/g, " ").trim() || username || student_id;
      out.push({
        student_id,
        username: username || student_id,
        name: fullName
      });
    }
    return out;
  },

  /**
   * يحسب درجات جلسة درس واحد وفق الفلسفة التربوية المعتمدة:
   * - كل طالب شارك في أي نشاط يحصل على درجة المشاركة كاملة (سواء أصاب أم أخطأ).
   * - التميّز (لوحة المتميزين ١٠٠٪) يُحتسب حصراً من أسئلة التقويم الختامي بعد الدرس (q1..qN).
   */
  computeGrades(state, participationWeight = 100, bonusPoints = 0, quizTotal = 10) {
    const allResponses = Object.values(state.responses || {});
    const roster = Array.isArray(state.roster) ? [...state.roster] : [];
    const knownIds = new Set(roster.map((s) => s.student_id));

    allResponses.forEach((r) => {
      if (!knownIds.has(r.student_id)) {
        knownIds.add(r.student_id);
        roster.push({
          student_id: r.student_id,
          username: "s" + r.student_id,
          name: r.student_name || `طالب #${r.student_id}`,
          isGuest: true
        });
      }
    });

    const qTotal = Number(quizTotal || 10);

    return roster.map((st) => {
      const mine = allResponses.filter((r) => r.student_id === st.student_id);
      const participated = mine.length > 0;
      const quizMine = mine.filter((r) => /^q\d+$/i.test(String(r.activity_id || "")));
      const quizAnswered = quizMine.length;
      const quizCorrect = quizMine.filter((r) => r.is_correct === true).length;
      const quizPct = qTotal > 0 ? Math.round((quizCorrect / qTotal) * 100) : 0;
      const isHonorRoll = qTotal > 0 && quizCorrect === qTotal;

      const partScore = participated ? Number(participationWeight) : 0;
      const bonusScore = isHonorRoll ? Number(bonusPoints || 0) : 0;

      return {
        ...st,
        count: mine.length,
        participated,
        quizAnswered,
        quizCorrect,
        quizTotal: qTotal,
        quizPct,
        isHonorRoll,
        partScore,
        bonusScore,
        total: partScore + bonusScore
      };
    });
  },

  /**
   * التقرير الفصلي التراكمي لشعبة كاملة عبر جميع جلسات دروسها (v20.1)
   */
  computeSemesterReport(sectionRoster, sessionsList, responsesBySession, opts = {}) {
    const perLessonPts = Number(opts.perLessonPoints ?? 10);
    const bonusPerHonor = Number(opts.bonusPerHonor ?? 0);
    const quizTotal = Number(opts.quizTotal ?? 10);
    const sessions = Array.isArray(sessionsList) ? sessionsList : [];
    const roster = Array.isArray(sectionRoster) ? [...sectionRoster] : [];
    const knownIds = new Set(roster.map((s) => s.student_id));

    sessions.forEach((sess) => {
      const rows = (responsesBySession && responsesBySession[sess.session_code]) || [];
      rows.forEach((r) => {
        if (!knownIds.has(r.student_id)) {
          knownIds.add(r.student_id);
          roster.push({
            student_id: r.student_id,
            username: "s" + r.student_id,
            name: r.student_name || `طالب #${r.student_id}`,
            isGuest: true
          });
        }
      });
    });

    return roster.map((st) => {
      let attendedSessions = 0;
      let honorCount = 0;
      const perSession = {};

      sessions.forEach((sess) => {
        const rows = ((responsesBySession && responsesBySession[sess.session_code]) || [])
          .filter((r) => r.student_id === st.student_id);
        const participated = rows.length > 0;
        const quizCorrect = rows.filter((r) => /^q\d+$/i.test(String(r.activity_id || "")) && r.is_correct === true).length;
        const isHonor = quizTotal > 0 && quizCorrect === quizTotal;
        if (participated) attendedSessions++;
        if (isHonor) honorCount++;
        perSession[sess.session_code] = { participated, isHonor, quizCorrect };
      });

      const partTotal = attendedSessions * perLessonPts;
      const bonusTotal = honorCount * bonusPerHonor;
      return {
        ...st,
        sessionsCount: sessions.length,
        attendedSessions,
        honorCount,
        partTotal,
        bonusTotal,
        grandTotal: partTotal + bonusTotal,
        perSession
      };
    });
  },

  csvCell(val) {
    let s = String(val == null ? "" : val).replace(/\r?\n/g, " ");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  },

  exportSemesterBlackboardCSV(sectionRoster, sessionsList, responsesBySession, columnTitle = "المشاركة الفصلية التراكمية [Total Pts: 100 Score]", opts = {}) {
    const rows = this.computeSemesterReport(sectionRoster, sessionsList, responsesBySession, opts);
    const header = [this.csvCell("Last Name"), this.csvCell("First Name"), this.csvCell("Username"), this.csvCell("Student ID"), this.csvCell(columnTitle)].join(",");
    const body = rows.map((r) => {
      const parts = String(r.name || "").trim().split(/\s+/);
      const first = parts[0] || r.name;
      const last = parts.slice(1).join(" ") || "-";
      return [this.csvCell(last), this.csvCell(first), this.csvCell(r.username), this.csvCell(r.student_id), this.csvCell(r.grandTotal)].join(",");
    });
    return "\uFEFF" + [header, ...body].join("\r\n");
  },

  getHonorRoll(state, quizTotal = 10) {
    return this.computeGrades(state, 100, 0, quizTotal).filter((r) => r.isHonorRoll);
  },

  exportBlackboardCSV(state, columnTitle = "مشاركة الدرس الأول [Total Pts: 100 Score]", participationWeight = 100, bonusPoints = 0, quizTotal = 10) {
    const rows = this.computeGrades(state, participationWeight, bonusPoints, quizTotal);
    const header = [this.csvCell("Last Name"), this.csvCell("First Name"), this.csvCell("Username"), this.csvCell("Student ID"), this.csvCell(columnTitle)].join(",");
    const body = rows.map((r) => {
      const parts = String(r.name || "").trim().split(/\s+/);
      const first = parts[0] || r.name;
      const last = parts.slice(1).join(" ") || "-";
      return [this.csvCell(last), this.csvCell(first), this.csvCell(r.username), this.csvCell(r.student_id), this.csvCell(r.total)].join(",");
    });
    return "\uFEFF" + [header, ...body].join("\r\n");
  },

  exportHonorRollCSV(state, quizTotal = 10) {
    const honors = this.getHonorRoll(state, quizTotal);
    const header = [this.csvCell("الرقم الجامعي"), this.csvCell("اسم الطالب"), this.csvCell("اسم المستخدم"), this.csvCell("نتيجة التقويم الختامي"), this.csvCell("النسبة"), this.csvCell("كود القاعة")].join(",");
    const body = honors.map((r) =>
      [this.csvCell(r.student_id), this.csvCell(r.name), this.csvCell(r.username), this.csvCell(`${r.quizCorrect} / ${r.quizTotal}`), this.csvCell("100%"), this.csvCell(state.sessionCode || "")].join(",")
    );
    return "\uFEFF" + [header, ...body].join("\r\n");
  },

  sampleRosterCSV() {
    return "\uFEFF" + [
      '"Last Name","First Name","Username","Student ID"',
      '"الحربي","عبدالله محمد","s4410101","4410101"',
      '"الجهني","سلمان فهد","s4410102","4410102"',
      '"العوفي","خالد عبدالرحمن","s4410103","4410103"',
      '"الصاعدي","عمر سعيد","s4410104","4410104"'
    ].join("\r\n");
  }
};
