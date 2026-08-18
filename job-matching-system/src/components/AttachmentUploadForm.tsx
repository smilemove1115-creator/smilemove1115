export function AttachmentUploadForm({
  action,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  label: string;
}) {
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input
        type="file"
        name="file"
        accept=".pdf,.docx,.txt"
        required
        className="text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
      />
      <button
        type="submit"
        className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
      >
        {label}をアップロード
      </button>
    </form>
  );
}
