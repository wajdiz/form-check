// Tests for the AI relay with the account server and the Anthropic API faked. Run: npm test (in server/ai-relay)
import test from "node:test";
import assert from "node:assert/strict";
import {Readable} from "node:stream";
process.env.ANTHROPIC_API_KEY = "test-key";
process.env.DAILY_LIMIT = "2";
const {handle, CONFIG, resetCounts} = await import("../server.js");
const {buildMessages, SYSTEM} = await import("../prompt.js");

const ORIGIN = "https://wajdiz.github.io";
let calls = [];
globalThis.fetch = async (url, opt) => {
  calls.push({url, opt});
  if (url.endsWith("/auth-refresh")) return opt.headers.Authorization === "good-token"
    ? new Response(JSON.stringify({record: {id: "user1"}}), {status: 200}) : new Response("{}", {status: 401});
  return new Response(JSON.stringify({content: [{type: "text", text: "What went well\nGood depth."}]}), {status: 200});
};
async function call({method = "POST", url = "/feedback", origin = ORIGIN, token = "good-token", body}) {
  const req = Readable.from(body === undefined ? [] : [typeof body === "string" ? body : JSON.stringify(body)]);
  Object.assign(req, {method, url, headers: {origin, authorization: token}});
  let status, headers, out = "";
  const res = {writeHead(s, h) { status = s; headers = h; }, end(b) { out = b; }};
  await handle(req, res);
  return {status, headers, json: out ? JSON.parse(out) : null};
}
const SESSION = {kind: "session", data: {goal: "build muscle", exercises: [{name: "Squat", sets: [{reps: 10, target: 10, technique: 0.9}]}]}};

test("a signed-in request gets Claude's answer, with the key added by the relay", async () => {
  resetCounts(); calls = [];
  const r = await call({body: SESSION});
  assert.equal(r.status, 200);
  assert.match(r.json.text, /What went well/);
  const api = calls.find(c => c.url === CONFIG.anthropicUrl);
  assert.equal(api.opt.headers["x-api-key"], "test-key");
  const sent = JSON.parse(api.opt.body);
  assert.equal(sent.system, SYSTEM);
  assert.match(sent.messages[0].content, /Squat/);
  assert.equal(r.headers["Access-Control-Allow-Origin"], ORIGIN);
});
test("no sign-in, no answer", async () => {
  resetCounts();
  assert.equal((await call({body: SESSION, token: "bad"})).status, 401);
  assert.equal((await call({body: SESSION, token: ""})).status, 401);
});
test("other websites are refused", async () => {
  const r = await call({body: SESSION, origin: "https://evil.example"});
  assert.equal(r.status, 403);
  assert.equal(r.headers["Access-Control-Allow-Origin"], undefined);
});
test("the daily limit per person is enforced", async () => {
  resetCounts();
  assert.equal((await call({body: SESSION})).status, 200);
  assert.equal((await call({body: SESSION})).status, 200);
  assert.equal((await call({body: SESSION})).status, 429);
});
test("the relay only accepts workout requests, not free prompts", async () => {
  resetCounts();
  assert.equal((await call({body: {kind: "anything", data: {}}})).status, 400);
  assert.equal((await call({body: "not json"})).status, 400);
  assert.equal((await call({body: {kind: "session", data: {x: "y".repeat(50000)}}})).status, 413);
});
test("follow-up questions are capped and trimmed", () => {
  const m = buildMessages("session", {a: 1}, Array.from({length: 9}, (_, i) => ({question: "q".repeat(900), answer: "a" + i})));
  assert.equal(m.filter(x => x.role === "user").length, 1 + 4);
  assert.ok(m.every(x => x.role !== "user" || x.content.length <= 500 || x === m[0]));
  assert.equal(m[m.length - 1].role, "user");
});
test("health check and preflight", async () => {
  assert.deepEqual((await call({method: "GET", url: "/health"})).json, {ok: true, configured: true});
  assert.equal((await call({method: "OPTIONS"})).status, 204);
});
