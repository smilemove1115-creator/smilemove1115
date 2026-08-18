import { ATTACHMENT_KIND_LABELS } from "@/lib/constants";
import { DeleteButton } from "@/components/DeleteButton";

type AttachmentRow = {
  id: string;
  kind: string;
  fileName: string;
  fileSize: number;
  extractedText: string | null;
  createdAt: Date;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export function AttachmentList({
  attachments,
  deleteAction,
}: {
  attachments: AttachmentRow[];
  deleteAction: (attachmentId: string) => Promise<void>;
}) {
  if (attachments.length === 0) {
    return <p className="text-sm text-slate-400">添付ファイルはまだありません。</p>;
  }

  return (
    <ul className="divide-y divide-slate-100 rounded-md border border-slate-200 bg-white">
      {attachments.map((attachment) => (
        <li
          key={attachment.id}
          className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {ATTACHMENT_KIND_LABELS[attachment.kind] ?? attachment.kind}
              </span>
              <a
                href={`/api/attachments/${attachment.id}`}
                className="truncate text-sm font-medium text-indigo-600 hover:underline"
              >
                {attachment.fileName}
              </a>
              <span className="text-xs text-slate-400">
                {formatFileSize(attachment.fileSize)}
              </span>
            </div>
            {!attachment.extractedText && (
              <p className="mt-1 text-xs text-amber-600">
                テキストを抽出できませんでした（この形式は解析非対応、またはスキャン画像PDFの可能性があります）
              </p>
            )}
          </div>
          <DeleteButton
            action={deleteAction.bind(null, attachment.id)}
            confirmMessage={`「${attachment.fileName}」を削除しますか？`}
          />
        </li>
      ))}
    </ul>
  );
}
