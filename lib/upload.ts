import { prisma } from "./db";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon"];
const FILE_TYPES = [...IMAGE_TYPES, "application/pdf"];

export class UploadError extends Error {}

/** Store an uploaded file in the database. Returns the Media id, or null if no file was chosen. */
export async function saveUpload(
  file: FormDataEntryValue | null,
  opts: { isPublic: boolean; ownerId?: string; kind: "image" | "file" },
): Promise<string | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  const limit = opts.kind === "image" ? MAX_IMAGE_BYTES : MAX_FILE_BYTES;
  const allowed = opts.kind === "image" ? IMAGE_TYPES : FILE_TYPES;
  if (!allowed.includes(file.type)) {
    throw new UploadError(opts.kind === "image" ? "Please upload a PNG, JPG, WebP or SVG image." : "Please upload a PDF or an image.");
  }
  if (file.size > limit) throw new UploadError(`File is too large (max ${Math.round(limit / 1024 / 1024)} MB).`);
  const buf = Buffer.from(await file.arrayBuffer());
  const media = await prisma.media.create({
    data: { filename: file.name.slice(0, 120), mime: file.type, size: file.size, data: buf, isPublic: opts.isPublic, ownerId: opts.ownerId },
  });
  return media.id;
}

export const mediaUrl = (id: string) => `/api/media/${id}`;
