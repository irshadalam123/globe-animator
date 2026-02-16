import * as THREE from "three";

const SEGMENTS = 256;
const DEFAULT_HEIGHT_FACTOR = 0.05;

const CreateSphericalArc = (
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  heightFactor?: number,
) => {
  const uStart = start.clone().normalize();
  const uEnd = end.clone().normalize();
  const dot = Math.max(-1, Math.min(1, uStart.dot(uEnd)));
  const angle = Math.acos(dot);
  const h = heightFactor ?? DEFAULT_HEIGHT_FACTOR;
  const points: THREE.Vector3[] = [];

  if (angle < 1e-10) {
    points.push(uStart.clone().multiplyScalar(radius));
    return points;
  }

  const sinAngle = Math.sin(angle);

  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const sinStart = Math.sin((1 - t) * angle);
    const sinEnd = Math.sin(t * angle);
    const dir = new THREE.Vector3()
      .copy(uStart)
      .multiplyScalar(sinStart / sinAngle)
      .addScaledVector(uEnd, sinEnd / sinAngle);
    dir.normalize();
    const elevatedRadius = radius * (1 + Math.sin(Math.PI * t) * h);
    points.push(dir.clone().multiplyScalar(elevatedRadius));
  }

  return points;
};

export default CreateSphericalArc;
