import { randomUUID } from "node:crypto";
import path from "node:path";
import { mkdir, writeFile, unlink } from "node:fs/promises";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

export const ALLOWED_EXTENSIONS = new Set([".pdf", ".docx", ".txt"]);

export const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

export class FileValidationError extends Error {}

export function assertValidUploadFile(file: File) {
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext) && !ALLOWED_MIME_TYPES.has(file.type)) {
    throw new FileValidationError(
      `対応していないファイル形式です（PDF / Word(.docx) / テキストのみ）: ${file.name}`
    );
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new FileValidationError(
      `ファイルサイズが上限（15MB）を超えています: ${file.name}`
    );
  }
  if (file.size === 0) {
    throw new FileValidationError(`空のファイルです: ${file.name}`);
  }
}

/**
 * アップロードされたファイルをディスクに保存し、生成した保存ファイル名を返す。
 * 保存名はランダムなUUIDのため、元のファイル名やパスから推測できない。
 */
export async function saveUploadedFile(
  buffer: Buffer,
  originalFileName: string
): Promise<string> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const ext = path.extname(originalFileName).toLowerCase();
  const storedName = `${randomUUID()}${ext}`;
  await writeFile(path.join(UPLOAD_DIR, storedName), buffer);
  return storedName;
}

export async function deleteUploadedFile(storedName: string): Promise<void> {
  try {
    await unlink(path.join(UPLOAD_DIR, storedName));
  } catch {
    // ファイルが既に存在しない場合は無視
  }
}
