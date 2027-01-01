// Highways, streets, sidewalks, markings, roundabouts, bridges, traffic lights and streetlights.
import { ROADS, ROUNDABOUTS, RIVER, roadRect } from './layout.js';

export function buildRoads({ THREE, batch, mats, solid }) {
  const rects = ROADS.map(roadRect);
  const onAnyRoad = (x, z, m = 0) => rects.some(r => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
  const near = (x, z, d) => ROUNDABOUTS.some(o => Math.hypot(x - o.x, z - o.z) < d);
  const crossing = (r, s, pad) => ROADS.some(o => o.axis !== r.axis && s > o.at - o.w / 2 - pad
    && s < o.at + o.w / 2 + pad && r.at >= o.from - 1 && r.at <= o.to + 1);
  const P = (r, s, off) => r.axis === 'x' ? [s, r.at + off] : [r.at + off, s];
  const strip = (r, s, off, len, wid, m, y) => {
    const [x, z] = P(r, s, off);
    batch.flat(r.axis === 'x' ? len : wid, r.axis === 'x' ? wid : len, m, x, y, z);
  };

  ROADS.forEach((r, i) => {
    const rect = rects[i];
    const y = r.axis === 'x' ? .05 : .056; // small offset prevents flicker at junctions
    batch.flat(rect.x1 - rect.x0, rect.z1 - rect.z0, mats.asphalt,
      (rect.x0 + rect.x1) / 2, y, (rect.z0 + rect.z1) / 2);
    // Sidewalks: short pieces, skipped where another road crosses.
    for (let s = r.from + 3; s < r.to; s += 6) for (const side of [-1, 1]) {
      const [x, z] = P(r, s, side * (r.w / 2 + 1.6));
      if (onAnyRoad(x, z, 1.4) || near(x, z, 26)) continue;
      const water = x > RIVER.x0 && x < RIVER.x1;
      strip(r, s, side * (r.w / 2 + 1.6), 6, 3.2, mats.sidewalk, water ? .1 : .09);
    }
    // Lane markings.
    for (let s = r.from + 5; s < r.to - 3; s += 10) {
      const [x, z] = P(r, s, 0);
      if (crossing(r, s, 3) || near(x, z, 22)) continue;
      if (r.type === 'highway') {
        for (const off of [-.3, .3]) strip(r, s, off, 10, .18, mats.yellow, .07);
        for (const off of [-r.w / 4, r.w / 4]) strip(r, s, off, 4, .18, mats.line, .07);
      } else strip(r, s, 0, 4.5, .2, mats.line, .07);
    }
  });

  // Zebra crossings and traffic lights at the downtown junctions.
  const pole = new THREE.CylinderGeometry(.12, .16, 4.2, 8), head = new THREE.BoxGeometry(.5, 1.45, .4);
  const bulb = new THREE.SphereGeometry(.15, 8, 6);
  function signal(x, z, group, ry) {
    batch.add(pole, mats.dark, x, 2.1, z);
    batch.add(head, mats.dark, x, 4.85, z, { ry });
    mats.signals[group].forEach((m, i) => batch.add(bulb, m, x + Math.sin(ry) * .2, 5.3 - i * .43, z + Math.cos(ry) * .2, { shadow: false }));
  }
  for (let x = -180; x <= 180; x += 60) for (let z = -180; z <= 180; z += 60) {
    if (x === 0 && z === 0) continue; // globe monument plaza
    for (const s of [-1, 1]) for (let k = -7; k <= 7; k += 2.8) {
      batch.flat(1.3, 3, mats.white, x + k, .072, z + s * 11);
      batch.flat(3, 1.3, mats.white, x + s * 11, .072, z + k);
    }
    signal(x - 10.6, z - 13.4, 0, 0); signal(x + 10.6, z + 13.4, 0, Math.PI);
    signal(x + 13.4, z - 10.6, 1, -Math.PI / 2); signal(x - 13.4, z + 10.6, 1, Math.PI / 2);
  }

  // Roundabouts: paved disc, lane ring and a solid planted island.
  for (const o of ROUNDABOUTS) {
    batch.add(new THREE.CircleGeometry(21, 40).rotateX(-Math.PI / 2), mats.asphalt, o.x, .064, o.z, { shadow: false });
    batch.add(new THREE.RingGeometry(12.5, 13, 40).rotateX(-Math.PI / 2), mats.line, o.x, .075, o.z, { shadow: false });
    batch.add(new THREE.CylinderGeometry(3, 3.3, .7, 24), mats.concrete, o.x, .35, o.z);
    batch.add(new THREE.CylinderGeometry(2.7, 2.7, .2, 24), mats.grass, o.x, .76, o.z);
    batch.add(new THREE.ConeGeometry(1.4, 6, 8), mats.leaf, o.x, 3.8, o.z);
    solid(o.x, o.z, 4.4, 4.4, .8);
  }

  // Bridges over the river.
  for (const r of ROADS) {
    if (r.axis !== 'x' || r.from >= RIVER.x0 || r.to <= RIVER.x1) continue;
    const cx = (RIVER.x0 + RIVER.x1) / 2, len = RIVER.x1 - RIVER.x0 + 8;
    for (const s of [-1, 1]) {
      const z = r.at + s * (r.w / 2 + .3);
      batch.box(len, .35, .5, mats.concrete, cx, .1, z);
      batch.box(len, .18, .2, mats.metal, cx, 1.25, z);
      for (let x = cx - len / 2 + 1; x < cx + len / 2; x += 3.8) batch.box(.18, 1.2, .18, mats.metal, x, .1, z);
      batch.box(2, 9, 1.4, mats.concrete, cx - len / 2 - 1, 0, r.at + s * (r.w / 2 + 1.5));
    }
  }

  // Streetlights along every road, clear of carriageways.
  const lampPole = new THREE.CylinderGeometry(.1, .17, 7, 6), lampHead = new THREE.BoxGeometry(.7, .22, .7);
  for (const r of ROADS) for (let s = r.from + 21; s < r.to; s += 42) for (const side of [-1, 1]) {
    const [x, z] = P(r, s, side * (r.w / 2 + 2.4));
    if (onAnyRoad(x, z, 1.5) || near(x, z, 26) || (x > RIVER.x0 && x < RIVER.x1)) continue;
    batch.add(lampPole, mats.dark, x, 3.5, z);
    batch.add(lampHead, mats.lamp, x, 7.1, z, { shadow: false });
  }
}
