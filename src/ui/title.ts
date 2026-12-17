import * as THREE from 'three';
import { buildCapybara } from '../game/capybara';

/** Title-screen 3D scene: a fat capybara hero with a Bean Blaster, idling over floating beans and pumpkins. */
export class TitleScene {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  private agent = new THREE.Group();
  private head: THREE.Object3D;
  private cubes: THREE.Mesh[] = [];
  private t = 0;

  constructor() {
    const capy = buildCapybara();
    this.head = capy.headGroup;
    (capy.scarf.material as THREE.MeshLambertMaterial).color.setHex(0xff4655);
    (capy.pack.material as THREE.MeshLambertMaterial).color.setHex(0x1a1d24);
    // Face the camera (the model faces -z) and hold a Bean Blaster across the belly.
    capy.group.rotation.y = Math.PI;
    this.agent.add(capy.group);
    const gun = new THREE.Group();
    gun.position.set(-0.05, 1.05, 0.62);
    gun.rotation.set(0.2, 0.5, 0.5);
    const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
      b.position.set(x, y, z);
      gun.add(b);
    };
    box(0.12, 0.14, 0.7, 0x5cbf60, 0, 0, 0);
    box(0.07, 0.07, 0.35, 0x2e7d32, 0, 0.02, 0.5);
    box(0.15, 0.13, 0.2, 0x9b2d30, 0, 0.13, 0.02);
    box(0.07, 0.18, 0.1, 0x8d5a2b, 0, -0.14, -0.08);
    this.agent.add(gun);
    this.agent.rotation.y = -0.45;
    this.scene.add(this.agent);

    const ball = new THREE.SphereGeometry(1, 14, 10);
    const ammo = [0xff4655, 0x111317, 0xff8a1f].map((c) => new THREE.MeshLambertMaterial({ color: c, emissive: c === 0xff4655 ? 0x330005 : 0 }));
    for (let i = 0; i < 16; i++) {
      const pumpkin = i % 3 === 2;
      const s = pumpkin ? 0.12 + Math.random() * 0.1 : 0.05 + Math.random() * 0.06;
      const c = new THREE.Mesh(ball, ammo[i % 3]);
      c.scale.set(s, s * (pumpkin ? 0.8 : 0.75), s * (pumpkin ? 1 : 1.5));
      c.position.set((Math.random() - 0.5) * 4, Math.random() * 3, -0.5 - Math.random() * 2);
      c.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      c.userData.speed = 0.2 + Math.random() * 0.5;
      this.cubes.push(c);
      this.scene.add(c);
    }

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2, 3, 4);
    const rim = new THREE.PointLight(0xff4655, 30, 10);
    rim.position.set(-1.5, 2, -1.5);
    const rim2 = new THREE.PointLight(0xff2233, 12, 8);
    rim2.position.set(1.5, 0.5, -1);
    this.scene.add(key, rim, rim2);
  }

  resize(w: number, h: number) {
    this.camera.aspect = w / h;
    // Capybara on the right on wide screens; smaller and lower-right on narrow ones.
    const wide = w / h > 1.2;
    const shift = wide ? -0.85 : -0.55;
    this.camera.position.set(shift, 1.25, wide ? 5 : 7.5);
    this.camera.lookAt(shift, wide ? 1.15 : 2.3, 0);
    this.camera.updateProjectionMatrix();
  }

  update(dt: number) {
    this.t += dt;
    const t = this.t;
    this.agent.position.y = Math.abs(Math.sin(t * 2)) * 0.04;
    this.agent.scale.set(1 + Math.sin(t * 4) * 0.015, 1 - Math.sin(t * 4) * 0.015, 1);
    this.agent.rotation.y = -0.45 + Math.sin(t * 0.4) * 0.08;
    this.head.rotation.set(Math.sin(t * 0.7) * 0.05, Math.sin(t * 0.5) * 0.15, Math.sin(t * 1.1) * 0.06);
    for (const c of this.cubes) {
      c.position.y += dt * c.userData.speed;
      if (c.position.y > 3.2) c.position.y = -0.2;
      c.rotation.x += dt * c.userData.speed;
      c.rotation.y += dt * 0.3;
    }
  }
}
