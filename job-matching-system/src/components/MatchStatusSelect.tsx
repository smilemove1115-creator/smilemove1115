"use client";

import { useTransition } from "react";
import { updateMatchStatus } from "@/lib/actions/matches";
import { MATCH_STATUS_OPTIONS } from "@/lib/constants";

export function MatchStatusSelect({
  matchId,
  initialStatus,
}: {
  matchId: string;
  initialStatus: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <select
      defaultValue={initialStatus}
      disabled={isPending}
      onChange={(e) => {
        const status = e.target.value;
        startTransition(() => {
          updateMatchStatus(matchId, status);
        });
      }}
      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm disabled:opacity-50"
    >
      {MATCH_STATUS_OPTIONS.map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
