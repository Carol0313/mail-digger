import { LeadTable } from "@/components/LeadTable";
import { listLeads } from "@/lib/leads";
import { STATUS_LABEL, STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const leads = await listLeads(status);

  return (
    <main className="card">
      <div className="actions" style={{ marginBottom: 12 }}>
        <a className="btn secondary" href="/leads" aria-current={!status ? "page" : undefined}>全部</a>
        {STATUSES.map((item) => (
          <a
            key={item}
            className="btn secondary"
            href={`/leads?status=${item}`}
            aria-current={status === item ? "page" : undefined}
          >
            {STATUS_LABEL[item]}
          </a>
        ))}
      </div>
      <LeadTable leads={leads} />
    </main>
  );
}
