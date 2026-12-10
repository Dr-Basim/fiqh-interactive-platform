/* جسر البلاك بورد — استيراد كشف الشعبة وتصدير درجات المشاركة والإتقان بصيغة CSV متوافقة مع Blackboard Ultra */
window.BlackboardBridge = {
  parseRosterCSV(csvText) {
    const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) return [];
    const out = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map(c => c.replace(/^"|"$/g, "").trim());
      if (cols.length >= 3) {
        out.push({
          student_id: cols[2] || cols[0],
          username: cols[2] || cols[0],
          name: `${cols[1] || ""} ${cols[0] || ""}`.trim() || cols[0]
        });
      }
    }
    return out;
  },

  computeGrades(state, participationWeight = 50, masteryWeight = 50) {
    const allResponses = Object.values(state.responses || {});
    return (state.roster || []).map(st => {
      const mine = allResponses.filter(r => r.student_id === st.student_id);
      const participated = mine.length > 0;
      const graded = mine.filter(r => typeof r.is_correct === "boolean");
      const correctCount = graded.filter(r => r.is_correct).length;
      const partScore = participated ? participationWeight : 0;
      const mastScore = graded.length ? Math.round((correctCount / graded.length) * masteryWeight) : 0;
      return {
        ...st,
        count: mine.length,
        correctCount,
        gradedCount: graded.length,
        participated,
        total: Math.min(100, partScore + mastScore)
      };
    });
  },

  exportBlackboardCSV(state, columnTitle = "تفاعل الدرس الأول [Total Pts: 100 Score]") {
    const rows = this.computeGrades(state);
    const header = `"Last Name","First Name","Username","Student ID","${columnTitle}"`;
    const body = rows.map(r => {
      const parts = r.name.split(" ");
      const first = parts[0] || r.name;
      const last = parts.slice(1).join(" ") || "-";
      return `"${last}","${first}","${r.username}","${r.student_id}","${r.total}"`;
    });
    return "\uFEFF" + [header, ...body].join("\r\n");
  }
};
