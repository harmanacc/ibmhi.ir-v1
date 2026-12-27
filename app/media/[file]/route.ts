import { root } from "../../../lib/store";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!/^(?:[a-f0-9]+\.(webp|pdf)|video\d+\.mp4)$/.test(file))
    return new Response(null, { status: 404 });
  const path = join(root, "media", file);
  const meta = await stat(path).catch(() => null);
  if (!meta?.isFile()) return new Response(null, { status: 404 });
  const size = meta.size;
  const headers = new Headers({
    "Content-Type": file.endsWith(".webp")
      ? "image/webp"
      : file.endsWith(".pdf")
        ? "application/pdf"
        : "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public,max-age=31536000,immutable",
  });
  let start = 0,
    end = size - 1;
  const range = req.headers.get("range");
  if (range) {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (parts) {
      start = parts[1]
        ? Number(parts[1])
        : Math.max(0, size - Number(parts[2]));
      if (parts[1] && parts[2]) end = Math.min(Number(parts[2]), end);
    }
    if (!parts || start > end || start >= size)
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": "bytes */" + size },
      });
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  }
  headers.set("Content-Length", String(end - start + 1));
  const stream = Readable.toWeb(createReadStream(path, { start, end }));
  return new Response(stream as ReadableStream, {
    status: range ? 206 : 200,
    headers,
  });
}
