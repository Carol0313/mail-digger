import { NextResponse } from "next/server";
import { buildGreeting } from "@/lib/draft";

export async function POST(request: Request) {
  const body = await request.json();
  const draft = buildGreeting({
    company: String(body.company ?? ""),
    contact_name: String(body.contact_name ?? ""),
    industry: String(body.industry ?? ""),
    fit_reason: String(body.fit_reason ?? ""),
    website: String(body.website ?? ""),
  });
  return NextResponse.json(draft);
}
