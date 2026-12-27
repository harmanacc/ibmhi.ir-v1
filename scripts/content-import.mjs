// Import a trusted, unpacked Imazh content bundle. Existing editorial records win.
import { DatabaseSync } from "node:sqlite";
import {
  constants,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";
const input = process.argv[2] || process.env.CONTENT_DIR;
if (!input)
  throw Error("Provide the directory containing content.json and media/");
const root = resolve(process.env.STORAGE_DIR || ".storage");
const source = resolve(input);
const {
  version,
  pages,
  team,
  comments = [],
} = JSON.parse(readFileSync(join(source, "content.json"), "utf8"));
if (version !== 1 || !Array.isArray(pages) || !Array.isArray(team))
  throw Error("Unsupported archive");
const slots = new Map(pages.map((p) => [p.slot, p]));
if (
  slots.size !== pages.length ||
  new Set(pages.map((p) => p.slug)).size !== pages.length ||
  slots.get(0)?.slug !== "" ||
  slots.get(31)?.slug !== "blog" ||
  ![
    ...Array.from({ length: 32 }, (_, i) => i),
    58,
    59,
    60,
    61,
    62,
    63,
    170,
    171,
  ].every((i) => slots.has(i))
)
  throw Error("Invalid or missing site routes");
const names = readdirSync(join(source, "media"));
for (const p of pages) {
  if (
    !Number.isSafeInteger(p.slot) ||
    p.slot < 0 ||
    typeof p.title !== "string" ||
    typeof p.slug !== "string" ||
    !Array.isArray(p.body)
  )
    throw Error("Invalid record");
  for (const path of [...p.images, ...p.videos, ...p.links.map((x) => x[1])]) {
    if (path.startsWith("/media/") && !names.includes(path.slice(7)))
      throw Error("Missing " + path);
  }
}
mkdirSync(join(root, "media"), { recursive: true, mode: 0o700 });
const hash = (file) =>
  createHash("sha256").update(readFileSync(file)).digest("hex");
for (const name of names) {
  if (!/^(?:[a-f0-9]+\.(webp|pdf)|video\d+\.mp4)$/.test(name))
    throw Error("Unknown file " + name);
  const src = join(source, "media", name),
    dest = join(root, "media", name);
  if (!existsSync(dest)) copyFileSync(src, dest, constants.COPYFILE_EXCL);
  if (hash(src) !== hash(dest)) throw Error("Existing media differs: " + name);
}
const db = new DatabaseSync(join(root, "site.sqlite"));
try {
  db.exec(`PRAGMA busy_timeout=5000;
 BEGIN IMMEDIATE;
 CREATE TABLE IF NOT EXISTS catalog(slot INTEGER PRIMARY KEY,slug TEXT UNIQUE NOT NULL,document TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY,slug TEXT,name TEXT,message TEXT,status TEXT DEFAULT 'در انتظار');`);
  const insert = db.prepare("INSERT OR IGNORE INTO catalog VALUES(?,?,?)");
  const current = db.prepare("SELECT slug FROM catalog WHERE slot=?");
  let count = 0;
  for (const { slot, ...page } of pages) {
    count += Number(insert.run(slot, page.slug, JSON.stringify(page)).changes);
    if (current.get(slot)?.slug !== page.slug)
      throw Error("Conflicting route: " + page.slug);
  }
  db.prepare("INSERT OR IGNORE INTO settings VALUES('team',?)").run(
    JSON.stringify(team),
  );
  for (const c of comments)
    db.prepare("INSERT OR IGNORE INTO comments VALUES(?,?,?,?,?)").run(
      c.id,
      c.slug,
      c.name,
      c.message,
      c.status,
    );
  db.exec("COMMIT");
  console.log(
    "Added",
    count,
    "records. Verified",
    names.length,
    "media files.",
  );
} finally {
  db.close();
}
