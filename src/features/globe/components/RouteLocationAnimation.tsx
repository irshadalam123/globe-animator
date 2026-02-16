import { useImperativeHandle, forwardRef, useRef, useEffect } from "react";
import * as THREE from "three";
import CreateSphericalArc from "./CreateSphericalArc";
import { animateArc } from "./animateArc";
import { Line2 } from "three/examples/jsm/lines/Line2.js";

// Cinematic camera state machine phase
export type CameraPhase =
  | "IDLE"
  | "ZOOM_IN_START"
  | "ZOOM_OUT_FOLLOW"
  | "FOLLOW_ARC"
  | "ZOOM_IN_END"
  | "TRANSITION";

export interface CameraArcState {
  phase: CameraPhase;
  phaseStartTime: number;
  arcStart: THREE.Vector3;
  arcEnd: THREE.Vector3;
  arcPoints: THREE.Vector3[];
  arcDurationMs: number;
  arcAnimationStartTime: number;
  targetPosition: THREE.Vector3;
  targetLookAt: THREE.Vector3;
}

export const DEFAULT_CAMERA_ARC_CONFIG = {
  zoomInStartDuration: 0.5,
  zoomOutFollowDuration: 0.35,
  zoomInEndDuration: 0.5,
  zoomInDistance: 0.4,
  followDistance: 0.8,
  transitionDuration: 1.0,
};

const ARC_DURATION_MS = 2000;

interface RouteLocationAnimationProps {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  worldGroup: THREE.Group;
  lineGroup: THREE.Group;
  pinGroup: THREE.Group;
  globeRadius: number;
  routeLocations: string[];
  pinTexture: THREE.Texture | null;
  getCountryCentroid: (countryName: string) => [number, number] | null;
  latlngToPosition: (lat: number, lng: number, radius: number) => THREE.Vector3;
}

export interface RouteLocationAnimationRef {
  update: (now: number, deltaSec: number, cameraTarget: THREE.Vector3) => void;
  updateCountryPins: (locations: string[]) => void;
}

const RouteLocationAnimation = forwardRef<
  RouteLocationAnimationRef,
  RouteLocationAnimationProps
>((props, ref) => {
  const {
    scene,
    camera,
    worldGroup,
    lineGroup,
    pinGroup,
    globeRadius,
    routeLocations,
    pinTexture,
    getCountryCentroid,
    latlngToPosition,
  } = props;

  const cameraArcStateRef = useRef<CameraArcState | null>(null);
  const activeAnimatedArcRef = useRef<{
    dispose: () => void;
    stopAndKeep: () => void;
  } | null>(null);
  const completedArcsRef = useRef<{ dispose: () => void }[]>([]);
  const animationQueueRef = useRef<THREE.Vector3[][]>([]);
  const sequenceTimeoutIdRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const pendingArcRef = useRef<{ arcPoints: THREE.Vector3[] } | null>(null);
  const pinsRef = useRef<THREE.Sprite[]>([]);
  const arcLinesRef = useRef<Line2[]>([]);
  const pinWorldPosition = useRef(new THREE.Vector3()).current;

  useEffect(() => {
    return () => {
      if (sequenceTimeoutIdRef.current !== null) {
        clearTimeout(sequenceTimeoutIdRef.current);
      }
      if (activeAnimatedArcRef.current) {
        activeAnimatedArcRef.current.dispose();
      }
      completedArcsRef.current.forEach((a) => a.dispose());
      clearArcLines();
    };
  }, []);

  const startCameraArcAnimation = (
    arcStart: THREE.Vector3,
    arcEnd: THREE.Vector3,
    arcPoints: THREE.Vector3[],
    arcDurationMs: number,
  ) => {
    cameraArcStateRef.current = {
      phase: "ZOOM_IN_START",
      phaseStartTime: performance.now(),
      arcStart: arcStart.clone(),
      arcEnd: arcEnd.clone(),
      arcPoints: arcPoints.map((p) => p.clone()),
      arcDurationMs,
      arcAnimationStartTime: 0,
      targetPosition: new THREE.Vector3(),
      targetLookAt: new THREE.Vector3(),
    };
  };

  const clearArcLines = () => {
    arcLinesRef.current.forEach((line) => {
      lineGroup.remove(line);
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    });
    arcLinesRef.current.length = 0;
  };

  const updateConnectionLines = (countryPositions: THREE.Vector3[]) => {
    clearArcLines();
    if (countryPositions.length < 2) return;
  };

  const playArcSequence = (points: THREE.Vector3[]) => {
    if (points.length < 2) return;

    completedArcsRef.current.forEach((a) => a.dispose());
    completedArcsRef.current.length = 0;

    if (activeAnimatedArcRef.current) {
      activeAnimatedArcRef.current.dispose();
      activeAnimatedArcRef.current = null;
    }

    cameraArcStateRef.current = null;

    if (sequenceTimeoutIdRef.current != null) {
      clearTimeout(sequenceTimeoutIdRef.current);
      sequenceTimeoutIdRef.current = null;
    }

    pendingArcRef.current = null;
    animationQueueRef.current = [];
    for (let i = 0; i < points.length - 1; i++) {
      const arcPoints = CreateSphericalArc(
        points[i],
        points[i + 1],
        globeRadius,
      );
      if (arcPoints.length >= 2) animationQueueRef.current.push(arcPoints);
    }
    if (animationQueueRef.current.length === 0) return;

    let index = 0;

    const playNext = () => {
      if (index >= animationQueueRef.current.length) {
        sequenceTimeoutIdRef.current = null;
        return;
      }
      if (activeAnimatedArcRef.current) {
        activeAnimatedArcRef.current.stopAndKeep();
        completedArcsRef.current.push({
          dispose: activeAnimatedArcRef.current.dispose,
        });
        activeAnimatedArcRef.current = null;
      }
      const arcPoints = animationQueueRef.current[index];
      startCameraArcAnimation(
        arcPoints[0],
        arcPoints[arcPoints.length - 1],
        arcPoints,
        ARC_DURATION_MS,
      );
      pendingArcRef.current = { arcPoints };
      index++;
      const cameraLeadTimeMs =
        (DEFAULT_CAMERA_ARC_CONFIG.zoomInStartDuration +
          DEFAULT_CAMERA_ARC_CONFIG.zoomOutFollowDuration) *
        1000;
      sequenceTimeoutIdRef.current = setTimeout(
        playNext,
        cameraLeadTimeMs + ARC_DURATION_MS,
      );
    };

    playNext();
  };

  const updateCountryPins = (countries: string[]) => {
    pinsRef.current.forEach((pin) => {
      pinGroup.remove(pin);
      pin.material.dispose();
    });

    pinsRef.current.length = 0;

    if (!pinTexture || countries.length === 0) {
      updateConnectionLines([]);
      return;
    }

    const positions: THREE.Vector3[] = [];

    for (const country of countries) {
      const coords = getCountryCentroid(country);
      if (!coords) continue;

      const [lng, lat] = coords;
      const position = latlngToPosition(lat, lng, globeRadius * 1.01);
      positions.push(position);

      const spriteMaterial = new THREE.SpriteMaterial({
        map: pinTexture,
        transparent: true,
        depthTest: true,
        depthWrite: false,
      });

      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.position.copy(position);
      sprite.scale.set(0.15, 0.15, 1);

      pinsRef.current.push(sprite);
      pinGroup.add(sprite);
    }

    updateConnectionLines(positions);
    playArcSequence(positions);
  };

  const updateCameraArcPhase = (
    state: CameraArcState,
    now: number,
    arcProgress: number,
    config = DEFAULT_CAMERA_ARC_CONFIG,
  ) => {
    const elapsed = (now - state.phaseStartTime) / 1000;

    if (state.phase === "ZOOM_IN_START") {
      if (elapsed >= config.zoomInStartDuration) {
        state.phase = "ZOOM_OUT_FOLLOW";
        state.phaseStartTime = now;
      }
    } else if (state.phase === "ZOOM_OUT_FOLLOW") {
      if (elapsed >= config.zoomOutFollowDuration) {
        state.phase = "FOLLOW_ARC";
        state.phaseStartTime = now;
      }
    } else if (state.phase === "FOLLOW_ARC") {
      if (arcProgress >= 1) {
        state.phase = "ZOOM_IN_END";
        state.phaseStartTime = now;
      }
    } else if (state.phase === "ZOOM_IN_END") {
      if (elapsed >= config.zoomInEndDuration) {
        state.phase = "IDLE";
      }
    }
  };

  const animateCameraAlongArc = (
    state: CameraArcState,
    camera: THREE.PerspectiveCamera,
    target: THREE.Vector3,
    delta: number,
    arcProgress: number,
    globeRadius: number,
    config = DEFAULT_CAMERA_ARC_CONFIG,
    objectWithArc?: THREE.Object3D,
  ) => {
    const toWorld = (v: THREE.Vector3) => {
      if (objectWithArc) {
        return v.clone().applyMatrix4(objectWithArc.matrixWorld);
      }
      return v.clone();
    };

    const startWorld = toWorld(state.arcStart);
    const endWorld = toWorld(state.arcEnd);

    if (state.phase === "ZOOM_IN_START") {
      const t = Math.min(
        1,
        (performance.now() - state.phaseStartTime) /
          (config.zoomInStartDuration * 1000),
      );
      const zoomPos = startWorld
        .clone()
        .normalize()
        .multiplyScalar(globeRadius + config.zoomInDistance);
      camera.position.lerp(zoomPos, 0.1);
      target.lerp(startWorld, 0.1);
    } else if (
      state.phase === "ZOOM_OUT_FOLLOW" ||
      state.phase === "FOLLOW_ARC"
    ) {
      const followPos = toWorld(
        state.arcPoints[
          Math.floor(arcProgress * (state.arcPoints.length - 1))
        ] || state.arcStart,
      )
        .normalize()
        .multiplyScalar(globeRadius + config.followDistance);
      camera.position.lerp(followPos, 0.1);
      target.lerp(
        toWorld(
          state.arcPoints[
            Math.floor(arcProgress * (state.arcPoints.length - 1))
          ] || state.arcStart,
        ),
        0.1,
      );
    } else if (state.phase === "ZOOM_IN_END") {
      const zoomPos = endWorld
        .clone()
        .normalize()
        .multiplyScalar(globeRadius + config.zoomInDistance);
      camera.position.lerp(zoomPos, 0.1);
      target.lerp(endWorld, 0.1);
    }
  };

  useImperativeHandle(ref, () => ({
    updateCountryPins,
    update: (now: number, deltaSec: number, cameraTarget: THREE.Vector3) => {
      if (cameraArcStateRef.current !== null) {
        const arcProgress = Math.min(
          1,
          (now - cameraArcStateRef.current.arcAnimationStartTime) /
            cameraArcStateRef.current.arcDurationMs,
        );

        updateCameraArcPhase(cameraArcStateRef.current, now, arcProgress);

        if (
          cameraArcStateRef.current.phase === "FOLLOW_ARC" &&
          pendingArcRef.current !== null
        ) {
          activeAnimatedArcRef.current = animateArc(
            pendingArcRef.current.arcPoints,
            lineGroup,
            camera,
            {
              duration: ARC_DURATION_MS,
            },
          );
          cameraArcStateRef.current.arcAnimationStartTime = now;
          pendingArcRef.current = null;
        }

        animateCameraAlongArc(
          cameraArcStateRef.current,
          camera,
          cameraTarget,
          deltaSec,
          arcProgress,
          globeRadius,
          DEFAULT_CAMERA_ARC_CONFIG,
          worldGroup,
        );
        camera.lookAt(cameraTarget);

        if (cameraArcStateRef.current.phase === "IDLE") {
          cameraArcStateRef.current = null;
        }
      }

      for (const pin of pinsRef.current) {
        pin.getWorldPosition(pinWorldPosition);
        pin.visible = pinWorldPosition.dot(camera.position) > 0;
      }
    },
  }));

  return null;
});

export default RouteLocationAnimation;
