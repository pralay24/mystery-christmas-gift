"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface VolumetricBeamProps {
  color?: string;
  opacity?: number;
  height?: number;
  topRadius?: number;
  bottomRadius?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  invertFade?: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uInvertFade;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    // Soft cylinder silhouette falloff
    float rim = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float softEdge = pow(rim, 1.85);

    // GLSL-safe vertical gradient (edge0 strictly < edge1)
    // Overhead beam: bright toward top, softens smoothly toward floor
    float topDown = smoothstep(0.0, 0.55, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
    // Gift eruption beam: bright near box opening (bottom), dissipates upward
    float bottomUp = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.14, 1.0, vUv.y));
    float vertical = mix(topDown, bottomUp, uInvertFade);

    float shimmer = 0.88 + 0.12 * sin(vUv.x * 18.849 + uTime * 0.9) * sin(vUv.y * 10.0 - uTime * 0.6);
    float alpha = softEdge * vertical * uOpacity * shimmer;

    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function VolumetricBeam({
  color = "#F5C76B",
  opacity = 0.2,
  height = 5.5,
  topRadius = 0.45,
  bottomRadius = 2.6,
  position = [0, 2.2, 0],
  rotation = [0, 0, 0],
  invertFade = false,
}: VolumetricBeamProps) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
      uInvertFade: { value: invertFade ? 1 : 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uColor.value.set(color);
    matRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uOpacity.value,
      opacity,
      0.08
    );
    matRef.current.uniforms.uInvertFade.value = invertFade ? 1 : 0;
  });

  return (
    <mesh position={position} rotation={rotation} renderOrder={2}>
      <cylinderGeometry args={[topRadius, bottomRadius, height, 32, 1, true]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
