import Link from "next/link";
import { STATUS_LABEL, type Lead } from "@/lib/types";

export function LeadTable({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return <p className="muted">还没有线索。可以先去“查找官网”，或等第一批客户载入。</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>公司</th>
          <th>邮箱</th>
          <th>社媒</th>
          <th>状态</th>
        </tr>
      </thead>
      <tbody>
        {leads.map((lead) => (
          <tr key={lead.id}>
            <td data-label="公司">
              <Link href={`/leads/${lead.id}`}>{lead.company}</Link>
              <div className="muted">{[lead.country, lead.industry].filter(Boolean).join(" · ")}</div>
            </td>
            <td data-label="邮箱">{lead.email || "还没有公开邮箱"}</td>
            <td data-label="社媒">{lead.instagram || lead.facebook || lead.linkedin || "—"}</td>
            <td data-label="状态"><span className="pill">{STATUS_LABEL[lead.status]}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
