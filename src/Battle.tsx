import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Kaizen, Pose, STORM } from './Kaizen';
import { Flames } from './shared';
import { stone } from './textures';
import timeline from './timeline.json';
import voice from './voice.json';
import { ASTER, HITS, KAIZEN, SHOTS, SHOTS_FX, sample } from './choreo';

const c = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const mirror = (p: Pose): Pose => ({ ...p, twist: -p.twist, lS: p.rS, rS: p.lS, lE: p.rE, rE: p.lE, lOut: p.rOut, rOut: p.lOut, lH: p.rH, rH: p.lH, lK: p.rK, rK: p.lK });
const hitNow = (t: number) => HITS.reduce((m, [at, , , s]) => (t >= at && t < at + 0.7 ? Math.max(m, s * (1 - (t - at) / 0.7)) : m), 0);

// Waktu video (120 detik) -> waktu koreografi (90 detik); koreografi ditahan saat dialog
const toStory = (T: number) => {
  let s = T;
  for (const [at, len] of timeline.holds) s -= Math.min(len, Math.max(0, s - at));
  return s;
};
const speakingAt = (T: number) => timeline.lines.findIndex((l, i) => T >= l.at - 0.3 && T < l.at + ((voice.dur as number[])[i] ?? l.max) + 0.15);
const mouthAt = (T: number, who: string) => {
  const i = speakingAt(T);
  const l = timeline.lines[i];
  if (!l || l.who !== who || T < l.at) return 0;
  const env = voice.env as number[];
  if (env.length) return env[Math.floor(T * 30)] ?? 0;
  return T < l.at + l.max ? Math.abs(Math.sin(T * 17)) * 0.8 : 0;
};

const Camera: React.FC<{ t: number; frame: number; talk?: { x: number; dir: number; k: number } }> = ({ t, frame, talk }) => {
  const camera = useThree((s) => s.camera);
  const shot = SHOTS.find((s) => t < s[1]) ?? SHOTS[SHOTS.length - 1];
  let k = Math.min(1, Math.max(0, (t - shot[0]) / (shot[1] - shot[0])));
  k = k * k * (3 - 2 * k);
  const m = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];
  const p = m(shot[2], shot[3]);
  const l = m(shot[4], shot[5]);
  const q = hitNow(t) * 0.09;
  camera.position.set(p[0] + Math.sin(frame * 2.7) * q, p[1] + Math.cos(frame * 3.3) * q, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  if (talk) {
    // Sorot dekat karakter yang sedang bicara, maju perlahan
    camera.position.set(talk.x + talk.dir * (1.7 - talk.k * 0.3), 2.0, 2.9 - talk.k * 0.35);
    camera.lookAt(talk.x, 1.9, 0);
  }
  return null;
};

const Lightning: React.FC<{ frame: number; x: number; y: number; n: number }> = ({ frame, x, y, n }) => {
  const seed = Math.floor(frame / 3);
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const a = random(`la${seed}-${i}`) * Math.PI * 2;
        let prev = new THREE.Vector3(x + Math.cos(a) * 0.65, y + random(`ly${seed}-${i}`) * 2.2, Math.sin(a) * 0.5);
        return new Array(4).fill(0).map((__, j) => {
          const next = prev.clone().add(new THREE.Vector3((random(`x${seed}${i}${j}`) - 0.5) * 0.4, 0.16, (random(`z${seed}${i}${j}`) - 0.5) * 0.2));
          const mid = prev.clone().add(next).multiplyScalar(0.5);
          const dir = next.clone().sub(prev);
          const len = dir.length();
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
          prev = next;
          return (
            <mesh key={`${i}-${j}`} position={mid} quaternion={q}>
              <cylinderGeometry args={[0.018, 0.018, len, 5]} />
              <meshBasicMaterial color={i % 2 ? '#cfefff' : '#3fa9f5'} />
            </mesh>
          );
        });
      })}
    </>
  );
};

const Orb: React.FC<{ p: [number, number, number]; r: number; color: string }> = ({ p, r, color }) => (
  <group position={p}>
    <mesh scale={r * 0.55}>
      <sphereGeometry args={[1, 20, 20]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
    {[1, 1.6].map((k) => (
      <mesh key={k} scale={r * k}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshBasicMaterial color={color} transparent opacity={0.5 / k} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

const Beam: React.FC<{ from: number; to: number; y: number; color: string; frame: number }> = ({ from, to, y, color, frame }) => (
  <group position={[(from + to) / 2, y, 0.1]} rotation={[0, 0, Math.PI / 2]}>
    {[0.08, 0.17, 0.3].map((r, i) => (
      <mesh key={r}>
        <cylinderGeometry args={[r * (1 + Math.sin(frame * 1.7 + i) * 0.12), r, Math.abs(to - from), 16, 1, true]} />
        <meshBasicMaterial color={i === 0 ? '#ffffff' : color} transparent opacity={[1, 0.6, 0.25][i]} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

const World: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <mesh position={[0, -0.36, 0]} receiveShadow>
      <cylinderGeometry args={[7, 5.6, 0.6, 48]} />
      <meshStandardMaterial color="#6d5d78" map={stone} bumpMap={stone} bumpScale={2.5} roughness={0.42} metalness={0.25} />
    </mesh>
    <mesh position={[0, -2.4, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[5.4, 3.6, 11]} />
      <meshStandardMaterial color="#33283f" flatShading />
    </mesh>
    {[2.2, 4.9, 5.05].map((r) => (
      <mesh key={r} position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r, r + 0.06, 72]} />
        <meshBasicMaterial color="#c9a6ff" transparent opacity={0.5} />
      </mesh>
    ))}
    {new Array(9).fill(0).map((_, i) => {
      const a = Math.PI * (0.95 + (i / 8) * 1.1);
      const h = 1.2 + random(`ph${i}`) * 2.4;
      return (
        <group key={i} position={[Math.cos(a) * 6.3, 0, Math.sin(a) * 6.3]}>
          <mesh position={[0, h / 2 - 0.1, 0]} rotation={[0, i, (random(`pt${i}`) - 0.5) * 0.15]}>
            <cylinderGeometry args={[0.28, 0.36, h, 7]} />
            <meshStandardMaterial color="#8a7796" map={stone} flatShading />
          </mesh>
          <mesh position={[0, h, 0]}>
            <boxGeometry args={[0.85, 0.2, 0.85]} />
            <meshStandardMaterial color="#9a88a6" map={stone} flatShading />
          </mesh>
        </group>
      );
    })}
    {new Array(60).fill(0).map((_, i) => {
      const a = (i / 60) * Math.PI * 2 + random(`ra${i}`);
      const r = 12 + random(`rr${i}`) * 9;
      return (
        <mesh key={i} position={[Math.cos(a) * r, -3 + random(`ry${i}`) * 10 + Math.sin(frame * 0.02 + i) * 0.2, Math.sin(a) * r]} rotation={[i, i * 2, frame * 0.003 * (i % 3)]} scale={0.3 + random(`rs${i}`) * 1.3}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#54456a" map={stone} flatShading />
        </mesh>
      );
    })}
    <mesh position={[0, 8, -24]}>
      <circleGeometry args={[3, 48]} />
      <meshBasicMaterial color="#f3dcff" transparent opacity={0.75} fog={false} />
    </mesh>
  </>
);

const Rain: React.FC<{ frame: number; amount: number }> = ({ frame, amount }) => {
  const count = Math.round(1100 * amount);
  const pts = new Float32Array(1100 * 6);
  for (let i = 0; i < count; i++) {
    const speed = 0.42 + random(`rv${i}`) * 0.2;
    const y = 10 - ((frame * speed + random(`rp${i}`) * 10.5) % 10.5);
    const x = (random(`rx_${i}`) - 0.5) * 22 - y * 0.12;
    const z = (random(`rz_${i}`) - 0.5) * 18;
    pts.set([x, y, z, x - 0.06, y + 0.45, z], i * 6);
  }
  return (
    <>
      <lineSegments key={Math.round(frame * 100)} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pts, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#b9c8ff" transparent opacity={0.38} depthWrite={false} />
      </lineSegments>
      {new Array(Math.round(60 * amount)).fill(0).map((_, i) => {
        const cycle = frame / 12 + random(`so${i}`);
        const p = cycle % 1;
        const n = Math.floor(cycle);
        const a = random(`sa${i}-${n}`) * Math.PI * 2;
        const r = Math.sqrt(random(`sr${i}-${n}`)) * 6.6;
        return (
          <mesh key={i} position={[Math.cos(a) * r, -0.045, Math.sin(a) * r]} rotation={[-Math.PI / 2, 0, 0]} scale={0.03 + p * 0.17}>
            <ringGeometry args={[0.8, 1, 16]} />
            <meshBasicMaterial color="#cfe0ff" transparent opacity={(1 - p) * 0.5} depthWrite={false} />
          </mesh>
        );
      })}
    </>
  );
};

const Caption: React.FC<{ t: number; from: number; to: number; name: string; sub: string; color: string; right?: boolean }> = ({ t, from, to, name, sub, color, right }) => (
  <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: right ? 'flex-end' : 'flex-start', padding: 90, fontFamily: 'sans-serif', color: '#fff', opacity: interpolate(t, [from, from + 0.4, to - 0.4, to], [0, 1, 1, 0], c) }}>
    <div style={{ fontSize: 100, fontWeight: 900, letterSpacing: 10, textShadow: `0 0 28px ${color}, 0 4px 10px #000` }}>{name}</div>
    <div style={{ fontSize: 34, letterSpacing: 8, textShadow: '0 2px 8px #000' }}>{sub}</div>
  </AbsoluteFill>
);

export const Battle: React.FC = () => {
  const { width, height, fps } = useVideoConfig();
  // Semua animasi dihitung dalam satuan 30 per detik, sehingga kecepatannya sama di FPS berapa pun
  const world = (useCurrentFrame() * 30) / fps; // jam dunia: hujan, api, napas
  const T = world / 30;
  const t = toStory(T);
  const frame = t * 30; // jam koreografi
  const k = sample(KAIZEN, frame);
  const a = sample(ASTER, frame);
  const li = speakingAt(T);
  const line = timeline.lines[li];
  const mk = mouthAt(T, 'kaizen');
  const ma = mouthAt(T, 'aster');
  k.pose.drop += Math.sin(T * 2.6) * 0.012;
  a.pose.drop += Math.sin(T * 2.6 + 1.7) * 0.012;
  // Gerak tubuh saat bicara
  k.pose.head += mk * 0.07;
  a.pose.head += ma * 0.07;
  if (line?.who === 'kaizen') {
    const g = Math.min(1, Math.max(0, (T - line.at) * 2)) * (0.8 + Math.sin(T * 2.2) * 0.2);
    k.pose.rS -= g * 0.45;
    k.pose.rE -= g * 0.5;
  }
  if (line?.who === 'aster') {
    const g = Math.min(1, Math.max(0, (T - line.at) * 2)) * (0.8 + Math.sin(T * 2.2) * 0.2);
    a.pose.rS -= g * 0.45;
    a.pose.rE -= g * 0.5;
  }
  const talk = line
    ? { x: line.who === 'kaizen' ? -k.d : a.d, dir: line.who === 'kaizen' ? 1 : -1, k: Math.min(1, Math.max(0, (T - line.at) / line.max)) }
    : undefined;
  const kx = -k.d;
  const ax = a.d;
  const power = interpolate(t, [21, 24, 64, 65, 69, 72, 84, 87], [0.45, 1, 1, 0.25, 0.25, 1.4, 1.4, 0.7], c);
  const wind = (s: number, y: number) => Math.min(1, 0.1 + s * 0.35 + (y > 0.3 ? 0.6 : 0)) + Math.sin(t * 7) * 0.05 + interpolate(t, [70, 74, 84, 88], [0, 0.6, 0.6, 0], c);
  const charge = interpolate(t, [71, 78], [0.05, 0.45], c);
  const mid = interpolate(t, [79, 80, 81.3, 82.6, 83.6, 84], [0, 0, 1.1, -1.0, 0.1, 0], c);
  const reach = interpolate(t, [79, 80], [0, 1], c);
  const boom = interpolate(t, [84, 84.15, 85.6], [0, 1, 0], c);
  const flash = Math.max(
    ...[31, 56.7, 62].map((at) => interpolate(t, [at - 0.04, at, at + 0.3], [0, 0.3, 0], c)),
    interpolate(t, [83.9, 84.05, 85.2], [0, 1, 0], c),
  );
  const fade = Math.max(interpolate(T, [0, 1.2], [1, 0], c), interpolate(T, [119.3, 120], [0, 1], c));
  const light = hitNow(t);
  const rain = interpolate(t, [0, 4, 21, 31, 70, 78, 84, 88], [0.25, 0.45, 0.6, 1, 1, 0.8, 0.5, 0.12], c);
  const sky = Math.max(...[3.2, 24.6, 34.4, 66.2, 72.8].map((at) => interpolate(t, [at, at + 0.06, at + 0.14, at + 0.2, at + 0.55], [0, 1, 0.2, 0.7, 0], c)));

  return (
    <AbsoluteFill style={{ background: 'linear-gradient(100deg, rgba(190,50,40,0.55), transparent 45%, transparent 55%, rgba(30,100,220,0.55)), linear-gradient(#0e0b26 0%, #35245a 50%, #7a4f7c 75%, #1d1630 100%)' }}>
      <ThreeCanvas shadows width={width} height={height} camera={{ position: [9, 7, 13], fov: 40 }}>
        <Camera t={t} frame={world} talk={talk} />
        <fog attach="fog" args={['#2b2148', 9, 30]} />
        <ambientLight intensity={0.75} />
        <hemisphereLight intensity={0.55} color="#aebcff" groundColor="#3a1f33" />
        <directionalLight position={[-6, 9, -8]} intensity={sky * 4} color="#dfe6ff" />
        <directionalLight castShadow position={[3, 8, 5]} intensity={2} color="#fff2e6" shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={9} shadow-camera-bottom={-4} shadow-bias={-0.0006} />
        <directionalLight position={[-5, 2, -2]} intensity={2.4} color="#ff4a3a" />
        <directionalLight position={[5, 2, -2]} intensity={2.4} color="#3a8cff" />
        <pointLight position={[0, 2.4, 1]} intensity={light * 9} color="#e8c8ff" />
        <World frame={world} />
        <Rain frame={world} amount={rain} />

        {k.y < 8 && (
          <group position={[kx, k.y, 0]} rotation={[0, k.yaw, 0]}>
            <Kaizen mouth={mk} pose={k.pose} flap={world * 0.28} wind={wind(k.speed, k.y)} />
          </group>
        )}
        {a.y < 8 && (
          <group position={[ax, a.y, 0]} rotation={[0, -a.yaw, 0]}>
            <Kaizen mouth={ma} theme={STORM} pose={mirror(a.pose)} flap={world * 0.28 + 2} wind={wind(a.speed, a.y)} />
          </group>
        )}
        {k.y < 8 && t > 7 && <Flames id="k" frame={world} x={kx} y={k.y} z={-0.15} spread={0.65} rise={2.3} n={90} size={0.065 * power} />}
        {a.y < 8 && t > 15 && <Lightning frame={world} x={ax} y={a.y} n={Math.round(8 * power)} />}

        {SHOTS_FX.map(([t0, t1, side], i) => {
          if (t < t0 || t > t1) return null;
          const p = (t - t0) / (t1 - t0);
          const x = side * 2.7 * (1 - p);
          return (
            <group key={i}>
              <Orb p={[x, 1.65, 0.15]} r={0.26} color={side < 0 ? '#ff5a1f' : '#2fa8ff'} />
              {[1, 2, 3, 4].map((j) => (
                <Orb key={j} p={[x + side * j * 0.28, 1.65, 0.15]} r={0.2 - j * 0.035} color={side < 0 ? '#ff5a1f' : '#2fa8ff'} />
              ))}
            </group>
          );
        })}
        {t > 71 && t < 79.2 && (
          <>
            <Orb p={[kx + 0.55, 1.35, 0.35]} r={charge * (1 + Math.sin(frame) * 0.08)} color="#ff4a1f" />
            <Orb p={[ax - 0.55, 1.35, 0.35]} r={charge * (1 + Math.cos(frame) * 0.08)} color="#2f9cff" />
          </>
        )}
        {t > 79 && t < 84 && (
          <>
            <Beam from={kx + 0.9} to={kx + 0.9 + (mid - kx - 0.9) * reach} y={1.62} color="#ff4a1f" frame={frame} />
            <Beam from={ax - 0.9} to={ax - 0.9 + (mid - ax + 0.9) * reach} y={1.62} color="#2f9cff" frame={frame} />
            {reach > 0.95 && <Orb p={[mid, 1.62, 0.15]} r={0.55 + Math.sin(frame * 1.3) * 0.08 + (t - 80) * 0.08} color="#c98cff" />}
          </>
        )}
        {boom > 0 && <Orb p={[0, 1.6, 0]} r={0.3 + (t - 84) * 2.2} color="#d8a8ff" />}

        {HITS.map(([at, x, y, s], i) => {
          const p = (t - at) / (0.6 + s * 0.3);
          if (p <= 0 || p >= 1) return null;
          const ground = y < 0.5;
          return (
            <group key={i} position={[x, y, 0]}>
              {[1, 0.65].map((q, j) => (
                <mesh key={q} rotation={ground ? [-Math.PI / 2, 0, 0] : [0, j * 1.1, 0]} scale={0.15 + p * 2.2 * s * q}>
                  <torusGeometry args={[0.8, 0.045 * (1 - p), 8, 56]} />
                  <meshBasicMaterial color={j ? '#ffb070' : '#e8f4ff'} transparent opacity={1 - p} />
                </mesh>
              ))}
              {new Array(14).fill(0).map((_, j) => {
                const an = (j / 14) * Math.PI * 2;
                const d = p * s * (1 + random(`sp${i}${j}`)) * 1.3;
                return (
                  <mesh key={j} position={[Math.cos(an) * d, Math.abs(Math.sin(an)) * d * (ground ? 0.6 : 1) * (ground || j % 2 ? 1 : -1), Math.sin(an * 3) * d * 0.4]} scale={0.07 * (1 - p)}>
                    <octahedronGeometry args={[1, 0]} />
                    <meshBasicMaterial color={j % 2 ? '#ffd45a' : '#8fd4ff'} />
                  </mesh>
                );
              })}
            </group>
          );
        })}
      </ThreeCanvas>

      <AbsoluteFill style={{ backgroundColor: '#cdd6ff', opacity: sky * 0.14 }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.5) 100%)' }} />
      <Caption t={t} from={9} to={13} name="KAIZEN" sub="EMBER WARRIOR" color="#ff3b2f" />
      <Caption t={t} from={17} to={20.3} name="ASTER" sub="STORM WARRIOR" color="#2fa8ff" right />
      <AbsoluteFill style={{ backgroundColor: '#fff', opacity: flash }} />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 80, fontFamily: 'sans-serif', color: '#fff', opacity: interpolate(T, [117.2, 118.2], [0, 1], c) }}>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: 16, textShadow: '0 0 30px #a46bff, 0 6px 14px #000' }}>ELEMENTAL RIVALS</div>
      </AbsoluteFill>
      {line && T >= line.at - 0.1 && (
        <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', padding: '0 160px 70px', fontFamily: 'sans-serif', textAlign: 'center' }}>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 6, color: line.who === 'kaizen' ? '#ff6a5a' : '#6ac4ff', textShadow: '0 2px 8px #000' }}>{line.who.toUpperCase()}</div>
          <div style={{ fontSize: 54, fontWeight: 700, color: '#fff', textShadow: '0 3px 10px #000, 0 0 4px #000' }}>{line.text}</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: fade }} />
    </AbsoluteFill>
  );
};
