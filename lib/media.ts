import { db, root, fail } from "./store";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { join } from "node:path";
export async function uploadImage(req: Request) {
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || file.size > 10485760)
    return fail("تصویر باید کمتر از ۱۰ مگابایت باشد");
  const name = randomUUID() + ".webp";
  try {
    const image = sharp(await file.arrayBuffer(), {
      limitInputPixels: 40000000,
    });
    if (
      !["jpeg", "png", "webp", "avif", "heif"].includes(
        (await image.metadata()).format || "",
      )
    )
      return fail("این قالب تصویر پشتیبانی نمی‌شود");
    await image
      .rotate()
      .resize({
        width: 2048,
        height: 2600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toFile(join(root, "uploads", name));
  } catch {
    return fail("تصویر قابل خواندن نیست");
  }
  const path = "/uploads/" + name;
  db()
    .prepare("INSERT INTO media VALUES(?,?,?)")
    .run(path, file.name.slice(0, 180), Date.now());
  return Response.json({ path, name: file.name });
}
