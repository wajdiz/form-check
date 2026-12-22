/* Form check AI relay. Keeps the Anthropic API key on the server.
   The app sends workout numbers plus the user's Atlas sign-in token; the relay checks the token,
   applies daily limits, builds the prompt itself (so the key can't be used for anything else) and calls Claude.
   No dependencies. Node 20 or later. */
import http from "node:http";
import {requestBody, LIMITS} from "./prompt.js";

const env = process.env;
export const CONFIG = {
  key: env.ANTHROPIC_API_KEY || "",
  origins: (env.ALLOWED_ORIGINS || "https://wajdiz.github.io").split(",").map(s => s.trim()).filter(Boolean),
  authUrl: (env.PB_URL || "https://atlas-api.wajdizaghouani.com").replace(/\/$/, ""),
  perUser: Number(env.DAILY_LIMIT || 20),
  global: Number(env.GLOBAL_DAILY_LIMIT || 300),
  port: Number(env.PORT || 8080),
  anthropicUrl: env.ANTHROPIC_URL || "https://api.anthropic.com/v1/messages"
};

const counts = new Map();             /* "yyyy-mm-dd|user" -> requests today; "yyyy-mm-dd|*" -> all users */
const today = () => new Date().toISOString().slice(0, 10);
function take(user) {
  const d = today();
  for (const k of counts.keys()) if (!k.startsWith(d)) counts.delete(k);
  const u = counts.get(d + "|" + user) || 0, g = counts.get(d + "|*") || 0;
  if (u >= CONFIG.perUser) return "You have used today's AI feedback. It resets at midnight UTC.";
  if (g >= CONFIG.global) return "AI feedback is busy today. Please try again tomorrow.";
  counts.set(d + "|" + user, u + 1); counts.set(d + "|*", g + 1);
  return null;
}
export function resetCounts() { counts.clear(); }

/* Asks the Atlas account server who owns this token. Returns the user id, or null. */
async function whoIs(token) {
  if (!token) return null;
  try {
    const r = await fetch(CONFIG.authUrl + "/api/collections/users/auth-refresh", {method: "POST", headers: {Authorization: token}});
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.record && j.record.id || null;
  } catch (e) { return null; }
}

function send(res, origin, status, obj) {
  const h = {"Content-Type": "application/json", "Cache-Control": "no-store", "Vary": "Origin"};
  if (CONFIG.origins.includes(origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Headers"] = "Content-Type, Authorization";
    h["Access-Control-Allow-Methods"] = "POST, OPTIONS";
  }
  res.writeHead(status, h); res.end(obj === undefined ? "" : JSON.stringify(obj));
}

export async function handle(req, res) {
  const origin = req.headers.origin || "";
  if (req.method === "OPTIONS") return send(res, origin, 204);
  if (req.method === "GET" && req.url === "/health") return send(res, origin, 200, {ok: true, configured: !!CONFIG.key});
  if (req.method !== "POST" || req.url !== "/feedback") return send(res, origin, 404, {error: "Not found"});
  if (!CONFIG.origins.includes(origin)) return send(res, origin, 403, {error: "This site is not allowed to use the relay."});
  if (!CONFIG.key) return send(res, origin, 503, {error: "The relay has no API key yet."});

  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > LIMITS.bodyBytes) return send(res, origin, 413, {error: "Request too large."}); }
  let body;
  try { body = JSON.parse(raw); } catch (e) { return send(res, origin, 400, {error: "Bad request."}); }

  const user = await whoIs(req.headers.authorization);
  if (!user) return send(res, origin, 401, {error: "Sign in with your Atlas account to use AI feedback."});
  const limited = take(user);
  if (limited) return send(res, origin, 429, {error: limited});

  let payload;
  try { payload = requestBody(body.kind, body.data, Array.isArray(body.followUps) ? body.followUps : []); }
  catch (e) { return send(res, origin, 400, {error: e.message}); }

  try {
    const r = await fetch(CONFIG.anthropicUrl, {method: "POST",
      headers: {"content-type": "application/json", "x-api-key": CONFIG.key, "anthropic-version": "2023-06-01"},
      body: JSON.stringify(payload)});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return send(res, origin, 502, {error: "The AI service returned an error.", detail: j.error && j.error.type});
    const text = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("\n").trim();
    return send(res, origin, 200, {text});
  } catch (e) {
    return send(res, origin, 502, {error: "Could not reach the AI service."});
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  http.createServer((q, s) => handle(q, s).catch(() => send(s, q.headers.origin || "", 500, {error: "Server error."})))
    .listen(CONFIG.port, () => console.log(`Form check AI relay on port ${CONFIG.port}, key ${CONFIG.key ? "set" : "missing"}`));
}
