import * as THREE from 'three';
import { random } from 'remotion';

// Tekstur dibuat lewat kode (deterministik), tanpa file gambar
const make = (size: number, repeat: number, paint: (x: number, y: number) => [number, number, number]) => {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const [r, g, b] = paint(x, y);
      data.set([r, g, b, 255], (y * size + x) * 4);
    }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
};

const noise = (x: number, y: number, cell: number, seed: string, size: number) => {
  const n = size / cell;
  const at = (i: number, j: number) => random(`${seed}-${i % n}-${j % n}`);
  const i = Math.floor(x / cell), j = Math.floor(y / cell);
  const u = x / cell - i, v = y / cell - j;
  return at(i, j) * (1 - u) * (1 - v) + at(i + 1, j) * u * (1 - v) + at(i, j + 1) * (1 - u) * v + at(i + 1, j + 1) * u * v;
};

export const cloth = make(64, 3, (x, y) => {
  const v = 226 + ((x % 4 < 2) !== (y % 4 < 2) ? 22 : 0) + noise(x, y, 8, 'c', 64) * 7;
  return [v, v, v];
});

export const stone = make(256, 2, (x, y) => {
  const n = noise(x, y, 64, 'a', 256) * 0.5 + noise(x, y, 16, 'b', 256) * 0.32 + noise(x, y, 4, 'd', 256) * 0.18;
  const gx = (x + noise(x, y, 16, 'gx', 256) * 7) % 64, gy = (y + noise(x, y, 16, 'gy', 256) * 7) % 64;
  const crack = gx < 2.2 || gy < 2.2 ? 0.5 : 1;
  const v = (120 + n * 150) * crack;
  return [v, v * 0.95, v * 1.02 > 255 ? 255 : v * 1.02];
});
