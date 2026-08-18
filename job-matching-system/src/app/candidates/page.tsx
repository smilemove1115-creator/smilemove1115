import Link from "next/link";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

export default async function CandidatesPage(props: PageProps<"/candidates">) {
  const searchParams = await props.searchParams;
  const q = typeof searchParams.q === "string" ? searchParams.q.trim() : "";

  const where: Prisma.CandidateWhereInput = q
    ? {
        OR: [
          { name: { contains: q } },
          { desiredPosition: { contains: q } },
          { currentCompany: { contains: q } },
        ],
      }
    : {};

  const candidates = await prisma.candidate.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { matches: true } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">求職者管理</h1>
        <Link
          href="/candidates/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + 求職者を登録
        </Link>
      </div>

      <form className="flex flex-wrap gap-2" action="/candidates">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="氏名・希望職種・現職で検索"
          className="w-72 max-w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          検索
        </button>
      </form>

      {candidates.length === 0 ? (
        <p className="text-sm text-slate-400">求職者がまだ登録されていません。</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">氏名</th>
                <th className="px-4 py-2">希望職種</th>
                <th className="px-4 py-2">希望勤務地</th>
                <th className="px-4 py-2">経験年数</th>
                <th className="px-4 py-2">マッチ数</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {candidates.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/candidates/${c.id}`}
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      {c.name}
                    </Link>
                    {c.currentCompany && (
                      <div className="text-xs text-slate-400">{c.currentCompany}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{c.desiredPosition || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.desiredLocation || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.yearsOfExperience != null ? `${c.yearsOfExperience}年` : "-"}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/candidates/${c.id}/matches`}
                      className="text-indigo-600 hover:underline"
                    >
                      {c._count.matches}件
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
