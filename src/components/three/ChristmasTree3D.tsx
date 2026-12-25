"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { SnowParticles } from "./SnowParticles";
import { FloatingParticles } from "./FloatingParticles";
import { VolumetricBeam } from "./VolumetricBeam";
import { getFloorFrostTexture } from "./textures";

const dummy = new THREE.Object3D();

function LuxuryEvergreenTree({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group | null>(null);
  const starRef = useRef<THREE.Group | null>(null);
  const lightsRef = useRef<THREE.InstancedMesh | null>(null);
  const ornamentsRef = useRef<THREE.InstancedMesh | null>(null);
  const frostTex = useMemo(() => getFloorFrostTexture(), []);

  const garlandGeom = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const turns = 4.6;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = -1.6 + t * 3.85;
      const r = (1 - t * 0.9) * 1.56 + 0.08;
      const a = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.024, 8, false);
  }, []);

  const lightPositions = useMemo(() => {
    const arr: THREE.Vector3[] = [];
    const count = isMobile ? 42 : 76;
    const turns = 5.2;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const y = -1.55 + t * 3.78;
      const r = (1 - t * 0.88) * 1.58 + 0.1;
      const a = t * turns * Math.PI * 2;
      arr.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return arr;
  }, [isMobile]);

  const ornamentData = useMemo(() => {
    const arr: { pos: THREE.Vector3; scale: number; color: THREE.Color }[] = [];
    const palette = [
      new THREE.Color("#F5C76B"),
      new THREE.Color("#C62828"),
      new THREE.Color("#F8FAFC"),
      new THREE.Color("#D6AD64"),
    ];
    const tiers = 5;
    for (let tier = 0; tier < tiers; tier++) {
      const tierRatio = tier / (tiers - 1);
      const y = -1.3 + tierRatio * 2.75;
      const r = (1 - tierRatio * 0.68) * 1.38;
      const perTier = Math.max(4, Math.round((1 - tierRatio * 0.55) * 10));
      for (let j = 0; j < perTier; j++) {
        const a = (j / perTier) * Math.PI * 2 + tier * 0.55;
        arr.push({
          pos: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
          scale: 0.075 + (j % 3) * 0.015,
          color: palette[(tier + j) % palette.length],
        });
      }
    }
    return arr;
  }, []);

  useEffect(() => {
    return () => garlandGeom.dispose();
  }, [garlandGeom]);

  useEffect(() => {
    if (lightsRef.current) {
      lightPositions.forEach((p, i) => {
        dummy.position.copy(p);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.048);
        dummy.updateMatrix();
        lightsRef.current?.setMatrixAt(i, dummy.matrix);
      });
      lightsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (ornamentsRef.current) {
      ornamentData.forEach((o, i) => {
        dummy.position.copy(o.pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(o.scale);
        dummy.updateMatrix();
        ornamentsRef.current?.setMatrixAt(i, dummy.matrix);
        ornamentsRef.current?.setColorAt(i, o.color);
      });
      ornamentsRef.current.instanceMatrix.needsUpdate = true;
      if (ornamentsRef.current.instanceColor) {
        ornamentsRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [lightPositions, ornamentData]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.14 + state.pointer.x * 0.25;
    }
    if (starRef.current) {
      starRef.current.rotation.y = -t * 0.4;
      starRef.current.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05);
    }
  });

  const tiers = [
    { y: -1.15, r: 1.72, h: 1.38 },
    { y: -0.35, r: 1.44, h: 1.28 },
    { y: 0.4, r: 1.15, h: 1.18 },
    { y: 1.08, r: 0.86, h: 1.06 },
    { y: 1.66, r: 0.56, h: 0.92 },
  ];

  return (
    <group position={[0, -0.25, 0]}>
      <VolumetricBeam
        color="#F5C76B"
        opacity={0.18}
        height={6.6}
        topRadius={0.28}
        bottomRadius={2.6}
        position={[0, 1.5, 0]}
      />

      <group ref={groupRef}>
        {/* Trunk */}
        <mesh position={[0, -1.9, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.34, 0.9, 12]} />
          <meshStandardMaterial color="#2D1B12" roughness={0.9} metalness={0.05} />
        </mesh>

        {/* Tiered deep-emerald velvet pine cones */}
        {tiers.map((tier, idx) => (
          <mesh key={idx} position={[0, tier.y, 0]} castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 11]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#0F382F" : "#124236"}
              roughness={0.68}
              metalness={0.16}
              emissive="#061D17"
              emissiveIntensity={0.35}
            />
          </mesh>
        ))}

        {/* Golden spiral garland */}
        <mesh geometry={garlandGeom}>
          <meshStandardMaterial
            color="#F5C76B"
            metalness={0.92}
            roughness={0.18}
            emissive="#D6AD64"
            emissiveIntensity={0.65}
          />
        </mesh>

        {/* Instanced warm fairy bulbs */}
        <instancedMesh
          ref={lightsRef}
          args={[undefined, undefined, lightPositions.length]}
        >
          <sphereGeometry args={[1, 10, 10]} />
          <meshStandardMaterial
            color="#FFF2CE"
            emissive="#F5C76B"
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </instancedMesh>

        {/* Instanced ornaments */}
        <instancedMesh
          ref={ornamentsRef}
          args={[undefined, undefined, ornamentData.length]}
          castShadow
        >
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial metalness={0.88} roughness={0.18} />
        </instancedMesh>

        {/* Glowing North Star topper */}
        <group ref={starRef} position={[0, 2.38, 0]}>
          <mesh>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial
              color="#FFF4D2"
              emissive="#F5C76B"
              emissiveIntensity={2.8}
              metalness={0.85}
              roughness={0.12}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial
              color="#F5C76B"
              emissive="#FFCF70"
              emissiveIntensity={1.6}
              metalness={0.95}
              roughness={0.1}
              toneMapped={false}
            />
          </mesh>
          <pointLight color="#F5C76B" intensity={9} distance={7} decay={2} />
        </group>

        {/* Mini accent gift boxes tucked at base */}
        {[
          { p: [-1.05, -2.02, 0.85] as [number, number, number], s: [0.58, 0.44, 0.58] as [number, number, number], c: "#9E1E24", r: "#F5C76B", rot: 0.4 },
          { p: [1.12, -2.08, 0.62] as [number, number, number], s: [0.48, 0.36, 0.48] as [number, number, number], c: "#D6AD64", r: "#681B2B", rot: -0.5 },
          { p: [0.35, -2.06, 1.18] as [number, number, number], s: [0.42, 0.32, 0.42] as [number, number, number], c: "#14223F", r: "#F5C76B", rot: 0.2 },
        ].map((mini, i) => (
          <group key={i} position={mini.p} rotation={[0, mini.rot, 0]}>
            <mesh castShadow>
              <boxGeometry args={mini.s} />
              <meshStandardMaterial color={mini.c} roughness={0.42} metalness={0.28} />
            </mesh>
            <mesh>
              <boxGeometry args={[mini.s[0] + 0.02, mini.s[1] + 0.02, 0.08]} />
              <meshStandardMaterial color={mini.r} metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.08, mini.s[1] + 0.02, mini.s[2] + 0.02]} />
              <meshStandardMaterial color={mini.r} metalness={0.82} roughness={0.22} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Reflective dark snow pedestal */}
      <mesh position={[0, -2.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[5.5, 48]} />
        <meshStandardMaterial
          map={frostTex}
          roughness={0.55}
          metalness={0.25}
          transparent
          opacity={0.92}
        />
      </mesh>
      <mesh position={[0, -2.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.95, 2.02, 64]} />
        <meshBasicMaterial
          color="#F5C76B"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <ContactShadows position={[0, -2.27, 0]} opacity={0.55} scale={6} blur={2.4} far={3} />
    </group>
  );
}

export function ChristmasTreeScene({ isMobile = false }: { isMobile?: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, isMobile ? 1.5 : 2]}
      camera={{ position: [0, 0.85, isMobile ? 8.8 : 7.5], fov: 38 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
    >
      <fog attach="fog" args={["#050810", 8, 22]} />
      <ambientLight intensity={0.32} color="#9BB6E6" />
      <spotLight
        position={[3.5, 7, 5]}
        angle={0.5}
        penumbra={0.85}
        intensity={45}
        color="#FFE2A8"
        castShadow
      />
      <pointLight position={[-4, 2, -2]} intensity={14} color="#681B2B" />
      <pointLight position={[4, 1, -3]} intensity={14} color="#123B32" />

      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.2} position={[0, 6, 2]} scale={[8, 2, 1]} color="#FFE2A8" />
        <Lightformer intensity={1.4} position={[-6, 2, -3]} scale={[6, 6, 1]} color="#6898D6" />
        <Lightformer intensity={1.1} position={[6, 2, 2]} scale={[5, 5, 1]} color="#F5C76B" />
      </Environment>

      <LuxuryEvergreenTree isMobile={isMobile} />
      <SnowParticles count={isMobile ? 180 : 420} spread={[16, 10, 10]} speed={0.5} size={0.12} opacity={0.62} />
      <FloatingParticles count={isMobile ? 45 : 95} spread={[9, 7, 6]} color="#F5C76B" size={0.14} opacity={0.78} />
    </Canvas>
  );
}
