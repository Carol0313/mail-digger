import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mail Digger · DY Packs",
  description: "每天查找 DY Packs 的潜在客户、公开邮箱和社交媒体账号，并导出给 U-MAIL。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="shell">
          <header className="topbar">
            <div>
              <h1 className="brand">
                Mail Digger
                <span>DY Packs 每日找客户</span>
              </h1>
            </div>
            <nav className="nav">
              <Link href="/">今日</Link>
              <Link href="/leads">线索</Link>
              <Link href="/leads/new">查找官网</Link>
              <Link href="/search">每日搜索</Link>
              <Link href="/export">导出 U-MAIL</Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
