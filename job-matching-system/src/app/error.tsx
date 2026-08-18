"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-red-200 bg-red-50 p-8 text-center">
      <h1 className="text-lg font-semibold text-red-800">エラーが発生しました</h1>
      <p className="text-sm text-red-700">{error.message || "予期しないエラーです。"}</p>
      <button
        onClick={reset}
        className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        もう一度試す
      </button>
    </div>
  );
}
