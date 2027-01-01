// Airport, stadium, harbour and beach.
import { PIERS, SHORE_Z, HALF } from './layout.js';

export function buildLandmarks({ THREE, batch, mats, kit, sign, solid, rnd, tree }) {
  // ---- International airport (west) ----
  batch.flat(160, 600, mats.grass, -520, .02, -60, 12);
  batch.flat(42, 520, mats.asphalt, -545, .045, -60);
  for (let z = -300; z < 190; z += 24) batch.flat(1, 12, mats.white, -545, .07, z);
  for (let k = -15; k <= 15; k += 5) for (const z of [-312, 192]) batch.flat(2.4, 14, mats.white, -545 + k, .07, z);
  batch.flat(70, 260, mats.paving, -488, .05, -60);
  batch.walls(22, 14, 110, mats.facades[0], -444, 0, -70); batch.box(26, 1.2, 114, mats.white, -444, 14, -70);
  solid(-444, -70, 22, 110, 15); kit.reserve(-444, -70, 30, 120);
  sign('LEGEND INTERNATIONAL AIRPORT', -432.6, 11, -70, 46, '#123c52', Math.PI / 2);
  batch.add(new THREE.CylinderGeometry(2.4, 3.2, 34, 14), mats.concrete, -450, 17, 55);
  batch.add(new THREE.CylinderGeometry(5.5, 4, 5, 14), mats.glass, -450, 36.5, 55);
  batch.add(new THREE.CylinderGeometry(6, 6, .6, 14), mats.white, -450, 39.3, 55);
  solid(-450, 55, 6.4, 6.4, 40); kit.reserve(-450, 55, 14, 14);
  // Parked airliners
  const fuselage = new THREE.CapsuleGeometry(2.6, 24, 6, 14).rotateZ(Math.PI / 2);
  for (const z of [-140, -80, -20]) {
    batch.add(fuselage, mats.white, -490, 4.2, z);
    batch.box(7, .45, 30, mats.metal, -489, 3.2, z);
    batch.box(3, .35, 11, mats.metal, -503, 4.8, z);
    batch.box(3.4, 6, .4, mats.blue, -502.5, 5, z);
    for (const s of [-1, 1]) {
      batch.add(new THREE.CylinderGeometry(1.1, 1.1, 4, 12).rotateZ(Math.PI / 2), mats.dark, -486, 2.4, z + s * 8);
      batch.box(.4, 3, .4, mats.dark, -489, 0, z + s * 3);
    }
    solid(-490, z, 30, 6, 7); solid(-489, z, 7, 30, 4);
  }

  // ---- Stadium ----
  const sx = 420, sz = 60;
  batch.flat(64, 44, mats.grass, sx, .08, sz);
  batch.flat(.4, 44, mats.white, sx, .1, sz);
  batch.add(new THREE.RingGeometry(6, 6.4, 32).rotateX(-Math.PI / 2), mats.white, sx, .1, sz, { shadow: false });
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * Math.PI * 2;
    if (i % 10 === 0) continue; // four open entrances
    const x = sx + Math.cos(a) * 43, z = sz + Math.sin(a) * 37, ry = -a + Math.PI / 2;
    batch.add(new THREE.BoxGeometry(7.4, 8, 5), mats.concrete, x, 4, z, { ry });
    batch.add(new THREE.BoxGeometry(7.6, 1, 8), i % 2 ? mats.blue : mats.white, x, 9, z, { ry });
    solid(x, z, 6, 6, 9.5);
  }
  for (const [dx, dz] of [[-44, -40], [44, -40], [-44, 40], [44, 40]]) {
    batch.box(1, 26, 1, mats.metal, sx + dx, 0, sz + dz); batch.box(5, 2.5, .6, mats.lamp, sx + dx, 25, sz + dz);
    solid(sx + dx, sz + dz, 1.4, 1.4, 26);
  }
  sign('LEGEND NATIONAL STADIUM', sx, 12, sz + 42, 36, '#1d4d2f');
  kit.reserve(sx, sz, 100, 96);

  // ---- Harbour ----
  batch.flat(270, 48, mats.paving, 420, .06, 431);
  for (const p of PIERS) {
    const x = (p.x0 + p.x1) / 2;
    batch.box(14, .5, 90, mats.concrete, x, -.42, 495);
    for (let z = 460; z < 540; z += 14) for (const s of [-6.4, 6.4]) batch.box(.6, 1, .6, mats.dark, x + s, 0, z);
  }
  for (const [x, z] of [[380, 500], [460, 515]]) { // cargo ships
    batch.box(20, 7, 56, mats.dark, x, -2, z); batch.box(20.2, 1, 56.2, mats.red, x, -.2, z);
    for (let k = -20; k < 14; k += 8) for (const s of [-5, 5]) batch.box(8, 3.2, 7, [mats.blue, mats.orange, mats.green][Math.floor(rnd() * 3)], x + s, 5, z + k);
    batch.box(14, 10, 8, mats.white, x, 5, z + 23);
  }
  for (const x of [318, 385, 470]) { // gantry cranes
    for (const s of [-5, 5]) batch.box(1.2, 24, 1.2, mats.yellow, x + s, 0, 436);
    batch.box(13, 1.6, 2, mats.yellow, x, 24, 436); batch.box(2, 1.4, 34, mats.yellow, x, 25.6, 448);
    for (const s of [-5, 5]) solid(x + s, 436, 1.4, 1.4, 25);
  }
  for (let x = 298; x < 540; x += 15) {
    if (rnd() < .45 || !kit.free(x, 414, 12, 5)) continue;
    const stack = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < stack; i++) batch.box(11, 2.8, 4.6, [mats.blue, mats.orange, mats.green, mats.red][Math.floor(rnd() * 4)], x, i * 2.8, 414);
    solid(x, 414, 11, 4.6, stack * 2.8);
  }
  sign('LEGEND HARBOUR', 420, 8, 403, 24);

  // ---- Beach and ocean ----
  batch.flat(850, 54, mats.sand, -150, .035, 428);
  batch.flat(HALF * 2.4, 420, mats.water, 0, .03, SHORE_Z + 210);
  batch.flat(850, 3, mats.white, -150, .045, SHORE_Z);
  for (let x = -540; x < 270; x += 26) {
    tree(x + rnd() * 6, 408 + rnd() * 3, 'palm');
    if (x % 52 === 0 || rnd() > .5) {
      const px = x + 9, pz = 436 + rnd() * 8;
      batch.box(.15, 2.6, .15, mats.metal, px, 0, pz);
      batch.add(new THREE.ConeGeometry(2.2, .9, 10), rnd() > .5 ? mats.red : mats.blue, px, 2.9, pz);
      batch.box(.9, .25, 2.2, mats.white, px + 1.6, .25, pz);
    }
  }
}
