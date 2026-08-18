// ベテラン人材紹介の目線を模した求人×求職者マッチングスコアリング。
// 内訳: キーワード適合(50) + 職種適合(15) + 勤務地適合(15) + 年収適合(10) + 雇用形態適合(10) = 100点満点

export type MatchJobInput = {
  title: string;
  location: string;
  employmentType: string;
  salaryMin: number | null;
  salaryMax: number | null;
  keywords: string[];
};

export type MatchCandidateInput = {
  desiredPosition: string | null;
  desiredLocation: string | null;
  desiredEmploymentType: string | null;
  desiredSalaryMin: number | null;
  desiredSalaryMax: number | null;
  keywords: string[];
};

export type MatchBreakdown = {
  keyword: number;
  position: number;
  location: number;
  salary: number;
  employmentType: number;
};

export type MatchResult = {
  score: number;
  matchedKeywords: string[];
  breakdown: MatchBreakdown;
};

function normalizeText(s: string | null | undefined): string {
  return (s ?? "").toLowerCase().trim();
}

function includesEither(a: string, b: string): boolean {
  if (!a || !b) return false;
  return a.includes(b) || b.includes(a);
}

function scoreKeywords(
  jobKeywords: string[],
  candidateKeywords: string[]
): { score: number; matched: string[] } {
  if (jobKeywords.length === 0) return { score: 25, matched: [] }; // 求人側に情報がない場合は中立点
  const candidateSet = new Set(candidateKeywords.map((k) => k.toLowerCase()));
  const matched = jobKeywords.filter((k) => candidateSet.has(k.toLowerCase()));
  const ratio = matched.length / jobKeywords.length;
  return { score: Math.round(ratio * 50), matched };
}

function scorePosition(jobTitle: string, desiredPosition: string | null): number {
  const title = normalizeText(jobTitle);
  const desired = normalizeText(desiredPosition);
  if (!desired) return 8; // 未入力は中立点
  return includesEither(title, desired) ? 15 : 0;
}

function scoreLocation(jobLocation: string, desiredLocation: string | null): number {
  const job = normalizeText(jobLocation);
  const desired = normalizeText(desiredLocation);
  if (!desired) return 8; // 未入力は中立点
  if (job.includes("リモート") || desired.includes("リモート")) return 15;
  return includesEither(job, desired) ? 15 : 3;
}

function scoreSalary(
  jobMin: number | null,
  jobMax: number | null,
  desiredMin: number | null,
  desiredMax: number | null
): number {
  if (jobMin == null && jobMax == null) return 5;
  if (desiredMin == null && desiredMax == null) return 5;
  const jLo = jobMin ?? jobMax ?? 0;
  const jHi = jobMax ?? jobMin ?? Infinity;
  const cLo = desiredMin ?? desiredMax ?? 0;
  const cHi = desiredMax ?? desiredMin ?? Infinity;
  const overlaps = jLo <= cHi && cLo <= jHi;
  if (overlaps) return 10;
  const gap = jLo > cHi ? jLo - cHi : cLo - jHi;
  if (gap <= 50) return 6; // 50万円以内のズレは惜しいマッチとして加点
  if (gap <= 100) return 3;
  return 0;
}

function scoreEmploymentType(
  jobType: string,
  desiredType: string | null
): number {
  const job = normalizeText(jobType);
  const desired = normalizeText(desiredType);
  if (!desired) return 6; // 未入力は中立点
  return includesEither(job, desired) ? 10 : 0;
}

export function calculateMatch(
  job: MatchJobInput,
  candidate: MatchCandidateInput
): MatchResult {
  const { score: keywordScore, matched } = scoreKeywords(
    job.keywords,
    candidate.keywords
  );
  const positionScore = scorePosition(job.title, candidate.desiredPosition);
  const locationScore = scoreLocation(job.location, candidate.desiredLocation);
  const salaryScore = scoreSalary(
    job.salaryMin,
    job.salaryMax,
    candidate.desiredSalaryMin,
    candidate.desiredSalaryMax
  );
  const employmentTypeScore = scoreEmploymentType(
    job.employmentType,
    candidate.desiredEmploymentType
  );

  const breakdown: MatchBreakdown = {
    keyword: keywordScore,
    position: positionScore,
    location: locationScore,
    salary: salaryScore,
    employmentType: employmentTypeScore,
  };

  const score =
    keywordScore + positionScore + locationScore + salaryScore + employmentTypeScore;

  return { score, matchedKeywords: matched, breakdown };
}
