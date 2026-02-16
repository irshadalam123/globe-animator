import React from "react";
import * as THREE from "three";
import { Scene3D } from "./Scene3D";
import { Scene2D } from "./Scene2D";

interface SceneManagerProps {
  mode: "3d" | "2d";
  selectedLocation?: {
    type: "country" | "coordinates";
    value: string | { lat: number; lng: number };
  };
  onCameraReady?: (camera: THREE.PerspectiveCamera) => void;
  routeStart?: { type: "country"; value: string } | null;
  routeEnd?: { type: "country"; value: string } | null;
  isRoutePlaying?: boolean;
  timelinePreset?: string;
  glowEnabled?: boolean;
}

export const SceneManager: React.FC<SceneManagerProps> = ({
  mode,
  selectedLocation,
  onCameraReady,
  routeStart,
  routeEnd,
  isRoutePlaying,
  timelinePreset,
  glowEnabled,
}) => {
  return (
    <>
      {mode === "3d" && <Scene3D onCameraReady={onCameraReady} />}
      {mode === "2d" && (
        <Scene2D
          selectedLocation={selectedLocation}
          routeStart={routeStart}
          routeEnd={routeEnd}
          isRoutePlaying={isRoutePlaying}
          timelinePreset={timelinePreset}
          glowEnabled={glowEnabled}
        />
      )}
    </>
  );
};
