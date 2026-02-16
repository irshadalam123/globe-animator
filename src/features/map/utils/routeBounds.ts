export function calculateRouteBounds(
  points: { lat: number; lng: number }[]
): {
  center: { lat: number; lng: number };
  zoom: number;
} {
  if (points.length === 0) {
    return {
      center: { lat: 0, lng: 0 },
      zoom: 1,
    };
  }

  let minLat = points[0].lat;
  let maxLat = points[0].lat;
  let minLng = points[0].lng;
  let maxLng = points[0].lng;

  for (const point of points) {
    minLat = Math.min(minLat, point.lat);
    maxLat = Math.max(maxLat, point.lat);
    minLng = Math.min(minLng, point.lng);
    maxLng = Math.max(maxLng, point.lng);
  }

  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;

  const latSpan = maxLat - minLat;
  const lngSpan = maxLng - minLng;

  const paddingFactor = 1.3;

  const requiredLatSpan = latSpan * paddingFactor;
  const requiredLngSpan = lngSpan * paddingFactor;

  const baseWidth = 360;
  const baseHeight = 180;

  const latZoom = baseHeight / requiredLatSpan;
  const lngZoom = baseWidth / requiredLngSpan;

  let zoom = Math.min(latZoom, lngZoom);

  zoom = Math.max(0.5, Math.min(zoom, 8));

  return {
    center: { lat: centerLat, lng: centerLng },
    zoom,
  };
}
