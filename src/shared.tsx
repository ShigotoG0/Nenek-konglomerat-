import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Kaizen, Pose } from './Kaizen';

const c = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

export const idle: Pose = { lean: 0.03, twist: 0, drop: 0.03, head: 0, lS: 0.05, lE: -0.25, rS: 0.05, rE: -0.25, lOut: 0.2, rOut: 0.2, lH: -0.05, lK: 0.08, rH: 0.05, rK: 0.08 };
export const ready: Pose = { lean: 0.22, twist: 0.2, drop: 0.2, head: -0.1, lS: -0.7, lE: -1.5, rS: 0.35, rE: -1.7, lOut: 0.25, rOut: 0.3, lH: -0.7, lK: 0.9, rH: 0.25, rK: 0.6 };
export const windup: Pose = { lean: 0.12, twist: -0.65, drop: 0.2, head: 0, lS: -1.35, lE: -0.4, rS: 0.95, rE: -2.0, lOut: 0.2, rOut: 0.35, lH: -0.75, lK: 0.85, rH: 0.45, rK: 0.45 };
export const punch: Pose = { lean: 0.32, twist: 0.6, drop: 0.24, head: -0.2, lS: 0.6, lE: -1.9, rS: -1.75, rE: -0.05, lOut: 0.35, rOut: -0.05, lH: -0.9, lK: 0.95, rH: 0.7, rK: 0.25 };

export const run = (f: number): Pose => {
  const p = f * 0.52;
  const s = Math.sin(p);
  return { lean: 0.38, twist: s * 0.12, drop: 0.08 - Math.abs(Math.cos(p)) * 0.09, head: -0.25,
    lS: s * 1.0, lE: -1.4, rS: -s * 1.0, rE: -1.4, lOut: 0.12, rOut: 0.12,
    lH: -s * 0.95 - 0.15, lK: 0.25 + Math.max(0, Math.cos(p)) * 1.35, rH: s * 0.95 - 0.15, rK: 0.25 + Math.max(0, -Math.cos(p)) * 1.35 };
};

export const mix = (a: Pose, b: Pose, t: number): Pose =>
  Object.fromEntries(Object.keys(a).map((k) => [k, a[k as keyof Pose] + (b[k as keyof Pose] - a[k as keyof Pose]) * t])) as Pose;

export const poseAt = (f: number): Pose => {
  const e = (from: number, to: number) => interpolate(f, [from, to], [0, 1], { ...c, easing: Easing.inOut(Easing.cubic) });
  if (f < 42) return mix(idle, ready, e(10, 32));
  if (f < 82) return mix(ready, run(f - 42), e(42, 52));
  if (f < 100) return mix(run(f - 42), windup, e(82, 96));
  if (f < 128) return mix(windup, punch, interpolate(f, [100, 105], [0, 1], { ...c, easing: Easing.out(Easing.cubic) }));
  return mix(punch, ready, e(130, 148));
};

export const OldCamera: React.FC<{ frame: number; x: number }> = ({ frame, x }) => {
  const camera = useThree((s) => s.camera);
  const hit = frame >= 105 && frame < 120 ? (120 - frame) / 15 : 0;
  const z = interpolate(frame, [0, 42, 82, 105, 150], [4.3, 4.8, 5.4, 4.3, 4.9], c);
  camera.position.set(x * 0.7 + Math.sin(frame * 2.7) * hit * 0.08, 1.55 + Math.cos(frame * 3.3) * hit * 0.08, z);
  camera.lookAt(x * 0.85 + interpolate(frame, [95, 108], [0, 0.35], c), 1.25, 0);
  return null;
};

export const Flames: React.FC<{ frame: number; x: number; y: number; z: number; spread: number; rise: number; n: number; size: number; id: string }> = ({ frame, x, y, z, spread, rise, n, size, id }) => (
  <>
    {new Array(n).fill(0).map((_, i) => {
      const life = 14 + random(`${id}l${i}`) * 18;
      const t = ((frame + random(`${id}o${i}`) * life) % life) / life;
      const a = random(`${id}a${i}`) * Math.PI * 2;
      const r = random(`${id}r${i}`) * spread;
      return (
        <mesh key={i} position={[x + Math.cos(a) * r, y + t * rise, z + Math.sin(a) * r]} scale={(1 - t) * size}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={i % 3 === 0 ? '#ffd45a' : i % 3 === 1 ? '#ff6a1f' : '#ff2a3d'} transparent opacity={0.85 * (1 - t)} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      );
    })}
  </>
);

