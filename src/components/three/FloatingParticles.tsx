"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getSnowSpriteTexture } from "./textures";

interface FloatingParticlesProps {
  count?: number;
  spread?: [number, number, number];
  color?: string;
  size?: number;
  opacity?: number;
}

export function FloatingParticles({
  count = 140,
  spread = [14, 7, 9],
  color = "#F5C76B",
  size = 0.16,
  opacity = 0.85,
}: FloatingParticlesProps) {
  const ref = useRef<THREE.Points | null>(null);
  const sprite = useMemo(() => getSnowSpriteTexture(), []);

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread[0];
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1] + 0.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      s[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, seeds: s };
  }, [count, spread]);

  useFrame((state, rawDelta) => {
    if (!ref.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;
    const minY = -spread[1] / 2;
    const maxY = spread[1] / 2 + 1.5;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const seed = seeds[i];
      arr[i3 + 1] += delta * (0.14 + Math.sin(seed) * 0.06);
      arr[i3] += Math.sin(t * 0.65 + seed * 2) * delta * 0.18;
      if (arr[i3 + 1] > maxY) {
        arr[i3 + 1] = minY;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        color={color}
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

interface ParticleBurstProps {
  trigger: number;
  colors: [string, string, string];
  origin?: [number, number, number];
  count?: number;
}

const dummy = new THREE.Object3D();

export function ParticleBurst({
  trigger,
  colors,
  origin = [0, 0.4, 0],
  count = 96,
}: ParticleBurstProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const startTimeRef = useRef<number>(-999);
  const lastTriggerRef = useRef<number>(0);

  const data = useMemo(() => {
    const velocities = new Float32Array(count * 3);
    const spin = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const colorArr = [
      new THREE.Color(colors[0]),
      new THREE.Color(colors[1]),
      new THREE.Color(colors[2]),
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radiusSpeed = 0.7 + Math.random() * 2.3;
      velocities[i * 3] = Math.cos(angle) * radiusSpeed;
      velocities[i * 3 + 1] = 2.6 + Math.random() * 3.4;
      velocities[i * 3 + 2] = Math.sin(angle) * radiusSpeed;

      spin[i * 3] = (Math.random() - 0.5) * 8;
      spin[i * 3 + 1] = (Math.random() - 0.5) * 8;
      spin[i * 3 + 2] = (Math.random() - 0.5) * 8;
      scales[i] = 0.035 + Math.random() * 0.055;
    }

    return { velocities, spin, scales, colorArr };
  }, [count, colors]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      mesh.setColorAt(i, data.colorArr[i % 3]);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    // Hide offscreen initially
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (let i = 0; i < count; i++) {
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, data]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    if (trigger !== lastTriggerRef.current && trigger > 0) {
      lastTriggerRef.current = trigger;
      startTimeRef.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - startTimeRef.current;
    const duration = 2.5;

    if (elapsed < 0 || elapsed > duration) {
      if (mesh.visible) mesh.visible = false;
      return;
    }

    mesh.visible = true;
    const progress = elapsed / duration;
    const drag = Math.exp(-elapsed * 0.72);
    const fade = Math.max(0, 1 - Math.pow(progress, 1.8));

    for (let i = 0; i < count; i++) {
      const vx = data.velocities[i * 3];
      const vy = data.velocities[i * 3 + 1];
      const vz = data.velocities[i * 3 + 2];

      const x = origin[0] + vx * elapsed * drag;
      const y = origin[1] + vy * elapsed * drag - 1.45 * elapsed * elapsed;
      const z = origin[2] + vz * elapsed * drag;

      dummy.position.set(x, y, z);
      dummy.rotation.set(
        data.spin[i * 3] * elapsed,
        data.spin[i * 3 + 1] * elapsed,
        data.spin[i * 3 + 2] * elapsed
      );
      const s = data.scales[i] * fade * (0.8 + 0.4 * Math.sin(elapsed * 14 + i));
      dummy.scale.set(s, s * 1.45, s * 0.25);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      visible={false}
      frustumCulled={false}
      renderOrder={4}
    >
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        roughness={0.22}
        metalness={0.85}
        emissive="#F5C76B"
        emissiveIntensity={0.65}
        toneMapped={false}
      />
    </instancedMesh>
  );
}
