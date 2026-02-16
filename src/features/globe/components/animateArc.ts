import { dispose } from "@react-three/fiber";
import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";

const DEFAULT_DURATION = 10;
const DEFAULT_COLOR = 0x4285f4;
const DEFAULT_LINE_WIDTH = 8;
const DEFAULT_CAMERA_OFFSET = 0.4;
const CAMERA_LERP = 0.08;
const CAMERA_UP_OFFSET = 0.15;

// --- Airplane Icon (SVG) ---
const airplaneSvg = `
<svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
  <path d="M21 16V14L13 9V3.5C13 2.67 12.33 2 11.5 2S10 2.67 10 3.5V9L2 14V16L10 13.5V19L8 20.5V22L11.5 21L15 22V20.5L13 19V13.5L21 16Z"/>
</svg>
`;

export const animateArc = (
  arcPoints: THREE.Vector3[],
  parent: THREE.Object3D,
  camera: THREE.PerspectiveCamera,
  options?: {
    duration?: number;
    color?: string;
    lineWidth?: number;
    followCamera?: boolean;
    cameraOffset?: number;
  },
) => {
  const duration = options?.duration ?? DEFAULT_DURATION;
  const color = options?.color ?? DEFAULT_COLOR;
  const followCamera = options?.followCamera ?? false;
  const cameraOffset = options?.cameraOffset ?? DEFAULT_CAMERA_OFFSET;
  const lineWidth = options?.lineWidth ?? DEFAULT_LINE_WIDTH;
  const numPoints = arcPoints.length;
  const positions = new Float32Array(numPoints * 3);
  for (let i = 0; i < numPoints; i++) {
    positions[i * 3] = arcPoints[i].x;
    positions[i * 3 + 1] = arcPoints[i].y;
    positions[i * 3 + 2] = arcPoints[i].z;
  }

  // const geometry = new THREE.BufferGeometry();
  // geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  // geometry.setDrawRange(0, 0);

  // const material = new THREE.LineBasicMaterial({
  //   color,
  //   transparent: true,
  //   opacity: 0.85,
  //   linewidth: lineWidth,
  // });

  // const line = new THREE.Line(geometry, material);
  // parent.add(line);

  const geometry = new LineGeometry();
  geometry.setPositions(positions);
  // line2 uses instanceCount to control drawing range
  // initialize with 0, but computeLineDistances needs some points
  // geometry.instanceCount = 0;

  const material = new LineMaterial({
    color,
    linewidth: lineWidth,
    transparent: true,
    opacity: 0.95,
    depthTest: true,
    depthWrite: false, // Avoid z-fighting with self and globe
  });

  // Accurate resolution set
  const updateResolution = () => {
    // If parent is in a scene with a renderer, use actual size
    material.resolution.set(window.innerWidth, window.innerHeight);
  };
  updateResolution();

  const line = new Line2(geometry, material);
  line.renderOrder = 999;
  line.computeLineDistances();
  // Line2 uses instanceCount for drawing range: geometry.setDrawRange doesn't work for fat lines
  (line.geometry as any).instanceCount = 0;
  line.frustumCulled = false;

  parent.add(line);

  window.addEventListener("resize", updateResolution);

  const airplaneBlob = new Blob([airplaneSvg], { type: "image/svg+xml" });
  const airplaneUrl = URL.createObjectURL(airplaneBlob);
  const airplaneTexture = new THREE.TextureLoader().load(airplaneUrl, () => {
    URL.revokeObjectURL(airplaneUrl); // Clean up
  });

  const airplaneGeometry = new THREE.PlaneGeometry(0.12, 0.12);
  const airplaneMaterial = new THREE.MeshBasicMaterial({
    map: airplaneTexture,
    transparent: true,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
  });
  const airplane = new THREE.Mesh(airplaneGeometry, airplaneMaterial);
  airplane.renderOrder = 1000; // Always on top of line
  airplane.visible = false;
  parent.add(airplane);

  let rafId: number;
  const startTime = performance.now();
  const initialCameraPosition = camera.position.clone();
  const initialCameraQuaternion = camera.quaternion.clone();

  const moveAirplane = (position: THREE.Vector3, direction: THREE.Vector3) => {
    // If direction is zero-length (NaN), it will flicker
    if (direction.lengthSq() < 0.0001) return;

    airplane.position.copy(position);

    const lookAtMatrix = new THREE.Matrix4();
    const up = position.clone().normalize();
    lookAtMatrix.lookAt(new THREE.Vector3(0, 0, 0), direction, up);
    airplane.quaternion.setFromRotationMatrix(lookAtMatrix);
    airplane.rotateX(-Math.PI / 2);
    airplane.visible = true;
  };

  const tick = () => {
    const elapsed = performance.now() - startTime;
    const progress = Math.min(1, elapsed / duration);

    // Line2 draw range is handled by instanceCount
    const visibleSegments = Math.max(0, Math.floor(progress * (numPoints - 1)));
    (line.geometry as any).instanceCount = visibleSegments;

    if (visibleSegments >= 0) {
      const idx = Math.min(visibleSegments, numPoints - 1);
      const currentPoint = arcPoints[idx];
      const nextIdx = Math.min(idx + 1, numPoints - 1);
      const nextPoint = arcPoints[nextIdx];

      let direction = new THREE.Vector3();
      if (idx < numPoints - 1) {
        direction.subVectors(nextPoint, currentPoint).normalize();
      } else if (idx > 0) {
        const prevPoint = arcPoints[idx - 1];
        direction.subVectors(currentPoint, prevPoint).normalize();
      }

      if (direction.lengthSq() > 0) {
        moveAirplane(currentPoint, direction);
      }

      if (followCamera && progress < 1) {
        const targetCameraPosition = new THREE.Vector3();
        const behind = direction.clone().multiplyScalar(-cameraOffset);
        const up = currentPoint.clone().normalize();
        targetCameraPosition
          .copy(currentPoint)
          .add(behind)
          .addScaledVector(up, CAMERA_UP_OFFSET);
        camera.position.lerp(targetCameraPosition, CAMERA_LERP);
        camera.lookAt(currentPoint);
      }
    }

    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      airplane.visible = false;
      // Ensure line is fully visible at end
      (line.geometry as any).instanceCount = numPoints;
    }
  };

  rafId = requestAnimationFrame(tick);

  const dispose = () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", updateResolution);
    if (followCamera) {
      camera.position.copy(initialCameraPosition);
      camera.quaternion.copy(initialCameraQuaternion);
    }
    parent.remove(line);
    parent.remove(airplane);
    geometry.dispose();
    material.dispose();
    airplaneGeometry.dispose();
    airplaneMaterial.dispose();
    airplaneTexture.dispose();
  };

  const stopAndKeep = () => {
    cancelAnimationFrame(rafId);
    rafId = 0;
    (line.geometry as any).instanceCount = numPoints;
    airplane.visible = false;

    if (followCamera) {
      camera.position.copy(initialCameraPosition);
      camera.quaternion.copy(initialCameraQuaternion);
    }
  };
  return { line, dispose, stopAndKeep };
};
