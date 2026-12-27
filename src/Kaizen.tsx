import React from 'react';
import * as THREE from 'three';
import { cloth } from './textures';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Pose = {
  lean: number; twist: number; drop: number; head: number;
  lS: number; lE: number; rS: number; rE: number; lOut: number; rOut: number;
  lH: number; lK: number; rH: number; rK: number;
};

type V = [number, number, number];
export const EMBER = { skin: '#f0bd9c', main: '#24202b', accent: '#c81e32', tip: '#d0102c', hair: '#1b1519', shirt: '#d9d6de', metal: '#d8a93a', pants: '#24202b', tail: '#c81e32', eye: '#e8871e', brow: '#1b1519', boot: '#c81e32', storm: false };
export const STORM: typeof EMBER = { skin: '#f3c9ad', main: '#e9edf5', accent: '#1f4e8c', tip: '#3fa9f5', hair: '#cdd6e4', shirt: '#1a2744', metal: '#aab6c8', pants: '#1a2238', tail: '#e9edf5', eye: '#2fc4ff', brow: '#8c9ab5', boot: '#24365e', storm: true };
const Theme = React.createContext(EMBER);
const Mouth = React.createContext(0);

const grad = (() => {
  const t = new THREE.DataTexture(new Uint8Array([85, 85, 95, 255, 140, 140, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 4, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// Cahaya tepi (rim light) supaya siluet terpisah dari latar
const rim = (shader: { fragmentShader: string }) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    'outgoingLight += vec3(0.45, 0.55, 0.9) * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0) * 0.55;\n#include <opaque_fragment>',
  );
};

// Bagian tubuh dengan warna toon, tekstur kain, dan garis tepi
const P: React.FC<{ g: React.ReactElement; c: string; p?: V; r?: V; s?: V; line?: boolean; glow?: number }> = ({ g, c, p, r, s, line = true, glow = 0 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh castShadow>
      {g}
      <meshToonMaterial color={c} map={c.startsWith('#f') && !glow ? undefined : cloth} onBeforeCompile={rim} gradientMap={grad} emissive={c} emissiveIntensity={glow} />
    </mesh>
    {line && (
      <mesh scale={1.07}>
        {g}
        <meshBasicMaterial color="#0b080c" side={THREE.BackSide} />
      </mesh>
    )}
  </group>
);

const cap = (r: number, l: number) => <capsuleGeometry args={[r, l, 12, 32]} />;
const ball = (r: number) => <sphereGeometry args={[r, 40, 32]} />;
const cone = (r: number, h: number) => <coneGeometry args={[r, h, 16]} />;
const cyl = (a: number, b: number, h: number) => <cylinderGeometry args={[a, b, h, 32]} />;

// Geometri halus, dibuat sekali lalu dipakai ulang
const cache = new Map<string, THREE.BufferGeometry>();
const once = (key: string, build: () => THREE.BufferGeometry) => {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = build()));
  return <primitive object={g} attach="geometry" />;
};
// Kotak bersudut bulat
const box = (x: number, y: number, z: number) =>
  once(`b${x},${y},${z}`, () => new RoundedBoxGeometry(x, y, z, 5, Math.min(x, y, z) * 0.48));
// Bentuk putar dari profil [jari-jari, tinggi]: untuk badan, lengan, dan kaki
const shape = (key: string, pts: [number, number][]) =>
  once(key, () => {
    const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)));
    const path = curve.getPoints(40).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
    const g = new THREE.LatheGeometry(path, 40);
    g.computeVertexNormals();
    return g;
  });
// Anggota badan: tebal di atas, sedikit berotot, mengecil ke bawah
const limb = (top: number, belly: number, end: number, len: number) =>
  shape(`l${top},${belly},${end},${len}`, [
    [0, -len / 2 - end * 0.6], [end * 0.8, -len / 2 - end * 0.3], [end, -len / 2 + len * 0.08],
    [belly, len * 0.14], [top, len / 2 - len * 0.08], [top * 0.8, len / 2 + top * 0.3], [0, len / 2 + top * 0.6],
  ]);

const Arm: React.FC<{ side: number; s: number; e: number; out: number }> = ({ side, s, e, out }) => {
  const t = React.useContext(Theme);
  return (
  <group position={[side * 0.37, 0.62, 0]} rotation={[s, 0, side * out]}>
    <P g={ball(0.135)} c={t.main} />
    <P g={limb(0.112, 0.108, 0.082, 0.36)} c={t.main} p={[0, -0.2, 0]} />
    <P g={cyl(0.12, 0.11, 0.12)} c={t.accent} p={[0, -0.37, 0]} />
    <group position={[0, -0.42, 0]} rotation={[e, 0, 0]}>
      <P g={ball(0.078)} c={t.skin} line={false} />
      <P g={limb(0.08, 0.086, 0.052, 0.32)} c={t.skin} p={[0, -0.19, 0]} />
      <P g={cyl(0.098, 0.082, 0.13)} c={t.main} p={[0, -0.34, 0]} />
      <P g={ball(0.082)} c={t.main} p={[0, -0.46, 0.012]} s={[0.95, 1.1, 1]} />
      <P g={cap(0.028, 0.05)} c={t.main} p={[-side * 0.062, -0.45, 0.05]} r={[0.5, 0, -side * 0.5]} />
      <P g={cyl(0.082, 0.082, 0.035)} c={t.accent} p={[0, -0.415, 0.008]} line={false} />
    </group>
  </group>
  );
};

const Leg: React.FC<{ side: number; h: number; k: number }> = ({ side, h, k }) => {
  const t = React.useContext(Theme);
  return (
  <group position={[side * 0.17, 0, 0]} rotation={[h, 0, side * 0.05]}>
    <P g={limb(0.158, 0.146, 0.112, 0.46)} c={t.pants} p={[0, -0.25, 0]} />
    <P g={ball(0.112)} c={t.pants} p={[0, -0.52, 0]} line={false} />
    <group position={[0, -0.52, 0]} rotation={[k, 0, 0]}>
      <P g={limb(0.112, 0.138, 0.095, 0.36)} c={t.pants} p={[0, -0.16, 0]} />
      <P g={cyl(0.125, 0.125, 0.08)} c={t.accent} p={[0, -0.34, 0]} />
      <P g={cyl(0.11, 0.12, 0.22)} c={t.hair} p={[0, -0.48, 0]} />
      <P g={cap(0.1, 0.17)} c={t.boot} p={[0, -0.62, 0.075]} r={[Math.PI / 2, 0, 0]} s={[1.08, 1, 0.78]} />
      <P g={box(0.235, 0.05, 0.4)} c={t.shirt} p={[0, -0.7, 0.08]} />
    </group>
  </group>
  );
};

const Head: React.FC = () => {
  const t = React.useContext(Theme);
  const open = React.useContext(Mouth);
  return (
  <group>
    <P g={cyl(0.085, 0.095, 0.14)} c={t.skin} p={[0, 0.02, 0]} />
    <group position={[0, 0.3, 0]}>
      <P g={shape('head', [[0, -0.265], [0.07, -0.25], [0.155, -0.18], [0.222, -0.07], [0.243, 0.05], [0.222, 0.16], [0.14, 0.232], [0, 0.255]])} c={t.skin} s={[1, 1, 0.97]} />
      {[-1, 1].map((x) => (
        <P key={x} g={ball(0.048)} c={t.skin} p={[x * 0.238, -0.01, -0.01]} s={[0.55, 1, 0.75]} />
      ))}
            {[-1, 1].map((x) => (
        <group key={x} position={[x * 0.09, 0.0, 0.222]} rotation={[0, x * 0.28, 0]}>
          <P g={ball(0.048)} c="#ffffff" s={[1.15, 0.72, 0.35]} line={false} />
          <P g={ball(0.03)} c={t.eye} p={[-x * 0.006, -0.002, 0.016]} s={[0.9, 1.05, 0.35]} line={false} glow={0.35} />
          <P g={ball(0.012)} c="#1a0c08" p={[-x * 0.006, -0.002, 0.027]} s={[1, 1.2, 0.4]} line={false} />
          <P g={box(0.125, 0.022, 0.02)} c={t.brow} p={[0, 0.043, 0.014]} r={[0, 0, x * 0.16]} line={false} />
          <P g={box(0.13, 0.028, 0.025)} c={t.brow} p={[0, 0.092, 0.012]} r={[0, 0, x * 0.3]} line={false} />
        </group>
      ))}
      <P g={cone(0.016, 0.05)} c="#e2a988" p={[0, -0.06, 0.24]} r={[0.5, 0, 0]} line={false} />
      <P g={ball(0.042)} c="#5c1f22" p={[0, -0.135 - open * 0.012, 0.212]} s={[1 - open * 0.15, 0.17 + open * 0.75, 0.3]} line={false} />
      {/* Rambut */}
      <P g={ball(0.272)} c={t.hair} p={[0, 0.075, -0.055]} s={[1, 0.98, 0.98]} />
      {new Array(22).fill(0).map((_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const high = i % 2;
        const front = Math.cos(a) > 0.55;
        if (front) return null; // bagian depan sudah diisi poni
        const y = high ? 0.24 : 0.14;
        const q = new THREE.Euler().setFromQuaternion(
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a) * 0.85, high ? 0.55 : 0.1, Math.cos(a) * 0.4 - 0.75).normalize()),
        );
        const pos: V = [Math.sin(a) * 0.19, y + (front ? 0.02 : 0), Math.cos(a) * 0.16 - 0.04];
        return (
          <group key={i} position={pos} rotation={q}>
            <P g={cone(0.105, 0.34)} c={t.hair} line={false} />
            <P g={cone(0.047, 0.14)} c={t.tip} p={[0, 0.102, 0]} glow={0.35} line={false} />
          </group>
        );
      })}
      {[-0.13, -0.035, 0.07, 0.15].map((x, i) => (
        <P key={i} g={cone(0.06, 0.17)} c={t.hair} p={[x, 0.185 - (i % 2) * 0.015, 0.205]} r={[Math.PI - 0.45, 0, x * 1.8 + 0.2]} s={[1, 1, 0.45]} line={false} />
      ))}
    </group>
  </group>
  );
};

export const Kaizen: React.FC<{ pose: Pose; flap: number; wind: number; theme?: typeof EMBER; mouth?: number }> = ({ pose: o, flap, wind, theme: t = EMBER, mouth = 0 }) => (
  <Theme.Provider value={t}>
  <Mouth.Provider value={mouth}>
  <group position={[0, 1.35 - o.drop, 0]} rotation={[0, o.twist, 0]}>
    {/* Pinggul dan sabuk */}
    <P g={shape('hip', [[0, -0.15], [0.17, -0.12], [0.26, -0.03], [0.245, 0.08], [0.22, 0.13], [0, 0.14]])} c={t.main} s={[1, 1, 0.75]} />
    <P g={cyl(0.265, 0.265, 0.09)} c="#4a2a22" p={[0, 0.09, 0]} s={[1, 1, 0.78]} />
    <P g={box(0.13, 0.1, 0.05)} c={t.metal} p={[0, 0.09, 0.215]} />
    {/* Ekor mantel */}
    {[-1, 1].map((x) => (
      <group key={x} position={[x * 0.17, 0.05, -0.17]} rotation={[wind + Math.sin(flap + x) * 0.12, x * 0.25, x * (0.13 + wind * 0.12)]}>
        <P g={box(0.27, 0.48, 0.035)} c={t.tail} p={[0, -0.25, 0]} />
        <group position={[0, -0.49, 0]} rotation={[wind * 0.4 + Math.sin(flap * 1.3 + x) * 0.18, 0, 0]}>
          <P g={box(0.25, 0.36, 0.03)} c={t.tail} p={[x * 0.02, -0.17, 0]} />
          <P g={cone(0.16, 0.2)} c={t.tail} p={[x * 0.04, -0.43, 0]} r={[Math.PI, 0, x * 0.2]} s={[1, 1, 0.14]} />
        </group>
      </group>
    ))}
    <group rotation={[o.lean, 0, 0]}>
      {/* Badan dan jaket */}
      <P g={shape('waist', [[0, 0.07], [0.21, 0.09], [0.198, 0.22], [0.235, 0.34], [0.275, 0.46], [0, 0.47]])} c={t.shirt} s={[1, 1, 0.72]} />
      <P g={shape('chest', [[0, 0.38], [0.255, 0.4], [0.31, 0.52], [0.338, 0.63], [0.3, 0.72], [0.17, 0.775], [0, 0.79]])} c={t.main} s={[1, 1, 0.68]} />
      <P g={box(0.15, 0.36, 0.04)} c={t.shirt} p={[0, 0.53, 0.212]} line={false} />
      {[-1, 1].map((x) => (
        <group key={x}>
          <P g={box(0.075, 0.42, 0.06)} c={t.accent} p={[x * 0.115, 0.53, 0.215]} r={[0, 0, -x * 0.13]} />
          <P g={box(0.15, 0.2, 0.05)} c={t.accent} p={[x * 0.15, 0.77, 0.07]} r={[-0.15, x * 0.6, -x * 0.45]} />
          <P g={cone(0.06, 0.2)} c={t.tip} p={[x * 0.21, 0.55, 0.19]} r={[0, 0, -x * 0.5]} s={[1, 1, 0.3]} line={false} glow={0.25} />
        </group>
      ))}
      {t.storm && (
        <group>
          <P g={box(0.2, 0.46, 0.035)} c={t.accent} p={[0, -0.12, 0.215]} />
          <P g={box(0.09, 0.09, 0.02)} c={t.tip} p={[0, -0.16, 0.24]} r={[0, 0, Math.PI / 4]} line={false} glow={0.5} />
          {[-1, 1].map((x) => (
            <P key={x} g={box(0.2, 0.07, 0.3)} c={t.accent} p={[x * 0.34, 0.75, 0]} r={[0, 0, -x * 0.25]} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <P key={i} g={ball(0.05 - i * 0.004)} c={i === 4 ? t.tip : t.hair} p={[0.24 + Math.sin(flap + i) * 0.012 * i, 0.98 - i * 0.075, -0.1]} />
          ))}
        </group>
      )}
      <group position={[0, 0.74, 0]} rotation={[o.head, -o.twist * 0.5, 0]}>
        <Head />
      </group>
      <Arm side={-1} s={o.rS} e={o.rE} out={o.rOut} />
      <Arm side={1} s={o.lS} e={o.lE} out={o.lOut} />
    </group>
    <Leg side={-1} h={o.rH} k={o.rK} />
    <Leg side={1} h={o.lH} k={o.lK} />
  </group>
  </Mouth.Provider>
  </Theme.Provider>
);
