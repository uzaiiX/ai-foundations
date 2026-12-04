export function formatCoord(value: number): string {
  return value.toFixed(6);
}

export function formatAccuracy(meters: number | null): string {
  if (meters == null || !Number.isFinite(meters)) {
    return "Accuracy not reported";
  }
  if (meters < 1000) {
    return `Within about ${Math.round(meters)} meters`;
  }
  return `Within about ${(meters / 1000).toFixed(1)} km`;
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function mapLinks(latitude: number, longitude: number) {
  const q = `${latitude},${longitude}`;
  return {
    google: `https://www.google.com/maps?q=${q}`,
    osm: `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`,
  };
}

export function osmEmbed(latitude: number, longitude: number): string {
  const pad = 0.01;
  const bbox = [
    longitude - pad,
    latitude - pad,
    longitude + pad,
    latitude + pad,
  ].join(",");
  const params = new URLSearchParams({
    bbox,
    layer: "mapnik",
    marker: `${latitude},${longitude}`,
  });
  return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
}
