import { Pose } from './Kaizen';
import { idle, punch, ready, run, windup } from './shared';

export const kick: Pose = { lean: -0.35, twist: -0.3, drop: 0.08, head: 0.25, lS: -0.6, lE: -1.2, rS: 0.7, rE: -0.6, lOut: 0.6, rOut: 0.7, lH: 0.12, lK: 0.2, rH: -1.65, rK: 0.08 };
const block: Pose = { lean: 0.08, twist: 0.1, drop: 0.18, head: 0.1, lS: -1.25, lE: -1.95, rS: -1.15, rE: -2.0, lOut: -0.1, rOut: -0.1, lH: -0.6, lK: 0.8, rH: 0.45, rK: 0.4 };
const cast: Pose = { lean: 0.15, twist: 0, drop: 0.22, head: -0.1, lS: -1.5, lE: -0.1, rS: -1.5, rE: -0.1, lOut: -0.08, rOut: -0.08, lH: -0.75, lK: 0.9, rH: 0.55, rK: 0.4 };
const charge: Pose = { lean: 0.2, twist: -0.4, drop: 0.3, head: -0.1, lS: 0.25, lE: -1.8, rS: 0.6, rE: -1.6, lOut: 0.45, rOut: 0.5, lH: -0.8, lK: 1.05, rH: 0.45, rK: 0.7 };
const land: Pose = { lean: 0.5, twist: 0, drop: 0.45, head: -0.35, lS: -0.5, lE: -0.6, rS: 0.6, rE: -0.4, lOut: 0.7, rOut: 0.8, lH: -1.2, lK: 1.8, rH: -0.15, rK: 1.6 };
const fall: Pose = { lean: -0.3, twist: 0, drop: 0, head: 0.2, lS: -2.2, lE: -0.4, rS: -2.0, rE: -0.5, lOut: 0.9, rOut: 0.9, lH: -0.6, lK: 0.9, rH: -0.1, rK: 0.6 };
const hurt: Pose = { lean: -0.4, twist: -0.2, drop: 0.25, head: 0.25, lS: -0.9, lE: -0.9, rS: -0.6, rE: -0.7, lOut: 0.8, rOut: 0.8, lH: -0.8, lK: 1.0, rH: 0.35, rK: 0.5 };
const down: Pose = { lean: 0.6, twist: 0, drop: 0.55, head: 0.3, lS: -0.6, lE: -0.3, rS: 0.2, rE: -0.3, lOut: 0.3, rOut: 0.3, lH: -1.45, lK: 1.6, rH: 0.15, rK: 1.9 };

export const POSES = { idle, ready, windup, punch, kick, block, cast, charge, land, fall, hurt, down };
export type Name = keyof typeof POSES | 'run';

// [detik, pose, jarak dari tengah, tinggi, arah badan]
export type Key = [number, Name, number, number, number];

export const KAIZEN: Key[] = [
  [0, 'fall', 3, 14, 0.3], [5.5, 'fall', 3, 9, 0.3], [7, 'land', 3, 0, 0.3], [8.2, 'land', 3, 0, 0.3], [9.5, 'ready', 3, 0, 0.35], [12.5, 'idle', 3, 0, 0.3],
  [21, 'idle', 3.2, 0, 0.9], [23, 'charge', 3.2, 0, 1.0], [27, 'ready', 3.2, 0, 1.1],
  [28, 'run', 3.2, 0, 1.15], [30, 'run', 1.7, 0, 1.15], [30.5, 'windup', 1.5, 0, 1.15], [31, 'punch', 0.95, 0, 1.1], [32.4, 'punch', 0.95, 0, 1.1], [33.3, 'hurt', 2.6, 0, 1.0], [35.5, 'ready', 2.5, 0, 1.1],
  // ronde pertukaran pukulan
  [36.5, 'run', 1.9, 0, 1.15], [37.2, 'windup', 1.1, 0, 1.15], [37.6, 'punch', 0.85, 0, 1.1], [38.2, 'ready', 1.1, 0, 1.1], [38.8, 'block', 0.9, 0, 1.1], [39.5, 'block', 1.15, 0, 1.1],
  [40.3, 'windup', 1.1, 0, 1.15], [40.7, 'kick', 1.05, 0, 1.1], [41.5, 'ready', 1.3, 0, 1.1], [42.1, 'block', 1.05, 0.0, 1.1], [42.9, 'charge', 1.3, 0, 1.1],
  [43.4, 'punch', 0.8, 0, 1.1], [43.9, 'windup', 1.0, 0, 1.1], [44.4, 'punch', 0.8, 0, 1.1], [45, 'ready', 1.4, 0, 1.1], [46.2, 'ready', 3.4, 0, 1.1],
  // tembakan energi
  [47, 'charge', 3.6, 0, 1.15], [47.5, 'punch', 3.6, 0, 1.15], [48.5, 'ready', 3.6, 0, 1.15], [49.3, 'windup', 3.6, 0, 1.15], [49.8, 'punch', 3.6, 0, 1.15], [50.6, 'charge', 3.6, 0, 1.15], [51.4, 'cast', 3.6, 0, 1.15], [53, 'cast', 3.7, 0, 1.15], [54, 'land', 3.3, 0, 1.15],
  // duel di udara
  [55, 'fall', 2.3, 2.4, 1.15], [56.2, 'windup', 1.5, 3.1, 1.15], [56.7, 'punch', 0.95, 3.2, 1.1], [57.8, 'hurt', 1.8, 3.0, 1.1], [58.6, 'windup', 1.3, 3.1, 1.1], [59.1, 'kick', 1.05, 3.0, 1.1], [60.2, 'fall', 2.0, 2.6, 1.1], [61.5, 'windup', 1.3, 2.6, 1.1], [62, 'punch', 0.95, 2.6, 1.1],
  // Kaizen terjatuh lalu bangkit
  [63, 'hurt', 2.4, 2.0, 1.0], [64, 'fall', 3.6, 0.5, 0.9], [64.5, 'down', 3.8, 0, 0.8], [68, 'down', 3.8, 0, 0.8], [70, 'ready', 3.6, 0, 1.0],
  [71.5, 'charge', 3.6, 0, 1.0], [78, 'charge', 3.6, 0, 1.15], [79, 'cast', 3.5, 0, 1.15], [83.8, 'cast', 3.5, 0, 1.15], [84.6, 'hurt', 4.2, 0, 1.0], [86.5, 'ready', 2.4, 0, 0.45], [90, 'ready', 2.4, 0, 0.4],
];

export const ASTER: Key[] = [
  [0, 'fall', 3, 16, 0.3], [13.5, 'fall', 3, 9, 0.3], [15, 'land', 3, 0, 0.3], [16.2, 'land', 3, 0, 0.3], [17.5, 'ready', 3, 0, 0.35], [20, 'idle', 3, 0, 0.3],
  [21, 'idle', 3.2, 0, 0.9], [23, 'cast', 3.2, 0, 1.0], [25, 'charge', 3.2, 0, 1.0], [27, 'ready', 3.2, 0, 1.1],
  [28, 'run', 3.2, 0, 1.15], [30, 'run', 1.7, 0, 1.15], [30.5, 'windup', 1.5, 0, 1.15], [31, 'punch', 0.95, 0, 1.1], [32.4, 'punch', 0.95, 0, 1.1], [33.3, 'hurt', 2.6, 0, 1.0], [35.5, 'ready', 2.5, 0, 1.1],
  [36.5, 'run', 1.9, 0, 1.15], [37.2, 'ready', 1.1, 0, 1.15], [37.6, 'block', 0.9, 0, 1.1], [38.2, 'windup', 1.1, 0, 1.1], [38.8, 'punch', 0.85, 0, 1.1], [39.5, 'ready', 1.2, 0, 1.1],
  [40.3, 'ready', 1.05, 0, 1.15], [40.7, 'block', 1.05, 0, 1.1], [41.5, 'windup', 1.3, 0, 1.1], [42.1, 'kick', 1.05, 0, 1.1], [42.9, 'ready', 1.3, 0, 1.1],
  [43.4, 'block', 0.9, 0, 1.1], [43.9, 'ready', 1.0, 0, 1.1], [44.4, 'block', 1.0, 0, 1.1], [45, 'ready', 1.4, 0, 1.1], [46.2, 'ready', 3.4, 0, 1.1],
  [47, 'block', 3.6, 0, 1.15], [48, 'charge', 3.6, 0, 1.15], [48.5, 'punch', 3.6, 0, 1.15], [49.3, 'windup', 3.6, 0, 1.15], [49.8, 'punch', 3.6, 0, 1.15], [50.6, 'charge', 3.6, 0, 1.15], [51.4, 'cast', 3.6, 0, 1.15], [53, 'cast', 3.7, 0, 1.15], [54, 'land', 3.3, 0, 1.15],
  [55, 'fall', 2.3, 2.4, 1.15], [56.2, 'windup', 1.5, 3.1, 1.15], [56.7, 'punch', 0.95, 3.2, 1.1], [57.8, 'hurt', 1.8, 3.0, 1.1], [58.6, 'ready', 1.3, 3.1, 1.1], [59.1, 'block', 1.05, 3.0, 1.1], [60.2, 'fall', 2.0, 2.6, 1.1], [61.5, 'windup', 1.3, 2.7, 1.1], [62, 'kick', 1.0, 2.7, 1.1],
  [63, 'fall', 1.8, 2.4, 1.0], [64.3, 'land', 2.6, 0, 0.9], [65.5, 'ready', 2.6, 0, 0.9], [70, 'idle', 3.4, 0, 1.0],
  [72, 'charge', 3.6, 0, 1.0], [78, 'charge', 3.6, 0, 1.15], [79, 'cast', 3.5, 0, 1.15], [83.8, 'cast', 3.5, 0, 1.15], [84.6, 'hurt', 4.2, 0, 1.0], [86.5, 'ready', 2.4, 0, 0.45], [90, 'ready', 2.4, 0, 0.4],
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pose = (n: Name, f: number): Pose => (n === 'run' ? run(f) : POSES[n]);

// Kurva Hermite monoton: kecepatan menyambung antar-pose tanpa melewati target
const curve = (ts: number[], vs: number[], i: number, t: number) => {
  const slope = (j: number) => (vs[j + 1] - vs[j]) / (ts[j + 1] - ts[j]);
  const tangent = (j: number) => {
    if (j <= 0 || j >= ts.length - 1) return 0;
    const a = slope(j - 1);
    const b = slope(j);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = ts[i + 1] - ts[i];
  const u = Math.min(1, Math.max(0, (t - ts[i]) / h));
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * tangent(i) + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * h * tangent(i + 1);
};

const raw = (keys: Key[], frame: number) => {
  const t = Math.max(0, frame) / 30;
  let i = 0;
  while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const ts = keys.map((k) => k[0]);
  const lo = Math.max(0, i - 1);
  const hi = Math.min(keys.length, i + 3);
  const poses: Pose[] = keys.map((k, j) => (j >= lo && j < hi ? pose(k[1], frame) : POSES.idle));
  const p = Object.fromEntries(
    Object.keys(POSES.idle).map((n) => [n, curve(ts, poses.map((q) => q[n as keyof Pose]), i, t)]),
  ) as Pose;
  const num = (c: 2 | 3 | 4) => curve(ts, keys.map((k) => k[c]), i, t);
  return { pose: p, d: num(2), y: num(3), yaw: num(4) };
};

// Bobot halus beberapa frame di sekitar, supaya sudut gerakan membulat
const WEIGHTS: [number, number][] = [[-2, 1], [-1, 4], [0, 6], [1, 4], [2, 1]];
const smooth = (keys: Key[], frame: number) => {
  const list = WEIGHTS.map(([o, w]) => ({ s: raw(keys, frame + o), w: w / 16 }));
  const sum = (get: (s: ReturnType<typeof raw>) => number) => list.reduce((m, x) => m + get(x.s) * x.w, 0);
  return {
    pose: Object.fromEntries(Object.keys(POSES.idle).map((n) => [n, sum((s) => s.pose[n as keyof Pose])])) as Pose,
    d: sum((s) => s.d),
    y: Math.max(0, sum((s) => s.y)),
    yaw: sum((s) => s.yaw),
  };
};

export const sample = (keys: Key[], frame: number) => {
  const now = smooth(keys, frame);
  // Siku, lutut, dan kepala menyusul sedikit di belakang badan
  const late = smooth(keys, frame - 1.5).pose;
  const head = smooth(keys, frame - 3).pose.head;
  const p: Pose = { ...now.pose, lE: late.lE, rE: late.rE, lK: late.lK, rK: late.rK, head };
  const next = smooth(keys, frame + 3);
  const prev = smooth(keys, frame - 3);
  return { ...now, pose: p, speed: Math.abs(next.d - prev.d) * 5 };
};

type V = [number, number, number];
// Potongan kamera: [mulai, selesai, posisi awal, posisi akhir, titik pandang awal, titik pandang akhir]
export const SHOTS: [number, number, V, V, V, V][] = [
  [0, 5, [9, 7, 13], [0, 3, 11], [0, 1, 0], [0, 1.4, 0]],
  [5, 9, [-1.2, 0.7, 5.5], [-2, 1.2, 4.6], [-3, 2.8, 0], [-3, 1.1, 0]],
  [9, 13, [-3.4, 2.1, 2.4], [-2.3, 1.7, 3.2], [-3, 1.9, 0], [-3, 1.5, 0]],
  [13, 17, [1.2, 0.7, 5.5], [2, 1.2, 4.6], [3, 2.8, 0], [3, 1.1, 0]],
  [17, 21, [3.4, 2.1, 2.4], [2.3, 1.7, 3.2], [3, 1.9, 0], [3, 1.5, 0]],
  [21, 28, [0, 0.8, 10], [0, 2, 7.8], [0, 1.5, 0], [0, 1.3, 0]],
  [28, 31, [0, 1.6, 8.5], [0, 1.6, 5.6], [0, 1.3, 0], [0, 1.4, 0]],
  [31, 36, [1.8, 1.7, 4.2], [-0.5, 2, 8.2], [0, 1.5, 0], [0, 1.3, 0]],
  [36, 40, [-2.4, 1.7, 4.2], [-0.8, 1.6, 4.8], [0, 1.4, 0], [0, 1.4, 0]],
  [40, 43, [2.6, 1.2, 3.8], [1.4, 1.5, 4.6], [0, 1.3, 0], [0, 1.3, 0]],
  [43, 46.5, [0, 2.6, 5.2], [0, 1.6, 8.5], [0, 1.2, 0], [0, 1.3, 0]],
  [46.5, 51, [-6.2, 2.4, 4.6], [-4.8, 2.1, 6], [0, 1.4, 0], [0, 1.4, 0]],
  [51, 54.5, [0, 1.6, 9], [0, 1.8, 10], [0, 1.5, 0], [0, 1.5, 0]],
  [54.5, 58, [0, 0.6, 8.5], [1, 2.6, 6.4], [0, 2.8, 0], [0, 4, 0]],
  [58, 60.5, [-3, 4.6, 4.4], [-1.5, 4.2, 5.2], [0, 4.1, 0], [0, 3.9, 0]],
  [60.5, 65, [1.5, 3.4, 6.8], [-1, 1.8, 9.5], [0, 3.6, 0], [-1.5, 1.2, 0]],
  [65, 70, [-2.6, 0.7, 3.2], [-3, 1.5, 3.8], [-3.7, 1.0, 0], [-3.7, 1.4, 0]],
  [70, 74, [-2.2, 1.9, 3.2], [-2.6, 1.5, 4.4], [-3.6, 1.6, 0], [-3.6, 1.4, 0]],
  [74, 78, [2.2, 1.9, 3.2], [2.6, 1.5, 4.4], [3.6, 1.6, 0], [3.6, 1.4, 0]],
  [78, 84, [0, 2.4, 11], [0, 1.7, 7.6], [0, 1.4, 0], [0, 1.5, 0]],
  [84, 90, [0, 4, 12], [0, 1.9, 8.2], [0, 1.6, 0], [0, 1.8, 0]],
];

// Benturan: [detik, x, y, kekuatan]
export const HITS: [number, number, number, number][] = [
  [7, -3, 0.1, 0.6], [15, 3, 0.1, 0.6], [31, 0, 1.6, 1.5], [37.6, 0.1, 1.6, 0.5], [38.8, -0.1, 1.6, 0.5], [40.7, 0.1, 1.5, 0.7], [42.1, -0.1, 1.5, 0.7], [43.4, 0.1, 1.6, 0.5], [44.4, 0.1, 1.6, 0.6],
  [48.3, 0, 1.6, 0.9], [50.3, 0, 1.6, 0.9], [52.2, 0, 1.6, 1.2], [56.7, 0, 4.8, 1.3], [59.1, 0, 4.6, 0.8], [62, 0, 4.2, 1.3], [64.5, -3.8, 0.1, 1], [80, 0, 1.6, 1], [84, 0, 1.6, 2.6],
];

// Proyektil: [berangkat, tiba, sisi asal (-1 Kaizen, 1 Aster)]
export const SHOTS_FX: [number, number, number][] = [
  [47.5, 48.3, -1], [47.7, 48.3, 1], [49.8, 50.3, -1], [49.8, 50.3, 1], [48.5, 49.2, 1],
];
