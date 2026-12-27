import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { pages, type Page } from "../app/content";
export const root = process.env.STORAGE_DIR || join(process.cwd(), ".storage");
let connection: DatabaseSync;
export function db() {
  if (connection) return connection;
  mkdirSync(join(root, "uploads"), { recursive: true, mode: 0o700 });
  connection = new DatabaseSync(join(root, "site.sqlite"));
  connection.exec(`PRAGMA journal_mode=WAL;
 PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS entries(slug TEXT PRIMARY KEY,draft TEXT,live TEXT,updated INTEGER);
 CREATE TABLE IF NOT EXISTS media(path TEXT PRIMARY KEY,name TEXT,uploaded INTEGER);
 CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,salt TEXT,hash TEXT);
 CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,owner TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY,slug TEXT,name TEXT,message TEXT,status TEXT DEFAULT 'در انتظار');
 CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY,owner TEXT,name TEXT,phone TEXT,topic TEXT,message TEXT,created INTEGER,status TEXT DEFAULT 'تازه');
 CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY,n INTEGER,until INTEGER);`);
  for (const [id, name, message] of [
    [-2, "زهرا انتظاری", "نمی‌دونم"],
    [-1, "آیدا سلطانی ثانی", "با سلام مدرک هم ارائه می‌شود ؟"],
  ] as const)
    connection
      .prepare("INSERT OR IGNORE INTO comments VALUES(?,?,?,?,'تأیید شده')")
      .run(id, pages[33].slug, name, message);
  return connection;
}
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export const same = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(digest(a)), Buffer.from(digest(b)));
export async function session(admin = false) {
  const id = (await cookies()).get(admin ? "editor" : "member")?.value;
  if (!id) return "";
  const row = db()
    .prepare("SELECT owner FROM sessions WHERE id=? AND expires>?")
    .get(digest(id), Date.now());
  return String(row?.owner || "");
}
export async function authorize(owner: string, admin = false) {
  const jar = await cookies(),
    key = admin ? "editor" : "member",
    token = randomBytes(32).toString("hex");
  db()
    .prepare("DELETE FROM sessions WHERE expires<=? OR id=?")
    .run(Date.now(), digest(jar.get(key)?.value || ""));
  if (!owner) {
    jar.delete(key);
    return;
  }
  const maxAge = admin ? 28800 : 604800;
  db()
    .prepare("INSERT INTO sessions VALUES(?,?,?)")
    .run(digest(token), owner, Date.now() + maxAge * 1000);
  jar.set(key, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.SECURE_COOKIES === "1",
    maxAge,
  });
}
export function limited(req: Request, scope: string, limit: number) {
  const key = digest(
    scope +
      (process.env.TRUST_PROXY === "1"
        ? req.headers.get("x-real-ip")
        : "local"),
  );
  const now = Date.now();
  db().prepare("DELETE FROM attempts WHERE until<?").run(now);
  const row = db()
    .prepare(
      "INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET n=n+1 RETURNING n",
    )
    .get(key, now + 600000);
  return Number(row?.n) > limit;
}
export function allowed(req: Request) {
  const origin = req.headers.get("origin");
  return (
    !!origin && origin === (process.env.SITE_ORIGIN || new URL(req.url).origin)
  );
}
export function allPages(): Page[] {
  const result = new Map(pages.map((p) => [p.slug, p]));
  for (const { slug, live } of db()
    .prepare("SELECT slug,live FROM entries")
    .all()) {
    if (live) result.set(String(slug), JSON.parse(String(live)));
    else if (live === "") result.delete(String(slug));
  }
  return [...result.values()];
}
export function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}
