"use client";

import { useEffect, useState } from "react";
import { formatAccuracy, formatCoord, formatWhen, mapLinks, osmEmbed } from "@/lib/format";
import type { SharedLocation } from "@/components/SharePanel";

export function WatchPanel({ id }: { id: string }) {
  const [location, setLocation] = useState<SharedLocation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/location?id=${id}`, { cache: "no-store" });
        const data = (await response.json()) as { location?: SharedLocation | null; error?: string };
        if (!response.ok) {
          throw new Error(data.error || "Could not check for a location.");
        }
        if (cancelled) {
          return;
        }
        setLocation(data.location ?? null);
        setSeen(true);
        setError(null);
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Could not check for a location.");
        }
      }
    }

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 4000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [id]);

  if (error) {
    return <div className="banner bad">{error}</div>;
  }

  if (!seen) {
    return <p className="status">Checking…</p>;
  }

  if (!location) {
    return (
      <div className="waiting">
        <span className="pulse" aria-hidden="true" />
        <p className="status">Waiting for them to open the link and tap Allow.</p>
      </div>
    );
  }

  const maps = mapLinks(location.latitude, location.longitude);

  return (
    <div>
      <div className="banner good">Location received. This page checks again every few seconds.</div>
      <div className="meta">
        <div>
          <span>Latitude</span>
          <strong>{formatCoord(location.latitude)}</strong>
        </div>
        <div>
          <span>Longitude</span>
          <strong>{formatCoord(location.longitude)}</strong>
        </div>
      </div>
      <p className="status">
        {formatAccuracy(location.accuracy)} · {formatWhen(location.sharedAt)}
      </p>
      <iframe className="map" title="Map of the shared location" src={osmEmbed(location.latitude, location.longitude)} />
      <div className="actions">
        <a className="ghost" href={maps.google} target="_blank" rel="noreferrer">
          Open in Google Maps
        </a>
        <a className="ghost" href={maps.osm} target="_blank" rel="noreferrer">
          Open in OpenStreetMap
        </a>
      </div>
    </div>
  );
}
