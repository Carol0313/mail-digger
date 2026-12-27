import { sql } from "@/lib/db";
import { listLeads } from "@/lib/leads";
import { lookupPublicSite } from "@/lib/lookup";
import { privateJson, requireViewer } from "@/lib/viewer";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;

  await sql("delete from lookup_hits where hit_at < now() - interval '10 minutes'");
  const recent = await sql<{ n: string }>("select count(*)::text as n from lookup_hits");
  if (Number(recent[0]?.n ?? 0) >= 30) {
    return privateJson({ error: "查找太频繁，稍后再试。" }, 429);
  }
  await sql("insert into lookup_hits default values");

  try {
    const body = (await request.json()) as { website?: string };
    if (!body.website?.trim()) {
      return privateJson({ error: "请填写官网地址。" }, 400);
    }
    const result = await lookupPublicSite(body.website);
    const existing = (await listLeads()).find((lead) => lead.domain === result.domain);
    return privateJson({
      ...result,
      existing: existing ? { id: existing.id, company: existing.company } : null,
    });
  } catch (error) {
    return privateJson(
      { error: error instanceof Error ? error.message : "查找失败" },
      400,
    );
  }
}
