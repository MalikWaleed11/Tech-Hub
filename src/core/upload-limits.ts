/** What clients may upload, shared by the browser (to explain problems early) and the server (to enforce them). */
export const UPLOAD_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
];
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_UPLOAD_MB = MAX_UPLOAD_BYTES / 1024 / 1024;
export const MAX_FILES_PER_ORDER = 30;
export const MAX_FILES_PER_MOCKUP = 5;

/** A storage-safe version of a file name, e.g. "My Logo (1).png" -> "My-Logo-1-.png". */
export function safeFileName(name: string): string {
  return name.replace(/[^\w.-]+/g, "-").slice(-80) || "file";
}
