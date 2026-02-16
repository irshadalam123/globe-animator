import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Globe } from "../features/globe";
import type { PerspectiveCamera } from "three";
import earthImage from "../assets/images/Blue_Marble_2002-new2.png";

interface Scene3DProps {
  onCameraReady?: (camera: PerspectiveCamera) => void;
}

function SceneContent({ onCameraReady }: Scene3DProps) {
  const { camera } = useThree();

  useEffect(() => {
    if (onCameraReady && camera instanceof PerspectiveCamera) {
      onCameraReady(camera as PerspectiveCamera);
    }
  }, [camera, onCameraReady]);

  return (
    <>
      <Globe radius={2.5} textureMap={earthImage} rotationSpeed={0.001} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 3, 5]} intensity={0.8} />
    </>
  );
}

export function Scene3D({ onCameraReady }: Scene3DProps) {
  return (
    <Canvas
      camera={{
        position: [0, 0, 5],
        fov: 75,
        near: 0.1,
        far: 1000,
      }}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
      }}
    >
      <color attach="background" args={["#000"]} />
      <SceneContent onCameraReady={onCameraReady} />
    </Canvas>
  );
}
