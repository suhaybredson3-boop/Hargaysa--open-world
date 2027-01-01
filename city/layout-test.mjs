// node city/layout-test.mjs — terrain barriers and bridge crossings.
import assert from 'node:assert/strict';
import { ROADS, RIVER, terrainBlocked, MOUNTAIN_Z, SHORE_Z, PIERS } from './layout.js';

const mid = (RIVER.x0 + RIVER.x1) / 2;
assert.ok(terrainBlocked(mid, 60), 'river blocks away from bridges');
const bridges = ROADS.filter(r => r.axis === 'x' && r.from < RIVER.x0 && r.to > RIVER.x1);
assert.ok(bridges.length >= 5);
for (const r of bridges) assert.ok(!terrainBlocked(mid, r.at, 2.25), `car can cross bridge z=${r.at}`);
assert.ok(terrainBlocked(0, SHORE_Z + 20), 'ocean blocks');
assert.ok(!terrainBlocked((PIERS[0].x0 + PIERS[0].x1) / 2, 520), 'pier is walkable');
assert.ok(terrainBlocked(0, MOUNTAIN_Z - 5), 'mountains block');
console.log(`PASS: layout (${ROADS.length} roads, ${bridges.length} bridges)`);
