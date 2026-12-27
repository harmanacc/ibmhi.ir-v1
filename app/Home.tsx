import Journey from "./Journey";
import { sitePages } from "../lib/store";
import { href, services, Page, url, fa } from "./content";
export function ServiceArt({ index }: { index: number }) {
  return <span className={`cutout cutout-${index}`} aria-hidden="true" />;
}
export function Services() {
  const pages = sitePages();
  return (
    <div className="grid services">
      {services.map((n, i) => (
        <a key={n} href={href(n)}>
          <ServiceArt index={i} /> <h3>{pages[n].title}</h3>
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
            <figure>
              <img loading="lazy" src={p.images[0]} alt={p.alt || p.title} />
            </figure>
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
    <section className={"wrap block edition issue" + index}>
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
        <div className="wrap frontispiece">
          <div className="intro">
            <h1>
              انستیتو مغز <span>ایماژ</span>
            </h1>
            <p>
              در ایماژ، با بررسی امواج مغزی و آزمون‌های شناختی، توجه، حافظه و
              یادگیری کودکان و بزرگسالان را ارزیابی می‌کنیم.
            </p>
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
                آشنایی با ایماژ
              </a>
            </div>
          </div>
          <img
            className="mind"
            src="/mind-1080.webp"
            srcSet="/mind-520.webp 520w, /mind-1080.webp 1080w"
            sizes="(max-width: 740px) min(66vw, 300px), min(41vw, 560px)"
            alt=""
            width="1080"
            height="1080"
            fetchPriority="high"
          />
        </div>
      </section>
      <Journey />
      <section className="wrap block serviceBlock">
        <div>
          <h2>خدمات ایماژ</h2>
          <a className="more" href={href(15)}>
            کاتالوگ محصولات
          </a>
        </div>
        <Services />
      </section>
      <section className="feature">
        <div className="wrap split">
          <div>
            <small>پژوهش در ایماژ</small>
            <h2>پایگاه داده مغز کودکان ایرانی</h2>
            <p>
              داده‌های نوار مغزی و عملکرد شناختی ۱۰۰ کودک ۶ تا ۱۱ ساله برای
              پژوهشگران علوم اعصاب در دسترس است.
            </p>
            <a className="more" href={href(11)}>
              دسترسی به داده‌ها
            </a>
          </div>
          <img
            className="studyArt"
            src="/research-820.webp"
            width="820"
            height="820"
            loading="lazy"
            alt=""
          />
        </div>
      </section>
      {[61, 60, 59]
        .filter((n) => posts.some((p) => p.tags.includes(pages[n].slug)))
        .map((n) => (
          <Section key={n} title={pages[n].title} index={n}>
            <Cards
              items={posts
                .filter((p) => p.tags.includes(pages[n].slug))
                .slice(0, n === 59 ? 4 : 3)}
            />
          </Section>
        ))}
    </>
  );
}
