import Link from "next/link";
import { prisma } from "@/lib/db";
import { ScoreBadge } from "@/components/ScoreBadge";
import { JOB_STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [openJobCount, jobCount, candidateCount, topMatches] = await Promise.all([
    prisma.job.count({ where: { status: "open" } }),
    prisma.job.count(),
    prisma.candidate.count(),
    prisma.match.findMany({
      orderBy: { score: "desc" },
      take: 8,
      include: { job: true, candidate: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">ダッシュボード</h1>
        <p className="mt-1 text-sm text-slate-500">
          求人票・履歴書・職務経歴書を添付し、キーワードマッチングで最適な候補者を見つけます。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="募集中の求人"
          value={openJobCount}
          sub={`全${jobCount}件`}
          href="/jobs"
        />
        <StatCard label="登録求職者" value={candidateCount} href="/candidates" />
        <StatCard
          label="マッチングスコア上位"
          value={topMatches[0]?.score != null ? Math.round(topMatches[0].score) : "-"}
          sub="最高スコア"
          href="/jobs"
        />
      </div>

      <div className="flex gap-3">
        <Link
          href="/jobs/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + 求人を登録
        </Link>
        <Link
          href="/candidates/new"
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          + 求職者を登録
        </Link>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          マッチングスコア上位
        </h2>
        {topMatches.length === 0 ? (
          <p className="text-sm text-slate-400">
            求人と求職者を登録すると、自動的にマッチングが計算されます。
          </p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2">求人</th>
                  <th className="px-4 py-2">求職者</th>
                  <th className="px-4 py-2">状態</th>
                  <th className="px-4 py-2">スコア</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topMatches.map((match) => (
                  <tr key={match.id}>
                    <td className="px-4 py-3">
                      <Link
                        href={`/jobs/${match.job.id}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {match.job.title}
                      </Link>
                      <div className="text-xs text-slate-400">
                        {match.job.companyName} ・{" "}
                        {JOB_STATUS_LABELS[match.job.status] ?? match.job.status}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/candidates/${match.candidate.id}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {match.candidate.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      <Link
                        href={`/jobs/${match.job.id}/matches`}
                        className="hover:underline"
                      >
                        詳細を見る
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <ScoreBadge score={match.score} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  href,
}: {
  label: string;
  value: number | string;
  sub?: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow"
    >
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-3xl font-bold text-slate-900">{value}</div>
      {sub && <div className="mt-1 text-xs text-slate-400">{sub}</div>}
    </Link>
  );
}
