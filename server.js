import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const client = new Anthropic();

app.use(express.json());
app.use(express.static(__dirname));

const ANALYSIS_PROMPT = (companyName, industry, additionalInfo) => `
あなたはヘッドハンター向けの企業分析AIです。以下の企業について、公開情報・一般知識・業界動向に基づき、詳細なブリーフィングレポートを生成してください。

対象企業: ${companyName}
業種: ${industry || '不明'}
追加情報: ${additionalInfo || 'なし'}

以下のJSON形式で、必ず純粋なJSONのみを返してください（マークダウンコードブロック不要）:

{
  "companyName": "企業名",
  "reportDate": "今日の日付",
  "overview": {
    "description": "企業概要（3〜4文）",
    "founded": "設立年（推定可）",
    "employees": "従業員数規模",
    "headquarters": "本社所在地",
    "businessDomains": ["主要事業1", "主要事業2", "主要事業3"],
    "stockStatus": "上場/非上場/子会社など"
  },
  "financials": {
    "trend": "成長/横ばい/縮小/不明",
    "summary": "財務状況の概要（2〜3文）",
    "keyMetrics": [
      {"label": "売上高", "value": "推定値または規模感", "trend": "上昇/横ばい/下降"},
      {"label": "営業利益率", "value": "推定値", "trend": "上昇/横ばい/下降"},
      {"label": "従業員数推移", "value": "傾向", "trend": "上昇/横ばい/下降"}
    ],
    "investmentFocus": "現在注力している投資領域"
  },
  "recentNews": [
    {"category": "事業展開/M&A/人事/製品/その他", "title": "ニュースタイトル", "impact": "ヘッドハンティングへの示唆"},
    {"category": "事業展開/M&A/人事/製品/その他", "title": "ニュースタイトル", "impact": "ヘッドハンティングへの示唆"},
    {"category": "事業展開/M&A/人事/製品/その他", "title": "ニュースタイトル", "impact": "ヘッドハンティングへの示唆"}
  ],
  "hiringTrends": {
    "overallActivity": "高/中/低",
    "targetRoles": ["採用中ポジション1", "採用中ポジション2", "採用中ポジション3", "採用中ポジション4"],
    "preferredBackground": "好むバックグラウンド・経歴",
    "cultureFit": "企業文化・求める人物像",
    "hiringChallenges": "現在の採用課題"
  },
  "organizationalChallenges": [
    {"challenge": "組織課題1", "evidence": "根拠・背景", "urgency": "高/中/低"},
    {"challenge": "組織課題2", "evidence": "根拠・背景", "urgency": "高/中/低"},
    {"challenge": "組織課題3", "evidence": "根拠・背景", "urgency": "高/中/低"}
  ],
  "requiredTalent": {
    "immediateNeeds": [
      {"role": "ポジション名", "reason": "必要な理由", "profile": "理想の候補者像", "estimatedComp": "想定年収レンジ"},
      {"role": "ポジション名", "reason": "必要な理由", "profile": "理想の候補者像", "estimatedComp": "想定年収レンジ"}
    ],
    "futureNeeds": ["6〜12ヶ月後に必要になる人材1", "6〜12ヶ月後に必要になる人材2", "1〜2年後のニーズ"],
    "avoidProfiles": ["この企業に合わないタイプ1", "この企業に合わないタイプ2"]
  },
  "headhunterRecommendations": {
    "pitchAngle": "この企業へのアプローチで最も効果的な切り口",
    "keyMessages": ["候補者へのキーメッセージ1", "候補者へのキーメッセージ2", "候補者へのキーメッセージ3"],
    "competitorSources": ["候補者を探すべき競合・業界1", "候補者ソース2", "候補者ソース3"],
    "timingInsight": "今アプローチすべき理由・タイミングの洞察",
    "dealRisks": ["成約を妨げる可能性があるリスク1", "リスク2"]
  },
  "confidenceLevel": "高/中/低",
  "analysisNote": "本分析の前提・限界・注意事項"
}
`;

app.post('/api/analyze', async (req, res) => {
  const { companyName, industry, additionalInfo } = req.body;

  if (!companyName?.trim()) {
    return res.status(400).json({ error: '企業名を入力してください' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  try {
    const stream = client.messages.stream({
      model: 'claude-opus-4-7',
      max_tokens: 4096,
      thinking: { type: 'adaptive' },
      messages: [
        {
          role: 'user',
          content: ANALYSIS_PROMPT(companyName.trim(), industry?.trim(), additionalInfo?.trim())
        }
      ]
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        res.write(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
  }

  res.end();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/company-analysis.html`);
});
