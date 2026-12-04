import { isDurable } from "@/lib/store";

export const dynamic = "force-dynamic";

export function GET(): Response {
  return Response.json(
    { durable: isDurable() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
