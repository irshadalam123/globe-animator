import React, { useState, useEffect } from "react";
import { Scene2D } from "../../../scene/Scene2D";
import { ViewToggle } from "../../../shared/components/UI/ViewToggle";
import { LocationSelector } from "../../location/components/LocationSelector";
import { ControlPanel } from "../../../shared/components/UI/ControlPanel";
import { RouteLocationSelector } from "../../location/components/RouteLocationSelector";
import { GlobeScene } from "../../globe/components/GlobeScene";

export const Viewer: React.FC = () => {
  const [mode, setMode] = useState<"2d" | "3d">("3d");
  const [selectedLocation, setSelectedLocation] = useState<
    | {
        type: "country" | "coordinates";
        value: string | { lat: number; lng: number };
      }
    | undefined
  >(undefined);

  const [routeLocations, setRouteLocations] = useState<string[]>([]);
  const [isRoutePlaying, setIsRoutePlaying] = useState<boolean>(false);
  const [timelinePreset, setTimelinePreset] = useState<string>("standard");
  const [glowEnabled, setGlowEnabled] = useState<boolean>(true);

  useEffect(() => {
    setSelectedLocation({
      type: "country",
      value: "India",
    });
  }, []);

  const handleLocationSelect = (location: {
    type: "country" | "coordinates";
    value: string | { lat: number; lng: number };
  }) => {
    setSelectedLocation(location);
  };

  const handleRouteChange = (locations: string[]) => {
    setRouteLocations(locations);
  };

  const renderControlPanel = () => {
    return (
      <ControlPanel>
        <RouteLocationSelector onChange={handleRouteChange} />
        <LocationSelector
          selectedLocation={selectedLocation}
          onLocationSelect={handleLocationSelect}
        />
      </ControlPanel>
    );
  };

  return (
    <div className="w-full h-[100vh] grid grid-cols-4 gap-4">
      <div className="col-span-1">{renderControlPanel()}</div>
      <div className="relative col-span-3 h-full">
        {mode === "2d" && (
          <Scene2D
            selectedLocation={selectedLocation}
            routeLocations={routeLocations}
            isRoutePlaying={isRoutePlaying}
            timelinePreset={timelinePreset}
            glowEnabled={glowEnabled}
          />
        )}
        {mode === "3d" && (
          <GlobeScene
            routeLocations={routeLocations}
            isRoutePlaying={isRoutePlaying}
            timelinePreset={timelinePreset}
            selectedLocation={selectedLocation}
          />
        )}
        <div className="absolute top-4 right-4 z-100">
          <ViewToggle mode={mode} onChange={setMode} />
        </div>
      </div>
    </div>
  );
};
