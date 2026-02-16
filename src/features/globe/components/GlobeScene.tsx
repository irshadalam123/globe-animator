import gsap from "gsap";
import React, {
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useImperativeHandle,
} from "react";
import * as THREE from "three";
import earthImage from "../../../assets/models/earth/textures/earth-11048.jpg";
import { buildSvgFromGeoJson } from "../utils/index";
import { geoJsonData } from "../../../shared/utils/geoJsonData";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import CreateSphericalArc from "./CreateSphericalArc";
import { animateArc } from "./animateArc";
import createAnimatedSVGTexture from "../../animation/components/AnimatedSvgTexture";
import animatedSVG from "../../../assets/svg/red-circle-animated";

interface GlobeSceneProps {
  routeLocations?: string[];
  isRoutePlaying?: boolean;
  globeRadius?: number;
  timelinePreset?: string;
  selectedLocation?:
    | {
        type: "country" | "coordinates";
        value: string | { lat: number; lng: number };
      }
    | undefined;
}

export interface GlobeSceneRef {
  updateCountryPins: (locations: string[]) => void;
  getCanvas: () => HTMLCanvasElement | null;
}

// const EARTH_RADIUS = 1;

const calculateCentroid = (coordinates: [number, number][]) => {
  let sumLon = 0;
  let sumLat = 0;
  let count = 0;

  for (const [lon, lat] of coordinates) {
    sumLat += lat;
    sumLon += lon;
    count++;
  }

  return [sumLon / count, sumLat / count];
};

const getCountryCentroid = (countryName: string) => {
  const data = geoJsonData;

  for (const feature of data.features) {
    if (feature.properties.name === countryName) {
      const geometry = feature.geometry;

      if (geometry.type === "Polygon") {
        return calculateCentroid(geometry.coordinates[0] as [number, number][]);
      } else if (geometry.type === "MultiPolygon") {
        let totalLon = 0;
        let totalLat = 0;
        let totalCount = 0;
        for (const polygon of geometry.coordinates) {
          const centroid = calculateCentroid(polygon[0] as [number, number][]);
          totalLon += centroid[0];
          totalLat += centroid[1];
          totalCount++;
        }
        return [totalLon / totalCount, totalLat / totalCount];
      }
    }
  }

  return null;
};

/**
 * convert longitude and latitude to vector3 on a sphere
 * uses the same convention as the globe: latitude -90..90, longitude -180..180.
 * result is in local globe space (globe is unit sphere at origin, no rotation)
 */

const latLngToVector3 = (lat: number, lng: number, radius: number) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
};

const latlngToPosition = (lat: number, lng: number, radius: number) => {
  return latLngToVector3(lat, lng, radius);
};

//  -- cinamtic camera state machine phase ---
type CameraPhase =
  | "ZOOM_IN_START" // smooth zoom in to the start location
  | "ZOOM_OUT_FOLLOW" // zoom out slightly when arc start forming
  | "FOLLOW_ARC" // follow arc midpoint while arc is animating
  | "ZOOM_IN_END" // smooth zoom in to the end location
  | "IDLE"; // no camera animation

interface CameraArcState {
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

//  default timing and distance for cinematic camera (in seconds or world units)

const DEFAULT_CAMERA_ARC_CONFIG = {
  zoomInStartDuration: 0.5,
  zoomOutFollowDuration: 0.35,
  zoomInEndDuration: 0.5,
  zoomInDistance: 0.4,
  followDistance: 0.8,
  // lerp factor per second for smooth motion (hiegher = snappier)
  positionLerpSpeed: 4,
  targetLerpSpeed: 5,
};

/**
 * animates the camera along an arc using a small state machine
 * only updates camera position and the given target (look-at point); call camera.lookAt(target) each frame
 * uses frame-based lerp with delta for smooth motion.
 * @param objectWithArc - if provided (e.g. globe), arc points are transformed to world space so camera follows when the object rotates.
 */

const animateCameraAlongArc = (
  state: CameraArcState,
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  delta: number,
  arcProgress: number,
  globeRadius: number,
  config: typeof DEFAULT_CAMERA_ARC_CONFIG = DEFAULT_CAMERA_ARC_CONFIG,
  objectWithArc?: THREE.Object3D,
) => {
  if (state.phase === "IDLE") return;

  const origin = new THREE.Vector3(0, 0, 0);
  const lerpPos = Math.min(1, delta * config.positionLerpSpeed);
  const lerpTarget = Math.min(1, delta * config.targetLerpSpeed);

  const toWorld = (v: THREE.Vector3) =>
    objectWithArc
      ? v.clone().applyMatrix4(objectWithArc.matrixWorld)
      : v.clone();

  const arcStartW = toWorld(state.arcStart);
  const arcEndW = toWorld(state.arcEnd);

  switch (state.phase) {
    // --- ZOOM_IN_START: smoothly zoom in to the arc start location ---
    case "ZOOM_IN_START": {
      const dirFromCenter = arcStartW.clone().sub(origin).normalize();
      state.targetPosition
        .copy(dirFromCenter)
        .multiplyScalar(globeRadius + config.zoomInDistance);
      state.targetLookAt.copy(arcStartW);
      camera.position.lerp(state.targetPosition, lerpPos);
      target.lerp(state.targetLookAt, lerpTarget);
      break;
    }
    // --- ZOOM_OUT_FOLLOW: zoom out slightly when arc start forming ---
    case "ZOOM_OUT_FOLLOW": {
      const dirFromCenter = arcStartW.clone().sub(origin).normalize();
      state.targetPosition
        .copy(dirFromCenter)
        .multiplyScalar(globeRadius + config.followDistance);
      state.targetLookAt.copy(arcStartW);
      camera.position.lerp(state.targetPosition, lerpPos);
      target.lerp(state.targetLookAt, lerpTarget);
      break;
    }
    // --- FOLLOW_ARC: follow arc midpoint using interpolation ---
    // current arc head is derived from arcProgress; camera follows behind it
    case "FOLLOW_ARC": {
      const n = state.arcPoints.length;
      const idx = Math.min(Math.floor(arcProgress * n), n - 1);
      const midpoint = toWorld(state.arcPoints[idx]);
      const dirFromCenter = midpoint.clone().sub(origin).normalize();
      state.targetPosition
        .copy(dirFromCenter)
        .multiplyScalar(globeRadius + config.followDistance);
      state.targetLookAt.copy(midpoint);
      camera.position.lerp(state.targetPosition, lerpPos);
      target.lerp(state.targetLookAt, lerpTarget);
      break;
    }
    // --- ZOOM_IN_END: smoothly zoom in to the arc end location ---
    case "ZOOM_IN_END": {
      const dirFromCenter = arcEndW.clone().sub(origin).normalize();
      state.targetPosition
        .copy(dirFromCenter)
        .multiplyScalar(globeRadius + config.zoomInDistance);
      state.targetLookAt.copy(arcEndW);
      camera.position.lerp(state.targetPosition, lerpPos);
      target.lerp(state.targetLookAt, lerpTarget);
      break;
    }
  }
};

/**
 * advances the camera arc state machine based on elapsed time and arc progress.
 * call this each frame before animateCameraAlongArc to transition phase
 */

const updateCameraArcPhase = (
  state: CameraArcState,
  now: number,
  arcProgress: number,
  config: typeof DEFAULT_CAMERA_ARC_CONFIG = DEFAULT_CAMERA_ARC_CONFIG,
) => {
  const phaseElapsed = (now - state.phaseStartTime) / 1000;

  switch (state.phase) {
    case "ZOOM_IN_START":
      if (phaseElapsed >= config.zoomInStartDuration) {
        state.phase = "ZOOM_OUT_FOLLOW";
        state.phaseStartTime = now;
      }
      break;
    case "ZOOM_OUT_FOLLOW":
      if (phaseElapsed >= config.zoomOutFollowDuration) {
        state.phase = "FOLLOW_ARC";
        state.phaseStartTime = now;
      }
      break;
    case "FOLLOW_ARC":
      if (arcProgress >= 1) {
        state.phase = "ZOOM_IN_END";
        state.phaseStartTime = now;
      }
      break;
    case "ZOOM_IN_END":
      if (phaseElapsed >= config.zoomInEndDuration) {
        state.phase = "IDLE";
      }
      break;
    case "IDLE":
      break;
  }
};

export const GlobeScene = React.forwardRef<GlobeSceneRef, GlobeSceneProps>(
  ({ routeLocations = [], selectedLocation, globeRadius = 1 }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const worldGroupRef = useRef<THREE.Group | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    const overlayTextureRef = useRef<THREE.Texture | null>(null);
    const overlayMaterialRef = useRef<THREE.MeshBasicMaterial | null>(null);
    const updateCountryPinsRef = useRef<((locations: string[]) => void) | null>(
      null,
    );

    // Memoize texture loader
    const textureLoader = useMemo(() => new THREE.TextureLoader(), []);

    const updateOverlayTexture = useCallback(
      (selectedCountryName?: string) => {
        const svgString = buildSvgFromGeoJson(selectedCountryName);
        const svgBlob = new Blob([svgString], {
          type: "image/svg+xml;charset=utf-8",
        });
        const svgUrl = URL.createObjectURL(svgBlob);

        if (overlayTextureRef.current) {
          overlayTextureRef.current.dispose();
        }

        const overlayTexture = textureLoader.load(svgUrl, () => {
          URL.revokeObjectURL(svgUrl);
          overlayTexture.needsUpdate = true;
        });
        overlayTexture.colorSpace = THREE.SRGBColorSpace;

        if (overlayMaterialRef.current) {
          overlayMaterialRef.current.map = overlayTexture;
          overlayMaterialRef.current.needsUpdate = true;
        }

        overlayTextureRef.current = overlayTexture;
      },
      [textureLoader],
    );

    const surfaceToWorld = (v: THREE.Vector3) => {
      return worldGroupRef.current
        ? v.clone().applyMatrix4(worldGroupRef.current.matrixWorld)
        : v;
    };

    console.log("selectedLocation", selectedLocation);

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x020617);

      const camera = new THREE.PerspectiveCamera(
        75,
        container.clientWidth / container.clientHeight,
        0.1,
        1000,
      );
      camera.position.z = globeRadius * 3.2;
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      });

      const width = container.clientWidth;
      const height = container.clientHeight;

      renderer.setPixelRatio(window.devicePixelRatio || 1);
      renderer.setSize(width, height);
      renderer.outputEncoding = THREE.sRGBEncoding;
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
      directionalLight.position.set(5, 3, 5);
      scene.add(directionalLight);

      const earthGeometry = new THREE.SphereGeometry(globeRadius, 128, 128);
      const earthTexture = textureLoader.load(earthImage);

      // Initial overlay texture
      updateOverlayTexture();

      const earthMaterial = new THREE.MeshStandardMaterial({
        map: earthTexture,
        metalness: 0.1,
        roughness: 0.7,
      });

      const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
      // earthMesh.rotation.y = Math.PI + Math.PI / 2;

      scene.add(earthMesh);

      const overlayGeometry = new THREE.SphereGeometry(
        globeRadius + 0.001,
        128,
        128,
      );
      const overlayMaterial = new THREE.MeshBasicMaterial({
        map: overlayTextureRef.current,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      // overlayMaterialRef.current = overlayMaterial;
      const overlayMesh = new THREE.Mesh(overlayGeometry, overlayMaterial);
      // overlayMesh.rotation.y = Math.PI + Math.PI / 2;
      scene.add(overlayMesh);

      // pin group is a chile of globe so pines move with globe
      const pinGroup = new THREE.Group();
      scene.add(pinGroup);

      // TODO: Pin management
      const pins: THREE.Sprite[] = [];
      // let pinTexture: THREE.Texture | null = null;
      const pinWorldPosition = new THREE.Vector3();

      const pinTexture = createAnimatedSVGTexture(animatedSVG);

      const lineGroup = new THREE.Group();
      scene.add(lineGroup);

      const arcLines: Line2[] = [];
      const resolution = new THREE.Vector2(width, height);

      let activeAnimatedArc: {
        dispose: () => void;
        stopAndKeep: () => void;
      } | null = null;
      const completedArcs: { dispose: () => void }[] = [];
      let animationQueue: THREE.Vector3[][] = [];
      let sequenceTimeoutId: ReturnType<typeof setTimeout> | null = null;
      // arc to start when camera reches ZOOM_OUT_FLOW (arc is created after camera phase)
      let pendingArc: { arcPoints: THREE.Vector3[] } | null = null;

      const ARC_DURATION_MS = 4000;

      // --- cinematic camera: state and look-at target (only camera.position and this target are animated) ---
      const cameraTarget = new THREE.Vector3(0, 0, 0);
      let cameraArcState: CameraArcState | null = null;
      let lastFrameTime = performance.now();

      // --- create world group and add objects to it ---
      const worldGroup = new THREE.Group();
      scene.add(worldGroup);
      worldGroupRef.current = worldGroup;

      worldGroup.add(earthMesh);
      worldGroup.add(overlayMesh);
      worldGroup.add(pinGroup);
      worldGroup.add(lineGroup);

      /**
       * call this whenever a new arc starts to run the cinematic camera animation.
       * pass the current arc's start, end and points (will be clones)
       */

      const startCameraArcAnimation = (
        arcStart: THREE.Vector3,
        arcEnd: THREE.Vector3,
        arcPoints: THREE.Vector3[],
        arcDurationMs: number,
      ) => {
        cameraArcState = {
          phase: "ZOOM_IN_START",
          phaseStartTime: performance.now(),
          arcStart: arcStart.clone(),
          arcEnd: arcEnd.clone(),
          arcPoints: arcPoints.map((p) => p.clone()),
          arcDurationMs,
          arcAnimationStartTime: performance.now(),
          targetPosition: new THREE.Vector3(),
          targetLookAt: new THREE.Vector3(),
        };
      };

      const playArcSequence = (points: THREE.Vector3[]) => {
        if (points.length < 2) return;

        completedArcs.forEach((a) => a.dispose());
        completedArcs.length = 0;

        if (activeAnimatedArc) {
          activeAnimatedArc.dispose();
          activeAnimatedArc = null;
        }

        cameraArcState = null;

        if (sequenceTimeoutId != null) {
          clearTimeout(sequenceTimeoutId);
          sequenceTimeoutId = null;
        }

        pendingArc = null;
        // const radius = 0.4;
        animationQueue = [];
        for (let i = 0; i < points.length - 1; i++) {
          const arcPoints = CreateSphericalArc(
            points[i],
            points[i + 1],
            globeRadius * 1.001,
          );
          if (arcPoints.length >= 2) animationQueue.push(arcPoints);
        }
        if (animationQueue.length === 0) return;

        let index = 0;

        const playNext = () => {
          if (index >= animationQueue.length) {
            sequenceTimeoutId = null;
            return;
          }
          if (activeAnimatedArc) {
            activeAnimatedArc.stopAndKeep();
            completedArcs.push({ dispose: activeAnimatedArc.dispose });
            activeAnimatedArc = null;
          }
          const arcPoints = animationQueue[index];
          // start camera first; arc will be created when camera reches ZOOM_OUT_FOLLOW
          startCameraArcAnimation(
            arcPoints[0],
            arcPoints[arcPoints.length - 1],
            arcPoints,
            ARC_DURATION_MS,
          );
          pendingArc = { arcPoints };
          index++;
          const cameraLeadTimeMs =
            (DEFAULT_CAMERA_ARC_CONFIG.zoomInStartDuration +
              DEFAULT_CAMERA_ARC_CONFIG.zoomOutFollowDuration) *
            1000;
          sequenceTimeoutId = setTimeout(
            playNext,
            cameraLeadTimeMs + ARC_DURATION_MS,
          );
        };

        playNext();
      };

      const clearArcLines = () => {
        arcLines.forEach((line) => {
          lineGroup.remove(line);
          line.geometry.dispose();
          (line.material as THREE.Material).dispose();
        });
        arcLines.length = 0;
      };

      const updateConnectionLines = (countryPositions: THREE.Vector3[]) => {
        clearArcLines();
        if (countryPositions.length < 2) return;
      };

      const updateCountryPins = (countries: string[]) => {
        pins.forEach((pin) => {
          pinGroup.remove(pin);
          pin.material.dispose();
          if (pin.material.map) {
            pin.material.map.dispose();
          }
        });
        pins.length = 0;

        if (!pinTexture || countries.length === 0) {
          updateConnectionLines([]);
          return;
        }

        const positions: THREE.Vector3[] = [];

        // add new pins at capital (or centroid fallback) for selected countries
        for (const country of countries) {
          // const coords = getCapitalCoordinates(country) ?? getCountryCentroid(country);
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

          pins.push(sprite);
          pinGroup.add(sprite);
        }

        updateConnectionLines(positions);
        playArcSequence(positions);
      };

      let animationId: Number;
      let isAnimating = true;
      const animate = () => {
        if (isAnimating) {
          animationFrameRef.current = requestAnimationFrame(animate);

          const now = performance.now();
          const deltaSec = (now - lastFrameTime) / 1000;
          lastFrameTime = now;

          // --- example usage: run cinematic camera when state is active (triggered by startCameraArcAnimation) ---
          if (cameraArcState !== null) {
            const arcProgress = Math.min(
              1,
              (now - cameraArcState.arcAnimationStartTime) /
                cameraArcState.arcDurationMs,
            );
            updateCameraArcPhase(cameraArcState, now, arcProgress);
            // create arc when camera reaches ZOOM_OUT_FOLLOW (after zoom in to start)
            if (cameraArcState.phase === "FOLLOW_ARC" && pendingArc !== null) {
              activeAnimatedArc = animateArc(
                pendingArc.arcPoints,
                lineGroup,
                camera,
                { duration: ARC_DURATION_MS },
              );
              cameraArcState.arcAnimationStartTime = now;
              pendingArc = null;
            }
            animateCameraAlongArc(
              cameraArcState,
              camera,
              cameraTarget,
              deltaSec,
              arcProgress,
              globeRadius,
              DEFAULT_CAMERA_ARC_CONFIG,
              worldGroup,
            );
            camera.lookAt(cameraTarget);
            if (cameraArcState.phase === "IDLE") {
              cameraArcState = null;
            }
          }

          for (const pin of pins) {
            pin.getWorldPosition(pinWorldPosition);
            pin.visible = pinWorldPosition.dot(camera.position) > 0;
          }

          renderer.render(scene, camera);
        }
      };

      animate();

      let isDragging = false;
      let lastMouseX = 0;
      let lastMouseY = 0;

      const onMouseDown = (event: MouseEvent) => {
        isDragging = true;
        lastMouseX = event.clientX;
        lastMouseY = event.clientY;
      };

      const onMouseMove = (event: MouseEvent) => {
        if (!isDragging || !worldGroupRef.current) return;
        const deltaX = event.clientX - lastMouseX;
        const deltaY = event.clientY - lastMouseY;
        lastMouseX = event.clientX;
        lastMouseY = event.clientY;

        const rotationSpeed = 0.005;
        worldGroupRef.current.rotation.y += deltaX * rotationSpeed;
        worldGroupRef.current.rotation.x += deltaY * rotationSpeed;
        worldGroupRef.current.rotation.x = THREE.MathUtils.clamp(
          worldGroupRef.current.rotation.x,
          -Math.PI / 2,
          Math.PI / 2,
        );
      };

      const onMouseUp = () => {
        isDragging = false;
      };

      renderer.domElement.addEventListener("mousedown", onMouseDown);
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);

      const handleResize = () => {
        if (!containerRef.current || !cameraRef.current || !rendererRef.current)
          return;
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        cameraRef.current.aspect = width / height;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(width, height);
      };

      window.addEventListener("resize", handleResize);

      sceneRef.current = scene;
      cameraRef.current = camera;
      rendererRef.current = renderer;
      updateCountryPinsRef.current = updateCountryPins;

      return () => {
        isAnimating = false;
        if (animationFrameRef.current !== null) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        window.removeEventListener("resize", handleResize);
        renderer.domElement.removeEventListener("mousedown", onMouseDown);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        earthGeometry.dispose();
        earthMaterial.dispose();
        overlayGeometry.dispose();
        overlayMaterial.dispose();
        if (overlayTextureRef.current) {
          overlayTextureRef.current.dispose();
        }
        renderer.dispose();
        if (renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }

        if (activeAnimatedArc) {
          activeAnimatedArc.dispose();
          activeAnimatedArc = null;
        }

        if (sequenceTimeoutId != null) {
          clearTimeout(sequenceTimeoutId);
          sequenceTimeoutId = null;
        }

        pendingArc = null;

        completedArcs.forEach((arc) => {
          arc.dispose();
        });
        completedArcs.length = 0;

        pins.forEach((pin) => {
          pin.material.dispose();
          if (pin.material.map) {
            pin.material.map.dispose();
          }
        });
        pins.length = 0;

        clearArcLines();

        if (pinGroup) {
          pinGroup.clear();
        }

        if (lineGroup) {
          lineGroup.clear();
        }

        if (containerRef.current?.contains(renderer.domElement)) {
          containerRef.current.removeChild(renderer.domElement);
        }
      };
    }, []); // Only run once on mount - don't recreate scene when routeLocations changes

    useImperativeHandle(ref, () => ({
      updateCountryPins: (locations: string[]) => {
        if (updateCountryPinsRef.current) {
          updateCountryPinsRef.current(locations);
        }
      },
      getCanvas: (): HTMLCanvasElement | null => {
        return containerRef.current?.querySelector("canvas") || null;
      },
    }));

    // Separate effect to handle routeLocations changes without recreating the scene
    useEffect(() => {
      if (updateCountryPinsRef.current && routeLocations.length > 0) {
        updateCountryPinsRef.current(routeLocations);
      }
    }, [routeLocations]);

    return (
      <div
        id="export-capture-area"
        className="w-full h-full relative"
        ref={containerRef}
      />
    );
  },
);
