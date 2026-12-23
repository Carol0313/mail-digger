import { notFound } from "next/navigation";
import { LeadEditor } from "@/components/LeadEditor";
import { getLead } from "@/lib/leads";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) notFound();
  return <LeadEditor lead={lead} />;
}
