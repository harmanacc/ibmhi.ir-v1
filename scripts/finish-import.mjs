import { readFileSync, writeFileSync, existsSync } from "node:fs";
const load = (name) => JSON.parse(readFileSync("data/" + name + ".json"));
const data = load("pages"),
  assets = load("assets");
for (const [i, p] of data.entries()) {
  p.images = p.images.filter((x) => existsSync("public" + x));
  p.links = p.links
    .filter(([text, url]) => text && url !== "https://ibmhi.ir")
    .map(([text, url]) => [
      text,
      assets[url] && !existsSync("public" + url) ? assets[url] : url,
    ]);
  if (existsSync("public/media/video" + i + ".mp4"))
    p.videos = ["/media/video" + i + ".mp4"];
}
data[11].title = "Iranian Child Brain Dataset";
data[11].body = data[11].body.filter(
  (t) => !t.startsWith("Iranian child") && !t.startsWith("We apologize"),
);
data[11].links = [
  [
    "Request dataset access on Synapse",
    "https://www.synapse.org/Synapse:syn64145789",
  ],
  ["Read the paper", "https://www.nature.com/articles/s41597-025-04624-6"],
];
data[11].body[0] =
  "The Iranian Child Brain Dataset contains EEG, ERP and cognitive assessments from 100 children aged 6–11. Researchers can request access through Synapse. Refer to the paper for eligibility and conditions of use.";
data[11].body = data[11].body.map((s) =>
  s.startsWith("The data also includes")
    ? "The dataset also includes demographic information, questionnaire responses and features extracted from EEG and cognitive tasks."
    : s,
);
data[19].images = [data[30].images[4]];
data[10].links = [];
data[27].body = data[27].body.filter((t) => t !== "دانلود رزومه کامل");
data[60].title = "دوره‌های رایگان";
data[59].title = "اخبار ایماژ";
data[61].title = "رویدادها";
data[11].body = data[11].body.map((t) =>
  t.replace("this paper .", "the linked paper."),
);
writeFileSync("data/pages.json", JSON.stringify(data, null, 1));
