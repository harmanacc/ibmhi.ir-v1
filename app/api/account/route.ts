import {
  allPages,
  db,
  session,
  authorize,
  limited,
  allowed,
  fail,
  same,
} from "../../../lib/store";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
function profile(email: string) {
  return Response.json(
    {
      email,
      requests: email
        ? db()
            .prepare(
              "SELECT id,topic,status,created FROM requests WHERE owner=? ORDER BY id DESC",
            )
            .all(email)
        : [],
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function GET() {
  return profile(await session());
}
export async function POST(req: Request) {
  if (!allowed(req)) return fail("درخواست نامعتبر است", 403);
  if (Number(req.headers.get("content-length")) > 24000)
    return fail("پیام بیش از حد طولانی است");
  const body = await req.json().catch(() => null);
  if (!body) return fail("اطلاعات را بررسی کنید");
  if (body.action === "logout") {
    await authorize("");
    return profile("");
  }
  if (body.action === "comment") {
    if (limited(req, "comments", 15))
      return fail("ده دقیقه دیگر تلاش کنید", 429);
    const { name, message, slug } = body;
    if (
      ![name, message, slug].every((x) => typeof x === "string" && x.trim()) ||
      name.length > 80 ||
      message.length > 1500 ||
      !allPages().some(
        (x) => x.slug === slug && ["post", "product"].includes(x.kind),
      )
    )
      return fail("نام و دیدگاه خود را بررسی کنید");
    db()
      .prepare("INSERT INTO comments(slug,name,message) VALUES(?,?,?)")
      .run(slug, name, message);
    return Response.json({ ok: true });
  }
  if (body.action === "request") {
    if (limited(req, "request", 25))
      return fail("ده دقیقه دیگر تلاش کنید", 429);
    const { name, phone, topic, message } = body;
    if (
      ![name, phone, topic, message].every(
        (x) => typeof x === "string" && x.length < 2000,
      ) ||
      !name.trim() ||
      !/^09\d{9}$/.test(phone) ||
      !topic ||
      topic.length > 180
    )
      return fail("نام و شماره همراه را بررسی کنید");
    const result = db()
      .prepare(
        "INSERT INTO requests(owner,name,phone,topic,message,created) VALUES(?,?,?,?,?,?)",
      )
      .run(
        await session(),
        name.trim(),
        phone,
        topic,
        message.trim(),
        Date.now(),
      );
    return Response.json({ id: Number(result.lastInsertRowid) });
  }
  if (limited(req, "auth", 20)) return fail("ده دقیقه دیگر تلاش کنید", 429);
  const email = String(body.email).trim().toLowerCase(),
    password = body.password;
  if (
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.length > 200 ||
    typeof password !== "string" ||
    password.length < 10 ||
    password.length > 150
  )
    return fail("ایمیل و رمز حداقل ۱۰ نویسه‌ای را بررسی کنید");
  const account = db().prepare("SELECT * FROM users WHERE email=?").get(email);
  const salt = String(account?.salt || randomBytes(16).toString("hex"));
  const hash = ((await derive(password, salt, 64)) as Buffer).toString("hex");
  if (body.action === "register") {
    if (
      !db()
        .prepare("INSERT OR IGNORE INTO users VALUES(?,?,?)")
        .run(email, salt, hash).changes
    )
      return fail("این ایمیل قبلاً ثبت شده است");
  } else if (!account || !same(hash, String(account.hash)))
    return fail("ایمیل یا رمز درست نیست");
  await authorize(email);
  return profile(email);
}
