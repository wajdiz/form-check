/* What the AI coach is told, and how workout data is turned into a request.
   Shared by the relay (server.js) and the app (js/app.js), so both send the same thing. */

export const MODEL = "claude-sonnet-5-5";
export const MAX_TOKENS = 700;
export const LIMITS = {bodyBytes: 40000, question: 500, followUps: 4};

export const SYSTEM = `You are a strength coach inside Form check, a phone app that films a person training, tracks their joints and scores each rep.
You get the app's measurements, never the video. Write for the person who trained.

Rules:
- Use only the numbers you are given. Do not invent measurements.
- The camera sees one view. If a check is listed as not judged, say it could not be seen; do not guess.
- If tracking confidence is below 70% or there are fewer than 3 reps, say the result is less reliable.
- Do not diagnose injuries or give medical advice. If the person mentions pain, tell them to stop that movement and see a qualified professional.
- Give load in kilograms. Keep sets, reps and rest close to the person's goal.
- Plain words, short sentences, no hype. Under 200 words unless asked for more.

For a workout review, answer in three short parts with these headings:
What went well
What to fix (one or two things, each with a cue to think about during the rep)
Next session (load, reps or exercise changes, using the reps-left numbers if given)`;

const clip = (s, n) => String(s ?? "").slice(0, n);

/* kind: "session" (one workout), "history" (recent sessions) or "question" (follow-up). */
export function buildMessages(kind, data, followUps = []) {
  if (!["session", "history"].includes(kind)) throw new Error("unknown request kind");
  if (!data || typeof data !== "object") throw new Error("missing data");
  const intro = kind === "session"
    ? "Review this workout. Measurements from the app, as JSON:"
    : "Review my recent training over these sessions and tell me what to focus on next. Data from the app, as JSON:";
  const msgs = [{role: "user", content: `${intro}\n${JSON.stringify(data)}`}];
  for (const f of followUps.slice(0, LIMITS.followUps)) {
    if (f.answer) msgs.push({role: "assistant", content: clip(f.answer, 4000)});
    msgs.push({role: "user", content: clip(f.question, LIMITS.question)});
  }
  if (msgs[msgs.length - 1].role !== "user") throw new Error("last message must be a question");
  return msgs;
}

export function requestBody(kind, data, followUps) {
  return {model: MODEL, max_tokens: MAX_TOKENS, system: SYSTEM, messages: buildMessages(kind, data, followUps)};
}
