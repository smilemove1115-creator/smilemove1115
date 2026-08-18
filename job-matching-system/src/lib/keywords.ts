// ベテラン人材紹介の知見に基づくキーワード辞書。
// 求人票・履歴書・職務経歴書からスキル/資格/職種キーワードを抽出するために使用する。

const DICTIONARY: string[] = [
  // プログラミング言語・技術
  "JavaScript", "TypeScript", "Python", "Java", "Go", "Golang", "Ruby", "PHP",
  "C++", "C#", "Swift", "Kotlin", "Rust", "Scala", "SQL", "NoSQL",
  "React", "Vue", "Angular", "Next.js", "Node.js", "Express",
  "Django", "Flask", "Rails", "Spring", "Laravel",
  "AWS", "GCP", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD",
  "Linux", "Git", "GitHub", "GitLab",
  "機械学習", "ディープラーニング", "AI", "データ分析", "データサイエンス", "ビッグデータ",
  "セキュリティ", "インフラ", "ネットワーク", "データベース",
  "iOS", "Android", "Flutter", "React Native",
  "Salesforce", "SAP", "Oracle", "Snowflake", "Tableau",
  // マネジメント・ビジネススキル
  "プロジェクトマネジメント", "プロダクトマネジメント", "PM", "PMO", "PMP",
  "スクラム", "アジャイル", "要件定義", "システム開発", "SIer",
  "営業", "法人営業", "個人営業", "インサイドセールス", "フィールドセールス",
  "マーケティング", "デジタルマーケティング", "Webマーケティング", "SEO", "SNS運用",
  "経理", "財務", "会計", "資金調達", "IR", "経営企画", "事業企画", "事業開発",
  "人事", "採用", "労務", "人事制度", "組織開発", "タレントマネジメント",
  "総務", "法務", "契約書", "コンプライアンス", "内部統制",
  "広報", "PR", "コンサルティング", "戦略コンサル", "業務改善",
  "貿易", "物流", "SCM", "購買", "調達", "品質管理", "QC", "生産管理", "製造",
  "カスタマーサクセス", "カスタマーサポート", "CS",
  "デザイン", "UI", "UX", "グラフィックデザイン", "Webデザイン",
  // 資格・語学
  "簿記", "日商簿記", "TOEIC", "TOEFL", "英語", "中国語", "韓国語",
  "MBA", "公認会計士", "税理士", "社会保険労務士", "中小企業診断士",
  "基本情報技術者", "応用情報技術者", "情報処理安全確保支援士", "ITストラテジスト",
  "宅地建物取引士", "行政書士", "司法書士", "弁護士", "弁理士",
  "第一種衛生管理者", "MOS", "CPA",
  // 役職・キャリア
  "マネージャー", "リーダー", "ディレクター", "部長", "課長", "室長", "本部長",
  "CTO", "CFO", "COO", "CEO", "CHRO", "VP", "執行役員", "取締役",
  "新卒", "第二新卒", "中途採用", "管理職", "マネジメント経験",
];

// 英語ストップワード（一般語をキーワード化しないため）
const EN_STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "this", "that", "our", "you", "are",
  "will", "has", "have", "all", "can", "your", "not", "but", "was", "were",
  "into", "such", "who", "何", "job", "team", "role", "work", "years",
]);

function normalize(text: string): string {
  return text
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) - 0xfee0)
    )
    .toLowerCase();
}

/**
 * テキストからキーワード（技術・資格・職種など）を抽出する。
 * 辞書一致 + カタカナ語 + 英数字トークンの組み合わせで抽出する簡易ロジック。
 */
export function extractKeywords(...texts: (string | null | undefined)[]): string[] {
  const raw = texts.filter(Boolean).join("\n");
  if (!raw.trim()) return [];

  const normalized = normalize(raw);
  const found = new Map<string, string>(); // key: 小文字, value: 表示形

  for (const term of DICTIONARY) {
    if (normalized.includes(normalize(term))) {
      found.set(term.toLowerCase(), term);
    }
  }

  // カタカナ語（3文字以上）
  const katakanaMatches = raw.match(/[ァ-ヶー]{3,}/g) ?? [];
  for (const word of katakanaMatches) {
    const key = word.toLowerCase();
    if (!found.has(key)) found.set(key, word);
  }

  // 英数字トークン（2文字以上、ストップワード除外）
  const enMatches = raw.match(/[A-Za-z][A-Za-z0-9+.#]{1,}/g) ?? [];
  for (const word of enMatches) {
    const key = word.toLowerCase();
    if (EN_STOPWORDS.has(key) || key.length < 2) continue;
    if (!found.has(key)) found.set(key, word);
  }

  return Array.from(found.values());
}
