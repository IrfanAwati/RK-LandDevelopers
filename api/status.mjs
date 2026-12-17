import { json, load, save, signedIn } from "./_lib.mjs";

const plotNo = n => Number.isInteger(n) && n > 0 && n < 1000, siteId = s => typeof s === "string" && /^[a-z]{2,30}$/.test(s);
const tidy = a => [...new Set(Array.isArray(a) ? a.filter(plotNo) : [])].sort((x, y) => x - y).slice(0, 999);

/* the website asks here for the sold and on-hold lists; ?fresh is for the admin page and skips the 10-second cache */
export async function GET(request) {
  const fresh = new URL(request.url, "http://x").searchParams.has("fresh");
  if (fresh && !signedIn(request)) return json({ error: "login" }, 401);
  try {
    return json(await load() || {}, 200, fresh ? {} : { "Cache-Control": "public, max-age=0, s-maxage=10" });
  } catch (e) { console.error("status read failed:", e.message); return json({ error: "storage", detail: String(e.message).slice(0, 160) }, 503); }
}

/* { changes: [{ site, plot, to: "sold" | "hold" | "available" }], base: the lists shown before anything was saved } */
export async function POST(request) {
  if (!signedIn(request)) return json({ error: "login" }, 401);
  if (!(request.headers.get("content-type") || "").startsWith("application/json")) return json({ error: "format" }, 415);
  const body = await request.json().catch(() => null), changes = body?.changes;
  if (!Array.isArray(changes) || !changes.length || changes.length > 500 ||
    !changes.every(c => c && siteId(c.site) && plotNo(c.plot) && ["sold", "hold", "available"].includes(c.to))) return json({ error: "format" }, 400);
  try {
    const now = await load(), from = now?.sites || body.base || {}, sites = {};
    for (const id of Object.keys(from).filter(siteId).slice(0, 30)) sites[id] = { sold: tidy(from[id]?.sold), hold: tidy(from[id]?.hold) };
    for (const { site, plot, to } of changes) {
      const s = sites[site] ||= { sold: [], hold: [] };
      s.sold = s.sold.filter(n => n !== plot); s.hold = s.hold.filter(n => n !== plot);
      if (to !== "available") s[to] = tidy([...s[to], plot]);
    }
    const data = { at: new Date().toISOString(), sites };
    await save(data);
    return json(data);
  } catch (e) { console.error("status save failed:", e.message); return json({ error: "storage" }, 503); }
}
