"use client";

import { ContactShadows } from "@react-three/drei";

interface ShowroomFloorProps {
  width: number;
  length: number;
  shadowResolution: number;
}

export const PLINTH_HEIGHT = 0.08;

export default function ShowroomFloor({ width, length, shadowResolution }: ShowroomFloorProps) {
  const radius = Math.max(length, width) * 0.62;

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial color="#060707" roughness={1} metalness={0} />
      </mesh>

      {/* Turntable plinth, graphite with a fine silver edge. */}
      <mesh position={[0, PLINTH_HEIGHT / 2, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius * 1.01, PLINTH_HEIGHT, 128]} />
        <meshStandardMaterial color="#0b0c0d" roughness={0.8} metalness={0} />
      </mesh>
      <mesh position={[0, PLINTH_HEIGHT + 0.001, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[radius - 0.012, radius, 128]} />
        <meshBasicMaterial color="#b8bdc3" transparent opacity={0.35} />
      </mesh>

      <ContactShadows
        position={[0, PLINTH_HEIGHT + 0.002, 0]}
        scale={radius * 2}
        resolution={shadowResolution}
        opacity={0.9}
        blur={2.4}
        far={1.2}
        frames={1}
        color="#000000"
      />
    </group>
  );
}
