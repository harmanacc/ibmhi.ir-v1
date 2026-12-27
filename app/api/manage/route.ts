import {
  session,
  authorize,
  db,
  root,
  limited,
  allowed,
  same,
  fail,
} from "../../../lib/store";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { join } from "node:path";
import { pages, Page } from "../../content";
const categories = [59, 60, 61].map((i) => pages[i].slug);
const editable = (p: Page) =>
  (p.kind === "post" && p.slug !== "blog") ||
  (p.kind === "page" && p.body.length > 0 && p.slug !== pages[30].slug);
function dashboard() {
  const list = new Map(
    pages.filter(editable).map((p) => [p.slug, { ...p, state: "منتشر شده" }]),
  );
  for (const row of db()
    .prepare("SELECT * FROM entries ORDER BY updated")
    .all()) {
    const p = JSON.parse(String(row.draft || row.live));
    list.set(p.slug, {
      ...p,
      state: row.draft
        ? row.live
          ? "ویرایش منتشرنشده"
          : "پیش‌نویس"
        : "منتشر شده",
    });
  }
  return Response.json(
    {
      list: [...list.values()].reverse(),
      comments: db().prepare("SELECT * FROM comments ORDER BY id DESC").all(),
      media: db().prepare("SELECT * FROM media ORDER BY uploaded DESC").all(),
      requests: db().prepare("SELECT * FROM requests ORDER BY id DESC").all(),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function GET() {
  if (!(await session(true))) return fail("ورود لازم است", 401);
  return dashboard();
}
export async function POST(req: Request) {
  if (!allowed(req)) return fail("درخواست نامعتبر است", 403);
  if (Number(req.headers.get("content-length")) > 11000000)
    return fail("حجم فایل بیش از حد مجاز است");
  const logged = await session(true);
  if (req.headers.get("content-type")?.includes("multipart/form-data")) {
    if (!logged) return fail("ورود لازم است", 401);
    const file = (await req.formData()).get("file");
    if (!(file instanceof File) || file.size > 10485760)
      return fail("تصویر باید کمتر از ۱۰ مگابایت باشد");
    const name = randomUUID() + ".webp";
    try {
      const image = sharp(await file.arrayBuffer(), {
        limitInputPixels: 40000000,
      });
      if (
        !["jpeg", "png", "webp", "avif", "heif"].includes(
          (await image.metadata()).format || "",
        )
      )
        return fail("این قالب تصویر پشتیبانی نمی‌شود");
      await image
        .rotate()
        .resize({
          width: 2048,
          height: 2600,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toFile(join(root, "uploads", name));
    } catch {
      return fail("تصویر قابل خواندن نیست");
    }
    const path = "/uploads/" + name;
    db()
      .prepare("INSERT INTO media VALUES(?,?,?)")
      .run(path, file.name.slice(0, 180), Date.now());
    return Response.json({ path, name: file.name });
  }
  const body = await req.json().catch(() => null);
  if (!body) return fail("درخواست نامعتبر است");
  const { action, password, entry, id, status } = body;
  if (action === "login") {
    if (limited(req, "admin", 10)) return fail("ده دقیقه دیگر تلاش کنید", 429);
    if (!process.env.ADMIN_PASSWORD)
      return fail("رمز مدیریت روی سرور تنظیم نشده است", 503);
    if (
      typeof password !== "string" ||
      !same(password, process.env.ADMIN_PASSWORD)
    )
      return fail("رمز ورود درست نیست", 401);
    await authorize("admin", true);
    return dashboard();
  }
  if (!logged) return fail("دوباره وارد شوید", 401);
  if (action === "logout") {
    await authorize("", true);
    return Response.json({});
  }
  if (
    action === "moderate" &&
    ["در انتظار", "تأیید شده", "رد شده"].includes(status) &&
    Number.isInteger(id)
  ) {
    db().prepare("UPDATE comments SET status=? WHERE id=?").run(status, id);
    return dashboard();
  }
  if (
    action === "status" &&
    ["تازه", "در حال پیگیری", "انجام شده"].includes(status) &&
    Number.isInteger(id)
  ) {
    db().prepare("UPDATE requests SET status=? WHERE id=?").run(status, id);
    return dashboard();
  }
  if (
    !["draft", "publish", "withdraw"].includes(action) ||
    !entry ||
    typeof entry.title !== "string" ||
    !entry.title.trim() ||
    entry.title.length > 300
  )
    return fail("عنوان را بررسی کنید");
  const slug =
    entry.slug ||
    "news/" +
      entry.title
        .trim()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .slice(0, 90);
  const orig = pages.find((p) => p.slug === slug);
  if (orig ? !editable(orig) : !/^news\/[\p{L}\p{N}-]{1,90}$/u.test(slug))
    return fail("نشانی معتبر نیست");
  const existing = db().prepare("SELECT * FROM entries WHERE slug=?").get(slug);
  if (!entry.slug && existing) return fail("خبری با همین عنوان وجود دارد");
  const base =
    orig || JSON.parse(String(existing?.draft || existing?.live || "null"));
  if (
    !Array.isArray(entry.body) ||
    !entry.body.every((t: unknown) => typeof t === "string") ||
    entry.body.join("").length > 90000 ||
    (action === "publish" && !entry.body.join("").trim())
  )
    return fail("متن را بررسی کنید");
  if (
    !Array.isArray(entry.images) ||
    entry.images.length > 40 ||
    !entry.images.every(
      (x: unknown) =>
        typeof x === "string" &&
        (/^\/media\/[a-f0-9]+\.webp$/.test(x) ||
          db().prepare("SELECT 1 FROM media WHERE path=?").get(x)),
    )
  )
    return fail("تصویر نامعتبر است");
  const category = categories.includes(entry.tags?.[0])
    ? entry.tags[0]
    : categories[0];
  const item = {
    ...base,
    slug,
    title: entry.title.trim(),
    body: entry.body,
    images: entry.images,
    kind: base?.kind || "post",
    date:
      base?.date ||
      new Intl.DateTimeFormat("fa-IR-u-nu-latn").format(new Date()),
    links: base?.links || [],
    videos: base?.videos || [],
    tags:
      base?.kind === "page" ? [] : [category, ...(base?.tags.slice(1) || [])],
    alt: String(entry.alt || "").slice(0, 250),
  };
  const json = JSON.stringify(item);
  db()
    .prepare("INSERT OR REPLACE INTO entries VALUES(?,?,?,?)")
    .run(
      slug,
      action === "publish" ? null : json,
      action === "publish"
        ? json
        : action === "withdraw"
          ? ""
          : (existing?.live ?? null),
      Date.now(),
    );
  return dashboard();
}
