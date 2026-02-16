import * as THREE from "three";

/**
 * Converts geographic latitude/longitude to a position on a sphere.
 * - lat: degrees, positive north
 * - lng: degrees, positive east
 * - radius: sphere radius
 */
export function latLngToVector3(
  lat: number,
  lng: number,
  radius: number
): THREE.Vector3 {
  const latRad = (lat * Math.PI) / 180;
  const lngRad = ((-lng + 90) * Math.PI) / 180;

  const x = radius * Math.cos(latRad) * Math.cos(lngRad);
  const y = radius * Math.sin(latRad);
  const z = radius * Math.cos(latRad) * Math.sin(lngRad);

  return new THREE.Vector3(x, y, z);
}

