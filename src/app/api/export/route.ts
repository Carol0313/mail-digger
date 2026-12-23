import { NextResponse } from "next/server";
import { reviewCsv, umailImportText } from "@/lib/export-umail";
import { listLeads, markExported } from "@/lib/leads";

export async function POST() {
  const leads = (await listLeads()).filter(
    (lead) => lead.email && (lead.status === "new" || lead.status === "ready"),
  );
  await markExported(leads.map((lead) => lead.id));
  return NextResponse.json({ marked: leads.length });
}

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const format = url.searchParams.get("format") ?? "umail";
  const leads = (await listLeads()).filter(
    (lead) => lead.email && lead.status !== "skip" && lead.status !== "sent" && lead.status !== "replied",
  );

  if (format === "csv") {
    return new NextResponse(reviewCsv(leads), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="dypacks-leads.csv"',
      },
    });
  }

  return new NextResponse(umailImportText(leads), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": 'attachment; filename="umail-contacts.txt"',
    },
  });
}
