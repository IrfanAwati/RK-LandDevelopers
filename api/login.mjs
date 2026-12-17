import { endSession, json, missing, ready, rightPassword, signedIn, startSession } from "./_lib.mjs";

/* slows down guessing: after 8 wrong tries, this server waits 10 minutes */
let wrong = [];

export const GET = request => json({ ready: ready(), missing: missing(), signedIn: signedIn(request) });

export async function POST(request) {
  if (!ready()) return json({ error: "setup" }, 503);
  wrong = wrong.filter(t => t > Date.now() - 6e5);
  if (wrong.length >= 8) return json({ error: "wait" }, 429);
  const body = await request.json().catch(() => null);
  if (rightPassword(body?.password)) { wrong = []; return json({ ok: true }, 200, { "Set-Cookie": startSession() }); }
  wrong.push(Date.now());
  await new Promise(r => setTimeout(r, 700));
  return json({ error: "password" }, 401);
}

export const DELETE = () => json({ ok: true }, 200, { "Set-Cookie": endSession() });
