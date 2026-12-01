import { GHOSTS } from "@/lib/server/catalog";
import { catalogStats } from "@/lib/server/queryGhosts";

/** GET /api/ghosts/stats - totals of the whole catalog for the dashboard. */
export function GET() {
  return Response.json(catalogStats(GHOSTS));
}
