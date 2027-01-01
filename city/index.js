// LEGEND CITY environment — single entry point used by main.js.
import { HALF, ROADS, RIVER, SHORE_Z, PIERS, DISTRICTS, rectOf, roadRect, terrainBlocked } from './layout.js';
import { createMaterials } from './materials.js';
import { createBatcher } from './batch.js';
import { createSigns } from './signs.js';
import { createBuildingKit } from './buildings.js';
import { createVegetation, buildNature } from './nature.js';
import { buildRoads } from './roads.js';
import { buildDistricts } from './districts.js';
import { buildLandmarks } from './landmarks.js';

export { PLAY_LIMIT, ROADS } from './layout.js';

export function setupCity({ THREE, scene, camera, renderer, sun, ground, buildings }) {
  const root = new THREE.Group(); root.name = 'legend-city'; scene.add(root);
  const mats = createMaterials(THREE);
  const batch = createBatcher(THREE, root);
  const sign = createSigns(THREE, root);
  const vegetation = createVegetation(THREE, root, mats);
  let seed = 24;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const solid = (x, z, w, d, h) => buildings.push({ x, z, w, d, h });

  // Areas owned by existing landmarks in main.js and mig-monument.js.
  const reserved = [
    rectOf(0, 0, 26, 26), rectOf(0, -88, 50, 42), rectOf(8, 25, 16, 20),
    rectOf(-28, -29, 24, 30), rectOf(35, 33, 26, 28), rectOf(86, -25, 34, 30)
  ];
  const kit = createBuildingKit({ THREE, batch, mats, solid, rnd, reserved });
  kit.reserve = (x, z, w, d) => reserved.push(rectOf(x, z, w, d));
  const ctx = { THREE, batch, mats, kit, sign, solid, rnd, tree: vegetation.plant };

  // The ground plane stays the same object (the block builder raycasts against it).
  ground.geometry.dispose();
  ground.geometry = new THREE.PlaneGeometry(HALF * 2.4, HALF * 2.4);
  const uv = ground.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 180, uv.getY(i) * 180);
  Object.assign(mats.ground, { polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 8 });
  ground.material = mats.ground;

  buildRoads(ctx);

  // Downtown: two lots per block side, set back from every road; tallest in the middle.
  for (let bx = -240; bx < 240; bx += 60) for (let bz = -240; bz < 240; bz += 60) {
    for (const ox of [21.5, 38.5]) for (const oz of [21.5, 38.5]) {
      const x = bx + ox, z = bz + oz, w = 12 + rnd() * 3, d = 12 + rnd() * 3;
      if (!kit.free(x, z, w + .8, d + .8)) continue;
      const distance = Math.hypot(x, z);
      if (distance < 110) kit.tower(x, z, w, d, 26 + rnd() * 52, Math.floor(rnd() * 3));
      else kit.tower(x, z, w, d, 9 + rnd() * 20, 2 + Math.floor(rnd() * 4));
    }
  }
  // Tree-lined central avenues (same rows as the original prototype).
  for (let i = -170; i <= 170; i += 15) {
    for (const [x, z] of [[i, -12.5], [i, 12.5], [-12.5, i], [12.5, i]]) if (kit.free(x, z, 2, 2)) vegetation.plant(x, z);
  }

  buildNature(ctx);
  buildLandmarks(ctx);
  buildDistricts(ctx);
  batch.flush();
  vegetation.flush();

  // Atmosphere and shadows that follow the player.
  scene.fog.near = 160; scene.fog.far = 760;
  camera.near = .5; camera.far = 1200; camera.updateProjectionMatrix();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const sunOffset = new THREE.Vector3(-70, 110, 50);
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 10, far: 320 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .5;
  scene.add(sun.target);

  let clock = 0;
  function update(dt, focus) {
    clock = (clock + dt) % 16;
    sun.position.copy(focus).add(sunOffset); sun.target.position.copy(focus);
    // Signal cycle: group 0 green/amber for 8 s while group 1 is red, then swap.
    mats.signals.forEach((lights, group) => {
      const t = (clock + group * 8) % 16, on = t < 6 ? 2 : t < 8 ? 1 : 0;
      lights.forEach((m, i) => { m.emissiveIntensity = i === on ? 2 : .08; });
    });
    const night = sun.intensity < 1;
    mats.lamp.emissiveIntensity = night ? 2.2 : 0;
  }

  // World-to-minimap drawing uses the same convention as main.js (screen y = -z).
  function drawMap(c, target) {
    const rect = (r, color) => {
      c.fillStyle = color;
      c.fillRect(r.x0 - target.x, -(r.z1 - target.z), r.x1 - r.x0, r.z1 - r.z0);
    };
    rect({ x0: RIVER.x0, x1: RIVER.x1, z0: -HALF, z1: SHORE_Z }, '#3f7f9c');
    rect({ x0: -HALF, x1: HALF, z0: SHORE_Z, z1: HALF + 200 }, '#3f7f9c');
    for (const p of PIERS) rect(p, '#8f8c84');
    for (const r of ROADS) rect(roadRect(r), '#30383a');
  }

  return { root, facades: mats.facades, update, drawMap, blocked: terrainBlocked, districts: DISTRICTS, roads: ROADS, buildings, sign };
}
