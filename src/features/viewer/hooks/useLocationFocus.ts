import { useCallback } from 'react';
import * as THREE from 'three';
import { useCameraToLocation } from '../../animation/hooks/useCameraToLocation';

export const useLocationFocus = (camera: THREE.PerspectiveCamera | null, globeRadius: number) => {
  const animateToLocation = camera ? useCameraToLocation(camera, globeRadius) : null;

  const focusLocation = useCallback(
    (location: {
      type: 'country' | 'coordinates';
      value: string | { lat: number; lng: number };
    }) => {
      if (!camera || !animateToLocation) return;

      if (location.type === 'coordinates' && typeof location.value === 'object') {
        const { lat, lng } = location.value;
        animateToLocation(lat, lng);
      } else if (location.type === 'country' && typeof location.value === 'string') {
        // Animate to default location for countries
        animateToLocation(0, 0);
      }
    },
    [camera, animateToLocation]
  );

  return { focusLocation };
};