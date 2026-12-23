import { createLead, listLeads } from "@/lib/leads";
import { privateJson, requireViewer } from "@/lib/viewer";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const status = new URL(request.url).searchParams.get("status") ?? undefined;
  const leads = await listLeads(status);
  return privateJson({ leads });
}

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    const lead = await createLead(body);
    return privateJson({ lead }, 201);
  } catch (error) {
    return privateJson({ error: messageOf(error) }, 400);
  }
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "保存失败";
}
