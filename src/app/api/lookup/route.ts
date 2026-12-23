import { NextResponse } from "next/server";
import { listLeads } from "@/lib/leads";
import { lookupPublicSite } from "@/lib/lookup";

export const runtime = "nodejs";

const hits = globalThis as unknown as { lookupHits?: number[] };

export async function POST(request: Request) {
  const now = Date.now();
  hits.lookupHits = (hits.lookupHits ?? []).filter((time) => now - time < 10 * 60 * 1000);
  if (hits.lookupHits.length >= 30) {
    return NextResponse.json({ error: "查找太频繁，稍后再试。" }, { status: 429 });
  }
  hits.lookupHits.push(now);

  try {
    const body = (await request.json()) as { website?: string };
    if (!body.website?.trim()) {
      return NextResponse.json({ error: "请填写官网地址。" }, { status: 400 });
    }
    const result = await lookupPublicSite(body.website);
    const existing = (await listLeads()).find((lead) => lead.domain === result.domain);
    return NextResponse.json({
      ...result,
      existing: existing ? { id: existing.id, company: existing.company } : null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "查找失败" },
      { status: 400 },
    );
  }
}
