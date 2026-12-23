import { buildGreeting } from "@/lib/draft";
import { privateJson, requireViewer } from "@/lib/viewer";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const body = await request.json();
  const draft = buildGreeting({
    company: String(body.company ?? ""),
    contact_name: String(body.contact_name ?? ""),
    industry: String(body.industry ?? ""),
    fit_reason: String(body.fit_reason ?? ""),
    website: String(body.website ?? ""),
  });
  return privateJson(draft);
}
