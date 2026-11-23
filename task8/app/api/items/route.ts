import { seedItems } from "@/lib/api/seed";

export const dynamic = "force-static";

export function GET() {
  return Response.json(seedItems);
}
