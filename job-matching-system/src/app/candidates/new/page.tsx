import { CandidateForm } from "@/components/CandidateForm";
import { createCandidate } from "@/lib/actions/candidates";

export default function NewCandidatePage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">求職者を登録</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <CandidateForm action={createCandidate} submitLabel="求職者を登録する" />
      </div>
    </div>
  );
}
