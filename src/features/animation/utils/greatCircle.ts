export function generateGreatCirclePoints(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  segments: number = 100
): { lat: number; lng: number }[] {
  const points: { lat: number; lng: number }[] = [];

  const startLatRad = (start.lat * Math.PI) / 180;
  const startLngRad = (start.lng * Math.PI) / 180;
  const endLatRad = (end.lat * Math.PI) / 180;
  const endLngRad = (end.lng * Math.PI) / 180;

  const dLng = endLngRad - startLngRad;

  const a =
    Math.sin(startLatRad) * Math.sin(endLatRad) +
    Math.cos(startLatRad) *
      Math.cos(endLatRad) *
      Math.cos(dLng);

  const angularDistance = Math.acos(Math.max(-1, Math.min(1, a)));

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;

    if (angularDistance < 1e-6) {
      points.push({ lat: start.lat, lng: start.lng });
      continue;
    }

    const A = Math.sin((1 - t) * angularDistance) / Math.sin(angularDistance);
    const B = Math.sin(t * angularDistance) / Math.sin(angularDistance);

    const x =
      A * Math.cos(startLatRad) * Math.cos(startLngRad) +
      B * Math.cos(endLatRad) * Math.cos(endLngRad);
    const y =
      A * Math.cos(startLatRad) * Math.sin(startLngRad) +
      B * Math.cos(endLatRad) * Math.sin(endLngRad);
    const z = A * Math.sin(startLatRad) + B * Math.sin(endLatRad);

    const lat = Math.atan2(z, Math.sqrt(x * x + y * y));
    const lng = Math.atan2(y, x);

    points.push({
      lat: (lat * 180) / Math.PI,
      lng: (lng * 180) / Math.PI,
    });
  }

  return points;
}
