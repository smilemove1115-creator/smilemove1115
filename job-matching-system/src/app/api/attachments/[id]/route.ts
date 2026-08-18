import path from "node:path";
import { readFile } from "node:fs/promises";
import { prisma } from "@/lib/db";
import { UPLOAD_DIR } from "@/lib/files";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/attachments/[id]">
) {
  const { id } = await ctx.params;
  const attachment = await prisma.attachment.findUnique({ where: { id } });
  if (!attachment) {
    return new Response("Not found", { status: 404 });
  }

  let buffer: Buffer;
  try {
    buffer = await readFile(path.join(UPLOAD_DIR, attachment.storedName));
  } catch {
    return new Response("File not found on disk", { status: 404 });
  }

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": attachment.mimeType || "application/octet-stream",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(
        attachment.fileName
      )}`,
      "Content-Length": String(attachment.fileSize),
    },
  });
}
