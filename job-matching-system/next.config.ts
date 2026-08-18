import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse (pdfjs-dist) はワーカーファイルを実行時に相対パスで解決するため、
  // サーバーバンドルに含めず Node.js のネイティブ require で読み込む
  serverExternalPackages: ["pdf-parse", "pdfjs-dist"],
};

export default nextConfig;
