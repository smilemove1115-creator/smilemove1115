import path from "node:path";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

const MAX_EXTRACT_LENGTH = 20000;

// Next.js のサーバーバンドル内では pdfjs のデフォルトのワーカー解決が壊れるため、
// ディスク上の実ファイルを直接指定する（Node.js のサーバーサイド実行のみを想定）。
PDFParse.setWorker(
  path.join(process.cwd(), "node_modules/pdf-parse/dist/worker/pdf.worker.mjs")
);

/**
 * アップロードされたファイル（PDF / Word / テキスト）からテキストを抽出する。
 * 対応外の形式やパース失敗時は null を返す（添付自体は保存される）。
 */
export async function extractTextFromFile(
  buffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<string | null> {
  try {
    if (mimeType === "application/pdf" || fileName.toLowerCase().endsWith(".pdf")) {
      const parser = new PDFParse({ data: new Uint8Array(buffer) });
      const result = await parser.getText();
      await parser.destroy();
      return result.text.slice(0, MAX_EXTRACT_LENGTH);
    }

    if (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.toLowerCase().endsWith(".docx")
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value.slice(0, MAX_EXTRACT_LENGTH);
    }

    if (mimeType.startsWith("text/") || fileName.toLowerCase().endsWith(".txt")) {
      return buffer.toString("utf-8").slice(0, MAX_EXTRACT_LENGTH);
    }

    // 旧形式の .doc など、非対応形式はテキスト抽出をスキップ
    return null;
  } catch (error) {
    console.error(`Failed to extract text from ${fileName}:`, error);
    return null;
  }
}
