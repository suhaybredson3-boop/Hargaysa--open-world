// River, mountains, parks and instanced vegetation.
import { RIVER, HALF, MOUNTAIN_Z, onRoad, rectOf } from './layout.js';

export function createVegetation(THREE, parent, mats, chunk = 200) {
  const spots = { oak: new Map(), palm: new Map() };
  function plant(x, z, kind = 'oak') {
    if (onRoad(rectOf(x, z, 1, 1), 1)) return;
    const key = `${Math.floor(x / chunk)},${Math.floor(z / chunk)}`;
    if (!spots[kind].has(key)) spots[kind].set(key, []);
    spots[kind].get(key).push([x, z]);
  }
  function flush() {
    const parts = {
      oak: [
        [new THREE.CylinderGeometry(.22, .42, 3.6, 6).translate(0, 1.8, 0), mats.bark],
        [new THREE.IcosahedronGeometry(2.1, 1).scale(1, .85, 1).translate(0, 4.6, 0), mats.leaf],
        [new THREE.IcosahedronGeometry(1.4, 1).translate(1.1, 5.4, .5), mats.leaf2]
      ],
      palm: [
        [new THREE.CylinderGeometry(.17, .3, 6, 6).translate(0, 3, 0), mats.bark],
        ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.ConeGeometry(.5, 3.4, 4).scale(1, 1, .25)
          .rotateZ(-1.85).translate(1.6, 6, 0).rotateY(i * Math.PI / 3), i % 2 ? mats.leaf : mats.leaf2])
      ]
    };
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const kind of Object.keys(spots)) for (const list of spots[kind].values()) {
      for (const [geo, material] of parts[kind]) {
        const inst = new THREE.InstancedMesh(geo, material, list.length);
        list.forEach(([x, z], i) => {
          const s = .85 + ((Math.abs(x * 13 + z * 7) % 10) / 30);
          m.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(up, x + z), new THREE.Vector3(s, s, s));
          inst.setMatrixAt(i, m);
        });
        inst.castShadow = true; inst.computeBoundingSphere(); parent.add(inst);
      }
    }
  }
  return { plant, flush };
}

export function buildNature({ THREE, batch, mats, kit, rnd, tree, sign }) {
  // River from the mountains to the sea.
  const cx = (RIVER.x0 + RIVER.x1) / 2, w = RIVER.x1 - RIVER.x0;
  batch.flat(w, HALF + 460, mats.water, cx, .04, (-HALF + 460) / 2);
  for (const x of [RIVER.x0 - 1, RIVER.x1 + 1]) batch.flat(2.5, HALF + 455, mats.sand, x, .045, (-HALF + 455) / 2);

  // Parks: lawns, paths, ponds and trees.
  const park = (name, x, z, pw, pd) => {
    batch.flat(pw, pd, mats.grass, x, .032, z);
    batch.flat(pw, 3, mats.sidewalk, x, .04, z); batch.flat(3, pd, mats.sidewalk, x, .041, z);
    batch.add(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), mats.water, x + pw / 4, .05, z - pd / 4, { shadow: false });
    for (let i = 0; i < pw * pd / 260; i++) {
      const tx = x + (rnd() - .5) * pw, tz = z + (rnd() - .5) * pd;
      if (Math.abs(tx - x) > 3 && Math.abs(tz - z) > 3 && Math.hypot(tx - x - pw / 4, tz - z + pd / 4) > 11) tree(tx, tz);
    }
    for (let k = -pw / 2 + 8; k < pw / 2; k += 16) batch.box(2.4, .5, .7, mats.bark, x + k, .2, z + 2.6);
    sign(name, x, 3, z + pd / 2 - 2, 10, '#1d4d2f');
    kit.reserve(x, z, pw, pd);
  };
  park('LIBERTY PARK', 300, 60, 96, 96);
  park('SUNRISE PARK', 420, -60, 96, 96);
  park('RIVERSIDE PARK', -266, 180, 24, 90);
  for (let z = -440; z < 400; z += 17) for (const x of [-267, -332]) if (kit.free(x, z, 3, 3)) tree(x + rnd() * 4, z);
  for (let i = 0; i < 260; i++) { // foothill forest
    const x = -560 + rnd() * 1120, z = -450 + rnd() * 18;
    if (kit.free(x, z, 3, 3)) tree(x, z);
  }

  // Mountain range (scenery; the foothills are a solid barrier).
  function peak(x, z, r, h) {
    const g = new THREE.ConeGeometry(r, h, 11, 4);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y < h / 2 - .1 && y > -h / 2 + .1) {
        const k = 1 + .22 * Math.sin(p.getX(i) * 2.3 + y) * Math.cos(p.getZ(i) * 1.7 - y);
        p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
      }
    }
    g.computeVertexNormals();
    batch.add(g, mats.rock, x, h / 2 - 1, z, { shadow: false });
    if (h > 90) batch.add(new THREE.ConeGeometry(r * .27, h * .27, 11), mats.snow, x, h * .875 - .5, z, { shadow: false });
  }
  for (let x = -620; x <= 620; x += 80) {
    peak(x + rnd() * 30, MOUNTAIN_Z - 80 - rnd() * 25, 65 + rnd() * 20, 65 + rnd() * 80);
    peak(x + 40, MOUNTAIN_Z - 190, 100, 110 + rnd() * 70);
  }
  for (let z = -380; z <= 360; z += 90) { peak(-700, z, 90, 60 + rnd() * 60); peak(700, z, 90, 60 + rnd() * 60); }
}
