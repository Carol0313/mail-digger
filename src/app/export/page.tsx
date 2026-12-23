import { UmailStatus } from "@/components/UmailStatus";
import { umailTemplate } from "@/lib/draft";
import { listLeads } from "@/lib/leads";
import { readUmailAccount } from "@/lib/umail";

export const dynamic = "force-dynamic";

export default async function ExportPage() {
  const [leads, umail] = await Promise.all([listLeads(), readUmailAccount()]);
  const ready = leads.filter(
    (lead) => lead.email && lead.status !== "skip" && lead.status !== "sent" && lead.status !== "replied",
  );
  const template = umailTemplate();

  return (
    <main>
      <UmailStatus check={umail} />
      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>导出给 U-MAIL</h2>
        <p className="muted sans">
          当前有 {ready.length} 个带公开邮箱、且还没发送的联系人。导入文件每行用分号分隔：邮箱;名称;;;;地区;公司;官网;行业;国家;Instagram。
          名称对应 {"{FULLNAME}"}，公司对应 {"{VAR1}"}，官网对应 {"{VAR2}"}。
        </p>
        <div className="actions">
          <a className="btn" href="/api/export?format=umail">下载 U-MAIL 导入文件</a>
          <a className="btn secondary" href="/api/export?format=csv">下载核对用 CSV</a>
        </div>
        <p className="muted sans">导入 U-MAIL 并确认发送后，把这些线索标成已发送。发送仍在 U-MAIL 里由你完成。</p>
      </section>
      <section className="card">
        <h3 style={{ marginTop: 0 }}>U-MAIL 模板</h3>
        <p className="sans"><b>主题：</b>{template.subject}</p>
        <pre className="sans" style={{ whiteSpace: "pre-wrap" }}>{template.body}</pre>
      </section>
    </main>
  );
}
