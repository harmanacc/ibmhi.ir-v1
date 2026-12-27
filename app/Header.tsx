"use client";
import { useState, useRef } from "react";
import { usePathname } from "next/navigation";
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="صفحه نخست ایماژ">
      <img src="/logo.png" width="48" height="48" alt="" />
      <span>ایماژ</span>
    </a>
  );
}
type Item = { title: string; url: string };
export default function Header({
  nav,
  index,
}: {
  nav: (Item & { children: Item[] })[];
  index: Item[];
}) {
  const [mobile, set] = useState(false),
    [query, search] = useState("");
  const dialog = useRef<HTMLDialogElement>(null),
    path = decodeURIComponent(usePathname());
  const norm = (s: string) =>
    s.toLowerCase().replace(/[ ‌ّ]/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک");
  if (path.startsWith("/admin")) return null;
  return (
    <header>
      <div className="wrap bar">
        <Brand />
        <nav className={mobile ? "opened" : ""}>
          {nav.map((n) => (
            <div key={n.url}>
              <a className={path === n.url ? "active" : ""} href={n.url}>
                {n.title}
              </a>
              {!!n.children.length && (
                <aside>
                  {n.children.map((c) => (
                    <a key={c.url} href={c.url}>
                      {c.title}
                    </a>
                  ))}
                </aside>
              )}
            </div>
          ))}
        </nav>
        <div className="tools">
          <button
            aria-label="جستجو"
            onClick={() => dialog.current?.showModal()}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <ellipse cx="10.5" cy="10.5" rx="7.5" ry="7.5" />
              <path d="m16 16 5 5" strokeLinecap="round" />
            </svg>
          </button>
          <a href="tel:09108101915">
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.7"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 3h3l2 5-2 2q2 5 7 7l2-2 5 2v3q0 2-3 1C10 20 4 14 3 6Q2 3 4 3ZM14 3q6 1 7 7m-7-3q2 .5 3 3" />
            </svg>
            <bdi dir="ltr">۰۹۱۰ ۸۱۰ ۱۹۱۵</bdi>
          </a>
          <button
            className="menu"
            aria-expanded={mobile}
            aria-label="فهرست"
            onClick={() => set(!mobile)}
          >
            <svg width="24" height="24" stroke="currentColor" strokeWidth="1.6">
              <path d={mobile ? "M4 4l16 16M20 4 4 20" : "M2 8h20M2 16h14"} />
            </svg>
          </button>
        </div>
      </div>
      <dialog ref={dialog}>
        <button onClick={() => dialog.current?.close()} aria-label="بستن">
          ×
        </button>
        <input
          aria-label="جستجو در ایماژ"
          autoFocus
          placeholder="جستجو در ایماژ…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <div>
          {index
            .filter((n) => norm(n.title).includes(norm(query)))
            .map((n) => (
              <a key={n.url} href={n.url}>
                {n.title}
              </a>
            ))}
          <p>نتیجه‌ای پیدا نشد.</p>
        </div>
      </dialog>
    </header>
  );
}
