// Run on the sender. Read images from explicit local paths only.
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
const { INGEST_TOKEN, SITE_ORIGIN } = process.env;
if (!INGEST_TOKEN || !SITE_ORIGIN || !process.argv[2])
  throw Error(
    "Set SITE_ORIGIN and INGEST_TOKEN, then provide an image or JSON path.",
  );
const endpoint = new URL("/api/ingest/", SITE_ORIGIN);
if (
  endpoint.protocol !== "https:" &&
  !["127.0.0.1", "localhost", "[::1]"].includes(endpoint.hostname)
)
  throw Error("Use HTTPS");
const path = process.argv[2],
  bytes = await readFile(path);
const headers = { Authorization: "Bearer " + INGEST_TOKEN };
let body;
if (path.toLowerCase().endsWith(".json")) {
  headers["Content-Type"] = "application/json";
  body = JSON.stringify(JSON.parse(bytes.toString()));
} else {
  body = new FormData();
  body.append("file", new Blob([bytes]), basename(path));
}
const response = await fetch(endpoint, {
  method: "POST",
  headers,
  body,
  redirect: "error",
});
console.log(await response.text());
if (!response.ok) process.exitCode = 1;
