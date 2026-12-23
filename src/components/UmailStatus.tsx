import { formatQty, serviceStatusLabel } from "@/lib/umail-xml";
import type { UmailCheck } from "@/lib/umail";

export function UmailStatus({ check }: { check: UmailCheck }) {
  return (
    <section className="card" style={{ marginBottom: 16 }}>
      <h2 style={{ marginTop: 0 }}>U-MAIL 账号核对</h2>
      {check.state === "unconfigured" && (
        <p className="muted sans">
          这里只读取账号和剩余群发量，不会发信。当前环境还没有读到 UMAIL_USERNAME 和 UMAIL_PASSWORD。
          发布后的应用会使用你保存在 App Secrets 里的这两项。页面不会显示密码。
        </p>
      )}
      {check.state === "error" && <p className="error sans">{check.message}</p>}
      {check.state === "ok" && (
        <dl className="facts sans">
          <div>
            <dt>账号</dt>
            <dd>{check.customer.username}</dd>
          </div>
          <div>
            <dt>公司</dt>
            <dd>{check.customer.company || "—"}</dd>
          </div>
          <div>
            <dt>剩余群发量</dt>
            <dd>{formatQty(check.service.qtyAvailable)}</dd>
          </div>
          <div>
            <dt>服务状态</dt>
            <dd>{serviceStatusLabel(check.service.status)}</dd>
          </div>
          <div>
            <dt>服务到期</dt>
            <dd>{check.service.expirationDate || "—"}</dd>
          </div>
        </dl>
      )}
      {check.state !== "unconfigured" && (
        <p className="muted sans">这次核对只查询账号信息，没有创建任务，也没有发送邮件。</p>
      )}
    </section>
  );
}
