import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ScoreBadge } from "@/components/ScoreBadge";
import { MatchStatusSelect } from "@/components/MatchStatusSelect";
import { parseKeywordsJson, MATCH_STATUS_LABELS, formatSalaryRange } from "@/lib/constants";
import { recomputeCandidateMatchesAction } from "@/lib/actions/candidates";
import { updateMatchNote } from "@/lib/actions/matches";

export const dynamic = "force-dynamic";

export default async function CandidateMatchesPage(
  props: PageProps<"/candidates/[id]/matches">
) {
  const { id } = await props.params;
  const candidate = await prisma.candidate.findUnique({ where: { id } });
  if (!candidate) notFound();

  const matches = await prisma.match.findMany({
    where: { candidateId: id },
    include: { job: true },
    orderBy: { score: "desc" },
  });

  const recomputeAction = recomputeCandidateMatchesAction.bind(null, candidate.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/candidates/${candidate.id}`}
          className="text-sm text-indigo-600 hover:underline"
        >
          ← 求職者詳細に戻る
        </Link>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{candidate.name}</h1>
            <p className="mt-1 text-sm text-slate-500">求人とのマッチング候補</p>
          </div>
          <form action={recomputeAction}>
            <button
              type="submit"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              マッチングを再計算
            </button>
          </form>
        </div>
      </div>

      {matches.length === 0 ? (
        <p className="text-sm text-slate-400">求人が登録されるとマッチング候補が表示されます。</p>
      ) : (
        <div className="flex flex-col gap-4">
          {matches.map((match) => {
            const matchedKeywords = parseKeywordsJson(match.matchedKeywords);
            return (
              <div key={match.id} className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/jobs/${match.job.id}`}
                      className="text-lg font-semibold text-indigo-600 hover:underline"
                    >
                      {match.job.title}
                    </Link>
                    <div className="mt-0.5 text-sm text-slate-500">
                      {match.job.companyName} ・ {match.job.location} ・{" "}
                      {formatSalaryRange(match.job.salaryMin, match.job.salaryMax)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <ScoreBadge score={match.score} />
                    <MatchStatusSelect matchId={match.id} initialStatus={match.status} />
                  </div>
                </div>

                {matchedKeywords.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {matchedKeywords.map((k) => (
                      <span
                        key={k}
                        className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                )}

                <form
                  action={updateMatchNote.bind(null, match.id)}
                  className="mt-3 flex items-center gap-2"
                >
                  <input
                    type="text"
                    name="note"
                    defaultValue={match.note ?? ""}
                    placeholder="メモ（選考状況など）"
                    className="input flex-1 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    保存
                  </button>
                </form>
                <div className="mt-1 text-xs text-slate-400">
                  現在の状態: {MATCH_STATUS_LABELS[match.status] ?? match.status}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
