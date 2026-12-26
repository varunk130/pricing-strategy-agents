import { isLiveAllowed } from "@/lib/requestGuard";

export const dynamic = "force-dynamic";
export function GET(req: Request) {
  return Response.json({ live: isLiveAllowed(req) });
}
