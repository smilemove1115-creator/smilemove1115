import { prisma } from "@/lib/db";
import { extractKeywords } from "@/lib/keywords";
import { calculateMatch, type MatchCandidateInput, type MatchJobInput } from "@/lib/matching";
import type { Candidate, Job } from "@/generated/prisma/client";

function jobToInput(job: Job, keywords: string[]): MatchJobInput {
  return {
    title: job.title,
    location: job.location,
    employmentType: job.employmentType,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    keywords,
  };
}

function candidateToInput(candidate: Candidate, keywords: string[]): MatchCandidateInput {
  return {
    desiredPosition: candidate.desiredPosition,
    desiredLocation: candidate.desiredLocation,
    desiredEmploymentType: candidate.desiredEmploymentType,
    desiredSalaryMin: candidate.desiredSalaryMin,
    desiredSalaryMax: candidate.desiredSalaryMax,
    keywords,
  };
}

function parseKeywords(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** 求人の説明文・要件・添付ファイル本文からキーワードを再抽出し、全求職者とのマッチングを再計算する */
export async function syncJobKeywords(jobId: string): Promise<void> {
  const job = await prisma.job.findUniqueOrThrow({
    where: { id: jobId },
    include: { attachments: true },
  });
  const attachmentText = job.attachments
    .map((a) => a.extractedText)
    .filter(Boolean)
    .join("\n");
  const keywords = extractKeywords(
    job.description,
    job.requirements,
    job.preferredSkills,
    attachmentText
  );
  await prisma.job.update({
    where: { id: jobId },
    data: { keywords: JSON.stringify(keywords) },
  });
  await recomputeMatchesForJob(jobId);
}

/** 求職者の自己PR・希望職種・添付ファイル本文からキーワードを再抽出し、全求人とのマッチングを再計算する */
export async function syncCandidateKeywords(candidateId: string): Promise<void> {
  const candidate = await prisma.candidate.findUniqueOrThrow({
    where: { id: candidateId },
    include: { attachments: true },
  });
  const attachmentText = candidate.attachments
    .map((a) => a.extractedText)
    .filter(Boolean)
    .join("\n");
  const keywords = extractKeywords(
    candidate.summary,
    candidate.desiredPosition,
    attachmentText
  );
  await prisma.candidate.update({
    where: { id: candidateId },
    data: { keywords: JSON.stringify(keywords) },
  });
  await recomputeMatchesForCandidate(candidateId);
}

export async function recomputeMatchesForJob(jobId: string): Promise<void> {
  const job = await prisma.job.findUniqueOrThrow({ where: { id: jobId } });
  const candidates = await prisma.candidate.findMany();
  const jobKeywords = parseKeywords(job.keywords);
  const jobInput = jobToInput(job, jobKeywords);

  for (const candidate of candidates) {
    const candidateKeywords = parseKeywords(candidate.keywords);
    const result = calculateMatch(jobInput, candidateToInput(candidate, candidateKeywords));
    await prisma.match.upsert({
      where: { jobId_candidateId: { jobId: job.id, candidateId: candidate.id } },
      create: {
        jobId: job.id,
        candidateId: candidate.id,
        score: result.score,
        matchedKeywords: JSON.stringify(result.matchedKeywords),
        breakdown: JSON.stringify(result.breakdown),
      },
      update: {
        score: result.score,
        matchedKeywords: JSON.stringify(result.matchedKeywords),
        breakdown: JSON.stringify(result.breakdown),
      },
    });
  }
}

export async function recomputeMatchesForCandidate(candidateId: string): Promise<void> {
  const candidate = await prisma.candidate.findUniqueOrThrow({ where: { id: candidateId } });
  const jobs = await prisma.job.findMany();
  const candidateKeywords = parseKeywords(candidate.keywords);
  const candidateInput = candidateToInput(candidate, candidateKeywords);

  for (const job of jobs) {
    const jobKeywords = parseKeywords(job.keywords);
    const result = calculateMatch(jobToInput(job, jobKeywords), candidateInput);
    await prisma.match.upsert({
      where: { jobId_candidateId: { jobId: job.id, candidateId: candidate.id } },
      create: {
        jobId: job.id,
        candidateId: candidate.id,
        score: result.score,
        matchedKeywords: JSON.stringify(result.matchedKeywords),
        breakdown: JSON.stringify(result.breakdown),
      },
      update: {
        score: result.score,
        matchedKeywords: JSON.stringify(result.matchedKeywords),
        breakdown: JSON.stringify(result.breakdown),
      },
    });
  }
}
