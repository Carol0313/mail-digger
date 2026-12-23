import Link from "next/link";
import { LeadTable } from "@/components/LeadTable";
import { UmailStatus } from "@/components/UmailStatus";
import { listLeads } from "@/lib/leads";
import { readUmailAccount } from "@/lib/umail";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [leads, umail] = await Promise.all([listLeads(), readUmailAccount()]);
  const count = (status: string) => leads.filter((lead) => lead.status === status).length;
  const todo = leads.filter((lead) => lead.status === "new" || lead.status === "ready").slice(0, 8);

  return (
    <main>
      <section className="grid">
        <div className="stat"><span className="muted sans">全部线索</span><b>{leads.length}</b></div>
        <div className="stat"><span className="muted sans">待核对</span><b>{count("new")}</b></div>
        <div className="stat"><span className="muted sans">可发送</span><b>{count("ready")}</b></div>
        <div className="stat"><span className="muted sans">已发送</span><b>{count("sent")}</b></div>
      </section>

      <UmailStatus check={umail} />

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>今天怎么用</h2>
        <p className="muted sans">
          先按行业搜索品牌，打开官网核对公开邮箱和社媒，生成打招呼草稿。确认后再导出给 U-MAIL 发送。这里不会自动发信。
        </p>
        <div className="actions">
          <Link className="btn" href="/leads/new">查找一家公司的官网</Link>
          <Link className="btn secondary" href="/export">导出今天的名单</Link>
        </div>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>待处理</h2>
        <LeadTable leads={todo} />
        {leads.filter((lead) => lead.status === "new" || lead.status === "ready").length > todo.length && (
          <p className="sans"><a href="/leads">查看全部待处理线索</a></p>
        )}
      </section>
    </main>
  );
}
