// src/components/systems/ink-fluid/InkFluidScene.tsx
//
// The ONLY module in the app that imports `three` / @react-three/fiber, so the
// bundler emits it as a separate async chunk that is fetched only when
// InkFluidLayer's capability gate passes (desktop / high-core / motion-allowed).
// On mobile the gate returns false, this module is never imported, and its chunk
// never ships (phase-03 risk 2).
//
// A full-viewport orthographic plane running a slow, monochrome, domain-warped
// fBm ink shader graded to the Ink & Aurum palette. Behind the hero only; DPR
// capped [1, 1.5]; frameloop switches to `never` when paused (hero off-screen) so
// the GPU idles. Subtle by construction — must never fight the H1's contrast.

"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float u_time;
  uniform vec2  u_res;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      v += amp * noise(p);
      p *= 2.02;
      amp *= 0.5;
    }
    return v;
  }
  void main() {
    vec2 uv = vUv;
    float aspect = u_res.x / max(1.0, u_res.y);
    uv.x *= aspect;
    float t = u_time * 0.03;

    // Domain-warped ink volumes (slow).
    vec2 q = vec2(fbm(uv * 1.6 + vec2(0.0, t)), fbm(uv * 1.6 + vec2(5.2, -t)));
    vec2 r = vec2(
      fbm(uv * 1.6 + 3.0 * q + vec2(1.7, 9.2) + t * 0.6),
      fbm(uv * 1.6 + 3.0 * q + vec2(8.3, 2.8) - t * 0.5)
    );
    float v = fbm(uv * 1.6 + 2.5 * r);
    v = smoothstep(0.25, 0.95, v);

    vec3 ink   = vec3(0.027, 0.027, 0.035); // ink-0  #070709
    vec3 slate = vec3(0.086, 0.094, 0.118); // cool volume
    vec3 paper = vec3(0.914, 0.894, 0.847); // paper  #E9E4D8 wisp
    vec3 aur   = vec3(0.612, 0.486, 0.235); // aurum-deep #9C7C3C core hint

    vec3 col = mix(ink, slate, v);
    col = mix(col, paper, smoothstep(0.72, 0.98, v) * 0.06);
    col += aur * smoothstep(0.9, 1.0, length(r)) * 0.02;

    // Vignette so edges fall back to pure ink.
    vec2 c = vUv - 0.5;
    float vig = smoothstep(0.9, 0.2, dot(c, c) * 2.2);
    col = mix(ink, col, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function InkPlane() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ u_time: { value: 0 }, u_res: { value: new THREE.Vector2(1, 1) } }),
    [],
  );

  useFrame((state, delta) => {
    if (!mat.current) return;
    mat.current.uniforms.u_time!.value += delta;
    const size = state.size;
    mat.current.uniforms.u_res!.value.set(size.width, size.height);
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

export default function InkFluidScene({ paused }: { paused: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={paused ? "never" : "always"}
      gl={{ antialias: false, powerPreference: "low-power", alpha: true }}
      orthographic
      camera={{ position: [0, 0, 1] }}
      style={{ width: "100%", height: "100%" }}
    >
      <InkPlane />
    </Canvas>
  );
}
