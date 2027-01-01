// LEGEND CITY — layout data. Pure JavaScript (no Three.js) so it can be tested in Node.
// +x = east, +z = south. Units are metres.
export const HALF = 600;          // ground half-size
export const PLAY_LIMIT = 590;    // player / vehicle boundary
export const MOUNTAIN_Z = -455;   // foothills: impassable north of this line
export const SHORE_Z = 455;       // ocean starts south of this line
export const RIVER = { x0: -318, x1: -282 };

// axis 'x' = road running east-west at z=at; axis 'z' = running north-south at x=at.
const road = (axis, at, from, to, w = 18, type = 'street') => ({ axis, at, from, to, w, type });
export const ROADS = [];
for (let p = -180; p <= 180; p += 60) ROADS.push(road('x', p, -240, 240), road('z', p, -240, 240));
ROADS.push(
  // Ring highway
  road('x', -240, -251, 251, 22, 'highway'), road('x', 240, -251, 251, 22, 'highway'),
  road('z', -240, -240, 240, 22, 'highway'), road('z', 240, -240, 240, 22, 'highway'),
  // Highways out of the ring
  road('x', 0, -420, -240, 22, 'highway'), road('x', 0, 240, 560, 22, 'highway'),
  // Secondary roads
  road('x', -120, -420, -240), road('x', 120, -420, -240),
  road('x', -120, 240, 560), road('x', 120, 240, 560),
  road('x', -330, -420, 540), road('x', 320, -240, 240),
  road('x', 390, -540, 540),
  road('z', -420, -330, 390),
  road('z', -120, -420, -240), road('z', 0, -420, -240), road('z', 120, -420, -240),
  road('z', -120, 240, 390), road('z', 0, 240, 390), road('z', 120, 240, 390),
  road('z', 360, -330, 390), road('z', 480, -330, 390),
  // Residential streets
  road('z', -180, -420, -240, 12, 'lane'), road('z', -60, -420, -240, 12, 'lane'),
  road('x', -385, -270, -20, 12, 'lane')
);

export const ROUNDABOUTS = [
  { x: -240, z: -240 }, { x: 240, z: -240 }, { x: -240, z: 240 }, { x: 240, z: 240 },
  { x: -420, z: 0 }, { x: 360, z: 390 }
];

// Walkable structures that extend past the shoreline.
export const PIERS = [340, 420, 500].map(x => ({ x0: x - 7, x1: x + 7, z0: 450, z1: 540 }));

export const DISTRICTS = [
  { name: 'Downtown', x: 0, z: 0 }, { name: 'North Homes', x: -150, z: -360 },
  { name: 'Industrial Zone', x: 200, z: -385 }, { name: 'Civic District', x: 420, z: -175 },
  { name: 'Stadium & Parks', x: 420, z: 60 }, { name: 'Shopping District', x: 60, z: 300 },
  { name: 'Legend Harbour', x: 420, z: 430 }, { name: 'Beach', x: -100, z: 430 },
  { name: 'International Airport', x: -470, z: -60 }, { name: 'North Mountains', x: 0, z: -445 }
];

export function roadRect(r) {
  const h = r.w / 2;
  return r.axis === 'x'
    ? { x0: r.from, x1: r.to, z0: r.at - h, z1: r.at + h }
    : { x0: r.at - h, x1: r.at + h, z0: r.from, z1: r.to };
}
export const overlaps = (a, b, m = 0) =>
  a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m;
export const rectOf = (x, z, w, d) => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
export const onRoad = (rect, margin = 3) => ROADS.some(r => overlaps(rect, roadRect(r), margin));

const inside = (r, x, z, m = 0) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;

// Natural barriers: ocean, river (except on bridges) and mountains.
export function terrainBlocked(x, z, radius = 0.8) {
  if (z < MOUNTAIN_Z + radius) return true;
  if (z > SHORE_Z - radius) return !PIERS.some(p => inside(p, x, z, -radius));
  if (x > RIVER.x0 - radius && x < RIVER.x1 + radius) {
    return !ROADS.some(r => r.axis === 'x' && r.from < RIVER.x0 && r.to > RIVER.x1
      && Math.abs(z - r.at) < r.w / 2 - radius);
  }
  return false;
}
