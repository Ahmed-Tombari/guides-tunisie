// Prepares a photo for upload: scales it down (longest side 2000 px) and re-encodes it as WebP.
// Why: phone photos are 4–12 MB and slow the site down; re-encoding also drops EXIF metadata,
// including the GPS position a phone embeds in JPEGs.
// Never throws: on any problem the original file is returned unchanged.
const MAX_SIDE = 2000;
const QUALITY = 0.85;

export async function shrinkImage(file: File): Promise<File> {
  try {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file; // AVIF is already efficient
    const bmp = await createImageBitmap(file); // applies the photo's EXIF rotation
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const isJpeg = file.type === "image/jpeg";
    // Small non-JPEG images are left alone. JPEGs are always re-encoded so their metadata is removed.
    if (scale === 1 && !isJpeg && file.size < 400_000) { bmp.close(); return file; }

    const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) { bmp.close(); return file; }
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close();

    const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/webp", QUALITY));
    if (!blob || blob.type !== "image/webp") return file;      // browser can't encode WebP
    if (!isJpeg && blob.size >= file.size) return file;        // no gain
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}
