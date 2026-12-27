import Gallery from "../Gallery";
import { notFound, permanentRedirect } from "next/navigation";
import { allPages, db, sitePages, roster } from "../../lib/store";
import { href, url, fa, services, courses, type Page } from "../content";

import Home, { Cards, Services, ServiceArt } from "../Home";
import { Shop, Account, RequestForm, CommentForm } from "../Forms";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ path?: string[] }> };
async function lookup({ params }: Props) {
  const pages = sitePages();
  if (!pages.length) notFound();
  const slug = decodeURIComponent((await params).path?.join("/") || "");
  const routes: Record<string, string> = {
    "my-account/woo-wish-list": href(7),
    "category/دوره-های-تخصصی": href(10),
    "category/دانستنی-های-علمی": href(31),
    "category/mag": href(31),
  };
  if (Object.hasOwn(routes, slug)) permanentRedirect(routes[slug]);
  const all = allPages(),
    p = all.find((x) => x.slug === slug);
  if (!p) notFound();
  const i = pages.findIndex((x) => x?.slug === slug);
  const posts = all
    .filter((x) => x.kind === "post" && x.slug !== "blog")
    .sort((a, b) => b.date.localeCompare(a.date, "en", { numeric: true }));
  return { p, i, posts, all };
}
const title = "انستیتو مغز ایماژ";
const description =
  "ارزیابی سلامت مغز و روان کودکان و بزرگسالان، خدمات نوروتراپی، پژوهش و آموزش علوم اعصاب در انستیتو مغز ایماژ تهران.";
export async function generateMetadata(props: Props) {
  const { p, i } = await lookup(props);
  const summary =
    p.body.join(" ").slice(0, 160) ||
    (i ? p.title + " در " + title + "، " + description : description);
  return {
    title: i ? p.title : { absolute: title + " | علوم شناختی و سلامت روان" },
    description: summary,
    alternates: {
      canonical:
        i === 6 ? href(26) : i === 12 ? href(4) : i === 62 ? href(1) : url(p),
    },
    openGraph: {
      title: p.title,
      description: summary,
      url: url(p),
      siteName: title,
      locale: "fa_IR",
      type: p.kind === "post" && i !== 31 ? "article" : "website",
      images: [p.images[0] || "/logo.png"],
    },
    robots: {
      index: ![3, 4, 5, 6, 7, 12, 62, 63].includes(i) && p.kind !== "post_tag",
      follow: true,
    },
  };
}
function Media({ p }: { p: Page }) {
  return (
    <>
      {p.videos.map((v) =>
        v.includes("aparat.com") ? (
          <iframe
            loading="lazy"
            key={v}
            src={v}
            title={p.title}
            allowFullScreen
          />
        ) : (
          <video key={v} controls playsInline preload="none" src={v} />
        ),
      )}
      {p.links.length > 0 && (
        <div className="stack">
          {p.links.map(([text, link]) => (
            <a className="soft" key={link} href={link}>
              {text}
            </a>
          ))}
        </div>
      )}
    </>
  );
}
function People() {
  const pages = sitePages(),
    team = roster();
  const profiles = [...pages.slice(16, 23), pages[27], pages[28]];
  const norm = (s: string) => s.replace(/[ ‌]/g, "");
  const other = profiles.filter(
    (p) => !team.some(([name]) => norm(name) === norm(p.title)),
  );
  return (
    <>
      <div className="grid team">
        {team.map(([name, role, degree], i) => {
          const p = profiles.find((p) => norm(name) === norm(p.title));
          const content = (
            <>
              <img src={pages[30].images[i]} loading="lazy" alt={name} />
              <h3>{name}</h3>
              <p>{role}</p>
              <p>{degree}</p>
            </>
          );
          return p ? (
            <a key={name} href={url(p)}>
              {content}
              <small>رزومه</small>
            </a>
          ) : (
            <div key={name}>{content}</div>
          );
        })}
      </div>
      <h2>رزومه همکاران</h2>
      <div className="inline">
        {other.map((x) => (
          <a className="text" key={x.slug} href={url(x)}>
            {x.title}
          </a>
        ))}
      </div>
    </>
  );
}
function Contact() {
  return (
    <div className="split">
      <div className="stack">
        <h2>راه‌های ارتباطی</h2>
        <a href="tel:09108101915">
          مشاوره و نوبت　<bdi>۰۹۱۰۸۱۰۱۹۱۵</bdi>
        </a>
        <a href="tel:02188805278">
          تلفن و فکس　<bdi>۰۲۱۸۸۸۰۵۲۷۸</bdi>
        </a>
        <a href="mailto:info@ibmhi.ir">info@ibmhi.ir</a>
        <p>تهران، خیابان کریمخان، خیابان ویلا، خیابان کلانتری، پلاک ۶۹</p>
        <a
          className="text"
          href="https://maps.google.com/?q=35.713017,51.415815"
        >
          مسیریابی روی نقشه
        </a>
      </div>
      <RequestForm />
    </div>
  );
}
function Discussion({ p }: { p: Page }) {
  const comments = db()
    .prepare(
      "SELECT name,message FROM comments WHERE slug=? AND status='تأیید شده' ORDER BY id",
    )
    .all(p.slug);
  return (
    <div className="discussion">
      <h2>دیدگاه‌ها</h2>
      {comments.map((x, i) => (
        <article key={i}>
          <strong>
            <bdi>{String(x.name)}</bdi>
          </strong>
          <p dir="auto">{String(x.message)}</p>
        </article>
      ))}
      <CommentForm slug={p.slug} />
    </div>
  );
}
function Content({ p, i, posts, all }: Awaited<ReturnType<typeof lookup>>) {
  const pages = sitePages();
  const byId = (n: number) =>
    all.find((x) => x.slug === pages[n].slug) ?? pages[n];
  if (i === 2)
    return (
      <div className="albums">
        {posts
          .filter((post) => post.images.length)
          .map((post) => (
            <a href={url(post)} key={post.slug}>
              <figure>
                {post.images.slice(0, 3).map((src, n) => (
                  <img
                    key={src + n}
                    loading="lazy"
                    src={src}
                    alt={n === 0 ? post.alt || post.title : ""}
                  />
                ))}
              </figure>
              <small>{fa(post.images.length)} تصویر</small>
              <h3>{post.title}</h3>
            </a>
          ))}
      </div>
    );
  if ([31, 63].includes(i) || ["category", "post_tag"].includes(p.kind))
    return (
      <>
        <div className="inline filters">
          {[31, 59, 60, 61, 11].map((n) => (
            <a className={n === i ? "active" : ""} key={n} href={href(n)}>
              {pages[n].title}
            </a>
          ))}
        </div>
        <Cards
          items={
            [31, 63].includes(i)
              ? posts
              : posts.filter((x) => x.tags.includes(p.slug))
          }
        />
      </>
    );
  if (i === 9)
    return (
      <>
        <Services />
        <div className="prose">
          <h2>سنجش سلامت مغز و روان</h2>
          <p>
            در ایماژ از روش‌های علوم اعصاب، روان‌شناسی و هوش مصنوعی برای بررسی
            توانایی‌های شناختی و مهارت‌های فردی استفاده می‌کنیم. نرم‌افزارهای
            نوروکیدمپ و نوروایماژ برای ارزیابی کودکان و بزرگسالان طراحی شده‌اند.
          </p>
          <a href={href(15)}>کاتالوگ محصولات</a>
        </div>
      </>
    );
  if (i === 30) return <People />;
  if (i === 8) return <Contact />;
  if (i === 3) return <Account />;
  if (i === 10)
    return (
      <>
        <p>{p.body.join(" ")}</p>
        <h2>دوره‌های تخصصی</h2>
        <Cards items={courses.map(byId)} />
        <h2>دوره‌های رایگان</h2>
        <Cards items={posts.filter((x) => x.tags.includes(pages[60].slug))} />
        <Media p={p} />
      </>
    );
  const shop = [1, 4, 5, 7, 12, 58, 62].includes(i);
  const profile = (i >= 16 && i <= 22) || i === 27 || i === 28;
  const article = p.kind === "post",
    english = i === 11;
  const photos = profile || shop ? [] : p.images.slice(article ? 1 : 0);
  const text = (
    <article
      className="prose"
      lang={english ? "en" : "fa"}
      dir={english ? "ltr" : "rtl"}
    >
      {article && (
        <>
          <div className="byline">
            <time>{fa(p.date.split(" ")[0])}</time>
            <span>
              {fa(
                Math.max(
                  1,
                  Math.ceil(p.body.join(" ").split(/\s+/).length / 200),
                ),
              )}{" "}
              دقیقه مطالعه
            </span>
          </div>
          {p.images[0] && (
            <img className="cover" alt={p.alt || p.title} src={p.images[0]} />
          )}
        </>
      )}
      {courses.includes(i) && (
        <div className="notice">
          اطلاعات این دوره مربوط به زمان برگزاری آن است. برای اطلاع از دوره بعد
          با ایماژ تماس بگیرید.
        </div>
      )}
      {p.body.map((line, j) =>
        /^https?:\/\//.test(line) ? (
          <a key={j} href={line}>
            {line}
          </a>
        ) : line.length < 55 &&
          /(^سوابق|^تجارب|^دوره‌های گذرانده|^مهارت‌ها|^زمینه‌های|[:：]$)/.test(
            line,
          ) ? (
          <h3 key={j}>{line}</h3>
        ) : (
          <p key={j} dir="auto">
            {english ? line : fa(line)}
          </p>
        ),
      )}
      <Media p={p} />
      {(i === 29 || i === 27 || i === 11) && (
        <p>
          {english
            ? "For unavailable downloads, contact "
            : "در صورت باز نشدن پیوند، فایل را از ایماژ بخواهید. "}
          <a href="mailto:info@ibmhi.ir">info@ibmhi.ir</a>
        </p>
      )}
      {!!photos.length && <Gallery photos={photos} title={p.title} />}
      {services.includes(i) && (
        <div className="inline">
          <a href={href(8) + "#request"}>درخواست مشاوره</a>
          <a href={href(15)}>دانلود کاتالوگ</a>
        </div>
      )}
      {i === 26 && <a href={href(30)}>آشنایی با تیم ایماژ</a>}
      {article && (
        <div className="inline">
          {p.tags.map((t) => (
            <a key={t} href={"/" + t + "/"}>
              {t.split("/").pop()?.replaceAll("-", " ")}
            </a>
          ))}
        </div>
      )}
      {(article || i === 58) && <Discussion p={p} />}
    </article>
  );
  if (shop)
    return (
      <>
        <Shop
          mode={i}
          link={href(58)}
          title={pages[58].title}
          image={pages[58].images[0]}
        />
        {i === 58 && text}
        {i === 1 && (
          <>
            <h2>محصولات ارزیابی</h2>
            <Services />
          </>
        )}
      </>
    );
  return profile && p.images.length ? (
    <div className="profile">
      <img className="portrait" src={p.images[0]} alt={p.title} />
      {text}
    </div>
  ) : (
    text
  );
}
export default async function Public(props: Props) {
  const info = await lookup(props),
    { p, i, posts } = info;
  if (i === 6) permanentRedirect(href(26));
  const schema = {
    "@context": "https://schema.org",
    "@type":
      i === 0
        ? "Organization"
        : p.kind === "post" && i !== 31
          ? "Article"
          : i === 58
            ? "Product"
            : "WebPage",
    name: p.title,
    url: "https://ibmhi.ir" + url(p),
    image: "https://ibmhi.ir" + (p.images[0] || "/logo.png"),
    ...(i === 0
      ? {
          logo: "https://ibmhi.ir/logo.png",
          telephone: "+982188805278",
          email: "info@ibmhi.ir",
        }
      : i === 58
        ? { offers: { "@type": "Offer", price: 5200000, priceCurrency: "IRR" } }
        : {
            headline: p.title,
            publisher: { "@type": "Organization", name: title },
          }),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />
      {i === 0 ? (
        <Home posts={posts} />
      ) : (
        <div className="wrap page">
          <div
            className={p.kind === "post" && i !== 31 ? "mast story" : "mast"}
          >
            {services.includes(i) ? (
              <ServiceArt index={services.indexOf(i)} />
            ) : (
              <svg viewBox="0 0 380 180" aria-hidden fill="none">
                {Array.from({ length: 42 }, (_, j) => (
                  <path
                    key={j}
                    stroke={j < 12 ? "#98bf49" : "#008164"}
                    opacity=".65"
                    strokeWidth=".9"
                    d={`M0 ${45 + j * 2.2} C72 ${220 - j * 6} 112 ${-62 + j * 7} 184 90 C246 ${232 - j * 7} ${270 + (i % 6) * 10} ${-46 + j * 6} 380 90`}
                  />
                ))}
              </svg>
            )}
            <div className="crumb">
              <a href="/">خانه</a>
              {p.kind === "post" && i !== 31 && (
                <a href={href(31)}> / دانشنامه</a>
              )}
              {services.includes(i) && <a href={href(9)}> / خدمات</a>}
            </div>
            <h1>
              <bdi>{p.title}</bdi>
            </h1>
          </div>
          <Content {...info} />
        </div>
      )}
    </>
  );
}
