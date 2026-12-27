import { catalog, db, fail, same, limited } from "../../../lib/store";
import { uploadImage } from "../../../lib/media";
import type { Page } from "../../content";

// A write-only integration. Deliberately no admin cookie, publication or replacement.
export async function POST(req: Request) {
  const token = process.env.INGEST_TOKEN;
  if (
    !token ||
    token.length < 32 ||
    !same(req.headers.get("authorization") || "", "Bearer " + token)
  )
    return fail("Unauthorized", 401);
  if (limited(req, "ingest", 300)) return fail("Too many uploads", 429);
  if (Number(req.headers.get("content-length")) > 11000000)
    return fail("Payload too large", 413);
  const type = req.headers.get("content-type") || "";
  if (type.startsWith("multipart/form-data")) return uploadImage(req);
  if (!type.startsWith("application/json"))
    return fail("Expected JSON or multipart", 415);
  const input = await req.json().catch(() => null);
  const batch = Array.isArray(input) ? input : [input];
  if (!batch.length || batch.length > 50) return fail("Send 1 to 50 drafts");
  const pages = catalog();
  if (!pages.length) return fail("Import the site catalog first", 503);
  const categories = new Map([
    ["news", pages[59].slug],
    ["event", pages[61].slug],
    ["course", pages[60].slug],
  ]);
  const items: Page[] = [];
  for (const raw of batch) {
    if (
      !raw ||
      Object.keys(raw).some(
        (key) =>
          !["title", "body", "category", "images", "alt", "slug"].includes(key),
      )
    )
      return fail("Unexpected fields. Only new drafts are accepted.");
    const { title, body, images = [], alt = "", category = "news" } = raw;
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 300 ||
      typeof body !== "string" ||
      !body.trim() ||
      body.length > 90000 ||
      typeof alt !== "string" ||
      alt.length > 250 ||
      !categories.has(category)
    )
      return fail("Invalid title, body, alt or category");
    const key =
      raw.slug ??
      title
        .trim()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .slice(0, 90)
        .replace(/^-|-$/g, "");
    if (
      typeof key !== "string" ||
      !/^[\p{L}\p{N}][\p{L}\p{N}-]{0,89}$/u.test(key)
    )
      return fail("Invalid slug");
    if (
      !Array.isArray(images) ||
      images.length > 40 ||
      !images.every(
        (path) =>
          typeof path === "string" &&
          db().prepare("SELECT 1 FROM media WHERE path=?").get(path),
      )
    )
      return fail("Use paths returned by the media upload");
    items.push({
      slug: "news/" + key,
      title: title.trim(),
      body: body.trim().split(/\r?\n/),
      tags: [categories.get(category)!],
      images,
      alt,
      kind: "post",
      date: new Intl.DateTimeFormat("fa-IR-u-nu-latn").format(new Date()),
      links: [],
      videos: [],
    });
  }
  const store = db();
  store.exec("BEGIN IMMEDIATE");
  try {
    const insert = store.prepare(
      "INSERT OR IGNORE INTO entries(slug,draft,updated) VALUES(?,?,?)",
    );
    for (const item of items) {
      if (
        pages.some((p) => p.slug === item.slug) ||
        !insert.run(item.slug, JSON.stringify(item), Date.now()).changes
      ) {
        store.exec("ROLLBACK");
        return fail("Duplicate slug. No drafts imported.", 409);
      }
    }
    store.exec("COMMIT");
  } catch (err) {
    store.exec("ROLLBACK");
    throw err;
  }
  return Response.json({ drafts: items.map((p) => p.slug) }, { status: 201 });
}
