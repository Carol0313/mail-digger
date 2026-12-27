import { requireIdentity } from "../../cursor/identity";

export async function requireViewer(request: Request): Promise<Response | null> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    return new Response(identity.body, {
      status: identity.status,
      headers: {
        "content-type": "application/json",
        "cache-control": "private, no-store",
      },
    });
  }
  return null;
}

export function privateJson(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}
