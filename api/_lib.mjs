/* Login and storage for the admin page.
   Needs two things in the Vercel project: an ADMIN_PASSWORD environment variable (8 characters or more)
   and a private Blob store connected to the project. */
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { get, put } from "@vercel/blob";

const FILE = "plot-status.json", DAYS = 7, NAME = "rk_admin";
const password = () => process.env.ADMIN_PASSWORD || "";
let made;
const key = () => (made?.p === password() ? made : (made = { p: password(), k: scryptSync(password(), "rk-land-developers", 32) })).k;
const same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
const sign = t => createHmac("sha256", key()).update(t).digest("base64url");

export const ready = () => password().length >= 8;
/* names what is still missing in Vercel, never the values */
export const missing = () => [!password() ? "password" : password().length < 8 ? "short" : "", process.env.LOCAL_STATUS || process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID ? "" : "storage"].filter(Boolean);
export const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });

export const rightPassword = p => ready() && typeof p === "string" && p.length < 200 && same(scryptSync(p, "rk-land-developers", 32), key());

const cookie = (value, age) => `${NAME}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
export const startSession = () => { const t = String(Date.now() + DAYS * 864e5); return cookie(`${t}.${sign(t)}`, DAYS * 86400); };
export const endSession = () => cookie("", 0);
export const signedIn = request => {
  if (!ready()) return false;
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)rk_admin=(\d+)\.([\w-]+)/);
  return !!m && Number(m[1]) > Date.now() && same(Buffer.from(m[2]), Buffer.from(sign(m[1])));
};

/* LOCAL_STATUS is set only by serve.js, for trying the admin page on this computer */
export const load = async () => {
  if (process.env.LOCAL_STATUS) return readFile(process.env.LOCAL_STATUS, "utf8").then(JSON.parse, () => null);
  const r = await get(FILE, { access: "private", useCache: false });
  return r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null;
};
export const save = data => process.env.LOCAL_STATUS
  ? writeFile(process.env.LOCAL_STATUS, JSON.stringify(data))
  : put(FILE, JSON.stringify(data), { access: "private", allowOverwrite: true, addRandomSuffix: false, contentType: "application/json" });
