import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import type { Page } from "../app/content";
export const root = process.env.STORAGE_DIR || join(process.cwd(), ".storage");
let connection: DatabaseSync;
export function db() {
  if (connection) return connection;
  mkdirSync(join(root, "uploads"), { recursive: true, mode: 0o700 });
  connection = new DatabaseSync(join(root, "site.sqlite"));
  connection.exec(`PRAGMA journal_mode=WAL;
 PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS catalog(slot INTEGER PRIMARY KEY,slug TEXT UNIQUE NOT NULL,document TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS entries(slug TEXT PRIMARY KEY,draft TEXT,live TEXT,updated INTEGER);
 CREATE TABLE IF NOT EXISTS media(path TEXT PRIMARY KEY,name TEXT,uploaded INTEGER);
 CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,salt TEXT,hash TEXT);
 CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,owner TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY,slug TEXT,name TEXT,message TEXT,status TEXT DEFAULT 'در انتظار');
 CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY,owner TEXT,name TEXT,phone TEXT,topic TEXT,message TEXT,created INTEGER,status TEXT DEFAULT 'تازه');
 CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY,n INTEGER,until INTEGER);`);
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
  if (admin && row?.owner !== "admin") return "";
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
// Only the server reads the persistent catalog. React memoizes a snapshot per request.
export const catalog = cache((): Page[] => {
  const records: Page[] = [];
  for (const row of db()
    .prepare("SELECT slot,document FROM catalog ORDER BY slot")
    .all()) {
    records[Number(row.slot)] = JSON.parse(String(row.document));
  }
  return records;
});
export function roster(): string[][] {
  const result = db()
    .prepare("SELECT value FROM settings WHERE key='team'")
    .get();
  return JSON.parse(String(result?.value || "[]"));
}
export const allPages = cache((): Page[] => {
  const result = new Map(
    catalog()
      .filter(Boolean)
      .map((p) => [p.slug, p]),
  );
  for (const { slug, live } of db()
    .prepare("SELECT slug,live FROM entries")
    .all()) {
    if (live) result.set(String(slug), JSON.parse(String(live)));
    else if (live === "") result.delete(String(slug));
  }
  return [...result.values()];
});
export const sitePages = cache(() => {
  const live = new Map(allPages().map((p) => [p.slug, p]));
  return catalog().map((p) => live.get(p.slug) ?? p);
});
export function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}
