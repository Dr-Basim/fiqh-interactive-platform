/* جسر البلاك بورد v2 — استيراد كشف الشعبة وتصدير درجات المشاركة والإتقان بصيغة CSV متوافقة مع Blackboard Ultra */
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

  computeGrades(state, participationWeight = 50, masteryWeight = 50) {
    const allResponses = Object.values(state.responses || {});
    const roster = Array.isArray(state.roster) ? [...state.roster] : [];
    const knownIds = new Set(roster.map((s) => s.student_id));

    // إدراج أي طالب شارك في الوضع المفتوح حتى لو لم يكن في الكشف المبدئي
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

    return roster.map((st) => {
      const mine = allResponses.filter((r) => r.student_id === st.student_id);
      const participated = mine.length > 0;
      const graded = mine.filter((r) => typeof r.is_correct === "boolean");
      const correctCount = graded.filter((r) => r.is_correct).length;
      const partScore = participated ? Number(participationWeight) : 0;
      const mastScore = graded.length ? Math.round((correctCount / graded.length) * Number(masteryWeight)) : 0;
      const maxTotal = Number(participationWeight) + Number(masteryWeight);

      return {
        ...st,
        count: mine.length,
        correctCount,
        gradedCount: graded.length,
        participated,
        partScore,
        mastScore,
        total: Math.min(maxTotal, partScore + mastScore)
      };
    });
  },

  exportBlackboardCSV(state, columnTitle = "تفاعل الدرس الأول [Total Pts: 100 Score]", participationWeight = 50, masteryWeight = 50) {
    const rows = this.computeGrades(state, participationWeight, masteryWeight);
    const header = `"Last Name","First Name","Username","Student ID","${columnTitle}"`;
    const body = rows.map((r) => {
      const parts = String(r.name || "").trim().split(/\s+/);
      const first = parts[0] || r.name;
      const last = parts.slice(1).join(" ") || "-";
      return `"${last}","${first}","${r.username}","${r.student_id}","${r.total}"`;
    });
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
