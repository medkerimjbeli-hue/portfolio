"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Abstract "signal core": a faceted icosahedron with a wireframe shell and an orbiting
 * particle ring. Geometry is procedural (no assets to download). The parent toggles
 * `active` so nothing renders while the hero is off-screen or the tab is hidden.
 */
function Core({ accent, accent2 }: { accent: string; accent2: string }) {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });

  const ring = useMemo(() => {
    const count = 900;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 * 7;
      const r = 2.3 + Math.sin(i * 12.9898) * 0.35;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(i * 78.233) * 0.18;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    pointer.current.x += (state.pointer.x - pointer.current.x) * 0.05;
    pointer.current.y += (state.pointer.y - pointer.current.y) * 0.05;
    g.rotation.y += delta * 0.18;
    g.rotation.x = 0.35 + pointer.current.y * 0.25;
    g.rotation.z = pointer.current.x * 0.15;
    if (shell.current) shell.current.rotation.y -= delta * 0.3;
  });

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.25, 1]} />
        <meshStandardMaterial color={accent} metalness={0.55} roughness={0.25} flatShading emissive={accent} emissiveIntensity={0.18} />
      </mesh>
      <mesh ref={shell} scale={1.55}>
        <icosahedronGeometry args={[1.25, 2]} />
        <meshBasicMaterial color={accent2} wireframe transparent opacity={0.22} />
      </mesh>
      <group rotation={[0.45, 0, 0.15]}>
        <points geometry={ring}>
          <pointsMaterial color={accent2} size={0.025} sizeAttenuation transparent opacity={0.85} />
        </points>
      </group>
    </group>
  );
}

export default function HeroScene({ active, dark }: { active: boolean; dark: boolean }) {
  const accent = dark ? "#8B5CF6" : "#7545E8";
  const accent2 = dark ? "#38BDF8" : "#168ED0";
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden
    >
      <ambientLight intensity={dark ? 0.35 : 0.6} />
      <directionalLight position={[4, 5, 3]} intensity={1.6} color={accent2} />
      <directionalLight position={[-5, -2, -3]} intensity={1.1} color={accent} />
      <Core accent={accent} accent2={accent2} />
    </Canvas>
  );
}
