"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import type { GiftData, RibbonStyle, TopperStyle } from "@/types";
import { getGiftPaperTextures, getRibbonTexture } from "./textures";
import { VolumetricBeam } from "./VolumetricBeam";
import {
  GiftEffectParticles,
  GoldenLuxuryCore,
  MidnightWishCard3D,
  MiniChristmasTree3D,
  RedHeartGem,
} from "./GiftEffects3D";

interface GiftBox3DProps {
  gift: GiftData;
  position?: [number, number, number];
  scale?: number;
  isHovered?: boolean;
  isSelected?: boolean;
  isOpen?: boolean;
  isDimmed?: boolean;
  isHero?: boolean;
  reducedMotion?: boolean;
  burstTrigger?: number;
  onHoverChange?: (hovered: boolean) => void;
  onSelect?: () => void;
}

function RibbonLoop({
  length,
  height,
  thickness,
  rotation,
  position,
  material,
  flattenZ = 0.28,
}: {
  length: number;
  height: number;
  thickness: number;
  rotation: [number, number, number];
  position?: [number, number, number];
  material: THREE.Material;
  flattenZ?: number;
}) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(length * 0.45, height * 0.78, 0.01),
        new THREE.Vector3(length, height * 0.56, 0),
        new THREE.Vector3(length * 0.85, height * 0.14, -0.01),
        new THREE.Vector3(0.02, 0.02, 0),
      ],
      false,
      "catmullrom",
      0.6
    );
    return new THREE.TubeGeometry(curve, 24, thickness, 10, false);
  }, [length, height, thickness]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group position={position} rotation={rotation} scale={[1, 1, flattenZ]}>
      <mesh geometry={geometry} material={material} castShadow />
    </group>
  );
}

function RibbonTail({
  length,
  drop,
  width,
  side,
  material,
}: {
  length: number;
  drop: number;
  width: number;
  side: 1 | -1;
  material: THREE.Material;
}) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.03, 0),
      new THREE.Vector3(side * length * 0.36, 0.02, length * 0.26),
      new THREE.Vector3(side * length * 0.62, -drop * 0.18, length * 0.56),
      new THREE.Vector3(side * length * 0.72, -drop * 0.72, length * 0.72),
    ]);
    return new THREE.TubeGeometry(curve, 20, width, 8, false);
  }, [length, drop, width, side]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      material={material}
      scale={[1, 1, 0.26]}
      castShadow
    />
  );
}

function BowAssembly({
  style,
  ribbonMat,
  trimMat,
  boxW,
  lidH,
}: {
  style: RibbonStyle;
  ribbonMat: THREE.Material;
  trimMat: THREE.Material;
  boxW: number;
  lidH: number;
}) {
  const unit = boxW * 0.31;

  return (
    <group position={[0, lidH * 0.5 + 0.02, 0]}>
      <mesh material={ribbonMat} scale={[1.15, 0.85, 0.95]} castShadow>
        <sphereGeometry args={[unit * 0.28, 20, 16]} />
      </mesh>
      <mesh material={trimMat} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[unit * 0.23, unit * 0.035, 10, 24]} />
      </mesh>

      {style === "classic-bow" && (
        <>
          <RibbonLoop length={unit * 1.15} height={unit * 0.95} thickness={unit * 0.24} rotation={[0.08, 0.18, 0.05]} material={ribbonMat} />
          <RibbonLoop length={unit * 1.15} height={unit * 0.95} thickness={unit * 0.24} rotation={[0.08, Math.PI - 0.18, 0.05]} material={ribbonMat} />
          <RibbonLoop length={unit * 0.95} height={unit * 0.72} thickness={unit * 0.2} rotation={[-0.18, -0.58, -0.05]} material={ribbonMat} />
          <RibbonLoop length={unit * 0.95} height={unit * 0.72} thickness={unit * 0.2} rotation={[-0.18, Math.PI + 0.58, -0.05]} material={ribbonMat} />
        </>
      )}

      {style === "double-rosette" && (
        <>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const angle = (i / 8) * Math.PI * 2;
            const upper = i % 2 === 0;
            return (
              <RibbonLoop
                key={i}
                length={unit * (upper ? 0.92 : 1.16)}
                height={unit * (upper ? 0.92 : 0.65)}
                thickness={unit * 0.21}
                rotation={[upper ? 0.24 : 0.04, angle, upper ? 0.12 : 0]}
                material={ribbonMat}
                flattenZ={0.34}
              />
            );
          })}
        </>
      )}

      {style === "winged-couture" && (
        <>
          <RibbonLoop length={unit * 1.24} height={unit * 1.38} thickness={unit * 0.25} rotation={[0.1, 0.22, 0.2]} material={ribbonMat} flattenZ={0.25} />
          <RibbonLoop length={unit * 1.24} height={unit * 1.38} thickness={unit * 0.25} rotation={[0.1, Math.PI - 0.22, 0.2]} material={ribbonMat} flattenZ={0.25} />
          <RibbonLoop length={unit * 1.04} height={unit * 0.78} thickness={unit * 0.22} rotation={[-0.14, 0.85, 0.02]} material={ribbonMat} />
          <RibbonLoop length={unit * 1.04} height={unit * 0.78} thickness={unit * 0.22} rotation={[-0.14, Math.PI - 0.85, 0.02]} material={ribbonMat} />
          <RibbonLoop length={unit * 0.92} height={unit * 0.64} thickness={unit * 0.2} rotation={[0.18, -0.82, 0]} material={ribbonMat} />
          <RibbonLoop length={unit * 0.92} height={unit * 0.64} thickness={unit * 0.2} rotation={[0.18, Math.PI + 0.82, 0]} material={ribbonMat} />
        </>
      )}

      {style === "crown-laurel" && (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <RibbonLoop
              key={i}
              length={unit * 1.18}
              height={unit * 1.06}
              thickness={unit * 0.23}
              rotation={[0.15, (i / 6) * Math.PI * 2 + 0.26, 0.1]}
              material={ribbonMat}
              flattenZ={0.3}
            />
          ))}
        </>
      )}

      <RibbonTail length={unit * 1.15} drop={lidH * 1.1} width={unit * 0.18} side={-1} material={ribbonMat} />
      <RibbonTail length={unit * 1.15} drop={lidH * 1.1} width={unit * 0.18} side={1} material={ribbonMat} />
    </group>
  );
}

function TopperCharm({
  style,
  trimMat,
  boxW,
  lidH,
  accentColor,
}: {
  style: TopperStyle;
  trimMat: THREE.Material;
  boxW: number;
  lidH: number;
  accentColor: string;
}) {
  const starRef = useRef<THREE.Group | null>(null);

  useFrame((state) => {
    if (!starRef.current) return;
    starRef.current.rotation.y = state.clock.elapsedTime * 0.65;
    starRef.current.position.y =
      lidH * 0.5 + boxW * 0.34 + Math.sin(state.clock.elapsedTime * 2) * 0.035;
  });

  if (style === "wax-seal") {
    return (
      <group position={[0.14, lidH * 0.5 + 0.08, boxW * 0.22]} rotation={[0.45, 0.22, -0.1]}>
        <mesh material={trimMat}>
          <cylinderGeometry args={[0.125, 0.14, 0.036, 20]} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <torusGeometry args={[0.085, 0.014, 8, 24]} />
          <meshStandardMaterial color="#8F6526" metalness={0.85} roughness={0.28} />
        </mesh>
      </group>
    );
  }

  if (style === "brass-tag") {
    return (
      <group position={[boxW * 0.28, lidH * 0.38, boxW * 0.28]} rotation={[0.18, 0.68, -0.3]}>
        <mesh material={trimMat} castShadow>
          <boxGeometry args={[0.24, 0.018, 0.14]} />
        </mesh>
        <mesh position={[-0.085, 0.012, 0]}>
          <torusGeometry args={[0.028, 0.008, 8, 16]} />
          <meshStandardMaterial color="#FFE5EA" metalness={0.92} roughness={0.18} />
        </mesh>
      </group>
    );
  }

  if (style === "celestial-star") {
    return (
      <group ref={starRef} position={[0, lidH * 0.5 + boxW * 0.34, 0]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.125, 0]} />
          <meshStandardMaterial
            color="#E0F2FE"
            emissive={accentColor}
            emissiveIntensity={2.1}
            metalness={0.85}
            roughness={0.12}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
          <octahedronGeometry args={[0.092, 0]} />
          <meshStandardMaterial
            color="#CBD5E1"
            emissive="#60A5FA"
            emissiveIntensity={1.2}
            metalness={0.95}
            roughness={0.14}
            toneMapped={false}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[0, lidH * 0.5 + 0.035, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={trimMat}>
        <torusGeometry args={[boxW * 0.24, 0.026, 10, 32]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * boxW * 0.24, 0.032, Math.sin(a) * boxW * 0.24]}
          >
            <sphereGeometry args={[0.046, 14, 14]} />
            <meshStandardMaterial
              color="#DC2626"
              metalness={0.28}
              roughness={0.2}
              emissive="#991B1B"
              emissiveIntensity={0.45}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function HeroOrbitRibbons({ color, radius }: { color: string; radius: number }) {
  const ref = useRef<THREE.Group | null>(null);

  const curve1 = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(Math.cos(a) * radius, Math.sin(a * 2) * 0.34, Math.sin(a) * radius)
      );
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 0.026, 8, true);
  }, [radius]);

  const curve2 = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * (radius * 1.18),
          Math.cos(a * 3) * 0.28 + 0.15,
          Math.sin(a) * (radius * 1.18)
        )
      );
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 0.015, 8, true);
  }, [radius]);

  useEffect(() => () => {
    curve1.dispose();
    curve2.dispose();
  }, [curve1, curve2]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.18;
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.35) * 0.08 + 0.16;
  });

  return (
    <group ref={ref} rotation={[0.28, 0, 0.16]}>
      <mesh geometry={curve1} scale={[1, 0.55, 1]}>
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.18}
          emissive={color}
          emissiveIntensity={0.35}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh geometry={curve2} rotation={[0.5, 1.2, 0.3]}>
        <meshStandardMaterial
          color="#FFF1C9"
          metalness={0.92}
          roughness={0.15}
          emissive="#F5C76B"
          emissiveIntensity={0.48}
          transparent
          opacity={0.55}
        />
      </mesh>
    </group>
  );
}

export function GiftBox3D({
  gift,
  position = [0, 0, 0],
  scale = 1,
  isHovered = false,
  isSelected = false,
  isOpen = false,
  isDimmed = false,
  isHero = false,
  reducedMotion = false,
  burstTrigger = 0,
  onHoverChange,
  onSelect,
}: GiftBox3DProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const floatRef = useRef<THREE.Group | null>(null);
  const lidLiftRef = useRef<THREE.Group | null>(null);
  const lidHingeRef = useRef<THREE.Group | null>(null);
  const propGroupRef = useRef<THREE.Group | null>(null);

  // Independent unfolding wall hinge refs (used by Red Surprise & Christmas Special)
  const frontWallRef = useRef<THREE.Group | null>(null);
  const backWallRef = useRef<THREE.Group | null>(null);
  const leftWallRef = useRef<THREE.Group | null>(null);
  const rightWallRef = useRef<THREE.Group | null>(null);

  const innerLightRef = useRef<THREE.PointLight | null>(null);
  const haloRef = useRef<THREE.Mesh | null>(null);

  const animState = useRef({
    beamOpacity: 0,
    innerIntensity: 0,
    scaleDip: 1,
    levitateY: 0,
    boxTiltZ: 0,
    propVisible: false,
  });

  const [w, h, d] = gift.visual.dimensions;
  const lidH = gift.visual.lidHeight;
  const lidW = w + 0.088;
  const lidD = d + 0.088;
  const wallT = 0.065;
  const ribbonWidth = w * 0.145;
  const ribbonThick = 0.018;
  const animType = gift.experience.openingAnimation;
  const unfoldable = gift.visual.hasUnfoldingWalls;

  const { paperMat, innerMat, ribbonMat, trimMat } = useMemo(() => {
    const paperTex = getGiftPaperTextures(
      gift.visual.pattern,
      gift.visual.boxColor,
      gift.visual.boxSecondaryColor
    );
    const ribbonTex = getRibbonTexture(
      gift.visual.ribbonColor,
      gift.visual.ribbonEdgeColor
    );

    const pMat = new THREE.MeshStandardMaterial({
      map: paperTex.map,
      bumpMap: paperTex.bumpMap,
      bumpScale: 0.03,
      metalness: gift.visual.boxMetalness,
      roughness: gift.visual.boxRoughness,
      emissive: new THREE.Color(gift.visual.boxSecondaryColor),
      emissiveIntensity: 0.09,
    });

    const iMat = new THREE.MeshStandardMaterial({
      color: gift.visual.innerColor,
      roughness: 0.8,
      metalness: 0.1,
      emissive: new THREE.Color(gift.visual.glowColor),
      emissiveIntensity: 0.08,
    });

    const rMat = new THREE.MeshStandardMaterial({
      map: ribbonTex,
      metalness: gift.visual.ribbonMetalness,
      roughness: gift.visual.ribbonRoughness,
      emissive: new THREE.Color(gift.visual.ribbonEmissive),
      emissiveIntensity: gift.visual.ribbonEmissiveBase,
    });

    const tMat = new THREE.MeshStandardMaterial({
      color: gift.visual.trimColor,
      metalness: 0.94,
      roughness: 0.18,
      emissive: new THREE.Color(gift.visual.accentLight),
      emissiveIntensity: 0.16,
    });

    return { paperMat: pMat, innerMat: iMat, ribbonMat: rMat, trimMat: tMat };
  }, [gift.visual]);

  useEffect(() => {
    return () => {
      paperMat.dispose();
      innerMat.dispose();
      ribbonMat.dispose();
      trimMat.dispose();
    };
  }, [paperMat, innerMat, ribbonMat, trimMat]);

  // Completely distinct GSAP opening timeline per gift!
  useEffect(() => {
    const lidLift = lidLiftRef.current;
    const lidHinge = lidHingeRef.current;
    const propGroup = propGroupRef.current;
    if (!lidLift || !lidHinge || !propGroup) return;

    const killAll = () => {
      gsap.killTweensOf(lidLift.position);
      gsap.killTweensOf(lidLift.rotation);
      gsap.killTweensOf(lidHinge.rotation);
      gsap.killTweensOf(propGroup.position);
      gsap.killTweensOf(propGroup.scale);
      gsap.killTweensOf(animState.current);
      [frontWallRef.current, backWallRef.current, leftWallRef.current, rightWallRef.current].forEach(
        (wall) => {
          if (wall) gsap.killTweensOf(wall.rotation);
        }
      );
    };

    killAll();

    if (isOpen) {
      animState.current.propVisible = true;
      const tl = gsap.timeline();

      if (reducedMotion) {
        lidLift.position.set(0, h / 2 + 0.42, 0);
        lidHinge.rotation.set(-2.0, 0, 0);
        if (unfoldable) {
          if (frontWallRef.current) frontWallRef.current.rotation.x = 1.38;
          if (backWallRef.current) backWallRef.current.rotation.x = -1.38;
          if (leftWallRef.current) leftWallRef.current.rotation.z = 1.38;
          if (rightWallRef.current) rightWallRef.current.rotation.z = -1.38;
        }
        propGroup.position.set(0, h * 0.48, 0);
        propGroup.scale.setScalar(1);
        animState.current.beamOpacity = 0.34;
        animState.current.innerIntensity = 12;
        return;
      }

      if (animType === "luxury-lift") {
        // GIFT 01: Slow regal golden vitrine lift + soaring amber light pillar
        tl.to(animState.current, {
          scaleDip: 0.965,
          duration: 0.25,
          ease: "power2.inOut",
        })
          .to(animState.current, {
            scaleDip: 1.015,
            duration: 0.4,
            ease: "power2.out",
          })
          .to(
            lidLift.position,
            { y: h / 2 + 0.96, z: -0.18, duration: 1.25, ease: "power2.inOut" },
            "-=0.18"
          )
          .to(
            lidHinge.rotation,
            { x: -0.58, z: 0.14, duration: 1.2, ease: "power2.inOut" },
            "-=1.18"
          )
          .to(
            animState.current,
            { innerIntensity: 24, beamOpacity: 0.48, duration: 0.95, ease: "power2.out" },
            "-=0.95"
          )
          .fromTo(
            propGroup.position,
            { y: -0.1 },
            { y: h * 0.56, duration: 1.15, ease: "power3.out" },
            "-=0.88"
          )
          .fromTo(
            propGroup.scale,
            { x: 0.25, y: 0.25, z: 0.25 },
            { x: 1.08, y: 1.08, z: 1.08, duration: 1.05, ease: "back.out(1.6)" },
            "-=1.1"
          )
          .to(animState.current, {
            innerIntensity: 14,
            beamOpacity: 0.34,
            scaleDip: 1,
            duration: 0.9,
            ease: "sine.inOut",
          });
      } else if (animType === "playful-unfold") {
        // GIFT 02: Fast energetic pop + 4 crimson velvet walls unfold like petals + heart gem!
        tl.to(animState.current, { scaleDip: 0.9, duration: 0.11, ease: "power2.in" })
          .to(animState.current, { scaleDip: 1.08, duration: 0.16, ease: "back.out(3)" })
          .to(
            lidLift.position,
            { y: h / 2 + 1.08, x: 0.36, z: -0.55, duration: 0.48, ease: "power3.out" },
            "-=0.08"
          )
          .to(
            lidHinge.rotation,
            { x: -2.25, z: 0.42, duration: 0.52, ease: "back.out(1.8)" },
            "-=0.45"
          );
        if (unfoldable && frontWallRef.current && backWallRef.current && leftWallRef.current && rightWallRef.current) {
          tl.to(frontWallRef.current.rotation, { x: 1.42, duration: 0.54, ease: "back.out(1.6)" }, "-=0.38")
            .to(backWallRef.current.rotation, { x: -1.42, duration: 0.54, ease: "back.out(1.6)" }, "-=0.52")
            .to(leftWallRef.current.rotation, { z: 1.42, duration: 0.54, ease: "back.out(1.6)" }, "-=0.5")
            .to(rightWallRef.current.rotation, { z: -1.42, duration: 0.54, ease: "back.out(1.6)" }, "-=0.52");
        }
        tl.to(
          animState.current,
          { scaleDip: 1, innerIntensity: 18, beamOpacity: 0.28, duration: 0.45, ease: "power2.out" },
          "-=0.4"
        )
          .fromTo(
            propGroup.position,
            { y: -0.2 },
            { y: h * 0.22, duration: 0.52, ease: "back.out(2.2)" },
            "-=0.42"
          )
          .fromTo(
            propGroup.scale,
            { x: 0.1, y: 0.1, z: 0.1 },
            { x: 1, y: 1, z: 1, duration: 0.5, ease: "back.out(2.4)" },
            "-=0.52"
          );
      } else if (animType === "mystic-levitate") {
        // GIFT 03: Mysterious zero-gravity levitation + spinning lid + emerging wish card!
        tl.to(animState.current, {
          levitateY: 0.34,
          boxTiltZ: 0.055,
          duration: 0.65,
          ease: "power2.out",
        })
          .to(
            lidLift.position,
            { y: h / 2 + 1.12, duration: 0.95, ease: "power2.inOut" },
            "-=0.3"
          )
          .to(
            lidLift.rotation,
            { y: Math.PI, duration: 1.15, ease: "power2.inOut" },
            "-=0.95"
          )
          .to(
            lidHinge.rotation,
            { x: -0.35, duration: 0.85, ease: "sine.inOut" },
            "-=0.9"
          )
          .to(
            animState.current,
            { innerIntensity: 20, beamOpacity: 0.44, duration: 0.75, ease: "power2.out" },
            "-=0.8"
          )
          .fromTo(
            propGroup.position,
            { y: -0.15 },
            { y: h * 0.72, duration: 1.05, ease: "power3.out" },
            "-=0.68"
          )
          .fromTo(
            propGroup.scale,
            { x: 0.18, y: 0.18, z: 0.18 },
            { x: 1.05, y: 1.05, z: 1.05, duration: 0.9, ease: "power3.out" },
            "-=1.0"
          )
          .to(animState.current, {
            boxTiltZ: 0,
            innerIntensity: 13,
            beamOpacity: 0.32,
            duration: 0.8,
            ease: "sine.inOut",
          });
      } else {
        // GIFT 04: Grand cinematic unfolding + rising glowing miniature 3D Christmas tree!
        tl.to(animState.current, { scaleDip: 0.95, duration: 0.22, ease: "power2.in" })
          .to(animState.current, { scaleDip: 1.03, duration: 0.25, ease: "power2.out" })
          .to(
            lidLift.position,
            { y: h / 2 + 1.15, z: -0.58, duration: 0.8, ease: "power3.out" },
            "-=0.1"
          )
          .to(
            lidHinge.rotation,
            { x: -2.05, duration: 0.85, ease: "power3.out" },
            "-=0.72"
          );
        if (unfoldable && frontWallRef.current && backWallRef.current && leftWallRef.current && rightWallRef.current) {
          tl.to(frontWallRef.current.rotation, { x: 1.36, duration: 0.72, ease: "power3.out" }, "-=0.58")
            .to(backWallRef.current.rotation, { x: -1.36, duration: 0.72, ease: "power3.out" }, "-=0.68")
            .to(leftWallRef.current.rotation, { z: 1.36, duration: 0.72, ease: "power3.out" }, "-=0.66")
            .to(rightWallRef.current.rotation, { z: -1.36, duration: 0.72, ease: "power3.out" }, "-=0.68");
        }
        tl.to(
          animState.current,
          { scaleDip: 1, innerIntensity: 22, beamOpacity: 0.36, duration: 0.7, ease: "power2.out" },
          "-=0.65"
        )
          .fromTo(
            propGroup.position,
            { y: -0.45 },
            { y: 0.16, duration: 1.05, ease: "power3.out" },
            "-=0.58"
          )
          .fromTo(
            propGroup.scale,
            { x: 0.08, y: 0.08, z: 0.08 },
            { x: 1.15, y: 1.15, z: 1.15, duration: 1.05, ease: "back.out(1.4)" },
            "-=1.05"
          )
          .to(animState.current, {
            innerIntensity: 14,
            beamOpacity: 0.25,
            duration: 0.85,
            ease: "sine.inOut",
          });
      }

      return killAll;
    } else {
      // Smooth independent close / re-wrap
      const tl = gsap.timeline({
        onComplete: () => {
          animState.current.propVisible = false;
        },
      });
      tl.to(animState.current, {
        innerIntensity: 0,
        beamOpacity: 0,
        levitateY: 0,
        boxTiltZ: 0,
        duration: reducedMotion ? 0.1 : 0.35,
        ease: "power2.in",
      })
        .to(
          propGroup.scale,
          { x: 0.05, y: 0.05, z: 0.05, duration: reducedMotion ? 0.08 : 0.28, ease: "power2.in" },
          reducedMotion ? 0 : "-=0.3"
        );
      if (unfoldable && frontWallRef.current && backWallRef.current && leftWallRef.current && rightWallRef.current) {
        tl.to(frontWallRef.current.rotation, { x: 0, duration: reducedMotion ? 0.08 : 0.42, ease: "power2.inOut" }, reducedMotion ? 0 : "-=0.2")
          .to(backWallRef.current.rotation, { x: 0, duration: reducedMotion ? 0.08 : 0.42, ease: "power2.inOut" }, reducedMotion ? 0 : "-=0.42")
          .to(leftWallRef.current.rotation, { z: 0, duration: reducedMotion ? 0.08 : 0.42, ease: "power2.inOut" }, reducedMotion ? 0 : "-=0.42")
          .to(rightWallRef.current.rotation, { z: 0, duration: reducedMotion ? 0.08 : 0.42, ease: "power2.inOut" }, reducedMotion ? 0 : "-=0.42");
      }
      tl.to(
        lidLift.rotation,
        { y: 0, duration: reducedMotion ? 0.08 : 0.45, ease: "power2.inOut" },
        reducedMotion ? 0 : "-=0.3"
      )
        .to(
          lidHinge.rotation,
          { x: 0, z: 0, duration: reducedMotion ? 0.08 : 0.48, ease: "power2.inOut" },
          reducedMotion ? 0 : "-=0.42"
        )
        .to(
          lidLift.position,
          { x: 0, y: h / 2 - lidH * 0.2, z: 0, duration: reducedMotion ? 0.08 : 0.42, ease: "bounce.out" },
          reducedMotion ? 0 : "-=0.2"
        );

      return killAll;
    }
  }, [isOpen, h, lidH, animType, unfoldable, reducedMotion]);

  useFrame((state, rawDelta) => {
    const floatGroup = floatRef.current;
    if (!floatGroup) return;
    const t = state.clock.elapsedTime;
    const delta = Math.min(rawDelta, 0.05);
    const phase = position[0] * 0.85;

    const targetY =
      animState.current.levitateY +
      (isHovered ? 0.24 : 0) +
      (isSelected ? 0.1 : 0) +
      (reducedMotion ? 0 : Math.sin(t * 1.15 + phase) * (isHero ? 0.14 : 0.05));

    floatGroup.position.y = THREE.MathUtils.lerp(floatGroup.position.y, targetY, delta * 5);

    const targetRotY =
      gift.visual.baseRotationY +
      (isHero ? state.pointer.x * 0.35 + t * 0.12 : isHovered ? state.pointer.x * 0.18 : 0) +
      (reducedMotion ? 0 : Math.sin(t * 0.5 + phase) * (isHero ? 0.08 : 0.04));

    const targetRotX = isHero
      ? -state.pointer.y * 0.16
      : isHovered
      ? -0.04 - state.pointer.y * 0.06
      : 0;

    floatGroup.rotation.y = THREE.MathUtils.lerp(floatGroup.rotation.y, targetRotY, delta * 4);
    floatGroup.rotation.x = THREE.MathUtils.lerp(floatGroup.rotation.x, targetRotX, delta * 4);
    floatGroup.rotation.z = THREE.MathUtils.lerp(
      floatGroup.rotation.z,
      animState.current.boxTiltZ,
      delta * 4
    );

    const baseScale = isHovered ? 1.055 : isDimmed ? 0.92 : 1;
    const finalScale = baseScale * animState.current.scaleDip * scale;
    floatGroup.scale.setScalar(THREE.MathUtils.lerp(floatGroup.scale.x, finalScale, delta * 7));

    const baseRib = gift.visual.ribbonEmissiveBase;
    const targetRibbonGlow = isOpen
      ? baseRib + 0.55
      : isHovered
      ? baseRib + 0.45
      : isHero
      ? 0.24
      : baseRib;
    ribbonMat.emissiveIntensity = THREE.MathUtils.lerp(
      ribbonMat.emissiveIntensity,
      targetRibbonGlow,
      delta * 5
    );

    const targetPaperGlow = isDimmed ? 0.02 : isHovered || isOpen ? 0.22 : 0.08;
    paperMat.emissiveIntensity = THREE.MathUtils.lerp(
      paperMat.emissiveIntensity,
      targetPaperGlow,
      delta * 5
    );

    innerMat.emissiveIntensity = THREE.MathUtils.lerp(
      innerMat.emissiveIntensity,
      isOpen ? 0.62 : 0.05,
      delta * 5
    );

    if (innerLightRef.current) {
      innerLightRef.current.intensity = THREE.MathUtils.lerp(
        innerLightRef.current.intensity,
        animState.current.innerIntensity * (isOpen ? 0.9 + 0.1 * Math.sin(t * 5) : 1),
        delta * 6
      );
    }

    if (haloRef.current) {
      const mat = haloRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = isOpen ? 0.62 : isHovered ? 0.45 : isHero ? 0.24 : 0.13;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, delta * 5);
      const targetHaloScale = isOpen ? 1.48 : isHovered ? 1.24 : 1;
      haloRef.current.scale.setScalar(
        THREE.MathUtils.lerp(haloRef.current.scale.x, targetHaloScale, delta * 5)
      );
    }
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange?.(true);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange?.(false);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect?.();
  };

  return (
    <group ref={rootRef} position={position}>
      <mesh ref={haloRef} position={[0, -h / 2 - 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[w * 0.56, w * 0.94, 48]} />
        <meshBasicMaterial
          color={gift.visual.glowColor}
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group
        ref={floatRef}
        onPointerOver={onHoverChange ? handleOver : undefined}
        onPointerOut={onHoverChange ? handleOut : undefined}
        onClick={onSelect ? handleClick : undefined}
      >
        {isHero && <HeroOrbitRibbons color={gift.visual.ribbonColor} radius={w * 0.95} />}

        {/* Base Floor & Inner Velvet Pad */}
        <mesh position={[0, -h / 2 + wallT / 2, 0]} material={paperMat} castShadow receiveShadow>
          <boxGeometry args={[w, wallT, d]} />
        </mesh>
        <mesh position={[0, -h / 2 + wallT + 0.01, 0]} material={innerMat}>
          <boxGeometry args={[w - wallT * 2, 0.02, d - wallT * 2]} />
        </mesh>
        <mesh position={[0, -h / 2 + 0.024, 0]} material={trimMat} castShadow>
          <boxGeometry args={[w + 0.05, 0.044, d + 0.05]} />
        </mesh>

        {/* FRONT WALL (hinged at bottom edge for unfolding boxes) */}
        <group ref={frontWallRef} position={[0, -h / 2 + wallT, d / 2 - wallT / 2]}>
          <group position={[0, (h - wallT) / 2, 0]}>
            <mesh material={paperMat} castShadow receiveShadow>
              <boxGeometry args={[w, h - wallT, wallT]} />
            </mesh>
            <mesh position={[0, 0, -wallT / 2 - 0.006]} material={innerMat}>
              <boxGeometry args={[w - wallT * 2, h - wallT - 0.04, 0.012]} />
            </mesh>
            <mesh position={[0, 0, wallT / 2 + ribbonThick / 2]} material={ribbonMat} castShadow>
              <boxGeometry args={[ribbonWidth, h - wallT + 0.01, ribbonThick]} />
            </mesh>
            <mesh position={[0, (h - wallT) / 2 - 0.012, 0]} material={trimMat}>
              <boxGeometry args={[w + 0.016, 0.028, wallT + 0.016]} />
            </mesh>
          </group>
        </group>

        {/* BACK WALL */}
        <group ref={backWallRef} position={[0, -h / 2 + wallT, -d / 2 + wallT / 2]}>
          <group position={[0, (h - wallT) / 2, 0]}>
            <mesh material={paperMat} castShadow receiveShadow>
              <boxGeometry args={[w, h - wallT, wallT]} />
            </mesh>
            <mesh position={[0, 0, wallT / 2 + 0.006]} material={innerMat}>
              <boxGeometry args={[w - wallT * 2, h - wallT - 0.04, 0.012]} />
            </mesh>
            <mesh position={[0, 0, -wallT / 2 - ribbonThick / 2]} material={ribbonMat} castShadow>
              <boxGeometry args={[ribbonWidth, h - wallT + 0.01, ribbonThick]} />
            </mesh>
            <mesh position={[0, (h - wallT) / 2 - 0.012, 0]} material={trimMat}>
              <boxGeometry args={[w + 0.016, 0.028, wallT + 0.016]} />
            </mesh>
          </group>
        </group>

        {/* LEFT WALL */}
        <group ref={leftWallRef} position={[-w / 2 + wallT / 2, -h / 2 + wallT, 0]}>
          <group position={[0, (h - wallT) / 2, 0]}>
            <mesh material={paperMat} castShadow receiveShadow>
              <boxGeometry args={[wallT, h - wallT, d - wallT * 2]} />
            </mesh>
            <mesh position={[wallT / 2 + 0.006, 0, 0]} material={innerMat}>
              <boxGeometry args={[0.012, h - wallT - 0.04, d - wallT * 2]} />
            </mesh>
            <mesh position={[-wallT / 2 - ribbonThick / 2, 0, 0]} material={ribbonMat} castShadow>
              <boxGeometry args={[ribbonThick, h - wallT + 0.01, ribbonWidth]} />
            </mesh>
            <mesh position={[0, (h - wallT) / 2 - 0.012, 0]} material={trimMat}>
              <boxGeometry args={[wallT + 0.016, 0.028, d + 0.01]} />
            </mesh>
          </group>
        </group>

        {/* RIGHT WALL */}
        <group ref={rightWallRef} position={[w / 2 - wallT / 2, -h / 2 + wallT, 0]}>
          <group position={[0, (h - wallT) / 2, 0]}>
            <mesh material={paperMat} castShadow receiveShadow>
              <boxGeometry args={[wallT, h - wallT, d - wallT * 2]} />
            </mesh>
            <mesh position={[-wallT / 2 - 0.006, 0, 0]} material={innerMat}>
              <boxGeometry args={[0.012, h - wallT - 0.04, d - wallT * 2]} />
            </mesh>
            <mesh position={[wallT / 2 + ribbonThick / 2, 0, 0]} material={ribbonMat} castShadow>
              <boxGeometry args={[ribbonThick, h - wallT + 0.01, ribbonWidth]} />
            </mesh>
            <mesh position={[0, (h - wallT) / 2 - 0.012, 0]} material={trimMat}>
              <boxGeometry args={[wallT + 0.016, 0.028, d + 0.01]} />
            </mesh>
          </group>
        </group>

        {/* Static metallic corner pillars only on non-unfolding boxes */}
        {!unfoldable &&
          [
            [-w / 2, -d / 2],
            [w / 2, -d / 2],
            [-w / 2, d / 2],
            [w / 2, d / 2],
          ].map(([cx, cz], idx) => (
            <mesh key={idx} position={[cx, 0, cz]} material={trimMat}>
              <boxGeometry args={[0.032, h, 0.032]} />
            </mesh>
          ))}

        {/* Interior point light + volumetric upward shaft */}
        <pointLight
          ref={innerLightRef}
          position={[0, h * 0.35, 0]}
          color={gift.visual.glowColor}
          intensity={0}
          distance={7.5}
          decay={2}
        />

        {isOpen && (
          <VolumetricBeam
            color={gift.experience.backgroundTheme.beamColor}
            opacity={animType === "luxury-lift" ? 0.44 : 0.3}
            height={animType === "luxury-lift" ? 4.4 : 3.6}
            topRadius={w * (animType === "luxury-lift" ? 1.35 : 1.05)}
            bottomRadius={w * 0.32}
            position={[0, h / 2 + 1.65, 0]}
            invertFade
          />
        )}

        {/* Unique Emerging 3D Surprise Prop inside each gift! */}
        <group ref={propGroupRef} position={[0, -0.15, 0]} scale={[0.05, 0.05, 0.05]}>
          {animType === "luxury-lift" && <GoldenLuxuryCore visible={isOpen} />}
          {animType === "playful-unfold" && <RedHeartGem visible={isOpen} />}
          {animType === "mystic-levitate" && <MidnightWishCard3D visible={isOpen} />}
          {animType === "cinematic-tree" && <MiniChristmasTree3D visible={isOpen} />}
        </group>

        {/* Unique Gift Particle System */}
        <GiftEffectParticles
          effect={gift.experience.particleEffect}
          trigger={burstTrigger}
          colors={gift.visual.particleColors}
          origin={[0, h / 2 - 0.1, 0]}
        />

        {/* Hinged Overhanging Lid Group */}
        <group ref={lidLiftRef} position={[0, h / 2 - lidH * 0.2, 0]}>
          <group ref={lidHingeRef} position={[0, 0, -lidD / 2]}>
            <group position={[0, lidH * 0.5, lidD / 2]}>
              <mesh material={paperMat} castShadow receiveShadow>
                <boxGeometry args={[lidW, lidH, lidD]} />
              </mesh>
              <mesh position={[0, -lidH / 2 + 0.015, 0]} material={trimMat}>
                <boxGeometry args={[lidW + 0.028, 0.032, lidD + 0.028]} />
              </mesh>
              <mesh position={[0, -lidH / 2 - 0.004, 0]} material={innerMat}>
                <boxGeometry args={[lidW - 0.06, 0.012, lidD - 0.06]} />
              </mesh>

              {/* Lid crossing satin ribbons */}
              <mesh position={[0, lidH / 2 + ribbonThick / 2, 0]} material={ribbonMat} castShadow>
                <boxGeometry args={[ribbonWidth * 1.04, ribbonThick, lidD + 0.025]} />
              </mesh>
              <mesh position={[0, lidH / 2 + ribbonThick / 2, 0]} material={ribbonMat} castShadow>
                <boxGeometry args={[lidW + 0.025, ribbonThick, ribbonWidth * 1.04]} />
              </mesh>
              <mesh position={[0, 0, lidD / 2 + ribbonThick / 2]} material={ribbonMat}>
                <boxGeometry args={[ribbonWidth * 1.04, lidH + 0.01, ribbonThick]} />
              </mesh>
              <mesh position={[0, 0, -lidD / 2 - ribbonThick / 2]} material={ribbonMat}>
                <boxGeometry args={[ribbonWidth * 1.04, lidH + 0.01, ribbonThick]} />
              </mesh>
              <mesh position={[lidW / 2 + ribbonThick / 2, 0, 0]} material={ribbonMat}>
                <boxGeometry args={[ribbonThick, lidH + 0.01, ribbonWidth * 1.04]} />
              </mesh>
              <mesh position={[-lidW / 2 - ribbonThick / 2, 0, 0]} material={ribbonMat}>
                <boxGeometry args={[ribbonThick, lidH + 0.01, ribbonWidth * 1.04]} />
              </mesh>

              <BowAssembly
                style={gift.visual.ribbonStyle}
                ribbonMat={ribbonMat}
                trimMat={trimMat}
                boxW={w}
                lidH={lidH}
              />
              <TopperCharm
                style={gift.visual.topperStyle}
                trimMat={trimMat}
                boxW={w}
                lidH={lidH}
                accentColor={gift.visual.accentLight}
              />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
