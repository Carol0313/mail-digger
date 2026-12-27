import { deleteLead, getLead, updateLead } from "@/lib/leads";
import { privateJson, requireViewer } from "@/lib/viewer";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const { id } = await context.params;
  const lead = await getLead(id);
  if (!lead) return privateJson({ error: "找不到这条线索。" }, 404);
  return privateJson({ lead });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const body = await request.json();
    const lead = await updateLead(id, body);
    return privateJson({ lead });
  } catch (error) {
    return privateJson({ error: error instanceof Error ? error.message : "更新失败" }, 400);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const { id } = await context.params;
  await deleteLead(id);
  return privateJson({ ok: true });
}
