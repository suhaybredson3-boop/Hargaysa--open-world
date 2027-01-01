// Shared materials and small canvas textures (generated on the device, nothing to download).
export function createMaterials(THREE) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function canvasTex(size, draw) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const speckle = (base, amount) => canvasTex(128, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = rnd() > .5 ? `rgba(255,255,255,${amount})` : `rgba(0,0,0,${amount})`;
      g.fillRect(rnd() * s, rnd() * s, 2, 2);
    }
  });
  // One facade tile = 4 bays x 4 floors = 12 m x 12 m.
  const facade = (wall, glassA, glassB, winW, winH) => canvasTex(256, g => {
    g.fillStyle = wall; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = c * 64 + (64 - winW) / 2, y = r * 64 + (64 - winH) / 2;
      const grad = g.createLinearGradient(x, y, x + winW, y + winH);
      grad.addColorStop(0, rnd() > .3 ? glassA : glassB); grad.addColorStop(1, glassB);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 2, y - 2, winW + 4, winH + 4);
      g.fillStyle = grad; g.fillRect(x, y, winW, winH);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + winW / 2 - 1, y, 2, winH);
    }
  });
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: .85, ...o });
  const flat = (color, roughness, metalness = 0) => std({ color, roughness, metalness });
  const tex = (map, roughness = .85, metalness = 0) => std({ map, roughness, metalness });
  return {
    facades: [
      tex(facade('#596a78', '#a9d2e8', '#2f556e', 58, 54), .25, .45),  // blue glass tower
      tex(facade('#3f4a4c', '#9fc7bd', '#24453f', 56, 56), .22, .5),   // green glass tower
      tex(facade('#d8d1c2', '#8fb4c9', '#34495a', 34, 40), .7),        // white office
      tex(facade('#c4a47c', '#8aa9b8', '#2e3d47', 30, 36), .9),        // sandstone
      tex(facade('#9d5b45', '#b7ced8', '#33434f', 30, 34), .95),       // brick
      tex(facade('#a7a9a6', '#7f98a6', '#28343c', 46, 26), .9)         // concrete
    ],
    asphalt: tex(speckle('#353a3d', .07), .95), sidewalk: tex(speckle('#a9a59b', .08), .95),
    paving: tex(speckle('#8f8c84', .08), .95), ground: tex(speckle('#9c9276', .09), 1),
    grass: tex(speckle('#567a3d', .1), 1), sand: tex(speckle('#d8c28f', .08), 1),
    soil: tex(speckle('#8a7256', .1), 1), rock: std({ color: 0x776d62, roughness: 1, flatShading: true }),
    snow: std({ color: 0xe8ecef, roughness: .9, flatShading: true }),
    water: std({ color: 0x1f6f8f, roughness: .12, metalness: .55 }),
    line: flat(0xe8e2cc, .7), yellow: flat(0xe3b23c, .7), white: flat(0xe8e5dc, .7),
    concrete: flat(0xb4b0a6, .9), dark: flat(0x2b3034, .7, .2), metal: flat(0x9aa1a4, .4, .7),
    glass: flat(0x4a7f99, .15, .6), roof: flat(0x55585a, .9), tile: flat(0x8d4a35, .85),
    red: flat(0xb23a2e, .6), blue: flat(0x25528f, .6), green: flat(0x2f7a4f, .7),
    orange: flat(0xc96b28, .7), bark: flat(0x705039, 1), leaf: flat(0x46692f, .95),
    leaf2: flat(0x5d8240, .95),
    plaster: [flat(0xe6dcc6, .95), flat(0xd9b58c, .95), flat(0xc9d2cf, .95), flat(0xe8e6e0, .95)],
    lamp: std({ color: 0xfff1c4, emissive: 0xffd27a, emissiveIntensity: 0 }),
    signals: ['a', 'b'].map(() => ['red', 'amber', 'green'].map((n, i) => {
      const color = [0xff3b30, 0xffb000, 0x30d158][i];
      return std({ color: 0x222222, emissive: color, emissiveIntensity: .08 });
    }))
  };
}
