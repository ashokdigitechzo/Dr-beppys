import { NextRequest, NextResponse } from "next/server";
import { checkUploadedImage, randomUploadName, UPLOAD_MIME_TYPES } from "@/lib/image-upload";
import { saveUpload, StorageNotConfiguredError } from "@/lib/file-storage";
import { invalidateCatalog } from "@/lib/catalog-cache";
import { log } from "@/lib/logger";

const MAX_VIDEO_BYTES = 20 * 1024 * 1024;

function detectVideoExtension(buf: Buffer): ".mp4" | ".webm" | null {
  if (buf.length >= 12 && buf.toString("ascii", 4, 8) === "ftyp") {
    return ".mp4";
  }
  if (
    buf.length >= 4 &&
    buf[0] === 0x1a &&
    buf[1] === 0x45 &&
    buf[2] === 0xdf &&
    buf[3] === 0xa3
  ) {
    return ".webm";
  }
  return null;
}

/**
 * Estimates one loop duration (ms) of an animated GIF by summing Graphic Control Extension delays.
 */
function measureGifDurationMs(buf: Buffer): number {
  let totalCs = 0;
  let frames = 0;
  for (let i = 0; i < buf.length - 6; i++) {
    if (buf[i] === 0x21 && buf[i + 1] === 0xf9 && buf[i + 2] === 0x04) {
      const delayCs = buf.readUInt16LE(i + 4);
      totalCs += delayCs < 2 ? 10 : delayCs;
      frames++;
      i += 6;
    }
  }
  if (frames === 0) return 3000;
  return Math.max(800, Math.min(30000, totalCs * 10));
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get("content-length") || "0");
    if (contentLength > MAX_VIDEO_BYTES + 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: "File must be 20 MB or smaller." },
        { status: 413 }
      );
    }

    const formData = await req.formData();
    const entry = formData.get("file");
    const file = entry instanceof File ? entry : null;
    if (!file || file.size === 0) {
      return NextResponse.json({ success: false, error: "Please choose a file to upload." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const videoExt = detectVideoExtension(buffer);

    if (videoExt) {
      if (buffer.length > MAX_VIDEO_BYTES) {
        return NextResponse.json(
          { success: false, error: "Videos must be 20 MB or smaller." },
          { status: 413 }
        );
      }
      const filename = randomUploadName(videoExt);
      const mime = videoExt === ".mp4" ? "video/mp4" : "video/webm";
      const url = await saveUpload("", filename, buffer, mime);
      invalidateCatalog();
      return NextResponse.json({ success: true, url, mediaType: "video" });
    }

    const check = await checkUploadedImage(file);
    if (!check.ok) {
      return NextResponse.json({ success: false, error: check.error }, { status: check.status });
    }

    const filename = randomUploadName(check.extension);
    const url = await saveUpload("", filename, check.buffer, UPLOAD_MIME_TYPES[check.extension]);
    invalidateCatalog();

    if (check.extension === "gif") {
      return NextResponse.json({
        success: true,
        url,
        mediaType: "gif",
        gifDurationMs: measureGifDurationMs(check.buffer),
      });
    }

    return NextResponse.json({ success: true, url, mediaType: "image" });
  } catch (err: unknown) {
    if (err instanceof StorageNotConfiguredError) {
      return NextResponse.json({ success: false, error: err.message }, { status: 503 });
    }
    log.error("api.admin.ad-banners.upload", err);
    return NextResponse.json({ success: false, error: "Failed to upload banner media." }, { status: 500 });
  }
}
