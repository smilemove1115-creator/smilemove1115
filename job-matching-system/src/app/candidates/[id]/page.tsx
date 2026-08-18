import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { CandidateForm } from "@/components/CandidateForm";
import { AttachmentUploadForm } from "@/components/AttachmentUploadForm";
import { AttachmentList } from "@/components/AttachmentList";
import { DeleteButton } from "@/components/DeleteButton";
import { parseKeywordsJson } from "@/lib/constants";
import {
  updateCandidate,
  deleteCandidate,
  uploadCandidateAttachment,
  deleteCandidateAttachment,
} from "@/lib/actions/candidates";

export const dynamic = "force-dynamic";

export default async function CandidateDetailPage(
  props: PageProps<"/candidates/[id]">
) {
  const { id } = await props.params;
  const candidate = await prisma.candidate.findUnique({
    where: { id },
    include: { attachments: { orderBy: { createdAt: "desc" } } },
  });
  if (!candidate) notFound();

  const keywords = parseKeywordsJson(candidate.keywords);
  const updateCandidateWithId = updateCandidate.bind(null, candidate.id);
  const deleteCandidateWithId = deleteCandidate.bind(null, candidate.id);
  const uploadResume = uploadCandidateAttachment.bind(null, candidate.id, "RESUME");
  const uploadWorkHistory = uploadCandidateAttachment.bind(
    null,
    candidate.id,
    "WORK_HISTORY"
  );
  const deleteAttachment = deleteCandidateAttachment.bind(null, candidate.id);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{candidate.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {candidate.desiredPosition || "希望職種未設定"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/candidates/${candidate.id}/matches`}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            マッチング求人を見る
          </Link>
          <DeleteButton
            action={deleteCandidateWithId}
            confirmMessage={`「${candidate.name}」を削除しますか？関連する添付ファイルとマッチング結果もすべて削除されます。`}
          />
        </div>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          添付ファイル（履歴書・職務経歴書）
        </h2>
        <p className="mb-3 text-sm text-slate-500">
          履歴書・職務経歴書（PDF / Word / テキスト）を添付すると、内容が自動解析され求人とのマッチングに反映されます。
        </p>
        <div className="mb-4 flex flex-col gap-2">
          <AttachmentUploadForm action={uploadResume} label="履歴書" />
          <AttachmentUploadForm action={uploadWorkHistory} label="職務経歴書" />
        </div>
        <AttachmentList attachments={candidate.attachments} deleteAction={deleteAttachment} />
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold text-slate-900">抽出キーワード</h2>
        {keywords.length === 0 ? (
          <p className="text-sm text-slate-400">
            まだキーワードが抽出されていません。自己PRを入力するか履歴書・職務経歴書を添付してください。
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {keywords.map((k) => (
              <span
                key={k}
                className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
              >
                {k}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">求職者情報を編集</h2>
        <CandidateForm
          action={updateCandidateWithId}
          submitLabel="更新する"
          defaultValues={{
            name: candidate.name,
            email: candidate.email,
            phone: candidate.phone,
            currentCompany: candidate.currentCompany,
            desiredPosition: candidate.desiredPosition,
            desiredEmploymentType: candidate.desiredEmploymentType,
            desiredLocation: candidate.desiredLocation,
            desiredSalaryMin: candidate.desiredSalaryMin,
            desiredSalaryMax: candidate.desiredSalaryMax,
            yearsOfExperience: candidate.yearsOfExperience,
            summary: candidate.summary,
          }}
        />
      </section>
    </div>
  );
}
