import { useRef } from "react";
import gsap from "gsap";
import { Vector3 } from "three";
import type { PerspectiveCamera } from "three";

interface CameraAnimationOptions {
  duration?: number;
  easing?: string;
  distanceMultiplier?: number;
}

export function useCameraToLocation(
  camera: PerspectiveCamera,
  globeRadius: number,
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const latLngToCartesian = (
    lat: number,
    lng: number,
    distance: number,
  ): Vector3 => {
    const latRad = (lat * Math.PI) / 180;
    const lngRad = (lng * Math.PI) / 180;

    const x = distance * Math.cos(latRad) * Math.cos(lngRad);
    const y = distance * Math.sin(latRad);
    const z = distance * Math.cos(latRad) * Math.sin(lngRad);

    return new Vector3(x, y, z);
  };

  const focusOnLocation = (
    lat: number,
    lng: number,
    options: CameraAnimationOptions = {},
  ) => {
    const {
      duration = 2,
      easing = "power2.inOut",
      distanceMultiplier = 2.5,
    } = options;

    const distance = globeRadius * distanceMultiplier;
    const targetPos = latLngToCartesian(lat, lng, distance);

    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    timelineRef.current = gsap.timeline();

    timelineRef.current.to(
      camera.position,
      {
        x: targetPos.x,
        y: targetPos.y,
        z: targetPos.z,
        duration,
        ease: easing,
      },
      0,
    );

    timelineRef.current.to(
      camera,
      {
        onUpdate: () => {
          camera.lookAt(0, 0, 0);
        },
        duration,
      },
      0,
    );
  };

  return focusOnLocation;
}
