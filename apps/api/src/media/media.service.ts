import { BadRequestException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif",
};
const MAX_BYTES = 8 * 1024 * 1024;

@Injectable()
export class MediaService {
  private client?: S3Client;

  private config() {
    const { STORAGE_BUCKET, STORAGE_ACCESS_KEY, STORAGE_SECRET_KEY, STORAGE_PUBLIC_URL } = process.env;
    if (!STORAGE_BUCKET || !STORAGE_ACCESS_KEY || !STORAGE_SECRET_KEY || !STORAGE_PUBLIC_URL)
      throw new ServiceUnavailableException("Image storage is not configured on the server");
    return { bucket: STORAGE_BUCKET, publicUrl: STORAGE_PUBLIC_URL.replace(/\/+$/, ""), key: STORAGE_ACCESS_KEY, secret: STORAGE_SECRET_KEY };
  }

  private s3(c: ReturnType<MediaService["config"]>) {
    return (this.client ??= new S3Client({
      region: process.env.STORAGE_REGION ?? "auto",
      endpoint: process.env.STORAGE_ENDPOINT || undefined,
      forcePathStyle: Boolean(process.env.STORAGE_ENDPOINT),
      credentials: { accessKeyId: c.key, secretAccessKey: c.secret },
      // Don't add checksum params to presigned URLs: browsers and R2 reject them.
      requestChecksumCalculation: "WHEN_REQUIRED",
    } as any));
  }

  // Returns a short-lived URL the browser PUTs the file to. The server never touches the bytes.
  async presign(contentType: unknown, size: unknown) {
    const ext = typeof contentType === "string" ? TYPES[contentType] : undefined;
    if (!ext) throw new BadRequestException("Only JPEG, PNG, WebP or AVIF images are allowed");
    const bytes = Number(size);
    if (!Number.isInteger(bytes) || bytes <= 0 || bytes > MAX_BYTES)
      throw new BadRequestException("Image must be between 1 byte and 8 MB");

    const c = this.config();
    const d = new Date();
    // Random name: no user-controlled path, no overwriting, no guessable URLs.
    const key = `uploads/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`;
    const cmd = new PutObjectCommand({
      Bucket: c.bucket, Key: key, ContentType: contentType as string, ContentLength: bytes,
    });
    const uploadUrl = await getSignedUrl(this.s3(c), cmd, { expiresIn: 300, signableHeaders: new Set(["content-type"]) });
    return { uploadUrl, publicUrl: `${c.publicUrl}/${key}`, headers: { "Content-Type": contentType } };
  }

  // Removes the file behind one of our own public URLs. Foreign URLs are ignored.
  async deleteByUrl(url: string) {
    try {
      const c = this.config();
      const prefix = `${c.publicUrl}/uploads/`;
      if (!url.startsWith(prefix)) return;
      const key = `uploads/${url.slice(prefix.length)}`;
      if (!/^uploads\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.test(key)) return;
      await this.s3(c).send(new DeleteObjectCommand({ Bucket: c.bucket, Key: key }));
    } catch (e) {
      console.error("Storage delete failed", e);
    }
  }
}
