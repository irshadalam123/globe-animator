import { useRef, useMemo } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";
import type { Mesh } from "three";

interface GlobeProps {
  radius?: number;
  textureMap?: string;
  rotationSpeed?: number;
}

export function Globe({
  radius = 2,
  textureMap,
  rotationSpeed = 0.001,
}: GlobeProps) {
  const meshRef = useRef<Mesh>(null);
  const texture = useMemo(
    () =>
      textureMap
        ? TextureLoader.prototype.load.call(new TextureLoader(), textureMap)
        : null,
    [textureMap],
  );

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += rotationSpeed;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 3, 5]} intensity={0.8} />
      <mesh ref={meshRef}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshStandardMaterial map={texture} metalness={0.1} roughness={0.7} />
      </mesh>
    </group>
  );
}

export default Globe;
