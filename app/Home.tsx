import Journey from "./Journey";
import Signal from "./Signal";
import { sitePages } from "../lib/store";
import { href, services, Page, url, fa } from "./content";
const paths = [
  "M40 64C20 64 13 51 14 38q1-11 12-17Q24 9 38 9q-7 6-1 11 24-2 28 19 3 24-25 25ZM24 40q3-5 7 0m14 0q3-5 7 0M32 50q6 6 12 0M65 9v15m-7-7h14",
  "M32 66v-9Q12 48 18 27C26 0 63 8 62 32l6 12h-8l-2 11q0 4-10 3v8M31 38l8-13 10 10-10 9zM35 25a4 4 0 1 0 8 0 4 4 0 1 0-8 0M26 38a5 5 0 1 0 10 0 5 5 0 1 0-10 0M45 35a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  "M27 42V17l24-7v32M27 28H14v23m37-23h14v23M35 24h7m-7 8h7M24 66v-4q0-10 15-10t15 10v4M32 44a7 7 0 1 0 14 0 7 7 0 1 0-14 0M9 64q0-10 12-10m36 0q12 0 12 10",
  "M39 65S8 47 10 29C12 12 31 10 39 24 49 8 69 15 69 31 69 46 39 65 39 65ZM7 39h19l6-9 7 19 7-15 5 5h20",
];
export function Services() {
  const pages = sitePages();
  return (
    <div className="grid services">
      {services.map((n, i) => (
        <a key={n} href={href(n)}>
          <svg
            className="art"
            viewBox="0 0 80 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={paths[i]} />
          </svg>

          <h3>{pages[n].title}</h3>
          <p>
            {
              [
                "چکاپ مغز و روان کودکان",
                "چکاپ مغز و روان بزرگسالان",
                "ارزیابی سلامت کارکنان سازمان",
                "ارتقای عملکرد و درمان اختلالات",
              ][i]
            }
          </p>
        </a>
      ))}
    </div>
  );
}
export function Cards({ items }: { items: Page[] }) {
  return (
    <div className="grid cards">
      {items.map((p) => (
        <a key={p.slug} href={url(p)}>
          {p.images[0] && (
            <img loading="lazy" src={p.images[0]} alt={p.alt || p.title} />
          )}
          <small>
            {p.tags[0]?.split("/")[1]?.replaceAll("-", " ")}　
            {fa(p.date.split(" ")[0])}
          </small>
          <h3>{p.title}</h3>
        </a>
      ))}
    </div>
  );
}
export function Section({
  title,
  index,
  children,
}: {
  title: string;
  index: number;
  children: React.ReactNode;
}) {
  return (
    <section className="wrap block">
      <div className="row">
        <h2>{title}</h2>
        <a href={href(index)}>مشاهده همه</a>
      </div>
      {children}
    </section>
  );
}
export default function Home({ posts }: { posts: Page[] }) {
  const pages = sitePages();
  return (
    <>
      <section className="hero">
        <div className="intro wrap">
          <h1>
            انستیتو مغز <span>ایماژ</span>
          </h1>
          <p>پژوهش، ارزیابی و درمان در حوزه سلامت مغز و روان</p>
          <div className="actions">
            <a className="btn" href="/contact-2/#request">
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d="M9 19H5l-3 3V9q0-6 6-6h8q6 0 6 6v4q0 6-6 6h-3M6 11h3l2-4 2 8 2-4h3" />
              </svg>
              درخواست مشاوره
            </a>
            <a className="more" href="/about-2/">
              آشنایی با ایماژ{" "}
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 10H2m6-6-6 6 6 6" />
              </svg>
            </a>
          </div>
        </div>
        <Signal />
      </section>
      <Journey />
      <section className="wrap block serviceBlock">
        <h2>خدمات ایماژ</h2>
        <Services />
      </section>
      <section className="feature">
        <div className="wrap split">
          <div>
            <svg
              className="researchMark"
              viewBox="0 0 180 60"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
            >
              {Array.from({ length: 11 }, (_, i) => (
                <path
                  key={i}
                  d={`M0 30 Q32 ${6 + i * 5} 50 30 T90 30 Q108 ${-20 + i * 10} 124 30 T180 30`}
                />
              ))}
            </svg>
            <small>پژوهش در ایماژ</small>
            <h2>پایگاه داده مغز کودکان ایرانی</h2>
          </div>
          <div>
            <p>
              داده‌های نوار مغزی و عملکرد شناختی ۱۰۰ کودک ۶ تا ۱۱ ساله برای
              پژوهشگران علوم اعصاب در دسترس است.
            </p>
            <a className="more" href={href(11)}>
              دسترسی به داده‌ها
            </a>
          </div>
        </div>
      </section>
      {[61, 60, 59]
        .filter((n) => posts.some((p) => p.tags.includes(pages[n].slug)))
        .map((n) => (
          <Section key={n} title={pages[n].title} index={n}>
            <Cards
              items={posts
                .filter((p) => p.tags.includes(pages[n].slug))
                .slice(0, 3)}
            />
          </Section>
        ))}
    </>
  );
}
