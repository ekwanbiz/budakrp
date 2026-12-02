// BUDAK RP v0.2.0 — Langkah 2: peta kotak kelabu SMK Rantau Panjang.
// Skala sebenar: 1 unit = 1 meter. Watak manusia setinggi ~1.65 m.
// x = kanan, z = bawah (arah Pintu Satu), y = atas.
import * as THREE from 'three';
import pkg from '../package.json';
import { K, F, ROADS, GATES, ROOF } from './peta.js';

document.getElementById('versi').textContent = 'v' + pkg.version + ' · peta kotak kelabu';
const bekas = document.getElementById('game');
const papanNama = document.getElementById('lokasi');

// ---------- Asas ----------
const pelukis = new THREE.WebGLRenderer({ antialias: true });
pelukis.setPixelRatio(Math.min(devicePixelRatio, 2));
pelukis.shadowMap.enabled = true;
bekas.appendChild(pelukis.domElement);
const pentas = new THREE.Scene();
pentas.background = new THREE.Color('#9fd3f0');
pentas.fog = new THREE.Fog('#9fd3f0', 90, 220);
const kamera = new THREE.PerspectiveCamera(50, 1, 0.5, 400);

pentas.add(new THREE.HemisphereLight('#ffffff', '#6a8a5a', 1.1));
const matahari = new THREE.DirectionalLight('#fff4dd', 2.2);
matahari.castShadow = true;
matahari.shadow.mapSize.set(2048, 2048);
const sc = matahari.shadow.camera;
sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 1; sc.far = 150;
pentas.add(matahari, matahari.target);

const bahan = {};
const mat = (w, o = {}) => bahan[w + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: w, ...o });
const M = v => v * K; // unit satelit -> meter
const TINGGI_ARAS = 3.5;

// ---------- Tanah ----------
const LEBAR = 205, DALAM = 290;
const tanah = new THREE.Mesh(new THREE.PlaneGeometry(600, 700), mat('#86b86a'));
tanah.rotation.x = -Math.PI / 2; tanah.position.set(LEBAR / 2, 0, DALAM / 2); tanah.receiveShadow = true;
pentas.add(tanah);

function rata(x, z, w, d, warna, y) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), mat(warna));
  m.position.set(x + w / 2, y, z + d / 2); m.receiveShadow = true; pentas.add(m); return m;
}

// ---------- Halangan (perlanggaran) ----------
const halangan = []; // {x0,x1,z0,z1}
const bumbungBoleh = []; // {x0,x1,z0,z1,mesh}
function kotak(x, z, w, d, tinggi, wall, atap, solid = true) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, tinggi, d), mat(wall));
  b.position.set(x + w / 2, tinggi / 2, z + d / 2); b.castShadow = b.receiveShadow = true;
  const a = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.25, d + 0.6), mat(atap));
  a.position.set(x + w / 2, tinggi + 0.12, z + d / 2); a.castShadow = true;
  g.add(b, a); pentas.add(g);
  if (solid) halangan.push({ x0: x, x1: x + w, z0: z, z1: z + d });
  return g;
}
function bumbungTiang(x, z, w, d, tinggi, atap) {
  const mb = mat(atap, { transparent: true, opacity: 1 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, d), mb);
  a.position.set(x + w / 2, tinggi, z + d / 2); a.castShadow = true; pentas.add(a);
  bumbungBoleh.push({ x0: x, x1: x + w, z0: z, z1: z + d, mat: mb });
  const jarak = 8;
  const nx = Math.max(2, Math.round(w / jarak) + 1), nz = Math.max(2, Math.round(d / jarak) + 1);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const px = x + (w * i) / (nx - 1), pz = z + (d * j) / (nz - 1);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.35, tinggi, 0.35), mat('#9aa1a6'));
    t.position.set(px, tinggi / 2, pz); t.castShadow = true; pentas.add(t);
    halangan.push({ x0: px - 0.18, x1: px + 0.18, z0: pz - 0.18, z1: pz + 0.18 });
  }
}

const BUMBUNG = new Set(['kastam', 'pibg', 'pb1', 'pb2']);
const WARNA_TAMAN = '#4f9d4f', WARNA_PARKIR = '#9a9a8a', WARNA_SUKAN = '#3f8f3a';

for (const f of F) {
  const rects = f.parts || (f.r ? [f.r] : []);
  const tinggiBlok = (f.fl ? f.fl.length : 1) * TINGGI_ARAS;
  const atap = (ROOF[f.c] || ROOF.kelabu)[0];
  if (f.poly) { // jalur taman
    const bentuk = new THREE.Shape(f.poly.map(([x, y]) => new THREE.Vector2(M(x), M(y))));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(bentuk), mat(WARNA_TAMAN));
    m.rotation.x = Math.PI / 2; m.position.y = 0.03; m.receiveShadow = true; pentas.add(m);
    continue;
  }
  for (const [x, y, w, h] of rects) {
    const X = M(x), Z = M(y), W = M(w), D = M(h);
    if (f.id === 'padang') { rata(X, Z, W, D, '#4e9a45', 0.02); continue; }
    if (f.t === 'sukan') { rata(X, Z, W, D, f.id === 'padang' ? '#4e9a45' : '#8d9499', 0.03); continue; }
    if (f.t === 'taman') { rata(X, Z, W, D, WARNA_TAMAN, 0.03); continue; }
    if (f.t === 'parkir' && !BUMBUNG.has(f.id)) { rata(X, Z, W, D, WARNA_PARKIR, 0.03); continue; }
    if (BUMBUNG.has(f.id)) { rata(X, Z, W, D, '#a9a9a0', 0.03); bumbungTiang(X, Z, W, D, 3.6, atap); continue; }
    if (f.t === 'dataran') { rata(X, Z, W, D, '#b9b5a5', 0.03); continue; }
    if (f.t === 'blok') kotak(X, Z, W, D, tinggiBlok, '#cfd4d8', atap);
    else if (f.t === 'pondok') kotak(X, Z, W, D, 2.8, '#d8cdb8', atap);
    else kotak(X, Z, W, D, TINGGI_ARAS, '#cfd4d8', atap);
  }
}
{ // kubah surau
  const s = F.find(f => f.id === 'surau'); const [x, y, w, h] = s.r;
  const k = new THREE.Mesh(new THREE.SphereGeometry(M(w) * 0.28, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d9b44a'));
  k.position.set(M(x + w / 2), TINGGI_ARAS + 0.25, M(y + h / 2)); k.castShadow = true; pentas.add(k);
}

// ---------- Jalan ----------
function titikJalan(d) {
  const t = d.trim().split(/[\s]+/); const p = []; let cx = 0, cy = 0, i = 0;
  const num = () => parseFloat(t[i++]);
  let cmd = '';
  const tokens = d.replace(/([MLHVQ])/g, ' $1 ').trim().split(/\s+/);
  i = 0;
  while (i < tokens.length) {
    const c = tokens[i++];
    const n = () => parseFloat(tokens[i++]);
    if (c === 'M' || c === 'L') { cx = n(); cy = n(); p.push([cx, cy]); }
    else if (c === 'H') { cx = n(); p.push([cx, cy]); }
    else if (c === 'V') { cy = n(); p.push([cx, cy]); }
    else if (c === 'Q') {
      const qx = n(), qy = n(), ex = n(), ey = n();
      for (let k = 1; k <= 10; k++) {
        const u = k / 10;
        p.push([(1 - u) ** 2 * cx + 2 * (1 - u) * u * qx + u * u * ex, (1 - u) ** 2 * cy + 2 * (1 - u) * u * qy + u * u * ey]);
      }
      cx = ex; cy = ey;
    }
  }
  return p;
}
const LEBAR_JALAN = 5;
for (const d of ROADS) {
  const p = titikJalan(d).map(([x, y]) => [M(x), M(y)]);
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1];
    const pj = Math.hypot(bx - ax, bz - az); if (pj < 0.01) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(pj + LEBAR_JALAN * 0.6, 0.04, LEBAR_JALAN), mat('#6f757a'));
    m.position.set((ax + bx) / 2, 0.05, (az + bz) / 2);
    m.rotation.y = -Math.atan2(bz - az, bx - ax); m.receiveShadow = true; pentas.add(m);
  }
}

// ---------- Pintu pagar ----------
for (const [nama, x, y] of GATES) {
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.6, 0.8), mat('#3a4a55'));
    t.position.set(M(x) + s * 3.4, 1.3, M(y)); t.castShadow = true; pentas.add(t);
  }
}

// ---------- Pagar sempadan (dinding tak nampak + garis) ----------
const SEMPADAN = { x0: 0.5, x1: LEBAR - 5, z0: 2, z1: DALAM - 8 };

// ---------- Watak manusia (±1.65 m) ----------
function bina() {
  const g = new THREE.Group();
  const kulit = mat('#e0b48c'), baju = mat('#f2f2f2'), seluar = mat('#1f2f55'), rambut = mat('#1a1410');
  const sendi = (x, y, geo, bahanSendi, hujungY) => {
    const p = new THREE.Group(); p.position.set(x, y, 0);
    const m = new THREE.Mesh(geo, bahanSendi); m.position.y = hujungY; m.castShadow = true; p.add(m); g.add(p); return p;
  };
  const kakiK = sendi(-0.1, 0.82, new THREE.BoxGeometry(0.16, 0.82, 0.18), seluar, -0.41);
  const kakiR = sendi(0.1, 0.82, new THREE.BoxGeometry(0.16, 0.82, 0.18), seluar, -0.41);
  const lenganK = sendi(-0.25, 1.38, new THREE.BoxGeometry(0.1, 0.56, 0.12), baju, -0.26);
  const lenganR = sendi(0.25, 1.38, new THREE.BoxGeometry(0.1, 0.56, 0.12), baju, -0.26);
  const badan = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.58, 0.22), baju);
  badan.position.y = 1.11; badan.castShadow = true; g.add(badan);
  const kepala = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), kulit);
  kepala.position.y = 1.52; kepala.castShadow = true; g.add(kepala);
  const rmb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), rambut);
  rmb.position.y = 1.53; g.add(rmb);
  g.userData = { kakiK, kakiR, lenganK, lenganR };
  return g;
}
const pemain = bina(); pentas.add(pemain);
const mula = GATES[0];
pemain.position.set(M(mula[1]), 0, M(mula[2]) - 6);
pemain.rotation.y = Math.PI; // menghadap atas peta (arah -z)
// Model menghadap +z secara lalai; putar supaya depan = arah gerak.
let hadap = Math.PI;

// ---------- Kawalan ----------
const kekunci = {};
addEventListener('keydown', e => (kekunci[e.code] = true));
addEventListener('keyup', e => (kekunci[e.code] = false));
const joy = { x: 0, y: 0 };
{
  const dasar = document.getElementById('joy'), tombol = document.getElementById('joyk');
  let aktif = null;
  const set = e => {
    const r = dasar.getBoundingClientRect(), R = r.width / 2;
    let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
    const l = Math.hypot(dx, dy); if (l > R) { dx = dx / l * R; dy = dy / l * R; }
    joy.x = dx / R; joy.y = dy / R;
    tombol.style.transform = `translate(${dx}px,${dy}px)`;
  };
  dasar.addEventListener('pointerdown', e => { aktif = e.pointerId; dasar.setPointerCapture(aktif); set(e); });
  dasar.addEventListener('pointermove', e => { if (e.pointerId === aktif) set(e); });
  const lepas = e => { if (e.pointerId !== aktif) return; aktif = null; joy.x = joy.y = 0; tombol.style.transform = ''; };
  dasar.addEventListener('pointerup', lepas); dasar.addEventListener('pointercancel', lepas);
}

// ---------- Fizik gerak ----------
const R = 0.3;
function selesai(p) {
  p.x = Math.min(SEMPADAN.x1, Math.max(SEMPADAN.x0, p.x));
  p.z = Math.min(SEMPADAN.z1, Math.max(SEMPADAN.z0, p.z));
  for (let ulang = 0; ulang < 2; ulang++) for (const h of halangan) {
    const cx = Math.max(h.x0, Math.min(p.x, h.x1)), cz = Math.max(h.z0, Math.min(p.z, h.z1));
    let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
    if (d2 >= R * R) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * R; p.z = cz + dz / d * R; }
    else { // di dalam kotak: tolak keluar ikut sisi terdekat
      const k = [p.x - h.x0, h.x1 - p.x, p.z - h.z0, h.z1 - p.z]; const m = Math.min(...k);
      if (m === k[0]) p.x = h.x0 - R; else if (m === k[1]) p.x = h.x1 + R; else if (m === k[2]) p.z = h.z0 - R; else p.z = h.z1 + R;
    }
  }
}

// ---------- Nama lokasi ----------
const senarai = F.filter(f => f.r || f.parts).map(f => ({ n: f.n, r: (f.parts || [f.r]).map(([x, y, w, h]) => [M(x), M(y), M(w), M(h)]) }));
let namaLama = '', masaNama = 0;
function kemasNama(p) {
  let baik = null, jauh = 1e9;
  for (const f of senarai) for (const [x, z, w, d] of f.r) {
    const dx = Math.max(x - p.x, 0, p.x - (x + w)), dz = Math.max(z - p.z, 0, p.z - (z + d));
    const j = Math.hypot(dx, dz);
    if (j < jauh) { jauh = j; baik = f.n; }
  }
  const t = baik && jauh < 8 ? (jauh < 0.5 ? 'Di ' : 'Dekat ') + baik : '';
  if (t !== namaLama) { papanNama.textContent = t; namaLama = t; }
}

// ---------- Saiz & gelung ----------
function ubahSaiz() {
  const w = bekas.clientWidth, h = bekas.clientHeight;
  pelukis.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix();
}
new ResizeObserver(ubahSaiz).observe(bekas); ubahSaiz();

const jam = new THREE.Clock(); let fasa = 0;
const kedudukanKamera = new THREE.Vector3(); let kameraSedia = false;
pelukis.setAnimationLoop(() => {
  const dt = Math.min(jam.getDelta(), 0.05);
  let ix = joy.x, iz = joy.y;
  if (kekunci.KeyA || kekunci.ArrowLeft) ix -= 1;
  if (kekunci.KeyD || kekunci.ArrowRight) ix += 1;
  if (kekunci.KeyW || kekunci.ArrowUp) iz -= 1;
  if (kekunci.KeyS || kekunci.ArrowDown) iz += 1;
  const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
  const laju = (kekunci.ShiftLeft || kekunci.ShiftRight ? 6 : 3.2) * Math.min(1, l);
  const gerak = l > 0.08;
  if (gerak) {
    pemain.position.x += (ix / Math.max(l, 1)) * laju * dt * (l > 1 ? 1 : 1);
    pemain.position.z += (iz / Math.max(l, 1)) * laju * dt;
    selesai(pemain.position);
    const sasaran = Math.atan2(ix, iz);
    let selisih = ((sasaran - hadap + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    hadap += selisih * Math.min(1, dt * 12);
    pemain.rotation.y = hadap;
    fasa += dt * laju * 2.4;
  } else fasa *= 0.9;
  const { kakiK, kakiR, lenganK, lenganR } = pemain.userData;
  const ayun = gerak ? Math.sin(fasa) * 0.7 : 0;
  kakiK.rotation.x = ayun; kakiR.rotation.x = -ayun; lenganK.rotation.x = -ayun; lenganR.rotation.x = ayun;
  pemain.position.y = gerak ? Math.abs(Math.sin(fasa)) * 0.03 : 0;

  // bumbung lut sinar bila pemain di bawahnya
  const p = pemain.position;
  for (const b of bumbungBoleh) {
    const di = p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1;
    b.mat.opacity += ((di ? 0.25 : 1) - b.mat.opacity) * Math.min(1, dt * 8);
  }
  // kamera ikut dari belakang-atas
  const sasaranKam = new THREE.Vector3(p.x, p.y + 11, p.z + 10);
  if (!kameraSedia) { kedudukanKamera.copy(sasaranKam); kameraSedia = true; }
  kedudukanKamera.lerp(sasaranKam, Math.min(1, dt * 5));
  kamera.position.copy(kedudukanKamera);
  kamera.lookAt(kedudukanKamera.x, 1, kedudukanKamera.z - 10);
  matahari.position.set(p.x + 25, 45, p.z + 15); matahari.target.position.set(p.x, 0, p.z);

  masaNama -= dt; if (masaNama <= 0) { masaNama = 0.25; kemasNama(p); }
  pelukis.render(pentas, kamera);
});
