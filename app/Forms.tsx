"use client";
import { useState, useEffect } from "react";
type Info = {
  email: string;
  requests: { id: number; topic: string; status: string }[];
};
const number = (x: number) => x.toLocaleString("fa-IR");
async function send(data: object) {
  const res = await fetch("/api/account/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result;
}
export function RequestForm({ order = 0 }: { order?: number }) {
  const [id, setId] = useState(0),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  if (id)
    return (
      <div className="notice" role="status">
        درخواست شما با شماره {number(id)} ثبت شد. برای هماهنگی با شما تماس
        می‌گیریم.
      </div>
    );
  return (
    <form
      id="request"
      className="sheet"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        try {
          const phone = String(f.get("phone"))
            .replace(/[۰-۹]/g, (s) => String(s.charCodeAt(0) - 1776))
            .replace(/[- ]/g, "");
          const r = await send({
            ...Object.fromEntries(f),
            phone,
            action: "request",
            topic: order
              ? "سفارش کتاب نوار مغزی، " + number(order) + " جلد"
              : f.get("topic"),
          });
          if (order) localStorage.removeItem("cart");
          setId(r.id);
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <h3>{order ? "اطلاعات سفارش" : "درخواست مشاوره و نوبت"}</h3>
      <p>
        {order
          ? "هماهنگی ارسال و پرداخت پس از تماس انجام می‌شود."
          : "برای هماهنگی زمان مشاوره با شما تماس می‌گیریم."}
      </p>
      <label>
        نام و نام خانوادگی
        <input required name="name" autoComplete="name" maxLength={100} />
      </label>
      <label>
        شماره همراه
        <input
          required
          name="phone"
          type="tel"
          dir="ltr"
          autoComplete="tel"
          placeholder="۰۹۱۲۳۴۵۶۷۸۹"
        />
      </label>
      {!order && (
        <label>
          موضوع
          <select name="topic">
            {[
              "مشاوره",
              "رزرو نوبت",
              "نوروکیدمپ",
              "نوروایماژ",
              "خدمات سازمانی",
              "دوره‌ها",
              "درخواست کاتالوگ",
              "سایر",
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        توضیحات اختیاری
        <textarea
          name="message"
          maxLength={1500}
          placeholder="از نوشتن اطلاعات پزشکی خودداری کنید"
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button disabled={busy} className="btn">
        {busy ? "در حال ثبت…" : order ? "ثبت سفارش" : "ارسال درخواست"}
      </button>
    </form>
  );
}
export function Account() {
  const [info, set] = useState<Info>(),
    [register, toggle] = useState(false),
    [error, fail] = useState("");
  useEffect(() => {
    fetch("/api/account/")
      .then((r) => r.json())
      .then(set)
      .catch(() => fail("اتصال برقرار نشد"));
  }, []);
  return (
    <div className="prose sheet">
      {info?.email ? (
        <div className="stack">
          <div className="row">
            <bdi>{info.email}</bdi>
            <button onClick={async () => set(await send({ action: "logout" }))}>
              خروج
            </button>
          </div>
          <h3>درخواست‌های من</h3>
          {info.requests.length ? (
            info.requests.map((r) => (
              <p key={r.id}>
                {number(r.id)} · {r.topic} · {r.status}
              </p>
            ))
          ) : (
            <p>هنوز درخواستی ثبت نکرده‌اید.</p>
          )}
          <a href="/علاقه-مندی-ها/">علاقه‌مندی‌ها</a>
        </div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              set(
                await send({
                  action: register ? "register" : "login",
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                }),
              );
              fail("");
            } catch (e) {
              fail((e as Error).message);
            }
          }}
        >
          <label>
            ایمیل
            <input dir="ltr" name="email" type="email" required />
          </label>
          <label>
            رمز عبور
            <input
              name="password"
              type="password"
              minLength={10}
              required
              placeholder="حداقل ۱۰ نویسه"
            />
          </label>
          <div className="inline">
            <button className="btn">{register ? "ساخت حساب" : "ورود"}</button>
            <button
              type="button"
              onClick={() => {
                toggle(!register);
                fail("");
              }}
            >
              {register ? "حساب دارم" : "ایجاد حساب"}
            </button>
          </div>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function Shop({
  mode,
  link,
  image,
  title,
}: {
  mode: number;
  link: string;
  image: string;
  title: string;
}) {
  const [qty, count] = useState(0),
    [saved, save] = useState(false),
    [ready, set] = useState(false);
  useEffect(() => {
    count(Number(localStorage.cart) || 0);
    save(localStorage.saved === "yes");
    set(true);
  }, []);
  function change(n: number) {
    localStorage.cart = String(n);
    count(n);
  }
  if ([4, 5, 7, 12].includes(mode) && !ready) return <p>در حال دریافت…</p>;
  const cart = [4, 5, 12].includes(mode);
  if ((cart && !qty) || (mode === 7 && !saved))
    return (
      <p>
        فهرست شما خالی است.{" "}
        <a className="text" href={link}>
          مشاهده کتاب
        </a>
      </p>
    );
  return (
    <div className="split">
      <a href={link}>
        <img className="book" src={image} alt={title} />
      </a>
      <div className="stack">
        {mode !== 58 && (
          <h2>
            <a href={link}>{title}</a>
          </h2>
        )}
        <strong>{number(520000 * (cart ? qty : 1))} تومان</strong>
        {mode === 5 ? (
          <>
            <p>{number(qty)} جلد</p>
            <RequestForm order={qty} />
          </>
        ) : cart ? (
          <>
            <div className="inline">
              <button
                className="soft"
                aria-label="کاهش تعداد"
                onClick={() => change(qty - 1)}
              >
                −
              </button>
              {number(qty)} جلد
              <button
                className="soft"
                aria-label="افزایش تعداد"
                onClick={() => change(qty + 1)}
              >
                +
              </button>
              <button onClick={() => change(0)}>حذف</button>
            </div>
            <a className="btn" href="/checkout/">
              تسویه حساب
            </a>
          </>
        ) : (
          <div className="inline">
            {qty ? (
              <a className="btn" href="/cart/">
                مشاهده سبد خرید
              </a>
            ) : (
              <button className="btn" onClick={() => change(1)}>
                افزودن به سبد خرید
              </button>
            )}
            <button
              onClick={() => {
                localStorage.saved = saved ? "no" : "yes";
                save(!saved);
              }}
            >
              {saved ? "حذف از علاقه‌مندی‌ها" : "ذخیره در علاقه‌مندی‌ها"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
export function CommentForm({ slug }: { slug: string }) {
  const [done, set] = useState(false),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  if (done)
    return <p role="status">دیدگاه شما پس از تأیید نمایش داده می‌شود.</p>;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        wait(true);
        try {
          await send({
            action: "comment",
            slug,
            ...Object.fromEntries(new FormData(e.currentTarget)),
          });
          set(true);
        } catch (e) {
          fail((e as Error).message);
        } finally {
          wait(false);
        }
      }}
    >
      <label>
        نام نمایشی
        <input name="name" maxLength={80} required />
      </label>
      <label>
        دیدگاه
        <textarea
          name="message"
          required
          maxLength={1500}
          placeholder="اطلاعات خصوصی خود را ننویسید"
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="btn">
        ثبت دیدگاه
      </button>
    </form>
  );
}
