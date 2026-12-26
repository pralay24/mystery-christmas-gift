"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import type { GiftData, GiftId } from "@/types";
import { DEFAULT_BACKGROUND_THEME, HERO_GIFT, MYSTERY_GIFTS } from "@/data/gifts";
import { GiftBox3D } from "./GiftBox3D";
import { SnowParticles } from "./SnowParticles";
import { FloatingParticles } from "./FloatingParticles";
import { VolumetricBeam } from "./VolumetricBeam";
import { getFloorFrostTexture } from "./textures";
import { isWebGLAvailable } from "@/lib/utils";

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function FairyLightArc({ count = 28, color = "#F5C76B" }: { count?: number; color?: string }) {
  const ref = useRef<THREE.Group | null>(null);
  const targetColor = useMemo(() => new THREE.Color(color), [color]);

  const bulbs = useMemo(() => {
    const arr: { pos: [number, number, number]; scale: number; phase: number }[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = (t - 0.5) * 16;
      const y = 3.6 - Math.sin(t * Math.PI) * 1.45 + Math.cos(t * Math.PI * 2) * 0.14;
      const z = -4.8 - Math.sin(t * Math.PI) * 1.6;
      arr.push({ pos: [x, y, z], scale: i % 3 === 0 ? 0.085 : 0.055, phase: i * 0.65 });
    }
    return arr;
  }, [count]);

  useFrame((state, rawDelta) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const delta = Math.min(rawDelta, 0.05);
    ref.current.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat && "emissiveIntensity" in mat) {
        mat.emissiveIntensity = 1.6 + Math.sin(t * 1.8 + bulbs[i].phase) * 0.65;
        mat.emissive.lerp(targetColor, delta * 3);
      }
    });
  });

  return (
    <group ref={ref}>
      {bulbs.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <sphereGeometry args={[b.scale, 10, 10]} />
          <meshStandardMaterial
            color="#FFF4D2"
            emissive={color}
            emissiveIntensity={2}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function BackdropPines() {
  const trees = useMemo(
    () => [
      { pos: [-7.2, -1.6, -5.8] as [number, number, number], s: 1.45 },
      { pos: [-5.3, -1.7, -4.6] as [number, number, number], s: 1.1 },
      { pos: [5.5, -1.7, -4.9] as [number, number, number], s: 1.2 },
      { pos: [7.6, -1.6, -6.2] as [number, number, number], s: 1.55 },
    ],
    []
  );

  return (
    <group>
      {trees.map((tree, idx) => (
        <group key={idx} position={tree.pos} scale={tree.s}>
          <mesh position={[0, 1.0, 0]}>
            <coneGeometry args={[1.15, 2.4, 8]} />
            <meshStandardMaterial color="#0A1B1C" roughness={0.92} metalness={0.05} />
          </mesh>
          <mesh position={[0, 2.25, 0]}>
            <coneGeometry args={[0.88, 2.0, 8]} />
            <meshStandardMaterial color="#0D2322" roughness={0.9} metalness={0.05} />
          </mesh>
          <mesh position={[0, 3.25, 0]}>
            <coneGeometry args={[0.56, 1.5, 8]} />
            <meshStandardMaterial color="#102C2A" roughness={0.88} metalness={0.06} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function HeroCameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree();
  useFrame((state) => {
    if (reducedMotion) return;
    const targetX = state.pointer.x * 0.55;
    const targetY = 1.05 + state.pointer.y * 0.28;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.lookAt(0, 0.2, 0);
  });
  return null;
}

function HeroSceneInner({
  isMobile,
  reducedMotion,
  heroBurst,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  heroBurst: number;
}) {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const frostTex = useMemo(() => getFloorFrostTexture(), []);
  const offsetX = isMobile ? 0 : aspect < 1.35 ? 1.15 : 1.7;
  const offsetY = isMobile ? 0.55 : -0.1;
  const giftScale = isMobile ? Math.min(0.76, Math.max(0.58, aspect * 1.15)) : 1.08;

  return (
    <>
      <fog attach="fog" args={["#071711", 9, 24]} />
      <ambientLight intensity={0.36} color="#B7E0C9" />
      <directionalLight position={[-5, 6, 4]} intensity={1.1} color="#FFE4C2" />
      <spotLight
        position={[offsetX + 1.5, 7.5, 5]}
        angle={0.44}
        penumbra={0.9}
        intensity={68}
        color="#FFE2A8"
        castShadow
      />
      <pointLight position={[offsetX - 2.6, 2.2, 1.2]} intensity={14} color="#C62828" />
      <pointLight position={[offsetX + 2.8, 1.4, -2]} intensity={12} color="#1E5F50" />

      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.4} position={[0, 7, 2]} scale={[10, 2, 1]} color="#FFE3AE" />
        <Lightformer intensity={1.8} position={[6, 2, 3]} scale={[5, 5, 1]} color="#F5C76B" />
        <Lightformer intensity={1.2} position={[-6, 3, -2]} scale={[7, 5, 1]} color="#7AA6E8" />
      </Environment>

      <HeroCameraRig reducedMotion={reducedMotion} />
      <FairyLightArc count={isMobile ? 16 : 28} />
      <BackdropPines />

      <group position={[offsetX, offsetY, 0]}>
        <VolumetricBeam
          color="#F5C76B"
          opacity={0.22}
          height={7.2}
          topRadius={0.5}
          bottomRadius={2.6}
          position={[0, 2.4, -0.2]}
        />
        <GiftBox3D
          gift={HERO_GIFT}
          position={[0, 0.25, 0]}
          scale={giftScale}
          isHero
          reducedMotion={reducedMotion}
          burstTrigger={heroBurst}
        />
        <mesh position={[0, -0.92, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[3.2, 56]} />
          <meshStandardMaterial
            map={frostTex}
            roughness={0.42}
            metalness={0.34}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.45, 1.5, 64]} />
          <meshBasicMaterial
            color="#F5C76B"
            transparent
            opacity={0.38}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <ContactShadows position={[0, -0.89, 0]} opacity={0.6} scale={6} blur={2.4} far={3} />
      </group>

      <SnowParticles
        count={isMobile ? 220 : 620}
        spread={[22, 13, 14]}
        speed={0.58}
        size={0.14}
        opacity={0.75}
      />
      <FloatingParticles
        count={isMobile ? 55 : 130}
        spread={[14, 7, 8]}
        color="#F5C76B"
        size={0.16}
        opacity={0.85}
      />
    </>
  );
}

export function HeroSceneCanvas({
  isMobile,
  reducedMotion,
  heroBurst,
  fallback,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  heroBurst: number;
  fallback: React.ReactNode;
}) {
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(isWebGLAvailable());
  }, []);

  if (!supported) return <>{fallback}</>;

  return (
    <WebGLBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, isMobile ? 1.5 : 2]}
        camera={{ position: [0, 1.05, isMobile ? 6.8 : 6.1], fov: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
        }}
      >
        <HeroSceneInner
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          heroBurst={heroBurst}
        />
      </Canvas>
    </WebGLBoundary>
  );
}

function getResponsiveGiftPosition(
  gift: GiftData,
  index: number,
  isMobile: boolean
): [number, number, number] {
  if (!isMobile) return gift.visual.positionOffset;
  // Staggered 2x2 cozy stage on narrow screens so all 4 are visible & unclipped
  const positions: [number, number, number][] = [
    [-1.02, 0.96, -0.2],
    [1.02, 0.96, -0.2],
    [-1.02, -0.96, 0.3],
    [1.02, -0.96, 0.3],
  ];
  return positions[index] ?? [0, 0, 0];
}

function CollectionCameraController({
  focusedGiftId,
  isMobile,
  reducedMotion,
}: {
  focusedGiftId: GiftId | null;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const { camera, size } = useThree();
  const targetRef = useRef(new THREE.Vector3(0, 0.05, 0));
  const lookAtVec = useRef(new THREE.Vector3(0, 0.05, 0));
  const isTweeningRef = useRef(false);
  const aspect = size.width / Math.max(1, size.height);
  const baseZ = isMobile
    ? aspect < 0.72
      ? 8.9
      : 7.9
    : aspect < 1.8
    ? 9.8
    : 8.6;

  useEffect(() => {
    const defaultPos = isMobile
      ? { x: 0, y: 0.6, z: baseZ }
      : { x: 0, y: 1.55, z: baseZ };
    const defaultTarget = isMobile
      ? { x: 0, y: 0, z: 0 }
      : { x: 0, y: -0.05, z: 0 };

    let nextPos = defaultPos;
    let nextTarget = defaultTarget;

    if (focusedGiftId) {
      const idx = MYSTERY_GIFTS.findIndex((g) => g.id === focusedGiftId);
      const gift = MYSTERY_GIFTS[idx];
      if (gift) {
        const [gx, gy, gz] = getResponsiveGiftPosition(gift, idx, isMobile);
        const [ox, oy, oz] = gift.visual.cameraOffset;
        nextPos = isMobile
          ? { x: gx * 0.85, y: gy + oy * 0.95, z: gz + oz + 0.85 }
          : { x: gx * 0.94 + ox, y: gy + oy, z: gz + oz };
        nextTarget = { x: gx, y: gy + 0.34, z: gz };
      }
    }

    isTweeningRef.current = true;
    const duration = reducedMotion ? 0.15 : focusedGiftId ? 1.15 : 0.9;

    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(targetRef.current);

    gsap.to(camera.position, {
      x: nextPos.x,
      y: nextPos.y,
      z: nextPos.z,
      duration,
      ease: "power3.inOut",
      onComplete: () => {
        isTweeningRef.current = false;
      },
    });
    gsap.to(targetRef.current, {
      x: nextTarget.x,
      y: nextTarget.y,
      z: nextTarget.z,
      duration,
      ease: "power3.inOut",
    });
  }, [focusedGiftId, isMobile, baseZ, reducedMotion, camera]);

  useFrame((state) => {
    if (!isTweeningRef.current && !reducedMotion && !focusedGiftId) {
      const desiredX = state.pointer.x * (isMobile ? 0.18 : 0.55);
      const desiredY = (isMobile ? 0.6 : 1.55) + state.pointer.y * 0.22;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, 0.04);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, 0.04);
    }
    lookAtVec.current.copy(targetRef.current);
    camera.lookAt(lookAtVec.current);
  });

  return null;
}

function CollectionSceneInner({
  isMobile,
  reducedMotion,
  hoveredGiftId,
  focusedGiftId,
  openedGiftIds,
  burstCounters,
  onHoverGift,
  onSelectGift,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  hoveredGiftId: GiftId | null;
  focusedGiftId: GiftId | null;
  openedGiftIds: GiftId[];
  burstCounters: Record<GiftId, number>;
  onHoverGift: (id: GiftId | null) => void;
  onSelectGift: (id: GiftId) => void;
}) {
  const frostTex = useMemo(() => getFloorFrostTexture(), []);
  const focusedGift = focusedGiftId
    ? MYSTERY_GIFTS.find((g) => g.id === focusedGiftId) ?? null
    : null;
  const activeTheme = focusedGift
    ? focusedGift.experience.backgroundTheme
    : DEFAULT_BACKGROUND_THEME;

  const fogRef = useRef<THREE.Fog | null>(null);
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const keyRef = useRef<THREE.SpotLight | null>(null);
  const rimLeftRef = useRef<THREE.PointLight | null>(null);
  const rimRightRef = useRef<THREE.PointLight | null>(null);
  const fogTarget = useMemo(() => new THREE.Color(activeTheme.fogColor), [activeTheme.fogColor]);
  const ambTarget = useMemo(() => new THREE.Color(activeTheme.ambientColor), [activeTheme.ambientColor]);
  const keyTarget = useMemo(() => new THREE.Color(activeTheme.keyLightColor), [activeTheme.keyLightColor]);
  const leftTarget = useMemo(() => new THREE.Color(activeTheme.rimLeftColor), [activeTheme.rimLeftColor]);
  const rightTarget = useMemo(() => new THREE.Color(activeTheme.rimRightColor), [activeTheme.rimRightColor]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const speed = delta * 3.0;
    if (fogRef.current) {
      fogRef.current.color.lerp(fogTarget, speed);
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        focusedGiftId ? 0.26 : 0.36,
        speed
      );
      ambientRef.current.color.lerp(ambTarget, speed);
    }
    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.lerp(
        keyRef.current.intensity,
        focusedGiftId ? 38 : 58,
        speed
      );
      keyRef.current.color.lerp(keyTarget, speed);
    }
    if (rimLeftRef.current) {
      rimLeftRef.current.color.lerp(leftTarget, speed);
      rimLeftRef.current.intensity = THREE.MathUtils.lerp(
        rimLeftRef.current.intensity,
        focusedGiftId ? 24 : 14,
        speed
      );
    }
    if (rimRightRef.current) {
      rimRightRef.current.color.lerp(rightTarget, speed);
      rimRightRef.current.intensity = THREE.MathUtils.lerp(
        rimRightRef.current.intensity,
        focusedGiftId ? 24 : 14,
        speed
      );
    }
  });

  return (
    <>
      <fog ref={fogRef} attach="fog" args={[DEFAULT_BACKGROUND_THEME.fogColor, 10, 26]} />
      <ambientLight ref={ambientRef} intensity={0.36} color={DEFAULT_BACKGROUND_THEME.ambientColor} />
      <spotLight
        ref={keyRef}
        position={[0, 8.5, 6.2]}
        angle={0.78}
        penumbra={0.9}
        intensity={58}
        color={DEFAULT_BACKGROUND_THEME.keyLightColor}
        castShadow
      />
      <pointLight
        position={[
          focusedGift
            ? getResponsiveGiftPosition(
                focusedGift,
                MYSTERY_GIFTS.findIndex((g) => g.id === focusedGift.id),
                isMobile
              )[0]
            : 0,
          isMobile ? 2.4 : 3.6,
          2.2,
        ]}
        intensity={focusedGift ? 32 : 8}
        color={focusedGift ? focusedGift.visual.accentLight : "#F5C76B"}
        distance={11}
        decay={2}
      />
      <pointLight ref={rimLeftRef} position={[-6, 3, -4]} intensity={14} color={DEFAULT_BACKGROUND_THEME.rimLeftColor} />
      <pointLight ref={rimRightRef} position={[6, 3, -4]} intensity={14} color={DEFAULT_BACKGROUND_THEME.rimRightColor} />

      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.2} position={[0, 7, 2]} scale={[12, 2, 1]} color="#FFE3AD" />
        <Lightformer intensity={1.5} position={[-7, 2, -2]} scale={[7, 5, 1]} color="#6898D6" />
        <Lightformer intensity={1.5} position={[7, 2, 2]} scale={[6, 5, 1]} color="#F5C76B" />
      </Environment>

      <CollectionCameraController
        focusedGiftId={focusedGiftId}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
      <FairyLightArc count={isMobile ? 16 : 26} color={activeTheme.fairyColor} />

      {/* Reflective dark frosted winter stage floor */}
      {!isMobile && (
        <group position={[0, -0.68, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[9.5, 64]} />
            <meshStandardMaterial
              map={frostTex}
              roughness={0.44}
              metalness={0.32}
              transparent
              opacity={0.94}
            />
          </mesh>
          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.62}
            scale={14}
            blur={2.2}
            far={3.5}
          />
        </group>
      )}

      {MYSTERY_GIFTS.map((gift, index) => {
        const rawPos = getResponsiveGiftPosition(gift, index, isMobile);
        const giftHeight = gift.visual.dimensions[1];
        const groundedY = isMobile ? rawPos[1] : -0.68 + giftHeight / 2 + 0.06;
        const pos: [number, number, number] = [rawPos[0], groundedY, rawPos[2]];
        const isHovered = hoveredGiftId === gift.id;
        const isSelected = focusedGiftId === gift.id;
        const isOpen = openedGiftIds.includes(gift.id);
        const isDimmed = Boolean(focusedGiftId && focusedGiftId !== gift.id);

        return (
          <group key={gift.id} position={[pos[0], pos[1], pos[2]]}>
            {/* Individual subtle spotlight shaft */}
            {!isMobile && (
              <VolumetricBeam
                color={gift.visual.accentLight}
                opacity={isSelected ? 0.24 : isHovered ? 0.2 : 0.06}
                height={5.6}
                topRadius={0.28}
                bottomRadius={1.5}
                position={[0, 2.2, 0]}
              />
            )}
            <GiftBox3D
              gift={gift}
              position={[0, 0, 0]}
              scale={isMobile ? 0.72 : 1.0}
              isHovered={isHovered}
              isSelected={isSelected}
              isOpen={isOpen}
              isDimmed={isDimmed}
              reducedMotion={reducedMotion}
              burstTrigger={burstCounters[gift.id]}
              onHoverChange={(hovered) => {
                if (hovered) {
                  onHoverGift(gift.id);
                } else if (hoveredGiftId === gift.id) {
                  onHoverGift(null);
                }
              }}
              onSelect={() => onSelectGift(gift.id)}
            />
          </group>
        );
      })}

      <SnowParticles
        count={isMobile ? 180 : 480}
        spread={[22, 12, 14]}
        speed={0.48}
        size={0.13}
        opacity={0.62}
      />
      <FloatingParticles
        count={isMobile ? 50 : 120}
        spread={[14, 7, 9]}
        color="#F5C76B"
        size={0.15}
        opacity={0.82}
      />
    </>
  );
}

export function CollectionSceneCanvas({
  isMobile,
  reducedMotion,
  hoveredGiftId,
  focusedGiftId,
  openedGiftIds,
  burstCounters,
  onHoverGift,
  onSelectGift,
  fallback,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  hoveredGiftId: GiftId | null;
  focusedGiftId: GiftId | null;
  openedGiftIds: GiftId[];
  burstCounters: Record<GiftId, number>;
  onHoverGift: (id: GiftId | null) => void;
  onSelectGift: (id: GiftId) => void;
  fallback: React.ReactNode;
}) {
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(isWebGLAvailable());
  }, []);

  if (!supported) return <>{fallback}</>;

  return (
    <WebGLBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, isMobile ? 1.5 : 2]}
        camera={{ position: [0, isMobile ? 0.75 : 1.55, isMobile ? 7.8 : 8.4], fov: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
        }}
        style={{ cursor: hoveredGiftId ? "pointer" : "default" }}
        onPointerMissed={() => onHoverGift(null)}
      >
        <CollectionSceneInner
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          hoveredGiftId={hoveredGiftId}
          focusedGiftId={focusedGiftId}
          openedGiftIds={openedGiftIds}
          burstCounters={burstCounters}
          onHoverGift={onHoverGift}
          onSelectGift={onSelectGift}
        />
      </Canvas>
    </WebGLBoundary>
  );
}
