// BUDAK RP — titik mula game.
// Langkah 1 (rumah projek): satu pentas 3D ringkas untuk pastikan
// Three.js, Vite dan GitHub Pages berfungsi. Prototaip kelabu (Langkah 2)
// akan dibina di atas fail ini.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import pkg from '../package.json';

document.getElementById('versi').textContent = 'v' + pkg.version + ' · rumah projek';

const bekas = document.getElementById('game');

// 1. Pelukis (renderer)
const pelukis = new THREE.WebGLRenderer({ antialias: true });
pelukis.setPixelRatio(Math.min(devicePixelRatio, 2));
pelukis.shadowMap.enabled = true;
bekas.appendChild(pelukis.domElement);

// 2. Pentas (scene)
const pentas = new THREE.Scene();
pentas.background = new THREE.Color('#9fd3f0');

// 3. Kamera
const kamera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
kamera.position.set(14, 12, 16);
const kawal = new OrbitControls(kamera, pelukis.domElement);
kawal.target.set(0, 1, 0);
kawal.enableDamping = true;

// 4. Cahaya
pentas.add(new THREE.HemisphereLight('#ffffff', '#5a7a4a', 1));
const matahari = new THREE.DirectionalLight('#fff4dd', 2.2);
matahari.position.set(10, 16, 6);
matahari.castShadow = true;
pentas.add(matahari);

// 5. Objek: tanah + satu bangunan kelabu + penanda pemain
const tanah = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ color: '#7fc25a' })
);
tanah.rotation.x = -Math.PI / 2;
tanah.receiveShadow = true;
pentas.add(tanah);

const bangunan = new THREE.Mesh(
  new THREE.BoxGeometry(8, 4, 3),
  new THREE.MeshStandardMaterial({ color: '#b9c2c8' })
);
bangunan.position.y = 2;
bangunan.castShadow = true;
pentas.add(bangunan);

const pemain = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.35, 0.9, 4, 12),
  new THREE.MeshStandardMaterial({ color: '#ffd23f' })
);
pemain.position.set(0, 0.8, 4);
pemain.castShadow = true;
pentas.add(pemain);

// Saiz skrin
function ubahSaiz() {
  const w = bekas.clientWidth, h = bekas.clientHeight;
  pelukis.setSize(w, h, false);
  kamera.aspect = w / h;
  kamera.updateProjectionMatrix();
}
new ResizeObserver(ubahSaiz).observe(bekas);
ubahSaiz();

// 6. Gelung game
const jam = new THREE.Clock();
pelukis.setAnimationLoop(() => {
  const t = jam.getElapsedTime();
  pemain.position.y = 0.8 + Math.abs(Math.sin(t * 3)) * 0.3;
  kawal.update();
  pelukis.render(pentas, kamera);
});
