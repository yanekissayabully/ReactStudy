import { GHOSTS } from "@/lib/server/catalog";

/** GET /api/ghosts/:id */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const ghost = /^\d+$/.test(id) ? GHOSTS.find((candidate) => candidate.id === Number(id)) : undefined;

  if (!ghost) {
    return Response.json({ error: "No such ghost in the catalog." }, { status: 404 });
  }
  return Response.json(ghost);
}
