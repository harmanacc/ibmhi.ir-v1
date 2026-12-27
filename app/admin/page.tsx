import Studio from "./Studio";
import { sitePages } from "../../lib/store";
export const metadata = {
  title: "مدیریت ایماژ",
  robots: { index: false, follow: false },
};
export default function Admin() {
  const pages = sitePages();
  const images = new Map<string, string>();
  for (const p of pages.filter(Boolean))
    for (const img of p.images) images.set(img, p.title);
  return (
    <Studio
      library={[...images].map(([path, name]) => ({ path, name }))}
      categories={[59, 61, 60].map((n) => ({
        name: pages[n].title,
        value: pages[n].slug,
      }))}
    />
  );
}
