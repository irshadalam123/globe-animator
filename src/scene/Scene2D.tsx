import React from "react";
import { WorldMap2D } from "../features/map/components/WorldMap2D";

interface Scene2DProps {
  selectedLocation?: {
    type: "country" | "coordinates";
    value: string | { lat: number; lng: number };
  };
  routeLocations?: string[];
  isRoutePlaying?: boolean;
  timelinePreset?: string;
  glowEnabled?: boolean;
}

export const Scene2D: React.FC<Scene2DProps> = ({
  selectedLocation,
  routeLocations = [],
  isRoutePlaying,
  timelinePreset,
  glowEnabled,
}) => {
  return (
    <div id="export-capture-area" style={{ width: "100%", height: "100%" }}>
      <WorldMap2D
        selectedCountry={selectedLocation?.value as string}
        routeStart={{ type: "country", value: routeLocations[0] }}
        routeEnd={{ type: "country", value: routeLocations[1] }}
        isRoutePlaying={isRoutePlaying}
        timelinePreset={timelinePreset}
        glowEnabled={glowEnabled}
      />
    </div>
  );
};
