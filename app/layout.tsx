import "@fontsource-variable/vazirmatn";
import "./style.css";
import "./design.css";
import Header, { Brand } from "./Header";
import { allPages, sitePages } from "../lib/store";
import { nav, href, url } from "./content";
export const metadata = {
  metadataBase: new URL("https://ibmhi.ir"),
  icons: { icon: "/logo.png" },
  title: { default: "انستیتو مغز ایماژ", template: "%s | انستیتو مغز ایماژ" },
};
export const dynamic = "force-dynamic";
export default function Layout({ children }: { children: React.ReactNode }) {
  const pages = sitePages();
  if (!pages.length)
    return (
      <html lang="fa" dir="rtl">
        <body>
          <main className="page wrap">محتوای سایت هنوز وارد نشده است.</main>
        </body>
      </html>
    );
  const item = (i: number) => ({ url: href(i), title: pages[i].title });
  return (
    <html lang="fa" dir="rtl">
      <body>
        <Header
          nav={nav.map(([title, i, sub]) => ({
            title,
            url: href(i),
            children: sub.map(item),
          }))}
          index={allPages()
            .filter((p) => !["post_tag", "author"].includes(p.kind))
            .map((p) => ({ title: p.title, url: url(p) }))}
        />
        <main>{children}</main>
        <footer>
          <div className="wrap columns">
            <div>
              <Brand />
              <p>تهران، خیابان کریمخان، خیابان ویلا، خیابان کلانتری، پلاک ۶۹</p>
              <a href="tel:02188805278">۰۲۱۸۸۸۰۵۲۷۸</a> ·{" "}
              <a href="mailto:info@ibmhi.ir">info@ibmhi.ir</a>
            </div>
            {[
              [26, 30, 9, 15, 29, 8],
              [31, 11, 61, 10, 60, 2],
              [1, 3, 7, 4],
            ].map((g) => (
              <div key={g[0]}>
                {g.map((i) => (
                  <a key={i} href={href(i)}>
                    {pages[i].title}
                  </a>
                ))}
              </div>
            ))}
          </div>
          <div className="wrap foot">
            © انستیتو مغز ایماژ{" "}
            <a href="https://instagram.com/image_brain_institude">اینستاگرام</a>
            <a href="https://t.me/Image_Brain_Institute">تلگرام</a>
            <a href="https://wa.me/989108101915">واتس‌اپ</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
