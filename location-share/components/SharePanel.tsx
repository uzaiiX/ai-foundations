"use client";

import { useState } from "react";
import { formatAccuracy, formatCoord, formatWhen, mapLinks, osmEmbed } from "@/lib/format";

export type SharedLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  sharedAt: string;
};

type ShareStatus = "idle" | "requesting" | "saving" | "sent" | "denied" | "failed";

async function readPosition(highAccuracy: boolean): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: highAccuracy,
      timeout: highAccuracy ? 12000 : 15000,
      maximumAge: 0,
    });
  });
}

export function SharePanel({ id }: { id: string }) {
  const [status, setStatus] = useState<ShareStatus>("idle");
  const [location, setLocation] = useState<SharedLocation | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function share() {
    if (!navigator.geolocation) {
      setStatus("failed");
      setMessage("This browser cannot share a device location.");
      return;
    }

    setStatus("requesting");
    setMessage(null);

    let position: GeolocationPosition;
    try {
      position = await readPosition(true);
    } catch (error) {
      const code = error instanceof GeolocationPositionError ? error.code : 0;
      if (code === GeolocationPositionError.PERMISSION_DENIED) {
        setStatus("denied");
        setMessage("You declined. Nothing was sent.");
        return;
      }
      if (code === GeolocationPositionError.TIMEOUT) {
        try {
          position = await readPosition(false);
        } catch (retryError) {
          const retryCode =
            retryError instanceof GeolocationPositionError ? retryError.code : 0;
          if (retryCode === GeolocationPositionError.PERMISSION_DENIED) {
            setStatus("denied");
            setMessage("You declined. Nothing was sent.");
            return;
          }
          setStatus("failed");
          setMessage("Your location could not be found. Try again outdoors, or check that location is on.");
          return;
        }
      } else {
        setStatus("failed");
        setMessage("Your location could not be found. Try again outdoors, or check that location is on.");
        return;
      }
    }

    const payload = {
      id,
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };

    setStatus("saving");
    try {
      const response = await fetch("/api/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { location?: SharedLocation; error?: string };
      if (!response.ok || !data.location) {
        throw new Error(data.error || "Could not save the location.");
      }
      setLocation(data.location);
      setStatus("sent");
      setMessage("Sent. The person who gave you this link can see it now. This was a one-time share.");
    } catch {
      setLocation({
        latitude: payload.latitude,
        longitude: payload.longitude,
        accuracy: Number.isFinite(payload.accuracy) ? Math.round(payload.accuracy) : null,
        sharedAt: new Date().toISOString(),
      });
      setStatus("failed");
      setMessage("The site could not deliver this location. Copy the coordinates below and send them yourself.");
    }
  }

  const maps = location ? mapLinks(location.latitude, location.longitude) : null;

  return (
    <main className="wrap">
      <p className="eyebrow">One-time share</p>
      <h1>Share your location</h1>
      <p className="lede">
        Someone sent you this link. Nothing is sent unless you tap the button and then tap Allow in
        the browser prompt. This sends your location once. It does not keep tracking you.
      </p>

      <section className="card stack">
        {status === "sent" && message ? <div className="banner good">{message}</div> : null}
        {status === "denied" && message ? <div className="banner bad">{message}</div> : null}
        {status === "failed" && message ? <div className="banner bad">{message}</div> : null}

        {status !== "sent" ? (
          <button className="button" type="button" onClick={share} disabled={status === "requesting" || status === "saving"}>
            {status === "requesting"
              ? "Waiting for permission…"
              : status === "saving"
                ? "Sending…"
                : "Share my location"}
          </button>
        ) : null}

        {location ? (
          <>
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
            <iframe
              className="map"
              title="Map of the shared location"
              src={osmEmbed(location.latitude, location.longitude)}
            />
            {maps ? (
              <div className="actions">
                <a className="ghost" href={maps.google} target="_blank" rel="noreferrer">
                  Open in Google Maps
                </a>
              </div>
            ) : null}
          </>
        ) : (
          <p className="status">If you tap Don’t Allow, this page receives nothing.</p>
        )}
      </section>
    </main>
  );
}
