import React, { useState, useEffect, useRef } from "react";
import { geoJsonData } from "../../../shared/utils/geoJsonData";
import { RoutePath2D } from "../../animation/components/RoutePath2D";
import { getCountryLatLng } from "../../location/utils/countryToLatLng";
import { calculateRouteBounds } from "../utils/routeBounds";
import { generateGreatCirclePoints } from "../../animation/utils/greatCircle";
import { TIMELINE_PRESETS } from "../../animation/presets/timelinePresets";

interface WorldMap2DProps {
  selectedCountry?: string;
  onCountrySelect?: (countryCode: string) => void;
  routeStart?: { type: "country"; value: string } | null;
  routeEnd?: { type: "country"; value: string } | null;
  isRoutePlaying?: boolean;
  timelinePreset?: string;
  glowEnabled?: boolean;
}

interface Feature {
  type: string;
  properties?: {
    name?: string;
    code?: string;
  };
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
}

interface GeoJSONData {
  type: string;
  features: Feature[];
}

export const WorldMap2D: React.FC<WorldMap2DProps> = ({
  selectedCountry,
  onCountrySelect,
  routeStart,
  routeEnd,
  isRoutePlaying,
  timelinePreset = "standard",
  glowEnabled = true,
}) => {
  const [geoData, setGeoData] = useState<GeoJSONData | null>(null);
  const [centerLat, setCenterLat] = useState<number>(0);
  const [centerLng, setCenterLng] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [shouldAnimateRoute, setShouldAnimateRoute] = useState<boolean>(false);
  const mapGroupRef = useRef<SVGGElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const routeAnimationTriggeredRef = useRef<boolean>(false);
  const cameraStateRef = useRef({ centerLat: 0, centerLng: 0, zoom: 1 });

  useEffect(() => {
    const loadGeoData = async () => {
      try {
        // const response = await fetch("/data/world.geojson");
        // const data = await response.json();
        setGeoData(geoJsonData);
      } catch (error) {
        console.error("Failed to load GeoJSON data:", error);
      }
    };

    loadGeoData();
  }, []);

  const projectPoint = (lon: number, lat: number): [number, number] => {
    const x = ((lon + 180) / 360) * 960;
    const y = ((90 - lat) / 180) * 480;
    return [x, y];
  };

  const animateCameraTo = (
    targetCenter: { lat: number; lng: number },
    targetZoom: number,
    duration: number,
  ) => {
    const startCenterLat = cameraStateRef.current.centerLat;
    const startCenterLng = cameraStateRef.current.centerLng;
    const startZoom = cameraStateRef.current.zoom;
    const startTime = performance.now();

    const easeInOut = (t: number): number => {
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    };

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeInOut(progress);

      const currentCenterLat =
        startCenterLat + (targetCenter.lat - startCenterLat) * eased;
      const currentCenterLng =
        startCenterLng + (targetCenter.lng - startCenterLng) * eased;
      const currentZoom = startZoom + (targetZoom - startZoom) * eased;

      cameraStateRef.current = {
        centerLat: currentCenterLat,
        centerLng: currentCenterLng,
        zoom: currentZoom,
      };

      setCenterLat(currentCenterLat);
      setCenterLng(currentCenterLng);
      setZoom(currentZoom);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        animationFrameRef.current = null;
      }
    };

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    animationFrameRef.current = requestAnimationFrame(animate);
  };

  const pathFromCoordinates = (coords: number[][]): string => {
    if (coords.length === 0) return "";
    const [x, y] = projectPoint(coords[0][0], coords[0][1]);
    let path = `M${x},${y}`;
    for (let i = 1; i < coords.length; i++) {
      const [px, py] = projectPoint(coords[i][0], coords[i][1]);
      path += `L${px},${py}`;
    }
    path += "Z";
    return path;
  };

  const renderGeometry = (
    geometry: Feature["geometry"],
    countryCode?: string,
  ) => {
    if (geometry.type === "Polygon") {
      const coordinates = geometry.coordinates as number[][][];
      return coordinates.map((ring, idx) => (
        <path
          key={`${countryCode}-${idx}`}
          d={pathFromCoordinates(ring)}
          fill={selectedCountry === countryCode ? "#3b82f6" : "#e5e7eb"}
          stroke="#9ca3af"
          strokeWidth="0.5"
          style={{ cursor: "pointer" }}
          onClick={() => onCountrySelect?.(countryCode || "")}
        />
      ));
    } else if (geometry.type === "MultiPolygon") {
      const coordinates = geometry.coordinates as number[][][][];
      return coordinates.map((polygon, pIdx) =>
        polygon.map((ring, rIdx) => (
          <path
            key={`${countryCode}-${pIdx}-${rIdx}`}
            d={pathFromCoordinates(ring)}
            fill={selectedCountry === countryCode ? "#3b82f6" : "#e5e7eb"}
            stroke="#9ca3af"
            strokeWidth="0.5"
            style={{ cursor: "pointer" }}
            onClick={() => onCountrySelect?.(countryCode || "")}
          />
        )),
      );
    }
    return null;
  };

  const startCoords = routeStart ? getCountryLatLng(routeStart.value) : null;
  const endCoords = routeEnd ? getCountryLatLng(routeEnd.value) : null;

  useEffect(() => {
    if (
      isRoutePlaying &&
      startCoords &&
      endCoords &&
      !routeAnimationTriggeredRef.current
    ) {
      routeAnimationTriggeredRef.current = true;
      setShouldAnimateRoute(false);

      const preset = TIMELINE_PRESETS[timelinePreset];
      const routePoints = generateGreatCirclePoints(
        startCoords,
        endCoords,
        100,
      );
      const bounds = calculateRouteBounds(routePoints);

      animateCameraTo(bounds.center, bounds.zoom, preset.cameraMoveDuration);

      setTimeout(() => {
        setShouldAnimateRoute(true);
      }, preset.cameraMoveDuration);

      const totalDuration =
        preset.cameraMoveDuration +
        preset.routeDrawDuration +
        preset.holdAfterRouteMs;

      setTimeout(() => {
        routeAnimationTriggeredRef.current = false;
        setShouldAnimateRoute(false);
      }, totalDuration);
    } else if (!isRoutePlaying) {
      routeAnimationTriggeredRef.current = false;
      setShouldAnimateRoute(false);
      setCenterLat(0);
      setCenterLng(0);
      setZoom(1);
      cameraStateRef.current = { centerLat: 0, centerLng: 0, zoom: 1 };
    }
  }, [isRoutePlaying, startCoords, endCoords]);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const [centerX, centerY] = projectPoint(centerLng, centerLat);
  const transform = `translate(${480}, ${240}) scale(${zoom}) translate(${-centerX}, ${-centerY})`;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 960 480"
      style={{ backgroundColor: "#f3f4f6", display: "block" }}
    >
      <g ref={mapGroupRef} transform={transform} style={{ transition: "none" }}>
        {geoData?.features.map((feature, idx) => (
          <g key={idx}>
            {renderGeometry(feature.geometry, feature.properties?.name)}
          </g>
        ))}
        {startCoords && endCoords && (
          <RoutePath2D
            start={startCoords}
            end={endCoords}
            animate={shouldAnimateRoute}
            routeDrawDuration={
              TIMELINE_PRESETS[timelinePreset].routeDrawDuration
            }
            glowEnabled={glowEnabled}
          />
        )}
      </g>
    </svg>
  );
};
