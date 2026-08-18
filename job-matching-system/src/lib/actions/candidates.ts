"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  syncCandidateKeywords,
  recomputeMatchesForCandidate,
} from "@/lib/matching-engine";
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

function optionalString(formData: FormData, field: string): string | null {
  const value = formData.get(field);
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function readCandidateFields(formData: FormData) {
  return {
    name: requireString(formData, "name", "氏名"),
    email: optionalString(formData, "email"),
    phone: optionalString(formData, "phone"),
    currentCompany: optionalString(formData, "currentCompany"),
    desiredPosition: optionalString(formData, "desiredPosition"),
    desiredEmploymentType: optionalString(formData, "desiredEmploymentType"),
    desiredLocation: optionalString(formData, "desiredLocation"),
    desiredSalaryMin: parseIntOrNull(formData.get("desiredSalaryMin")),
    desiredSalaryMax: parseIntOrNull(formData.get("desiredSalaryMax")),
    yearsOfExperience: parseIntOrNull(formData.get("yearsOfExperience")),
    summary: optionalString(formData, "summary"),
  };
}

export async function createCandidate(formData: FormData) {
  const data = readCandidateFields(formData);
  const candidate = await prisma.candidate.create({ data });
  await syncCandidateKeywords(candidate.id);
  revalidatePath("/candidates");
  revalidatePath("/");
  redirect(`/candidates/${candidate.id}`);
}

export async function updateCandidate(candidateId: string, formData: FormData) {
  const data = readCandidateFields(formData);
  await prisma.candidate.update({ where: { id: candidateId }, data });
  await syncCandidateKeywords(candidateId);
  revalidatePath("/candidates");
  revalidatePath(`/candidates/${candidateId}`);
  revalidatePath("/");
  redirect(`/candidates/${candidateId}`);
}

export async function deleteCandidate(candidateId: string) {
  const attachments = await prisma.attachment.findMany({ where: { candidateId } });
  await prisma.candidate.delete({ where: { id: candidateId } });
  await Promise.all(attachments.map((a) => deleteUploadedFile(a.storedName)));
  revalidatePath("/candidates");
  revalidatePath("/");
  redirect("/candidates");
}

export async function uploadCandidateAttachment(
  candidateId: string,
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
      candidateId,
    },
  });

  await syncCandidateKeywords(candidateId);
  revalidatePath(`/candidates/${candidateId}`);
}

export async function deleteCandidateAttachment(
  candidateId: string,
  attachmentId: string
) {
  const attachment = await prisma.attachment.delete({ where: { id: attachmentId } });
  await deleteUploadedFile(attachment.storedName);
  await syncCandidateKeywords(candidateId);
  revalidatePath(`/candidates/${candidateId}`);
}

export async function recomputeCandidateMatchesAction(candidateId: string) {
  await recomputeMatchesForCandidate(candidateId);
  revalidatePath(`/candidates/${candidateId}/matches`);
}
