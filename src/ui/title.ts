import * as THREE from 'three';
import { buildFighter } from '../game/thug';

/** Title-screen 3D scene: the yellow-jumpsuit hero frozen mid flying kick, firecrackers and sparks drifting past. */
export class TitleScene {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  private agent = new THREE.Group();
  private head: THREE.Object3D;
  private cubes: THREE.Mesh[] = [];
  private t = 0;

  constructor() {
    const hero = buildFighter({ skin: 0xe0ac69, jacket: 0xffd400, pants: 0xffd400, hat: 'bowl', stripes: true, shoes: 0x111111 });
    this.head = hero.headGroup;
    (hero.scarf.material as THREE.MeshLambertMaterial).color.setHex(0x111111);
    // Flying side kick: lead leg out straight, rear leg tucked, guard hand up, other fist chambered.
    hero.legs[0].rotation.x = 1.45;
    hero.legs[1].rotation.x = -0.9;
    hero.arms[0].rotation.set(1.9, 0, 0.25);
    hero.arms[1].rotation.set(-0.6, 0, -0.5);
    hero.group.rotation.set(0, Math.PI * 0.5 + 0.35, 0.18);
    hero.group.position.y = 0.4;
    this.agent.add(hero.group);
    this.scene.add(this.agent);

    const stick = new THREE.CylinderGeometry(0.035, 0.035, 0.22, 8);
    const spark = new THREE.SphereGeometry(1, 6, 4);
    const red = new THREE.MeshLambertMaterial({ color: 0xd7141a, emissive: 0x3a0000 });
    const gold = new THREE.MeshBasicMaterial({ color: 0xffd24a });
    for (let i = 0; i < 22; i++) {
      const isSpark = i % 2 === 1;
      const c = new THREE.Mesh(isSpark ? spark : stick, isSpark ? gold : red);
      if (isSpark) c.scale.setScalar(0.015 + Math.random() * 0.025);
      c.position.set((Math.random() - 0.5) * 4, Math.random() * 3, -0.5 - Math.random() * 2);
      c.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      c.userData.speed = 0.2 + Math.random() * 0.5;
      this.cubes.push(c);
      this.scene.add(c);
    }

    this.scene.add(new THREE.AmbientLight(0xffe0c0, 0.55));
    const key = new THREE.DirectionalLight(0xfff2d0, 1.7);
    key.position.set(2, 3, 4);
    const rim = new THREE.PointLight(0xff3a10, 34, 10);
    rim.position.set(-1.5, 2, -1.5);
    const rim2 = new THREE.PointLight(0xffb000, 14, 8);
    rim2.position.set(1.5, 0.5, -1);
    this.scene.add(key, rim, rim2);
  }

  resize(w: number, h: number) {
    this.camera.aspect = w / h;
    const wide = w / h > 1.2;
    const shift = wide ? -0.85 : -0.55;
    this.camera.position.set(shift, 1.25, wide ? 5 : 7.5);
    this.camera.lookAt(shift, wide ? 1.15 : 2.3, 0);
    this.camera.updateProjectionMatrix();
  }

  update(dt: number) {
    this.t += dt;
    const t = this.t;
    // Hang-time bob, like a wire-work freeze frame.
    this.agent.position.y = Math.sin(t * 1.6) * 0.08;
    this.agent.rotation.y = Math.sin(t * 0.4) * 0.1;
    this.head.rotation.set(0, Math.sin(t * 0.5) * 0.12, 0);
    for (const c of this.cubes) {
      c.position.y += dt * c.userData.speed;
      if (c.position.y > 3.2) c.position.y = -0.2;
      c.rotation.x += dt * c.userData.speed;
      c.rotation.y += dt * 0.3;
    }
  }
}
