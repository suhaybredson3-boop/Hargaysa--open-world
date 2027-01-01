export function createSigns(THREE, parent) {
  return function sign(text, x, y, z, width = 16, color = '#123c52', ry = 0) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 112;
    const g = c.getContext('2d');
    g.fillStyle = color; g.fillRect(0, 0, 512, 112);
    g.strokeStyle = '#f2e6c4'; g.lineWidth = 6; g.strokeRect(4, 4, 504, 104);
    g.fillStyle = '#fff'; g.font = 'bold 46px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 256, 58, 480);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width * 112 / 512),
      new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }));
    mesh.position.set(x, y, z); mesh.rotation.y = ry; parent.add(mesh);
  };
}
