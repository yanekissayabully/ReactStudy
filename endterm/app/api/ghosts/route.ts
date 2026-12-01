import type { NextRequest } from "next/server";
import { parseGhostQuery } from "@/lib/ghostQuery";
import { GHOSTS } from "@/lib/server/catalog";
import { queryGhosts } from "@/lib/server/queryGhosts";

const MAX_IDS = 150;

/**
 * GET /api/ghosts            search, filters, sorting, pagination
 * GET /api/ghosts?ids=1,2,3  several ghosts by id (staff and favorites)
 */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const ids = params.get("ids");

  if (ids !== null) {
    const wanted = new Set(ids.split(",").slice(0, MAX_IDS).map(Number));
    return Response.json({ items: GHOSTS.filter((ghost) => wanted.has(ghost.id)) });
  }

  const locale = params.get("lang") === "ru" ? "ru" : "en";
  return Response.json(queryGhosts(GHOSTS, parseGhostQuery(params), locale));
}
