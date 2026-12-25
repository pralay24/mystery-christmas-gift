"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getSnowSpriteTexture } from "./textures";

interface SnowParticlesProps {
  count?: number;
  spread?: [number, number, number];
  speed?: number;
  size?: number;
  opacity?: number;
}

export function SnowParticles({
  count = 550,
  spread = [22, 13, 14],
  speed = 0.65,
  size = 0.14,
  opacity = 0.72,
}: SnowParticlesProps) {
  const pointsRef = useRef<THREE.Points | null>(null);
  const sprite = useMemo(() => getSnowSpriteTexture(), []);

  const { positions, seeds, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seedArr = new Float32Array(count);
    const velArr = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread[0];
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      seedArr[i] = Math.random() * Math.PI * 2;
      velArr[i] = 0.55 + Math.random() * 0.9;
    }

    return { positions: pos, seeds: seedArr, velocities: velArr };
  }, [count, spread]);

  useFrame((state, rawDelta) => {
    const points = pointsRef.current;
    if (!points) return;
    const delta = Math.min(rawDelta, 0.05);
    const attr = points.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;
    const halfY = spread[1] / 2;
    const halfX = spread[0] / 2;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const seed = seeds[i];
      const v = velocities[i];

      arr[i3 + 1] -= delta * speed * v;
      arr[i3] += Math.sin(t * 0.45 + seed) * delta * 0.24;
      arr[i3 + 2] += Math.cos(t * 0.35 + seed * 1.3) * delta * 0.14;

      if (arr[i3 + 1] < -halfY) {
        arr[i3 + 1] = halfY;
        arr[i3] = (Math.random() - 0.5) * spread[0];
      }
      if (arr[i3] > halfX) arr[i3] = -halfX;
      if (arr[i3] < -halfX) arr[i3] = halfX;
    }

    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        color="#F8FAFC"
        size={size}
        sizeAttenuation
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
