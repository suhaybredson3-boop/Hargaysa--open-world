// District filling: residential, industrial, commercial, civic and waterfront.
export function buildDistricts({ THREE, batch, mats, kit, sign, solid, rnd, tree }) {
  const { free, tower, house, warehouse } = kit;
  const fill = (x0, x1, z0, z1, step, w, d, make) => {
    for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) {
      if (free(x, z, w, d)) make(x, z);
    }
  };
  const lawn = (x, z, w, d) => batch.flat(w, d, mats.grass, x, .03, z);

  // ---- Named civic landmarks (placed first; later fills avoid them) ----
  function landmark(name, x, z, w, d, h, style, color) {
    tower(x, z, w, d, h, style);
    sign(name, x, 6, z + d / 2 + .9, Math.min(w, 22), color);
    kit.reserve(x, z + 4, w + 8, d + 14);
  }
  landmark('CENTRAL HOSPITAL', 420, -175, 46, 30, 26, 2, '#8d1f1f');
  batch.box(8, .1, 2.4, mats.red, 420, 27, -175); batch.box(2.4, .1, 8, mats.red, 420, 27, -175);
  landmark('POLICE HEADQUARTERS', 300, -62, 34, 24, 15, 5, '#16335f');
  landmark('FIRE STATION', 300, -178, 32, 22, 9, 4, '#9c2a1c');
  for (const k of [-9, 0, 9]) batch.box(6.5, 5, .3, mats.red, 300 + k, 0, -166.6);
  for (const k of [-8, 8]) { // parked engines
    batch.box(3, 2.4, 7.5, mats.red, 300 + k, .8, -157); batch.box(2.8, .5, 6, mats.metal, 300 + k, 3.2, -157);
    solid(300 + k, -157, 3, 7.5, 3.6);
  }
  landmark('GRAND PALM HOTEL', -70, 354, 30, 20, 46, 3, '#5a3d18');
  landmark('OCEAN VIEW HOTEL', 65, 354, 34, 20, 38, 2, '#14506b');
  landmark('HARBOUR SUITES', 180, 354, 28, 20, 30, 0, '#14506b');

  // Shopping mall
  batch.walls(70, 14, 34, mats.facades[2], 62, 0, 280);
  batch.box(72, 1, 36, mats.blue, 62, 14, 280); batch.box(24, 6, .4, mats.glass, 62, 0, 297.2);
  sign('LEGEND GALLERIA MALL', 62, 10.5, 297.4, 34); solid(62, 280, 70, 34, 15);
  kit.reserve(62, 284, 80, 48);
  // Market and restaurants with awnings
  const names = ['CAFE HODAN', 'SAHAL GRILL', 'MARKET HALL', 'PIZZA CORNER', 'SEAFOOD HOUSE', 'TEA GARDEN'];
  let n = 0;
  for (const x of [-215, -185, -155, -95, -65, -35]) {
    if (!free(x, 279, 20, 16)) continue;
    batch.box(20, 6, 16, mats.plaster[n % 4], x, 0, 279); batch.box(21, .5, 17, mats.roof, x, 6, 279);
    batch.box(19, .3, 3, [mats.red, mats.green, mats.orange][n % 3], x, 3.3, 288);
    batch.box(16, 2.6, .2, mats.glass, x, .4, 287.1);
    sign(names[n % names.length], x, 4.7, 288.2 + 1.4, 12, '#4a2a18');
    solid(x, 279, 20, 16, 6.5); kit.reserve(x, 282, 22, 24); n++;
  }
  fill(-210, 210, 270, 295, 30, 20, 18, (x, z) => tower(x, z, 18, 16, 9 + rnd() * 10, 2 + Math.floor(rnd() * 4)));
  fill(-210, 210, 352, 366, 30, 20, 16, (x, z) => tower(x, z, 18, 15, 8 + rnd() * 12, 2 + Math.floor(rnd() * 3)));

  // ---- North residential ----
  lawn(-135, -355, 280, 170);
  fill(-262, -34, -426, -266, 20, 12, 11, (x, z) => { house(x, z, 9 + rnd() * 2, 8 + rnd() * 2); if (rnd() > .6) tree(x + 8, z + 2); });
  // ---- East residential and apartments ----
  fill(262, 556, 26, 370, 24, 14, 13, (x, z) => { if (z > 140 || x > 500) house(x, z, 11 + rnd() * 2, 10); });
  fill(262, 556, -310, -205, 30, 18, 18, (x, z) => tower(x, z, 16, 16, 12 + rnd() * 16, 2 + Math.floor(rnd() * 3)));
  fill(505, 560, -180, -20, 30, 18, 18, (x, z) => tower(x, z, 17, 16, 14 + rnd() * 14, 3));
  // West bank
  fill(-398, -336, -305, 370, 28, 16, 14, (x, z) => { if (rnd() > .25) house(x, z, 10 + rnd() * 3, 9 + rnd() * 2); });

  // ---- Industrial zone ----
  batch.flat(530, 190, mats.paving, 280, .025, -360);
  fill(35, 540, -430, -266, 42, 32, 22, (x, z) => warehouse(x, z, 26 + rnd() * 6, 18 + rnd() * 4));
  for (const x of [-20, 20]) if (free(x, -360, 16, 16)) {
    batch.add(new THREE.CylinderGeometry(7, 7, 11, 20), mats.metal, x, 5.5, -360); solid(x, -360, 14, 14, 11);
  }
  sign('LEGEND INDUSTRIAL PARK', 60, 6, -316, 24);
}
