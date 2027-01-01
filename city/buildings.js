// Reusable building generators. Every solid footprint is registered for collision.
import { rectOf, onRoad, overlaps, RIVER } from './layout.js';

export function createBuildingKit({ THREE, batch, mats, solid, rnd, reserved }) {
  const free = (x, z, w, d) => {
    const r = rectOf(x, z, w, d);
    return !onRoad(r, 3.4) && !reserved.some(o => overlaps(r, o, 1))
      && !overlaps(r, { x0: RIVER.x0, x1: RIVER.x1, z0: -600, z1: 600 }, 3);
  };
  function tower(x, z, w, d, h, style) {
    const m = mats.facades[style % mats.facades.length];
    batch.box(w + .8, 3.6, d + .8, mats.dark, x, 0, z);        // street-level base
    batch.box(w - .5, 2.4, d + 1, mats.glass, x, .4, z);       // shopfront glazing
    const setback = h > 40;
    const main = setback ? h * .76 : h;
    batch.walls(w, main - 3.6, d, m, x, 3.6, z);
    batch.box(w + .5, .5, d + .5, mats.concrete, x, main, z);  // parapet
    if (setback) {
      batch.walls(w * .72, h - main, d * .72, m, x, main + .5, z);
      batch.box(w * .74, .5, d * .74, mats.concrete, x, h + .5, z);
      batch.box(.3, 7, .3, mats.metal, x, h + 1, z);
    }
    batch.box(w * .25, 1.6, d * .2, mats.roof, x - w * .12, h + .5, z + d * .1);
    solid(x, z, w + .8, d + .8, h);
  }
  function house(x, z, w, d) {
    const h = 3.4 + (rnd() > .65 ? 3 : 0), wall = mats.plaster[Math.floor(rnd() * 4)];
    batch.box(w, h, d, wall, x, 0, z);
    const roof = new THREE.ConeGeometry(.72, 1, 4).rotateY(Math.PI / 4).scale(w * 1.08, 2.4, d * 1.08);
    batch.add(roof, rnd() > .4 ? mats.tile : mats.roof, x, h + 1.2, z);
    const face = rnd() > .5 ? 1 : -1;
    batch.box(1.2, 2.2, .15, mats.bark, x, 0, z + face * d / 2);
    for (let y = 1.2; y < h; y += 3) for (const k of [-.3, .3]) batch.box(1.5, 1.2, .15, mats.glass, x + w * k, y, z + face * d / 2);
    solid(x, z, w, d, h + 2.4);
  }
  function warehouse(x, z, w, d) {
    const h = 7 + rnd() * 4;
    batch.walls(w, h, d, mats.facades[5], x, 0, z);
    for (let k = -w / 2 + 3; k < w / 2 - 2; k += 6) batch.box(4.2, 1, d + .3, mats.metal, x + k, h, z);
    for (const k of [-.22, .22]) batch.box(5, 4.4, .2, mats.dark, x + w * k, 0, z + d / 2);
    solid(x, z, w, d, h + 1);
    if (rnd() > .55) { // chimney inside the footprint
      batch.add(new THREE.CylinderGeometry(1.1, 1.5, 20, 12), mats.concrete, x + w * .35, h + 10, z - d * .25);
      batch.add(new THREE.CylinderGeometry(1.2, 1.2, 2, 12), mats.red, x + w * .35, h + 19, z - d * .25);
    }
  }
  return { free, tower, house, warehouse };
}
