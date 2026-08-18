"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { syncJobKeywords, recomputeMatchesForJob } from "@/lib/matching-engine";
import {
  saveUploadedFile,
  deleteUploadedFile,
  assertValidUploadFile,
} from "@/lib/files";
import { extractTextFromFile } from "@/lib/parse";

function parseIntOrNull(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n) : null;
}

function requireString(formData: FormData, field: string, label: string): string {
  const value = formData.get(field);
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${label}は必須です`);
  }
  return value.trim();
}

function readJobFields(formData: FormData) {
  return {
    title: requireString(formData, "title", "求人タイトル"),
    companyName: requireString(formData, "companyName", "企業名"),
    employmentType: requireString(formData, "employmentType", "雇用形態"),
    location: requireString(formData, "location", "勤務地"),
    description: requireString(formData, "description", "業務内容"),
    requirements: requireString(formData, "requirements", "必須要件"),
    preferredSkills: (formData.get("preferredSkills") as string)?.trim() || null,
    salaryMin: parseIntOrNull(formData.get("salaryMin")),
    salaryMax: parseIntOrNull(formData.get("salaryMax")),
    status: (formData.get("status") as string) || "open",
  };
}

export async function createJob(formData: FormData) {
  const data = readJobFields(formData);
  const job = await prisma.job.create({ data });
  await syncJobKeywords(job.id);
  revalidatePath("/jobs");
  revalidatePath("/");
  redirect(`/jobs/${job.id}`);
}

export async function updateJob(jobId: string, formData: FormData) {
  const data = readJobFields(formData);
  await prisma.job.update({ where: { id: jobId }, data });
  await syncJobKeywords(jobId);
  revalidatePath("/jobs");
  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/");
  redirect(`/jobs/${jobId}`);
}

export async function deleteJob(jobId: string) {
  const attachments = await prisma.attachment.findMany({ where: { jobId } });
  await prisma.job.delete({ where: { id: jobId } });
  await Promise.all(attachments.map((a) => deleteUploadedFile(a.storedName)));
  revalidatePath("/jobs");
  revalidatePath("/");
  redirect("/jobs");
}

export async function uploadJobAttachment(
  jobId: string,
  kind: string,
  formData: FormData
) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("ファイルが選択されていません");
  }
  assertValidUploadFile(file);

  const buffer = Buffer.from(await file.arrayBuffer());
  const storedName = await saveUploadedFile(buffer, file.name);
  const extractedText = await extractTextFromFile(buffer, file.type, file.name);

  await prisma.attachment.create({
    data: {
      kind,
      fileName: file.name,
      storedName,
      mimeType: file.type || "application/octet-stream",
      fileSize: file.size,
      extractedText,
      jobId,
    },
  });

  await syncJobKeywords(jobId);
  revalidatePath(`/jobs/${jobId}`);
}

export async function deleteJobAttachment(jobId: string, attachmentId: string) {
  const attachment = await prisma.attachment.delete({ where: { id: attachmentId } });
  await deleteUploadedFile(attachment.storedName);
  await syncJobKeywords(jobId);
  revalidatePath(`/jobs/${jobId}`);
}

export async function recomputeJobMatchesAction(jobId: string) {
  await recomputeMatchesForJob(jobId);
  revalidatePath(`/jobs/${jobId}/matches`);
}
