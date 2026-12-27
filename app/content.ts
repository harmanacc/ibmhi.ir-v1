import data from "../data/pages.json";
export type Page = {
  alt?: string;
  slug: string;
  title: string;
  body: string[];
  images: string[];
  videos: string[];
  links: string[][];
  date: string;
  kind: string;
  tags: string[];
};
export const pages: Page[] = data;
export const url = (p: Page) => "/" + (p.slug ? p.slug + "/" : "");
export const href = (i: number) => url(pages[i]);
export const services = [13, 14, 170, 171];
export const courses = [24, 23, 25];
export const nav: [string, number, number[]][] = [
  ["خانه", 0, []],
  ["خدمات", 9, services],
  ["محصولات", 1, [58, 14, 13, 15, 29]],
  ["دانشنامه", 31, [59, 61, 11, 2]],
  ["دوره‌ها", 10, [...courses, 60]],
  ["درباره ما", 26, [30, 26]],
  ["تماس با ما", 8, []],
];
export const fa = (x: string | number) =>
  String(x).replace(/\d/g, (n) => "۰۱۲۳۴۵۶۷۸۹"[+n]);
