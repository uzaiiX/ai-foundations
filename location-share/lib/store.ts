import { Redis } from "@upstash/redis";

export type SharedLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  sharedAt: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_SECONDS = 24 * 60 * 60;

const globalStore = globalThis as unknown as {
  __locationShare?: Map<string, SharedLocation>;
};

function memory(): Map<string, SharedLocation> {
  if (!globalStore.__locationShare) {
    globalStore.__locationShare = new Map();
  }
  return globalStore.__locationShare;
}

function redisCredentials(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    return null;
  }
  return { url, token };
}

function redis(): Redis | null {
  const credentials = redisCredentials();
  if (!credentials) {
    return null;
  }
  return new Redis(credentials);
}

export function isDurable(): boolean {
  return redisCredentials() !== null || !process.env.VERCEL;
}

function isFresh(location: SharedLocation): boolean {
  const sharedAt = new Date(location.sharedAt).getTime();
  return Number.isFinite(sharedAt) && Date.now() - sharedAt < DAY_MS;
}

export async function saveLocation(id: string, location: SharedLocation): Promise<void> {
  const client = redis();
  if (client) {
    await client.set(`loc:${id}`, location, { ex: DAY_SECONDS });
    return;
  }
  memory().set(id, location);
}

export async function getLocation(id: string): Promise<SharedLocation | null> {
  const client = redis();
  if (client) {
    const location = await client.get<SharedLocation>(`loc:${id}`);
    if (!location || !isFresh(location)) {
      return null;
    }
    return location;
  }

  const location = memory().get(id);
  if (!location) {
    return null;
  }
  if (!isFresh(location)) {
    memory().delete(id);
    return null;
  }
  return location;
}
