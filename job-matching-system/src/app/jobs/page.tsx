import Link from "next/link";
import { prisma } from "@/lib/db";
import { JOB_STATUS_LABELS, formatSalaryRange } from "@/lib/constants";
import type { Prisma } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

export default async function JobsPage(props: PageProps<"/jobs">) {
  const searchParams = await props.searchParams;
  const q = typeof searchParams.q === "string" ? searchParams.q.trim() : "";
  const status = typeof searchParams.status === "string" ? searchParams.status : "";

  const where: Prisma.JobWhereInput = {};
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { companyName: { contains: q } },
      { location: { contains: q } },
    ];
  }

  const jobs = await prisma.job.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { matches: true } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">求人管理</h1>
        <Link
          href="/jobs/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + 求人を登録
        </Link>
      </div>

      <form className="flex flex-wrap gap-2" action="/jobs">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="タイトル・企業名・勤務地で検索"
          className="w-72 max-w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          name="status"
          defaultValue={status}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">すべての状態</option>
          {Object.entries(JOB_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          検索
        </button>
      </form>

      {jobs.length === 0 ? (
        <p className="text-sm text-slate-400">求人がまだ登録されていません。</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">求人</th>
                <th className="px-4 py-2">勤務地</th>
                <th className="px-4 py-2">想定年収</th>
                <th className="px-4 py-2">状態</th>
                <th className="px-4 py-2">マッチ数</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/jobs/${job.id}`}
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      {job.title}
                    </Link>
                    <div className="text-xs text-slate-400">
                      {job.companyName} ・ {job.employmentType}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{job.location}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatSalaryRange(job.salaryMin, job.salaryMax)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={job.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/jobs/${job.id}/matches`}
                      className="text-indigo-600 hover:underline"
                    >
                      {job._count.matches}件
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const color =
    status === "open"
      ? "bg-emerald-100 text-emerald-800"
      : status === "paused"
      ? "bg-amber-100 text-amber-800"
      : "bg-slate-100 text-slate-600";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>
      {JOB_STATUS_LABELS[status] ?? status}
    </span>
  );
}
