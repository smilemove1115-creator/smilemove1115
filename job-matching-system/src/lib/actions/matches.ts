"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

export async function updateMatchStatus(matchId: string, status: string) {
  const match = await prisma.match.update({ where: { id: matchId }, data: { status } });
  revalidatePath(`/jobs/${match.jobId}/matches`);
  revalidatePath(`/candidates/${match.candidateId}/matches`);
}

export async function updateMatchNote(matchId: string, formData: FormData) {
  const note = (formData.get("note") as string)?.trim() || null;
  const match = await prisma.match.update({ where: { id: matchId }, data: { note } });
  revalidatePath(`/jobs/${match.jobId}/matches`);
  revalidatePath(`/candidates/${match.candidateId}/matches`);
}
