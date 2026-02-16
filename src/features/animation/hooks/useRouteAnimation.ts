import { useMemo } from 'react';

interface Location {
  lat: number;
  lng: number;
}

interface RoutePoint extends Location {
  distance: number;
}

export const useRouteAnimation = (
  from: Location,
  to: Location,
  pointCount: number = 50
) => {
  const routePoints = useMemo(() => {
    const points: RoutePoint[] = [];

    // Generate interpolated points along great circle path
    for (let i = 0; i <= pointCount; i++) {
      const t = i / pointCount;
      
      // Linear interpolation (can be enhanced with great circle calculation)
      const lat = from.lat + (to.lat - from.lat) * t;
      const lng = from.lng + (to.lng - from.lng) * t;
      
      points.push({
        lat,
        lng,
        distance: t,
      });
    }

    return points;
  }, [from, to, pointCount]);

  const progress = useMemo(() => {
    return routePoints.length > 0 ? routePoints.length : 0;
  }, [routePoints]);

  return {
    routePoints,
    progress,
  };
};