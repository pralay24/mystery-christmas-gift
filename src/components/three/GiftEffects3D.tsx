"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ParticleEffectType } from "@/types";

const dummy = new THREE.Object3D();

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.18);
  shape.bezierCurveTo(0.22, -0.02, 0.24, 0.16, 0.11, 0.19);
  shape.bezierCurveTo(0.04, 0.2, 0.01, 0.13, 0, 0.1);
  shape.bezierCurveTo(-0.01, 0.13, -0.04, 0.2, -0.11, 0.19);
  shape.bezierCurveTo(-0.24, 0.16, -0.22, -0.02, 0, -0.18);
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.022,
    bevelThickness: 0.022,
  });
}

function createStarShapeGeometry(outerR = 0.09, innerR = 0.032): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: false,
  });
}

/* ------------------------------------------------------------------ */
/*  Gift-Specific Emerging Particle Systems                           */
/* ------------------------------------------------------------------ */

export function GiftEffectParticles({
  effect,
  trigger,
  colors,
  origin = [0, 0.5, 0],
}: {
  effect: ParticleEffectType;
  trigger: number;
  colors: [string, string, string];
  origin?: [number, number, number];
}) {
  if (effect === "golden-float") {
    return <GoldenFloatParticles trigger={trigger} colors={colors} origin={origin} />;
  }
  if (effect === "red-white-confetti") {
    return <ConfettiHeartsParticles trigger={trigger} colors={colors} origin={origin} />;
  }
  if (effect === "blue-stars") {
    return <BlueSpiralStarsParticles trigger={trigger} colors={colors} origin={origin} />;
  }
  return <GoldenFireworksParticles trigger={trigger} colors={colors} origin={origin} />;
}

/** Gift 01: Slow luxurious rising golden particles */
function GoldenFloatParticles({
  trigger,
  colors,
  origin,
}: {
  trigger: number;
  colors: [string, string, string];
  origin: [number, number, number];
}) {
  const count = 88;
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const startRef = useRef(-999);
  const lastTriggerRef = useRef(0);

  const data = useMemo(() => {
    const angle = new Float32Array(count);
    const radius = new Float32Array(count);
    const speedY = new Float32Array(count);
    const drift = new Float32Array(count);
    const delay = new Float32Array(count);
    const size = new Float32Array(count);
    const palette = colors.map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      angle[i] = Math.random() * Math.PI * 2;
      radius[i] = 0.08 + Math.random() * 0.85;
      speedY[i] = 0.55 + Math.random() * 0.95;
      drift[i] = 0.35 + Math.random() * 0.65;
      delay[i] = Math.random() * 0.85;
      size[i] = 0.025 + Math.random() * 0.048;
    }
    return { angle, radius, speedY, drift, delay, size, palette };
  }, [colors]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      mesh.setColorAt(i, data.palette[i % 3]);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (trigger !== lastTriggerRef.current && trigger > 0) {
      lastTriggerRef.current = trigger;
      startRef.current = state.clock.elapsedTime;
    }
    const elapsed = state.clock.elapsedTime - startRef.current;
    const duration = 3.8;
    if (elapsed < 0 || elapsed > duration) {
      if (mesh.visible) mesh.visible = false;
      return;
    }
    mesh.visible = true;

    for (let i = 0; i < count; i++) {
      const localT = elapsed - data.delay[i];
      if (localT < 0) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const p = Math.min(1, localT / 2.8);
      const fade = Math.sin(p * Math.PI);
      const r = data.radius[i] + p * 0.65 * data.drift[i];
      const a = data.angle[i] + localT * 0.45;
      dummy.position.set(
        origin[0] + Math.cos(a) * r,
        origin[1] + localT * data.speedY[i],
        origin[2] + Math.sin(a) * r
      );
      dummy.rotation.set(localT, localT * 1.3, 0);
      dummy.scale.setScalar(data.size[i] * fade * 1.15);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} visible={false} renderOrder={5}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial
        color="#FFF5D6"
        emissive="#FFD166"
        emissiveIntensity={2.1}
        metalness={0.85}
        roughness={0.18}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/** Gift 02: Fast playful red & white confetti + floating glowing hearts + snowflakes */
function ConfettiHeartsParticles({
  trigger,
  colors,
  origin,
}: {
  trigger: number;
  colors: [string, string, string];
  origin: [number, number, number];
}) {
  const confettiCount = 110;
  const heartCount = 14;
  const flakeCount = 24;

  const confettiRef = useRef<THREE.InstancedMesh | null>(null);
  const heartsRef = useRef<THREE.InstancedMesh | null>(null);
  const flakesRef = useRef<THREE.InstancedMesh | null>(null);
  const startRef = useRef(-999);
  const lastTriggerRef = useRef(0);

  const heartGeom = useMemo(() => {
    const g = createHeartGeometry();
    g.center();
    return g;
  }, []);

  useEffect(() => () => heartGeom.dispose(), [heartGeom]);

  const data = useMemo(() => {
    const cVel = new Float32Array(confettiCount * 3);
    const cSpin = new Float32Array(confettiCount * 3);
    const cSize = new Float32Array(confettiCount);
    const hAngle = new Float32Array(heartCount);
    const hSpeed = new Float32Array(heartCount);
    const hRadius = new Float32Array(heartCount);
    const fPos = new Float32Array(flakeCount * 3);

    for (let i = 0; i < confettiCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 2.5;
      cVel[i * 3] = Math.cos(a) * spd;
      cVel[i * 3 + 1] = 2.8 + Math.random() * 3.1;
      cVel[i * 3 + 2] = Math.sin(a) * spd;
      cSpin[i * 3] = (Math.random() - 0.5) * 14;
      cSpin[i * 3 + 1] = (Math.random() - 0.5) * 14;
      cSpin[i * 3 + 2] = (Math.random() - 0.5) * 14;
      cSize[i] = 0.045 + Math.random() * 0.045;
    }
    for (let i = 0; i < heartCount; i++) {
      hAngle[i] = (i / heartCount) * Math.PI * 2 + Math.random() * 0.3;
      hSpeed[i] = 0.8 + Math.random() * 0.65;
      hRadius[i] = 0.35 + Math.random() * 0.9;
    }
    for (let i = 0; i < flakeCount; i++) {
      fPos[i * 3] = (Math.random() - 0.5) * 2.6;
      fPos[i * 3 + 1] = 1.8 + Math.random() * 1.4;
      fPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }

    return {
      cVel,
      cSpin,
      cSize,
      hAngle,
      hSpeed,
      hRadius,
      fPos,
      palette: colors.map((c) => new THREE.Color(c)),
    };
  }, [colors]);

  useEffect(() => {
    if (confettiRef.current) {
      for (let i = 0; i < confettiCount; i++) {
        confettiRef.current.setColorAt(i, data.palette[i % 2 === 0 ? 0 : 1]);
      }
      if (confettiRef.current.instanceColor) {
        confettiRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [data]);

  useFrame((state) => {
    if (trigger !== lastTriggerRef.current && trigger > 0) {
      lastTriggerRef.current = trigger;
      startRef.current = state.clock.elapsedTime;
    }
    const elapsed = state.clock.elapsedTime - startRef.current;
    const duration = 3.0;
    const active = elapsed >= 0 && elapsed <= duration;

    if (confettiRef.current) confettiRef.current.visible = active;
    if (heartsRef.current) heartsRef.current.visible = active;
    if (flakesRef.current) flakesRef.current.visible = active;
    if (!active) return;

    const fade = Math.max(0, 1 - Math.pow(elapsed / duration, 1.9));
    const drag = Math.exp(-elapsed * 0.95);

    if (confettiRef.current) {
      for (let i = 0; i < confettiCount; i++) {
        const i3 = i * 3;
        dummy.position.set(
          origin[0] + data.cVel[i3] * elapsed * drag,
          origin[1] + data.cVel[i3 + 1] * elapsed * drag - 1.75 * elapsed * elapsed,
          origin[2] + data.cVel[i3 + 2] * elapsed * drag
        );
        dummy.rotation.set(
          data.cSpin[i3] * elapsed,
          data.cSpin[i3 + 1] * elapsed,
          data.cSpin[i3 + 2] * elapsed
        );
        const s = data.cSize[i] * fade;
        dummy.scale.set(s * 1.4, s * 0.65, 0.008);
        dummy.updateMatrix();
        confettiRef.current.setMatrixAt(i, dummy.matrix);
      }
      confettiRef.current.instanceMatrix.needsUpdate = true;
    }

    if (heartsRef.current) {
      for (let i = 0; i < heartCount; i++) {
        const a = data.hAngle[i] + elapsed * 0.5;
        const r = data.hRadius[i] * (0.4 + Math.min(1, elapsed * 0.8));
        dummy.position.set(
          origin[0] + Math.cos(a) * r,
          origin[1] + elapsed * data.hSpeed[i] + Math.sin(elapsed * 3 + i) * 0.08,
          origin[2] + Math.sin(a) * r
        );
        dummy.rotation.set(0, elapsed * 1.4 + i, Math.sin(elapsed * 2 + i) * 0.25);
        dummy.scale.setScalar(0.38 * fade);
        dummy.updateMatrix();
        heartsRef.current.setMatrixAt(i, dummy.matrix);
      }
      heartsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (flakesRef.current) {
      for (let i = 0; i < flakeCount; i++) {
        const i3 = i * 3;
        dummy.position.set(
          origin[0] + data.fPos[i3] + Math.sin(elapsed * 1.6 + i) * 0.22,
          origin[1] + data.fPos[i3 + 1] - elapsed * 0.85,
          origin[2] + data.fPos[i3 + 2]
        );
        dummy.rotation.set(elapsed, elapsed * 0.8, 0);
        dummy.scale.setScalar(0.052 * fade);
        dummy.updateMatrix();
        flakesRef.current.setMatrixAt(i, dummy.matrix);
      }
      flakesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={confettiRef} args={[undefined, undefined, confettiCount]} visible={false} renderOrder={5}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.35} metalness={0.3} />
      </instancedMesh>
      <instancedMesh ref={heartsRef} args={[heartGeom, undefined, heartCount]} visible={false} renderOrder={6}>
        <meshStandardMaterial
          color="#FF4D6D"
          emissive="#FF335C"
          emissiveIntensity={1.6}
          roughness={0.22}
          metalness={0.25}
          toneMapped={false}
        />
      </instancedMesh>
      <instancedMesh ref={flakesRef} args={[undefined, undefined, flakeCount]} visible={false} renderOrder={5}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#E8F4FF"
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

/** Gift 03: Mysterious spiraling blue glowing particles & stars */
function BlueSpiralStarsParticles({
  trigger,
  colors,
  origin,
}: {
  trigger: number;
  colors: [string, string, string];
  origin: [number, number, number];
}) {
  const count = 64;
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const startRef = useRef(-999);
  const lastTriggerRef = useRef(0);
  const starGeom = useMemo(() => {
    const g = createStarShapeGeometry(0.11, 0.036);
    g.center();
    return g;
  }, []);

  useEffect(() => () => starGeom.dispose(), [starGeom]);

  const data = useMemo(() => {
    const phase = new Float32Array(count);
    const heightSpeed = new Float32Array(count);
    const radiusScale = new Float32Array(count);
    const delay = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      phase[i] = (i / count) * Math.PI * 6;
      heightSpeed[i] = 0.72 + Math.random() * 0.7;
      radiusScale[i] = 0.3 + Math.random() * 0.95;
      delay[i] = (i / count) * 0.85;
    }
    return {
      phase,
      heightSpeed,
      radiusScale,
      delay,
      palette: colors.map((c) => new THREE.Color(c)),
    };
  }, [colors]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      mesh.setColorAt(i, data.palette[i % 3]);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (trigger !== lastTriggerRef.current && trigger > 0) {
      lastTriggerRef.current = trigger;
      startRef.current = state.clock.elapsedTime;
    }
    const elapsed = state.clock.elapsedTime - startRef.current;
    const duration = 3.5;
    if (elapsed < 0 || elapsed > duration) {
      if (mesh.visible) mesh.visible = false;
      return;
    }
    mesh.visible = true;

    for (let i = 0; i < count; i++) {
      const localT = elapsed - data.delay[i];
      if (localT < 0) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const p = Math.min(1, localT / 2.4);
      const fade = Math.sin(p * Math.PI);
      const theta = data.phase[i] + localT * 2.1;
      const r = data.radiusScale[i] * (0.28 + p * 0.9);
      dummy.position.set(
        origin[0] + Math.cos(theta) * r,
        origin[1] + localT * data.heightSpeed[i],
        origin[2] + Math.sin(theta) * r
      );
      dummy.rotation.set(localT * 1.8, theta, localT);
      dummy.scale.setScalar(fade * (0.65 + (i % 3) * 0.25));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[starGeom, undefined, count]} visible={false} renderOrder={5}>
      <meshStandardMaterial
        color="#DCEBFF"
        emissive="#60A5FA"
        emissiveIntensity={2.3}
        metalness={0.6}
        roughness={0.18}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/** Gift 04: Two staggered golden firework starbursts + gently falling snow crystals */
function GoldenFireworksParticles({
  trigger,
  colors,
  origin,
}: {
  trigger: number;
  colors: [string, string, string];
  origin: [number, number, number];
}) {
  const count = 128; // 2 shells of 64 sparks
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const startRef = useRef(-999);
  const lastTriggerRef = useRef(0);

  const data = useMemo(() => {
    const dir = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    const shellOffset = new Float32Array(count * 3);
    const shellDelay = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const shell = i < 64 ? 0 : 1;
      const phi = Math.acos(1 - 2 * ((i % 64) + 0.5) / 64);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i % 64);
      dir[i * 3] = Math.sin(phi) * Math.cos(theta);
      dir[i * 3 + 1] = Math.cos(phi);
      dir[i * 3 + 2] = Math.sin(phi) * Math.sin(theta);
      speed[i] = 1.45 + Math.random() * 0.9;
      shellOffset[i * 3] = shell === 0 ? -0.45 : 0.48;
      shellOffset[i * 3 + 1] = shell === 0 ? 1.85 : 2.15;
      shellOffset[i * 3 + 2] = shell === 0 ? -0.2 : 0.15;
      shellDelay[i] = shell === 0 ? 0.52 : 1.05;
    }
    return {
      dir,
      speed,
      shellOffset,
      shellDelay,
      palette: colors.map((c) => new THREE.Color(c)),
    };
  }, [colors]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      mesh.setColorAt(i, data.palette[i % 3 === 2 ? 0 : i % 3]);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (trigger !== lastTriggerRef.current && trigger > 0) {
      lastTriggerRef.current = trigger;
      startRef.current = state.clock.elapsedTime;
    }
    const elapsed = state.clock.elapsedTime - startRef.current;
    const duration = 3.2;
    if (elapsed < 0 || elapsed > duration) {
      if (mesh.visible) mesh.visible = false;
      return;
    }
    mesh.visible = true;

    for (let i = 0; i < count; i++) {
      const localT = elapsed - data.shellDelay[i];
      if (localT < 0 || localT > 1.75) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const p = localT / 1.75;
      const drag = 1 - Math.exp(-localT * 2.2);
      const fade = Math.max(0, 1 - Math.pow(p, 1.45));
      const i3 = i * 3;
      dummy.position.set(
        origin[0] + data.shellOffset[i3] + data.dir[i3] * data.speed[i] * drag,
        origin[1] + data.shellOffset[i3 + 1] + data.dir[i3 + 1] * data.speed[i] * drag - 0.55 * localT * localT,
        origin[2] + data.shellOffset[i3 + 2] + data.dir[i3 + 2] * data.speed[i] * drag
      );
      dummy.rotation.set(localT * 3, localT * 2, 0);
      dummy.scale.set(0.036 * fade, 0.09 * fade, 0.036 * fade);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} visible={false} renderOrder={6}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="#FFF5CC"
        emissive="#F5C76B"
        emissiveIntensity={2.8}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Gift-Specific Emerging 3D Interior Keepsakes                      */
/* ------------------------------------------------------------------ */

export function GoldenLuxuryCore({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Group | null>(null);
  useFrame((state) => {
    if (!ref.current || !visible) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.9;
    ref.current.position.y = Math.sin(t * 2.1) * 0.06;
  });
  return (
    <group ref={ref} visible={visible}>
      <mesh>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#FFF7DC"
          emissive="#FFD166"
          emissiveIntensity={3.0}
          metalness={0.9}
          roughness={0.12}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.38, 0.015, 8, 36]} />
        <meshStandardMaterial
          color="#F5C76B"
          emissive="#FFD166"
          emissiveIntensity={1.4}
          metalness={0.95}
          roughness={0.15}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 3, Math.PI / 4, 0]}>
        <torusGeometry args={[0.46, 0.01, 8, 36]} />
        <meshStandardMaterial color="#FFF0C2" metalness={0.95} roughness={0.15} />
      </mesh>
    </group>
  );
}

export function RedHeartGem({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Group | null>(null);
  const geom = useMemo(() => {
    const g = createHeartGeometry();
    g.center();
    return g;
  }, []);
  useEffect(() => () => geom.dispose(), [geom]);

  useFrame((state) => {
    if (!ref.current || !visible) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 1.15;
    const beat = 1 + Math.sin(t * 4.5) * 0.06;
    ref.current.scale.setScalar(1.15 * beat);
  });

  return (
    <group ref={ref} visible={visible}>
      <mesh geometry={geom}>
        <meshStandardMaterial
          color="#FF4D6D"
          emissive="#E11D48"
          emissiveIntensity={2.0}
          metalness={0.45}
          roughness={0.18}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.014, 8, 32]} />
        <meshStandardMaterial
          color="#FFE5EA"
          emissive="#FF8DA1"
          emissiveIntensity={1.1}
        />
      </mesh>
    </group>
  );
}

export function MidnightWishCard3D({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Group | null>(null);
  const starGeom = useMemo(() => {
    const g = createStarShapeGeometry(0.12, 0.042);
    g.center();
    return g;
  }, []);
  useEffect(() => () => starGeom.dispose(), [starGeom]);

  useFrame((state) => {
    if (!ref.current || !visible) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = Math.sin(t * 0.9) * 0.24;
    ref.current.rotation.z = Math.sin(t * 0.7) * 0.06;
    ref.current.position.y = Math.sin(t * 1.9) * 0.06;
  });

  return (
    <group ref={ref} visible={visible}>
      {/* Luminous floating wish card */}
      <mesh>
        <boxGeometry args={[0.62, 0.82, 0.025]} />
        <meshStandardMaterial
          color="#0F2552"
          emissive="#2563EB"
          emissiveIntensity={0.95}
          metalness={0.62}
          roughness={0.22}
        />
      </mesh>
      {/* Glowing silver border frame */}
      <mesh position={[0, 0, 0.002]}>
        <boxGeometry args={[0.66, 0.86, 0.012]} />
        <meshStandardMaterial
          color="#E2ECFF"
          emissive="#60A5FA"
          emissiveIntensity={1.55}
          toneMapped={false}
        />
      </mesh>
      {/* Star sigil on card front */}
      <mesh geometry={starGeom} position={[0, 0.14, 0.022]}>
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#93C5FD"
          emissiveIntensity={2.8}
          toneMapped={false}
        />
      </mesh>
      {/* Delicate glowing text line bars */}
      {[-0.08, -0.18, -0.26].map((ly, i) => (
        <mesh key={i} position={[0, ly, 0.019]}>
          <boxGeometry args={[i === 2 ? 0.26 : 0.4, 0.022, 0.008]} />
          <meshStandardMaterial
            color="#DBEAFE"
            emissive="#93C5FD"
            emissiveIntensity={1.7}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function MiniChristmasTree3D({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Group | null>(null);
  const starRef = useRef<THREE.Mesh | null>(null);

  const garlandGeom = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 50; i++) {
      const t = i / 50;
      const y = -0.35 + t * 1.15;
      const r = (1 - t * 0.88) * 0.46 + 0.03;
      const a = t * 3.8 * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.011, 6, false);
  }, []);

  useEffect(() => () => garlandGeom.dispose(), [garlandGeom]);

  useFrame((state) => {
    if (!ref.current || !visible) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.55;
    if (starRef.current) {
      starRef.current.rotation.z = t * 1.3;
      starRef.current.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
    }
  });

  const bulbs = useMemo(() => {
    const arr: { pos: [number, number, number]; color: string }[] = [];
    for (let i = 0; i < 16; i++) {
      const t = i / 16;
      const y = -0.3 + t * 1.05;
      const r = (1 - t * 0.82) * 0.45 + 0.04;
      const a = t * 4.5 * Math.PI * 2;
      arr.push({
        pos: [Math.cos(a) * r, y, Math.sin(a) * r],
        color: i % 3 === 0 ? "#F5C76B" : i % 3 === 1 ? "#EF4444" : "#FFFFFF",
      });
    }
    return arr;
  }, []);

  return (
    <group ref={ref} visible={visible}>
      {/* Golden base pot */}
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.14, 0.11, 0.18, 14]} />
        <meshStandardMaterial color="#D4A449" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Tiered emerald boughs */}
      <mesh position={[0, -0.14, 0]} castShadow>
        <coneGeometry args={[0.48, 0.48, 10]} />
        <meshStandardMaterial color="#0E523F" roughness={0.58} metalness={0.14} emissive="#063326" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 0.18, 0]} castShadow>
        <coneGeometry args={[0.37, 0.44, 10]} />
        <meshStandardMaterial color="#12664E" roughness={0.54} metalness={0.14} emissive="#07402F" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <coneGeometry args={[0.25, 0.38, 10]} />
        <meshStandardMaterial color="#16795D" roughness={0.5} metalness={0.15} emissive="#094C39" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <coneGeometry args={[0.15, 0.28, 10]} />
        <meshStandardMaterial color="#1A8C6B" roughness={0.48} metalness={0.16} emissive="#0B5A44" emissiveIntensity={0.6} />
      </mesh>
      {/* Spiral gold garland */}
      <mesh geometry={garlandGeom}>
        <meshStandardMaterial
          color="#F5C76B"
          emissive="#F5C76B"
          emissiveIntensity={1.2}
          metalness={0.9}
          roughness={0.16}
        />
      </mesh>
      {/* Tiny ornaments & fairy lights */}
      {bulbs.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshStandardMaterial
            color={b.color}
            emissive={b.color}
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* Glowing North Star topper */}
      <mesh ref={starRef} position={[0, 0.94, 0]}>
        <octahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial
          color="#FFF7DC"
          emissive="#FFD166"
          emissiveIntensity={3.2}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
