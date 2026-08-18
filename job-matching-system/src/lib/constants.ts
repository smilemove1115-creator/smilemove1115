export const JOB_STATUS_LABELS: Record<string, string> = {
  open: "募集中",
  paused: "一時停止",
  closed: "終了",
};

export const MATCH_STATUS_LABELS: Record<string, string> = {
  new: "未対応",
  contacted: "連絡済み",
  proposed: "提案済み",
  interviewing: "選考中",
  offered: "内定",
  rejected: "見送り",
};

export const MATCH_STATUS_OPTIONS = Object.entries(MATCH_STATUS_LABELS);

export const ATTACHMENT_KIND_LABELS: Record<string, string> = {
  JOB_LISTING: "求人票",
  RESUME: "履歴書",
  WORK_HISTORY: "職務経歴書",
};

export const EMPLOYMENT_TYPE_OPTIONS = [
  "正社員",
  "契約社員",
  "業務委託",
  "派遣社員",
  "パート・アルバイト",
];

export function formatSalaryRange(min: number | null, max: number | null): string {
  if (min == null && max == null) return "応相談";
  if (min != null && max != null) return `${min}万円〜${max}万円`;
  if (min != null) return `${min}万円〜`;
  return `〜${max}万円`;
}

export function parseKeywordsJson(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
