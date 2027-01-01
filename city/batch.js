// Merges static geometry by material and map chunk, keeping draw calls low and culling effective.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function createBatcher(THREE, parent, chunk = 200) {
  const buckets = new Map(), unit = new THREE.BoxGeometry(1, 1, 1);
  function add(geo, material, x, y, z, { ry = 0, shadow = true } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    const key = `${material.uuid}|${Math.floor(x / chunk)}|${Math.floor(z / chunk)}|${shadow}`;
    if (!buckets.has(key)) buckets.set(key, { material, shadow, list: [] });
    buckets.get(key).list.push(g);
  }
  // Box standing on y (y = bottom face).
  function box(w, h, d, m, x, y, z, opts) {
    const g = unit.clone().scale(w, h, d);
    add(g, m, x, y + h / 2, z, opts);
  }
  // Walls with world-scaled UVs so windows keep a constant size on any building.
  function walls(w, h, d, m, x, y, z, tile = 12) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [0, 0], [0, 0], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile);
    }
    add(g, m, x, y + h / 2, z);
  }
  // Flat horizontal surface with repeating texture.
  function flat(w, d, m, x, y, z, tile = 8) {
    const g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
    g.rotateX(-Math.PI / 2);
    add(g, m, x, y, z, { shadow: false });
  }
  function flush() {
    for (const { material, shadow, list } of buckets.values()) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), material);
      mesh.castShadow = shadow; mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false; parent.add(mesh);
      for (const g of list) g.dispose();
    }
    buckets.clear();
  }
  return { add, box, walls, flat, flush };
}
