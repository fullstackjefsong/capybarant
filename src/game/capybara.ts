import * as THREE from 'three';
import type { HitPart } from '../engine/weapons';

export interface Capy {
  group: THREE.Group;
  headGroup: THREE.Group;
  /** Fur meshes by hit zone (snout counts as head, arms/belly as body). */
  parts: [THREE.Mesh, HitPart][];
  fur: THREE.MeshLambertMaterial[];
  scarf: THREE.Mesh;
  pack: THREE.Mesh;
}

const BALL = new THREE.SphereGeometry(1, 18, 14);

/** Chibi fat capybara standing upright (~2 m with its yuzu), facing -z. */
export function buildCapybara(): Capy {
  const group = new THREE.Group();
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.55;
  group.add(headGroup);
  const mats = new Map<number, THREE.MeshLambertMaterial>();
  const mat = (c: number) => mats.get(c) ?? mats.set(c, new THREE.MeshLambertMaterial({ color: c })).get(c)!;
  const parts: [THREE.Mesh, HitPart][] = [];
  const m = (geo: THREE.BufferGeometry, c: number, p: [number, number, number], s: [number, number, number] = [1, 1, 1], parent: THREE.Object3D = group, part?: HitPart) => {
    const o = new THREE.Mesh(geo, mat(c));
    o.position.set(...p);
    o.scale.set(...s);
    parent.add(o);
    if (part) parts.push([o, part]);
    return o;
  };
  const FUR = 0xb07a4a, DARK = 0x7b5232, LIGHT = 0xdcae7c, SNOUT = 0x9c6a3f;

  m(new THREE.CylinderGeometry(0.36, 0.3, 0.5, 16), FUR, [0, 0.3, 0], undefined, group, 'legs');
  for (const x of [-0.2, 0.2]) m(BALL, DARK, [x, 0.07, -0.14], [0.16, 0.08, 0.24], group, 'legs');
  m(BALL, FUR, [0, 0.95, 0], [0.58, 0.62, 0.52], group, 'body');
  m(BALL, LIGHT, [0, 0.88, -0.22], [0.42, 0.46, 0.33], group, 'body');
  for (const s of [-1, 1]) m(BALL, FUR, [s * 0.52, 1.05, -0.16], [0.1, 0.2, 0.1], group, 'body').rotation.z = s * 0.5;

  m(BALL, FUR, [0, 0, -0.06], [0.34, 0.3, 0.42], headGroup, 'head');
  // Long blunt capybara muzzle with nostrils on top, eyes set high.
  m(BALL, SNOUT, [0, -0.04, -0.34], [0.27, 0.21, 0.2], headGroup, 'head');
  for (const s of [-1, 1]) {
    m(BALL, 0x2a1a12, [s * 0.07, 0.06, -0.5], [0.035, 0.022, 0.02], headGroup);
    m(BALL, 0x111111, [s * 0.17, 0.12, -0.33], [0.045, 0.05, 0.03], headGroup);
    m(BALL, 0xffffff, [s * 0.16, 0.14, -0.355], [0.012, 0.012, 0.01], headGroup);
    m(BALL, 0xff9aa8, [s * 0.25, -0.02, -0.3], [0.07, 0.04, 0.03], headGroup);
    m(BALL, DARK, [s * 0.19, 0.25, 0.08], [0.06, 0.05, 0.035], headGroup);
  }
  // Signature yuzu on the head.
  m(BALL, 0xffb81f, [0, 0.36, 0.02], [0.12, 0.1, 0.12], headGroup);
  m(new THREE.BoxGeometry(0.08, 0.01, 0.04), 0x4caf50, [0.05, 0.46, 0.02], undefined, headGroup);

  const scarf = m(new THREE.TorusGeometry(0.3, 0.07, 8, 20), 0xff4655, [0, 1.4, -0.02]);
  scarf.rotation.x = Math.PI / 2;
  const pack = m(new THREE.BoxGeometry(0.5, 0.5, 0.22), 0xa8323e, [0, 1.0, 0.5]);
  scarf.material = (scarf.material as THREE.MeshLambertMaterial).clone();
  pack.material = (pack.material as THREE.MeshLambertMaterial).clone();
  const fur = [FUR, DARK, LIGHT].map(mat);
  return { group, headGroup, parts, fur, scarf, pack };
}
