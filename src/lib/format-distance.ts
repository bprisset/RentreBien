export function formatDistance(distanceMetres: number): string {
  return distanceMetres >= 1000
    ? `${(distanceMetres / 1000).toFixed(1)} km`
    : `${Math.round(distanceMetres)} m`;
}
