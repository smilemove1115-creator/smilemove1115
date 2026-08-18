import { prisma } from "../src/lib/db";
import { syncJobKeywords, syncCandidateKeywords } from "../src/lib/matching-engine";

async function main() {
  const existingJobs = await prisma.job.count();
  if (existingJobs > 0) {
    console.log("既にデータが存在するためシードをスキップします。");
    return;
  }

  const job1 = await prisma.job.create({
    data: {
      title: "バックエンドエンジニア（SaaS開発）",
      companyName: "株式会社クラウドテック",
      employmentType: "正社員",
      location: "東京都渋谷区（リモート可）",
      salaryMin: 600,
      salaryMax: 1000,
      description:
        "自社SaaSプロダクトのバックエンド開発全般をお任せします。要件定義から設計・実装・運用まで携わっていただきます。",
      requirements:
        "・Python もしくは Go を用いた開発実務経験3年以上\n・AWS を用いたインフラ構築経験\n・Docker, Kubernetes の実務経験\n・SQL によるデータベース設計経験",
      preferredSkills: "・スクラム開発の経験\n・マネジメント経験",
      status: "open",
    },
  });

  const job2 = await prisma.job.create({
    data: {
      title: "経営企画マネージャー",
      companyName: "グローバル商事株式会社",
      employmentType: "正社員",
      location: "東京都千代田区",
      salaryMin: 800,
      salaryMax: 1200,
      description:
        "経営企画部門にて中期経営計画の策定、事業ポートフォリオ分析、M&A案件の推進を担っていただきます。",
      requirements:
        "・事業会社もしくは戦略コンサルでの経営企画・事業企画経験5年以上\n・MBA 保有者歓迎\n・英語でのビジネスコミュニケーション能力",
      preferredSkills: "・M&A実務経験\n・IR業務経験",
      status: "open",
    },
  });

  const candidate1 = await prisma.candidate.create({
    data: {
      name: "山田 太郎",
      email: "yamada@example.com",
      currentCompany: "テック株式会社",
      desiredPosition: "バックエンドエンジニア",
      desiredEmploymentType: "正社員",
      desiredLocation: "東京都（リモート可）",
      desiredSalaryMin: 650,
      desiredSalaryMax: 900,
      yearsOfExperience: 5,
      summary:
        "Python, Go を用いたWebサービス開発を5年経験。AWS, Docker, Kubernetes を用いたインフラ構築・運用にも精通。スクラム開発でのリーダー経験あり。",
    },
  });

  const candidate2 = await prisma.candidate.create({
    data: {
      name: "佐藤 花子",
      email: "sato@example.com",
      currentCompany: "戦略コンサルティングファーム",
      desiredPosition: "経営企画",
      desiredEmploymentType: "正社員",
      desiredLocation: "東京都",
      desiredSalaryMin: 850,
      desiredSalaryMax: 1100,
      yearsOfExperience: 6,
      summary:
        "戦略コンサルタントとして事業戦略立案、M&Aデューデリジェンスに従事。MBA取得。英語ビジネスレベル（TOEIC 900点）。",
    },
  });

  for (const job of [job1, job2]) {
    await syncJobKeywords(job.id);
  }
  for (const candidate of [candidate1, candidate2]) {
    await syncCandidateKeywords(candidate.id);
  }

  console.log("シードデータを投入しました。");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
