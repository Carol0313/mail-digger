import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { getIdentity } from "../../cursor/identity";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mail Digger · DY Packs",
  description: "每天查找 DY Packs 的潜在客户、公开邮箱和社交媒体账号，并导出给 U-MAIL。",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const identity = await getIdentity(await headers());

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
          {identity.verified ? children : (
            <main className="card">
              <h2 style={{ marginTop: 0 }}>请先登录</h2>
              <p className="muted sans">登录后才能查看和修改线索。</p>
            </main>
          )}
        </div>
      </body>
    </html>
  );
}
