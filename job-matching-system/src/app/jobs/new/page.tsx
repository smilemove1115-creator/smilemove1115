import { JobForm } from "@/components/JobForm";
import { createJob } from "@/lib/actions/jobs";

export default function NewJobPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">求人を登録</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <JobForm action={createJob} submitLabel="求人を登録する" />
      </div>
    </div>
  );
}
