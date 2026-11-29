export interface GeoPoint {
  lat: number;
  lng: number;
}

/**
 * Deterministic 0.01° grid snapping (BR-LOC-02).
 * Prevents averaging/trilateration attacks while keeping public points within ~800 m.
 */
export function snapToGrid(lat: number, lng: number): GeoPoint {
  const snappedLat = Number((Math.floor(lat / 0.01) * 0.01 + 0.005).toFixed(6));
  const snappedLng = Number((Math.floor(lng / 0.01) * 0.01 + 0.005).toFixed(6));
  return {
    lat: Math.max(-89.995, Math.min(89.995, snappedLat)),
    lng: Math.max(-179.995, Math.min(179.995, snappedLng)),
  };
}

export function roundDistanceKm(distanceMeters: number): number {
  const km = distanceMeters / 1000;
  if (km < 1) return Math.max(0.5, Math.round(km * 2) / 2);
  return Math.round(km * 10) / 10;
}

export function formatDistanceLabel(distanceKm?: number | null): string | null {
  if (distanceKm == null) return null;
  if (distanceKm < 1) return 'Within 1 km';
  return `About ${Math.round(distanceKm)} km away`;
}
