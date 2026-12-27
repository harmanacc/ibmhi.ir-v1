import { allPages, sitePages } from "../lib/store";
import { url } from "./content";
export const dynamic = "force-dynamic";
export default function sitemap() {
  const pages = sitePages();
  return allPages()
    .filter(
      (p) =>
        !["post_tag", "author"].includes(p.kind) &&
        ![3, 4, 5, 6, 7, 12, 62].some((i) => pages[i].slug === p.slug),
    )
    .map((p) => ({
      url: new URL(url(p), "https://ibmhi.ir").href,
      images: p.images.map((img) => new URL(img, "https://ibmhi.ir").href),
    }));
}
