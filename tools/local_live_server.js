#!/usr/bin/env node
/**
 * Local Cross-Device Live Classroom Server (LAN + SSE Sync)
 * Zero external dependencies — Node.js built-ins only.
 *
 * Serves fiqh-interactive-platform on 0.0.0.0:<PORT> (default 8080) with:
 *   - Real-time classroom state sync across PC & students' phones on the same Wi-Fi
 *   - Zero login required on local LAN testing
 *   - Cache-Control: no-store so updates appear immediately
 *   - Production Supabase mode stays untouched on public hosts (e.g. GitHub Pages)
 */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { URL } = require("url");

const REPO_ROOT = path.resolve(__dirname, "..");

function parsePort() {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--port" && args[i + 1]) return Number(args[i + 1]) || 8080;
    if (args[i].startsWith("--port=")) return Number(args[i].split("=")[1]) || 8080;
  }
  return Number(process.env.PORT) || 8080;
}

const PORT = parsePort();
const HOST = "0.0.0.0";

function detectLanIp() {
  const ifaces = os.networkInterfaces() || {};
  const candidates = [];
  for (const [name, list] of Object.entries(ifaces)) {
    if (!Array.isArray(list)) continue;
    for (const info of list) {
      if (!info || info.family !== "IPv4" || info.internal) continue;
      const ip = info.address;
      if (ip.startsWith("169.254.")) continue;
      let score = 0;
      if (/wi-?fi|wlan|ethernet/i.test(name)) score += 30;
      if (/vethernet|wsl|hyper-v|virtual|vmware|vbox|docker|loopback|tailscale/i.test(name)) score -= 40;
      if (ip.startsWith("192.168.")) score += 25;
      else if (ip.startsWith("10.")) score += 20;
      else if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)) score += 5;
      else if (ip.startsWith("100.")) score -= 20;
      candidates.push({ ip, name, score });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates.length ? candidates[0].ip : "127.0.0.1";
}

const LAN_IP = detectLanIp();
const LAN_ORIGIN = `http://${LAN_IP}:${PORT}`;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8"
};

const sessions = new Map();
const sseClients = new Map(); // code -> Set<http.ServerResponse>

function ensureSession(code, lessonId = "lesson-01") {
  const cleanCode = String(code || "4829").trim() || "4829";
  if (!sessions.has(cleanCode)) {
    sessions.set(cleanCode, {
      sessionCode: cleanCode,
      lessonId: lessonId || "lesson-01",
      currentStation: 0,
      isLocked: false,
      revealAnswer: false,
      allowOpenJoin: true,
      roster: [],
      responses: {},
      updatedAt: new Date().toISOString()
    });
  }
  return sessions.get(cleanCode);
}

function broadcast(code) {
  const sess = ensureSession(code);
  const clients = sseClients.get(sess.sessionCode);
  if (!clients || !clients.size) return;
  const payload = `data: ${JSON.stringify(sess)}\n\n`;
  for (const res of [...clients]) {
    try {
      res.write(payload);
    } catch {
      clients.delete(res);
    }
  }
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      raw += chunk.toString("utf8");
    });
    req.on("end", () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function safeStaticPath(urlPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPathname);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;
  const rel = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
  const full = path.resolve(REPO_ROOT, rel);
  const rootPrefix = REPO_ROOT.endsWith(path.sep) ? REPO_ROOT : REPO_ROOT + path.sep;
  if (full !== REPO_ROOT && !full.startsWith(rootPrefix)) return null;
  return full;
}

const ALLOWED_PATCH_KEYS = new Set([
  "lessonId",
  "currentStation",
  "isLocked",
  "revealAnswer",
  "allowOpenJoin",
  "roster"
]);

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url || "/", `http://localhost:${PORT}`);
  const pathname = parsed.pathname;

  if (req.method === "OPTIONS" && pathname.startsWith("/api/local-sync/")) {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
    });
    res.end();
    return;
  }

  // ---- Real-Time Classroom Sync API ----
  if (pathname === "/api/local-sync/ping" && req.method === "GET") {
    sendJson(res, 200, {
      ok: true,
      mode: "lan-live",
      lanIp: LAN_IP,
      port: PORT,
      origin: LAN_ORIGIN
    });
    return;
  }

  if (pathname === "/api/local-sync/state" && req.method === "GET") {
    const code = parsed.searchParams.get("code") || "4829";
    sendJson(res, 200, { ok: true, session: ensureSession(code) });
    return;
  }

  if (pathname === "/api/local-sync/sessions" && req.method === "GET") {
    const list = [...sessions.values()]
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .map((s) => ({
        session_code: s.sessionCode,
        lesson_id: s.lessonId,
        roster_count: Array.isArray(s.roster) ? s.roster.length : 0,
        allow_open_join: s.allowOpenJoin !== false,
        updated_at: s.updatedAt
      }));
    sendJson(res, 200, { ok: true, sessions: list });
    return;
  }

  if (pathname === "/api/local-sync/events" && req.method === "GET") {
    const code = String(parsed.searchParams.get("code") || "4829").trim() || "4829";
    const sess = ensureSession(code);
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
      "Access-Control-Allow-Origin": "*"
    });
    res.write(`data: ${JSON.stringify(sess)}\n\n`);
    if (!sseClients.has(sess.sessionCode)) sseClients.set(sess.sessionCode, new Set());
    const set = sseClients.get(sess.sessionCode);
    set.add(res);

    const keepAlive = setInterval(() => {
      try {
        res.write(": keepalive\n\n");
      } catch {
        clearInterval(keepAlive);
        set.delete(res);
      }
    }, 15000);

    req.on("close", () => {
      clearInterval(keepAlive);
      set.delete(res);
    });
    return;
  }

  if (pathname.startsWith("/api/local-sync/") && req.method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, 400, { ok: false, error: e.message });
      return;
    }

    if (pathname === "/api/local-sync/init") {
      const code = String(body.sessionCode || "4829").trim() || "4829";
      const sess = ensureSession(code, body.lessonId || "lesson-01");
      if (body.lessonId) sess.lessonId = String(body.lessonId);
      sess.updatedAt = new Date().toISOString();
      broadcast(sess.sessionCode);
      sendJson(res, 200, { ok: true, session: sess });
      return;
    }

    if (pathname === "/api/local-sync/patch") {
      const code = String(body.sessionCode || "4829").trim() || "4829";
      const sess = ensureSession(code);
      const patch = body.patch && typeof body.patch === "object" ? body.patch : {};
      for (const [k, v] of Object.entries(patch)) {
        if (!ALLOWED_PATCH_KEYS.has(k)) continue;
        if (k === "currentStation") sess[k] = Number(v || 0);
        else if (k === "isLocked" || k === "revealAnswer" || k === "allowOpenJoin") sess[k] = Boolean(v);
        else if (k === "roster") sess[k] = Array.isArray(v) ? v : [];
        else sess[k] = v;
      }
      sess.updatedAt = new Date().toISOString();
      broadcast(sess.sessionCode);
      sendJson(res, 200, { ok: true, session: sess });
      return;
    }

    if (pathname === "/api/local-sync/join") {
      const code = String(body.sessionCode || "").trim();
      const cleanId = String(body.studentId || "").trim();
      const cleanName = String(body.studentName || "").trim();
      if (!code || !cleanId) {
        sendJson(res, 400, { ok: false, reason: "missing_fields" });
        return;
      }
      const sess = ensureSession(code);
      const match = (sess.roster || []).find((s) => s.student_id === cleanId);
      if (match) {
        sendJson(res, 200, { ok: true, student: match, session: sess });
        return;
      }
      if (!sess.allowOpenJoin) {
        sendJson(res, 403, { ok: false, reason: "not_in_roster" });
        return;
      }
      const student = {
        student_id: cleanId,
        username: "s" + cleanId,
        name: cleanName || `طالب #${cleanId}`
      };
      sendJson(res, 200, { ok: true, student, session: sess });
      return;
    }

    if (pathname === "/api/local-sync/submit") {
      const code = String(body.sessionCode || "4829").trim() || "4829";
      const sess = ensureSession(code);
      if (sess.isLocked) {
        sendJson(res, 200, { ok: false, reason: "locked" });
        return;
      }
      const st = body.student || {};
      const studentId = String(st.student_id || body.studentId || "").trim();
      const studentName = String(st.name || body.studentName || `طالب #${studentId}`).trim();
      const activityId = String(body.activityId || "").trim();
      if (!studentId || !activityId) {
        sendJson(res, 400, { ok: false, reason: "missing_fields" });
        return;
      }
      const key = `${studentId}::${activityId}`;
      sess.responses[key] = {
        student_id: studentId,
        student_name: studentName,
        activity_id: activityId,
        payload: body.payload,
        is_correct: body.isCorrect === undefined ? null : body.isCorrect,
        ts: new Date().toISOString()
      };
      sess.updatedAt = new Date().toISOString();
      broadcast(sess.sessionCode);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (pathname === "/api/local-sync/reset") {
      const code = String(body.sessionCode || "4829").trim() || "4829";
      const sess = ensureSession(code);
      sess.responses = {};
      sess.updatedAt = new Date().toISOString();
      broadcast(sess.sessionCode);
      sendJson(res, 200, { ok: true });
      return;
    }

    sendJson(res, 404, { ok: false, error: "Unknown sync endpoint" });
    return;
  }

  // ---- Static File Serving ----
  let target = safeStaticPath(pathname);
  if (!target) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(target, (err, stat) => {
    if (!err && stat.isDirectory()) {
      target = path.join(target, "index.html");
    }
    fs.readFile(target, (readErr, buf) => {
      if (readErr) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
        res.end("Not Found");
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Pragma": "no-cache"
      });
      res.end(buf);
    });
  });
});

// Pre-warm default room 4829
ensureSession("4829", "lesson-01");

server.listen(PORT, HOST, () => {
  console.log("=========================================================");
  console.log("  Fiqh Interactive Platform — Local LAN Live Server");
  console.log("=========================================================");
  console.log(`  Listening on:   http://${HOST}:${PORT}`);
  console.log(`  LAN Origin:     ${LAN_ORIGIN}`);
  console.log(`  Presenter URL:  ${LAN_ORIGIN}/courses/islm-124/lessons/lesson-01/styles/style-manuscript/presenter.html`);
  console.log(`  Portal URL:     ${LAN_ORIGIN}/`);
  console.log("  Phone QR sync:  ENABLED (Wi-Fi LAN SSE, zero login)");
  console.log("=========================================================");
});
