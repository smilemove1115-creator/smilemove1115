import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { JobForm } from "@/components/JobForm";
import { AttachmentUploadForm } from "@/components/AttachmentUploadForm";
import { AttachmentList } from "@/components/AttachmentList";
import { DeleteButton } from "@/components/DeleteButton";
import { parseKeywordsJson } from "@/lib/constants";
import {
  updateJob,
  deleteJob,
  uploadJobAttachment,
  deleteJobAttachment,
} from "@/lib/actions/jobs";

export const dynamic = "force-dynamic";

export default async function JobDetailPage(props: PageProps<"/jobs/[id]">) {
  const { id } = await props.params;
  const job = await prisma.job.findUnique({
    where: { id },
    include: { attachments: { orderBy: { createdAt: "desc" } } },
  });
  if (!job) notFound();

  const keywords = parseKeywordsJson(job.keywords);
  const updateJobWithId = updateJob.bind(null, job.id);
  const deleteJobWithId = deleteJob.bind(null, job.id);
  const uploadListingAttachment = uploadJobAttachment.bind(null, job.id, "JOB_LISTING");
  const deleteAttachment = deleteJobAttachment.bind(null, job.id);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{job.companyName}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/jobs/${job.id}/matches`}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            マッチング候補を見る
          </Link>
          <DeleteButton
            action={deleteJobWithId}
            confirmMessage={`「${job.title}」を削除しますか？関連する添付ファイルとマッチング結果もすべて削除されます。`}
          />
        </div>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">添付ファイル（求人票）</h2>
        <p className="mb-3 text-sm text-slate-500">
          求人票（PDF / Word / テキスト）を添付すると、内容が自動解析され求職者とのマッチングに反映されます。
        </p>
        <div className="mb-4">
          <AttachmentUploadForm action={uploadListingAttachment} label="求人票" />
        </div>
        <AttachmentList attachments={job.attachments} deleteAction={deleteAttachment} />
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold text-slate-900">抽出キーワード</h2>
        {keywords.length === 0 ? (
          <p className="text-sm text-slate-400">
            まだキーワードが抽出されていません。業務内容・要件を入力するか求人票を添付してください。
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
        <h2 className="mb-4 text-lg font-semibold text-slate-900">求人情報を編集</h2>
        <JobForm
          action={updateJobWithId}
          submitLabel="更新する"
          defaultValues={{
            title: job.title,
            companyName: job.companyName,
            employmentType: job.employmentType,
            location: job.location,
            salaryMin: job.salaryMin,
            salaryMax: job.salaryMax,
            description: job.description,
            requirements: job.requirements,
            preferredSkills: job.preferredSkills,
            status: job.status,
          }}
        />
      </section>
    </div>
  );
}
