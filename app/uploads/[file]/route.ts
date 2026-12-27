import { root } from "../../../lib/store";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!/^[0-9a-f-]{36}\.webp$/.test(file))
    return new Response(null, { status: 404 });
  try {
    return new Response(await readFile(join(root, "uploads", file)), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public,max-age=31536000,immutable",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
