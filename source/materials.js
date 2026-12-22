// Light for the dressing room.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export function roomEnvironment(renderer) {
  const sc = new THREE.Scene(), box = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: '#4b4a52', side: THREE.BackSide })); box.position.y = 3; sc.add(box);
  const add = (w, h, x, y, z, ry, rx, col, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); sc.add(m); };
  for (let i = 0; i < 2; i++) add(2.2, 7, -9.6, 4, 6 - i * 4.4, Math.PI / 2, 0, '#f4f6ff', 8); add(1.6, 7, 9.6, 4, 5, Math.PI / 2, 0, '#ffe2bc', 6); add(2.4, 5, -2, 5, 9.7, Math.PI, 0, '#fff0dc', 5); add(5, 1.4, 2, 8.7, 2, 0, Math.PI / 2, '#fff0d4', 12); add(20, 20, 0, -2.9, 0, 0, Math.PI / 2, '#6a5a50', .8); add(8, 5, 9.7, 3, -4, -Math.PI / 2, 0, '#9a6a58', 1);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(sc, .025, .1, 60); p.dispose(); return t.texture;
}
export { THREE, RoundedBoxGeometry };
