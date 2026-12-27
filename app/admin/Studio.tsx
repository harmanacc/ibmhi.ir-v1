"use client";
import { useEffect, useRef, useState } from "react";
import { Brand } from "../Header";
import type { Page } from "../content";
import "./studio.css";
type Asset = { path: string; name: string };
type Entry = Page & { state: string };
type Ticket = {
  id: number;
  topic: string;
  name: string;
  phone: string;
  created: number;
  status: string;
  message: string;
};
type Dashboard = {
  comments: {
    id: number;
    name: string;
    slug: string;
    message: string;
    status: string;
  }[];
  list: Entry[];
  media: Asset[];
  requests: Ticket[];
};
type Props = {
  library: Asset[];
  categories: { name: string; value: string }[];
};
const marks = [
  "M4 18l1-5L16 2l5 5-11 11-6 1zm9-13 5 5M3 22h18",
  "M7 3h10l4 4v11H7zM3 7v15h13M12 9h4m-4 4h5",
  "M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M16 8a1 1 0 1 0 0 .1",
  "M4 6h16l2 12H2zM3 13h5l2 2h4l2-2h5M9 3h6",
  "M3 4h18v13H9l-5 4v-4H3zM8 9h8m-8 4h5",
];
const tabs = ["نوشته‌ها", "برگه‌ها", "رسانه‌ها", "درخواست‌ها", "دیدگاه‌ها"];
const fmt = (s: string | number) =>
  String(s).replace(/\d/g, (n) => "۰۱۲۳۴۵۶۷۸۹"[+n]);
const states = ["تازه", "در حال پیگیری", "انجام شده"];
async function api(body?: object) {
  const form = body instanceof FormData;
  const r = await fetch(
    "/api/manage/",
    body
      ? {
          method: "POST",
          headers: form ? {} : { "Content-Type": "application/json" },
          body: form ? body : JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (r.status === 401 && !body) return null;
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
export default function Studio({ library, categories }: Props) {
  const [data, set] = useState<Dashboard | null>(),
    [tab, go] = useState(0),
    [entry, edit] = useState<Entry | null>(null),
    [q, search] = useState(""),
    [msg, say] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [preview, show] = useState(false),
    [picker, pick] = useState(false),
    [dirty, change] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    api()
      .then(set)
      .catch(() => {
        set(null);
        fail("اتصال به سرور برقرار نشد");
      });
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
  function reset() {
    edit(null);
    search("");
    show(false);
    pick(false);
    change(false);
    say("");
    fail("");
    window.scrollTo(0, 0);
  }
  function leave() {
    if (dirty && !confirm("تغییرات ذخیره نشده است. خارج می‌شوید؟"))
      return false;
    reset();
    return true;
  }
  function update(p: Partial<Entry>) {
    if (entry) {
      edit({ ...entry, ...p });
      change(true);
    }
  }
  async function run(task: () => Promise<void>) {
    wait(true);
    say("");
    fail("");
    try {
      await task();
    } catch (e) {
      fail((e as Error).message || "خطایی پیش آمد. دوباره تلاش کنید.");
    } finally {
      wait(false);
    }
  }
  async function upload(files: FileList | null) {
    if (!files?.length || !data || busy) return;
    const selected = Array.from(files);
    if (input.current) input.current.value = "";
    await run(async () => {
      const assets: Asset[] = [];
      for (const file of selected) {
        if (file.size > 10485760)
          throw Error("حداکثر حجم هر تصویر ۱۰ مگابایت است");
        const form = new FormData();
        form.set("file", file);
        assets.push(await api(form));
        set({ ...data, media: [...assets, ...data.media] });
        if (entry)
          update({ images: [...entry.images, ...assets.map((a) => a.path)] });
      }
      say("بارگذاری انجام شد");
    });
  }
  const notice = (
    <div role="status">
      {busy ? (
        "در حال انجام…"
      ) : error ? (
        <span className="error">{error}</span>
      ) : (
        msg
      )}
    </div>
  );
  if (data === undefined)
    return <div className="studio wrap page">در حال دریافت…</div>;
  if (!data)
    return (
      <div className="studio login">
        <form
          className="sheet"
          onSubmit={(e) => {
            e.preventDefault();
            const password = new FormData(e.currentTarget).get("password");
            run(async () => set(await api({ action: "login", password })));
          }}
        >
          <Brand />
          <h1>ورود به مدیریت</h1>
          <label>
            رمز مدیریت
            <input
              required
              type="password"
              name="password"
              autoComplete="current-password"
            />
          </label>
          <button className="btn" disabled={busy}>
            ورود
          </button>
          {notice}
        </form>
      </div>
    );
  const items = data.list.filter(
    (p) =>
      p.kind === (tab ? "page" : "post") &&
      (p.title + " " + p.state).includes(q),
  );
  const uploader = (
    <div
      className="uploader"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        upload(e.dataTransfer.files);
      }}
    >
      <input
        ref={input}
        hidden
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        onChange={(e) => upload(e.target.files)}
      />
      <button
        type="button"
        className="text"
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        انتخاب تصویر
      </button>
      <p>
        تصویر را اینجا رها کنید یا از دستگاه خود انتخاب کنید. هر تصویر تا ۱۰
        مگابایت
      </p>
      {entry && (
        <button type="button" onClick={() => pick(!picker)}>
          {picker ? "بستن کتابخانه" : "انتخاب از کتابخانه"}
        </button>
      )}
    </div>
  );
  const media = (
    <div className="library">
      {[...data.media, ...library]
        .filter((a) => a.name.includes(q))
        .map((a) => {
          const picture = (
            <>
              <img alt={a.name} src={a.path} loading="lazy" />
              <span>{a.name}</span>
            </>
          );
          return entry ? (
            <button
              key={a.path}
              disabled={entry.images.includes(a.path)}
              onClick={() => {
                update({ images: [...entry.images, a.path] });
                pick(false);
              }}
            >
              {picture}
            </button>
          ) : (
            <a key={a.path} href={a.path} target="_blank">
              {picture}
            </a>
          );
        })}
    </div>
  );
  function save(action: string) {
    if (!entry) return;
    if (
      action === "withdraw" &&
      !confirm("این نوشته از سایت برداشته و به پیش‌نویس تبدیل شود؟")
    )
      return;
    run(async () => {
      const result = await api({ action, entry });
      set(result);
      reset();
      say(
        action === "publish"
          ? "منتشر شد"
          : action === "draft"
            ? "پیش‌نویس ذخیره شد"
            : "از انتشار خارج شد",
      );
    });
  }
  return (
    <div className="studio">
      <div className="rail">
        <Brand />
        {tabs.map((name, i) => (
          <button
            key={name}
            className={tab === i ? "selected" : ""}
            onClick={() => {
              if (leave()) go(i);
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
              strokeLinecap="round"
              aria-hidden
            >
              <path d={marks[i]} />
            </svg>
            {name}
          </button>
        ))}
        <button
          onClick={() => {
            if (leave())
              run(async () => {
                await api({ action: "logout" });
                set(null);
              });
          }}
        >
          خروج
        </button>
      </div>
      <section className="workspace">
        <div className="row">
          <h1>
            {entry
              ? preview
                ? "پیش‌نمایش"
                : entry.slug
                  ? "ویرایش محتوا"
                  : "نوشته تازه"
              : tabs[tab]}
          </h1>
          {entry ? (
            <button onClick={leave}>بازگشت</button>
          ) : (
            tab === 0 && (
              <button
                className="btn"
                onClick={() => {
                  reset();
                  edit({
                    title: "",
                    body: [],
                    images: [],
                    kind: "post",
                    slug: "",
                    date: "",
                    tags: [categories[0].value],
                    videos: [],
                    links: [],
                    state: "پیش‌نویس",
                  });
                }}
              >
                نوشته تازه
              </button>
            )
          )}
        </div>
        {notice}
        {entry ? (
          <>
            <div className="editor">
              {preview ? (
                <article className="sheet prose">
                  <h2>{entry.title}</h2>
                  {entry.images[0] && (
                    <img src={entry.images[0]} alt={entry.alt || entry.title} />
                  )}
                  {entry.body.map((s, i) => (
                    <p key={i} dir="auto">
                      {s}
                    </p>
                  ))}
                  {entry.images.slice(1).map((x) => (
                    <img src={x} key={x} alt="" />
                  ))}
                </article>
              ) : (
                <div>
                  <label>
                    عنوان
                    <input
                      value={entry.title}
                      onChange={(e) => update({ title: e.target.value })}
                      maxLength={300}
                    />
                  </label>
                  {entry.kind === "post" && (
                    <label>
                      دسته‌بندی
                      <select
                        value={entry.tags[0]}
                        onChange={(e) =>
                          update({
                            tags: [e.target.value, ...entry.tags.slice(1)],
                          })
                        }
                      >
                        {categories.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    متن
                    <textarea
                      rows={12}
                      value={entry.body.join("\n")}
                      onChange={(e) =>
                        update({ body: e.target.value.split("\n") })
                      }
                    />
                  </label>
                  <h3>تصاویر</h3>
                  <p>اولین تصویر، تصویر اصلی نوشته است.</p>
                  {uploader}
                  {picker && media}
                  {!!entry.images.length && (
                    <>
                      <label>
                        توضیح تصویر اصلی
                        <input
                          value={entry.alt || ""}
                          onChange={(e) => update({ alt: e.target.value })}
                        />
                      </label>
                      <div className="library">
                        {entry.images.map((path, j) => (
                          <div key={path}>
                            <img src={path} alt={entry.title} />
                            {j ? (
                              <button
                                onClick={() =>
                                  update({
                                    images: [
                                      path,
                                      ...entry.images.filter((x) => x !== path),
                                    ],
                                  })
                                }
                              >
                                انتخاب به عنوان اصلی
                              </button>
                            ) : (
                              <small>تصویر اصلی</small>
                            )}
                            <button
                              onClick={() =>
                                update({
                                  images: entry.images.filter(
                                    (x) => x !== path,
                                  ),
                                })
                              }
                            >
                              حذف از نوشته
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
              <div className="publish stack sheet">
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() => save("publish")}
                >
                  انتشار
                </button>
                <button disabled={busy} onClick={() => save("draft")}>
                  ذخیره پیش‌نویس
                </button>
                <button
                  onClick={() => {
                    show(!preview);
                    window.scrollTo(0, 0);
                  }}
                >
                  {preview ? "ادامه ویرایش" : "پیش‌نمایش"}
                </button>
                {entry.kind === "post" && entry.state !== "پیش‌نویس" && (
                  <button onClick={() => save("withdraw")}>لغو انتشار</button>
                )}
                {dirty && <small>تغییرات ذخیره نشده است</small>}
                {error && <span className="error">{error}</span>}
              </div>
            </div>
          </>
        ) : (
          <>
            <input
              aria-label="جستجو"
              type="search"
              placeholder={"جستجو در " + tabs[tab]}
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            {tab < 2 ? (
              <div className="sheet list">
                {items.map((p) => (
                  <button
                    key={p.slug}
                    onClick={() => {
                      reset();
                      edit(p);
                    }}
                  >
                    {p.images[0] && (
                      <img alt="" loading="lazy" src={p.images[0]} />
                    )}
                    <span>{p.title}</span>
                    <small>{p.state}</small>
                  </button>
                ))}
                {!items.length && <p>موردی پیدا نشد.</p>}
              </div>
            ) : tab === 2 ? (
              <>
                {uploader}
                {media}
              </>
            ) : tab === 4 ? (
              <div className="stack">
                {data.comments
                  .filter((c) => (c.name + c.message + c.status).includes(q))
                  .map((c) => (
                    <section key={c.id} className="sheet">
                      <a className="text" href={"/" + c.slug + "/"}>
                        مشاهده نوشته
                      </a>
                      <h3>{c.name}</h3>
                      <p>{c.message}</p>
                      <label>
                        وضعیت دیدگاه
                        <select
                          disabled={busy}
                          value={c.status}
                          onChange={(e) =>
                            run(async () =>
                              set(
                                await api({
                                  action: "moderate",
                                  id: c.id,
                                  status: e.target.value,
                                }),
                              ),
                            )
                          }
                        >
                          {["در انتظار", "تأیید شده", "رد شده"].map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </label>
                    </section>
                  ))}
              </div>
            ) : (
              <div className="stack">
                {!data.requests.length && <p>درخواستی ثبت نشده است.</p>}
                {data.requests
                  .filter((r) =>
                    (r.topic + r.phone + r.name + r.status).includes(q),
                  )
                  .map((r) => (
                    <section className="sheet" key={r.id}>
                      <small>
                        شماره {fmt(r.id)} ·{" "}
                        {new Date(r.created).toLocaleDateString("fa-IR")}
                      </small>
                      <h3>{r.topic}</h3>
                      <p>
                        {r.name} · <a href={"tel:" + r.phone}>{fmt(r.phone)}</a>
                      </p>
                      <p>{r.message}</p>
                      <label>
                        وضعیت
                        <select
                          disabled={busy}
                          value={r.status}
                          onChange={(e) =>
                            run(async () =>
                              set(
                                await api({
                                  action: "status",
                                  id: r.id,
                                  status: e.target.value,
                                }),
                              ),
                            )
                          }
                        >
                          {states.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </label>
                    </section>
                  ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
