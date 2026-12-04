import { isValidId } from "@/lib/id";
import { getLocation, isDurable, saveLocation, type SharedLocation } from "@/lib/store";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function readId(value: unknown): string | null {
  if (typeof value !== "string" || !isValidId(value)) {
    return null;
  }
  return value;
}

function readCoordinate(value: unknown, min: number, max: number): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
    return null;
  }
  return value;
}

function readAccuracy(value: unknown): number | null {
  if (value == null) {
    return null;
  }
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100_000) {
    return null;
  }
  return Math.round(value);
}

export async function GET(request: Request): Promise<Response> {
  const id = readId(new URL(request.url).searchParams.get("id"));
  if (!id) {
    return json({ error: "Missing or invalid id." }, 400);
  }

  try {
    const location = await getLocation(id);
    return json({ location, durable: isDurable() });
  } catch (error) {
    console.error("Failed to read location", error);
    return json({ error: "Could not read the shared location." }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Expected a JSON body." }, 400);
  }

  if (body == null || typeof body !== "object") {
    return json({ error: "Expected a JSON object." }, 400);
  }

  const record = body as Record<string, unknown>;
  const id = readId(record.id);
  const latitude = readCoordinate(record.latitude, -90, 90);
  const longitude = readCoordinate(record.longitude, -180, 180);
  if (!id || latitude == null || longitude == null) {
    return json({ error: "Send a valid id, latitude, and longitude." }, 400);
  }

  const location: SharedLocation = {
    latitude,
    longitude,
    accuracy: readAccuracy(record.accuracy),
    sharedAt: new Date().toISOString(),
  };

  try {
    await saveLocation(id, location);
    return json({ ok: true, location, durable: isDurable() });
  } catch (error) {
    console.error("Failed to save location", error);
    return json({ error: "Could not save the shared location." }, 500);
  }
}
