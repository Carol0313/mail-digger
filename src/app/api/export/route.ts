import { reviewCsv, umailImportText } from "@/lib/export-umail";
import { listLeads, markExported } from "@/lib/leads";
import { privateJson, requireViewer } from "@/lib/viewer";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const leads = (await listLeads()).filter(
    (lead) => lead.email && (lead.status === "new" || lead.status === "ready"),
  );
  await markExported(leads.map((lead) => lead.id));
  return privateJson({ marked: leads.length });
}

export async function GET(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const format = url.searchParams.get("format") ?? "umail";
  const leads = (await listLeads()).filter(
    (lead) => lead.email && lead.status !== "skip" && lead.status !== "sent" && lead.status !== "replied",
  );

  if (format === "csv") {
    return new Response(reviewCsv(leads), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="dypacks-leads.csv"',
        "cache-control": "private, no-store",
      },
    });
  }

  return new Response(umailImportText(leads), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": 'attachment; filename="umail-contacts.txt"',
      "cache-control": "private, no-store",
    },
  });
}
