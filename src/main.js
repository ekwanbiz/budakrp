// BUDAK RP v0.3.0 — Langkah 2: peta kotak kelabu SMK Rantau Panjang.
// Skala sebenar: 1 unit = 1 meter. Watak manusia setinggi ~1.65 m.
// x = kanan, z = bawah (arah Pintu Satu), y = atas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import pkg from '../package.json';
import { K, F, ROADS, GATES, ROOF } from './peta.js';

document.getElementById('versi').textContent = 'v' + pkg.version + ' · SMK Rantau Panjang';
const bekas = document.getElementById('game');
const papanNama = document.getElementById('lokasi');

// ---------- Asas ----------
const pelukis = new THREE.WebGLRenderer({ antialias: true });
pelukis.setPixelRatio(Math.min(devicePixelRatio, 2));
pelukis.shadowMap.enabled = true;
pelukis.shadowMap.type = THREE.PCFSoftShadowMap; // bayang lembut
bekas.appendChild(pelukis.domElement);
const pentas = new THREE.Scene();
pentas.background = new THREE.Color('#d6e9f2');
pentas.fog = new THREE.Fog('#d6e9f2', 110, 330); // kabus nipis di kejauhan
{ // kubah langit: biru di atas, cerah berjerebu di ufuk
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#3f8fd6'); gr.addColorStop(0.32, '#7dbbe8'); gr.addColorStop(0.5, '#d6e9f2'); gr.addColorStop(1, '#d6e9f2');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const langit = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  langit.position.set(100, 0, 140); langit.renderOrder = -10; pentas.add(langit);
}
const awan = []; // awan low-poly yang hanyut perlahan
{
  const bahanAwan = new THREE.MeshLambertMaterial({ color: '#ffffff', fog: false, flatShading: true }), gumpal = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group(), r = n => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1;
    for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(gumpal, bahanAwan); m.scale.set(9 + r(j) * 8, 4 + r(j + 9) * 3, 7 + r(j + 5) * 6); m.position.set((j - 1.5) * 9, r(j + 3) * 2, r(j + 7) * 6 - 3); g.add(m); }
    g.position.set(-250 + r(20) * 700, 85 + r(21) * 40, -200 + r(22) * 700); pentas.add(g); awan.push(g);
  }
}
const kamera = new THREE.PerspectiveCamera(50, 1, 0.5, 1500);

pentas.add(new THREE.HemisphereLight('#dcefff', '#7c9a62', 1.15));
const matahari = new THREE.DirectionalLight('#ffeccb', 2.4); // matahari pagi yang hangat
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
// Muka bangunan: satu jubin (satu bilik x satu aras) dilukis sekali, kemudian diulang ikut panjang dan bilangan aras
const jubinMuka = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#ece6d6'; g.fillRect(0, 0, 128, 128);            // dinding krim
  g.fillStyle = '#c9c2b0'; g.fillRect(0, 0, 128, 7);              // rasuk atas
  g.fillStyle = '#d9d2c0'; g.fillRect(0, 0, 5, 128);              // tiang antara bilik
  g.fillStyle = '#f7f7f4'; g.fillRect(40, 36, 48, 44);            // bingkai tingkap (lebih kecil)
  g.fillStyle = '#56788f'; g.fillRect(43, 39, 42, 38);            // kaca
  g.fillStyle = '#f7f7f4'; g.fillRect(63, 39, 2, 38);             // satu pembahagi tengah
  g.fillStyle = '#8fa9b8'; g.fillRect(43, 39, 42, 4);             // kilauan kaca
  g.fillStyle = '#b9b2a0'; g.fillRect(0, 120, 128, 8);            // lantai aras
  return c;
})();
const cacheMuka = {};
function bahanMuka(ulang, aras) {
  return cacheMuka[ulang + 'x' + aras] ||= (() => {
    const t = new THREE.CanvasTexture(jubinMuka); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ulang, aras);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: t });
  })();
}
function kotak(x, z, w, d, tinggi, wall, atap, solid = true, aras = 0, kosong = false) { // kosong: dinding tanpa tingkap dan pintu
  const g = new THREE.Group();
  const LEBAR_BILIK = 5.5;
  const bahanB = aras && !kosong ? (() => { const mx = bahanMuka(Math.max(1, Math.round(d / LEBAR_BILIK)), aras), mz = bahanMuka(Math.max(1, Math.round(w / LEBAR_BILIK)), aras), rata = mat(wall); return [mx, mx, rata, rata, mz, mz]; })() : mat(wall);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, tinggi, d), bahanB);
  if (aras && !kosong) { // pintu kayu di aras bawah, pada dua sisi panjang
    const ikutX = w >= d, pj = ikutX ? w : d, bil = Math.max(1, Math.round(pj / (LEBAR_BILIK * 2.5)));
    for (let i = 0; i < bil; i++) for (const sisi of [0, 1]) {
      const u = (pj * (i + 0.5)) / bil;
      const pintu = new THREE.Mesh(new THREE.BoxGeometry(ikutX ? 1.1 : 0.08, 2.2, ikutX ? 0.08 : 1.1), mat('#7a5230'));
      pintu.position.set(ikutX ? x + u : x + (sisi ? w : 0), 1.1, ikutX ? z + (sisi ? d : 0) : z + u); g.add(pintu);
    }
  }
  b.position.set(x + w / 2, tinggi / 2, z + d / 2); b.castShadow = b.receiveShadow = true;
  const a = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.25, d + 0.6), mat(atap));
  a.position.set(x + w / 2, tinggi + 0.12, z + d / 2); a.castShadow = true;
  g.add(b, a); pentas.add(g);
  if (aras && atap === ROOF.merah[0]) { // bumbung merah berbentuk A (gabel), rabung ikut sisi panjang
    const ikutX = w >= d, pendek = ikutX ? d : w, pjg = (ikutX ? w : d) + 0.6, hw = pendek / 2 + 0.3, th = Math.min(3.2, pendek * 0.24);
    const bentuk = new THREE.Shape([new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, th)]);
    const gabel = new THREE.Mesh(new THREE.ExtrudeGeometry(bentuk, { depth: pjg, bevelEnabled: false }), mat(atap));
    if (ikutX) { gabel.rotation.y = Math.PI / 2; gabel.position.set(x - 0.3, tinggi + 0.24, z + d / 2); }
    else gabel.position.set(x + w / 2, tinggi + 0.24, z - 0.3);
    gabel.castShadow = true; g.add(gabel);
  }
  if (solid) halangan.push({ x0: x, x1: x + w, z0: z, z1: z + d });
  return g;
}
// Pondok lepak: terbuka, lantai simen, 4 tiang kayu, bumbung piramid, bangku di dua sisi dan meja di tengah
function pondokLepak(x, z, w, d) {
  const kayu = mat('#7a5230'), kayuCerah = mat('#a9794a'), T = 2.4, cx = x + w / 2, cz = z + d / 2;
  rata(x, z, w, d, '#bdb9ad', 0.1);
  for (const [px, pz] of [[x + 0.15, z + 0.15], [x + w - 0.15, z + 0.15], [x + 0.15, z + d - 0.15], [x + w - 0.15, z + d - 0.15]]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.22, T, 0.22), kayu); t.position.set(px, T / 2, pz); t.castShadow = true; pentas.add(t);
    halangan.push({ x0: px - 0.12, x1: px + 0.12, z0: pz - 0.12, z1: pz + 0.12 });
  }
  const mb = mat('#8e3a36', { transparent: true, opacity: 1 });
  const atap = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 4), mb); // piramid, diregang ikut saiz pondok
  atap.rotation.y = Math.PI / 4; atap.scale.set((w + 0.9) / 0.707, 1, (d + 0.9) / 0.707); atap.position.set(cx, T + 0.65, cz); atap.castShadow = true; pentas.add(atap);
  bumbungBoleh.push({ x0: x, x1: x + w, z0: z, z1: z + d, mat: mb });
  for (const bz of [z + 0.4, z + d - 0.4]) { // dua bangku panjang
    const duduk = new THREE.Mesh(new THREE.BoxGeometry(w - 1.0, 0.1, 0.45), kayuCerah); duduk.position.set(cx, 0.5, bz); duduk.castShadow = true;
    const kaki = new THREE.Mesh(new THREE.BoxGeometry(w - 1.4, 0.4, 0.12), kayu); kaki.position.set(cx, 0.28, bz);
    pentas.add(duduk, kaki); halangan.push({ x0: x + 0.5, x1: x + w - 0.5, z0: bz - 0.22, z1: bz + 0.22 });
  }
  const meja = new THREE.Mesh(new THREE.BoxGeometry(w - 1.6, 0.1, 0.7), kayuCerah); meja.position.set(cx, 0.8, cz); meja.castShadow = true;
  const kakiMeja = new THREE.Mesh(new THREE.BoxGeometry(w - 2.2, 0.7, 0.14), kayu); kakiMeja.position.set(cx, 0.43, cz);
  pentas.add(meja, kakiMeja); halangan.push({ x0: x + 0.8, x1: x + w - 0.8, z0: cz - 0.35, z1: cz + 0.35 });
}
// Pondok Kawalan: bilik guard bertingkap kaca di hujung dekat jalan, anjung menunggu berbangku, bumbung rata, papan nama dan palang
function pondokGuard(x, z, w, d) {
  const T = 2.7, wb = Math.min(4.6, w * 0.52), dinding = mat('#f1ede2'), jalur = mat('#1f3f7a'), kaca = mat('#4f7896', { roughness: 0.2 }), putih = mat('#ffffff');
  const tambah = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; pentas.add(o); return o; };
  rata(x - 0.3, z - 0.3, w + 0.6, d + 0.6, '#bdb9ad', 0.08);                                  // tapak simen
  tambah(new THREE.BoxGeometry(wb, T, d), dinding, x + wb / 2, T / 2, z + d / 2);              // bilik guard
  tambah(new THREE.BoxGeometry(wb + 0.04, 0.5, d + 0.04), jalur, x + wb / 2, 0.25, z + d / 2); // jalur biru di kaki dinding
  halangan.push({ x0: x, x1: x + wb, z0: z, z1: z + d });
  // tingkap kaca: menghadap jalan (barat), pintu pagar (selatan) dan dalam sekolah (utara)
  tambah(new THREE.BoxGeometry(0.06, 1.1, d - 1.0), kaca, x - 0.02, 1.55, z + d / 2);
  tambah(new THREE.BoxGeometry(wb - 1.0, 1.1, 0.06), kaca, x + wb / 2, 1.55, z + d + 0.02);
  tambah(new THREE.BoxGeometry(wb - 1.0, 1.1, 0.06), kaca, x + wb / 2, 1.55, z - 0.02);
  tambah(new THREE.BoxGeometry(0.1, 0.08, d - 0.8), putih, x - 0.06, 0.98, z + d / 2);        // ambang kaunter
  tambah(new THREE.BoxGeometry(0.06, 2.1, 0.95), mat('#7a5230'), x + wb + 0.02, 1.05, z + d / 2); // pintu ke anjung
  // anjung menunggu: dua tiang dan bangku
  for (const pz of [z + 0.15, z + d - 0.15]) { tambah(new THREE.BoxGeometry(0.2, T, 0.2), mat('#9aa1a6'), x + w - 0.15, T / 2, pz); halangan.push({ x0: x + w - 0.27, x1: x + w - 0.03, z0: pz - 0.12, z1: pz + 0.12 }); }
  tambah(new THREE.BoxGeometry(w - wb - 1.2, 0.1, 0.45), mat('#a9794a'), x + wb + (w - wb) / 2, 0.5, z + 0.45);
  tambah(new THREE.BoxGeometry(w - wb - 1.6, 0.4, 0.12), mat('#7a5230'), x + wb + (w - wb) / 2, 0.28, z + 0.45);
  halangan.push({ x0: x + wb + 0.6, x1: x + w - 0.6, z0: z + 0.2, z1: z + 0.7 });
  // bumbung rata berjuntai
  const mb = mat('#1f3f7a', { transparent: true, opacity: 1 });
  tambah(new THREE.BoxGeometry(w + 1.4, 0.22, d + 1.4), mb, x + w / 2, T + 0.11, z + d / 2);
  tambah(new THREE.BoxGeometry(w + 1.5, 0.08, d + 1.5), putih, x + w / 2, T + 0.26, z + d / 2);
  bumbungBoleh.push({ x0: x + wb, x1: x + w, z0: z, z1: z + d, mat: mb });
  // papan nama di muka selatan dan barat
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = '#1f3f7a'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#fff'; g.font = 'bold 52px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PONDOK KAWALAN', 256, 50, 490);
  const tp = new THREE.CanvasTexture(c); tp.colorSpace = THREE.SRGBColorSpace; const bp = new THREE.MeshBasicMaterial({ map: tp });
  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.6), bp); p1.position.set(x + wb / 2, 2.4, z + d + 0.04); pentas.add(p1);
  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.6), bp); p2.rotation.y = -Math.PI / 2; p2.position.set(x - 0.04, 2.4, z + d / 2); pentas.add(p2);
  // palang pintu masuk (terangkat, kereta dan murid boleh lalu)
  const bx = x - 2.2, bz = z + d + 1.6;
  tambah(new THREE.BoxGeometry(0.35, 1.1, 0.35), mat('#f2c230'), bx, 0.55, bz); halangan.push({ x0: bx - 0.2, x1: bx + 0.2, z0: bz - 0.2, z1: bz + 0.2 });
  const lengan = new THREE.Group(); lengan.position.set(bx, 1.0, bz); lengan.rotation.z = -Math.PI * 0.36;
  for (let i = 0; i < 6; i++) { const sg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.12), mat(i % 2 ? '#ffffff' : '#d0342c')); sg.position.set(-0.4 - i * 0.8, 0, 0); sg.castShadow = true; lengan.add(sg); }
  pentas.add(lengan);
}
// Pondok basikal: terbuka, bumbung zink condong di atas tiang, palang besi dan basikal tersusun
function pondokBasikal(x, z, w, d) {
  rata(x, z, w, d, '#b3b0a5', 0.06);
  bumbungTiang(x, z, w, d, 2.5, '#8a9199');
  const besi = mat('#70777d'), cz = z + d / 2;
  const palang = new THREE.Mesh(new THREE.BoxGeometry(w - 2, 0.08, 0.08), besi); palang.position.set(x + w / 2, 0.75, cz); pentas.add(palang);
  for (let px = x + 1; px <= x + w - 1 + 0.01; px += (w - 2) / 6) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.08), besi); k.position.set(px, 0.375, cz); pentas.add(k); }
  halangan.push({ x0: x + 1, x1: x + w - 1, z0: cz - 0.12, z1: cz + 0.12 });
  const roda = new THREE.TorusGeometry(0.32, 0.035, 5, 10), hitam = mat('#22262a'), warna = ['#c0392b', '#2b6cb0', '#2f855a', '#d69e2e', '#4a5568'];
  let n = 0;
  for (let px = x + 1.6; px < x + w - 1.4; px += 1.25) for (const sisi of [-1, 1]) { // basikal di dua belah palang
    if ((n++ * 7) % 5 === 0) continue; // tinggalkan beberapa petak kosong
    const g = new THREE.Group(), cat = mat(warna[n % warna.length]);
    for (const rz of [-0.5, 0.5]) { const r = new THREE.Mesh(roda, hitam); r.rotation.y = Math.PI / 2; r.position.set(0, 0.36, rz); g.add(r); }
    const rangka = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.95), cat); rangka.position.set(0, 0.62, 0); rangka.rotation.x = 0.12;
    const tiangDuduk = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.05), cat); tiangDuduk.position.set(0, 0.72, -0.22);
    const pelana = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.26), hitam); pelana.position.set(0, 0.96, -0.24);
    const hendal = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.04), hitam); hendal.position.set(0, 0.98, 0.42);
    const garpu = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.04), cat); garpu.position.set(0, 0.68, 0.44);
    g.add(rangka, tiangDuduk, pelana, hendal, garpu);
    g.position.set(px, 0.06, cz + sisi * 1.25); g.rotation.z = 0.1 * sisi; pentas.add(g);
    halangan.push({ x0: px - 0.2, x1: px + 0.2, z0: cz + sisi * 1.25 - 0.7, z1: cz + sisi * 1.25 + 0.7 });
  }
}
function bumbungTiang(x, z, w, d, tinggi, atap, tanpaDiJalan = false) {
  const mb = mat(atap, { transparent: true, opacity: 1 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, d), mb);
  a.position.set(x + w / 2, tinggi, z + d / 2); a.castShadow = true; pentas.add(a);
  bumbungBoleh.push({ x0: x, x1: x + w, z0: z, z1: z + d, mat: mb });
  const jarak = 8;
  const nx = Math.max(2, Math.round(w / jarak) + 1), nz = Math.max(2, Math.round(d / jarak) + 1);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const px = x + (w * i) / (nx - 1), pz = z + (d * j) / (nz - 1);
    if (tanpaDiJalan && diJalan(px, pz)) continue; // tiada tiang di atas jalan kereta
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.35, tinggi, 0.35), mat('#9aa1a6'));
    t.position.set(px, tinggi / 2, pz); t.castShadow = true; pentas.add(t);
    halangan.push({ x0: px - 0.18, x1: px + 0.18, z0: pz - 0.18, z1: pz + 0.18 });
  }
}

const BUMBUNG = new Set(['kastam', 'pibg', 'pb1', 'pb2', 'bangsalmoto']);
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
    if (f.t === 'sukan') { rata(X, Z, W, D, f.id === 'padang' ? '#4e9a45' : f.id === 'takraw' ? '#2f6fb8' : '#8d9499', 0.03); continue; }
    if (f.t === 'taman') { rata(X, Z, W, D, WARNA_TAMAN, 0.03); continue; }
    if (f.t === 'parkir' && !BUMBUNG.has(f.id)) { rata(X, Z, W, D, WARNA_PARKIR, 0.03); continue; }
    if (BUMBUNG.has(f.id)) { rata(X, Z, W, D, '#a9a9a0', 0.045); // lebih tinggi sedikit daripada taman (0.03) supaya tak berkelip bila bertindih
      bumbungTiang(X, Z, W, D, f.id === 'pibg' ? 3 * TINGGI_ARAS : 3.6, atap); continue; }
    if (f.id === 'sinar') { // kawasan parkir terbuka, dikelilingi jalan (x 124-154, z 84-129.5)
      rata(X, Z, W, D, WARNA_PARKIR, 0.03);
      for (const [za, zb] of [[86.5, 91.5], [94, 104], [111, 121]]) {
        for (let x = 126.5; x <= 151.6; x += 2.6) garis(x, (za + zb) / 2, 0.08, zb - za, 0.075);
        garis(138.9, za, 25.1, 0.08, 0.075); garis(138.9, zb, 25.1, 0.08, 0.075);
      }
      garis(138.9, 99, 25.1, 0.08, 0.075);
      continue;
    }
    if (f.t === 'dataran') { rata(X, Z, W, D, '#b9b5a5', 0.03); continue; }
    if (f.t === 'pentas') { // pentas simen rendah, boleh dilanggar
      const m = new THREE.Mesh(new THREE.BoxGeometry(W, 1.2, D), mat('#b9b9b3'));
      m.position.set(X + W / 2, 0.6, Z + D / 2); m.castShadow = m.receiveShadow = true; pentas.add(m);
      halangan.push({ x0: X, x1: X + W, z0: Z, z1: Z + D }); continue;
    }
    if (f.t === 'blok') kotak(X, Z, W, D, tinggiBlok, '#ece6d6', atap, true, f.fl ? f.fl.length : 1, f.id === 'lavender' && x === 745); // anjung Lavender: dinding kosong
    else if (f.id.startsWith('jauhari')) pondokLepak(X, Z, W, D);
    else if (f.id === 'kawalan') pondokGuard(X, Z, W, D);
    else if (f.id === 'basikal') pondokBasikal(X, Z, W, D);
    else if (f.t === 'pondok') kotak(X, Z, W, D, 2.8, '#d8cdb8', atap);
    else kotak(X, Z, W, D, TINGGI_ARAS, f.t === 'kemudahan' ? '#ece6d6' : '#cfd4d8', atap, true, f.t === 'kemudahan' ? 1 : 0);
  }
}
{ // Blok Kenanga (blok utama): menara tengah berbumbung A dengan nama sekolah, anjung masuk, tiang dan jalur merah. Muka menghadap Dataran Sinar Ilmu (utara)
  const f = F.find(f => f.id === 'kenanga'), [X, Z, W] = f.r.map(M), T = f.fl.length * TINGGI_ARAS, cx = X + W / 2;
  const merah = mat('#a8322a'), krim = mat('#f1e2b4'), bumbung = mat(ROOF.merah[0]);
  const tambah = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; pentas.add(o); return o; };
  const gabel = (hw, th, pjg, px, py, pz) => { // bumbung A, rabung ikut paksi z
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, th)]), { depth: pjg, bevelEnabled: false }), bumbung);
    o.position.set(px, py, pz); o.castShadow = true; pentas.add(o); return o;
  };
  // jalur merah di kaki dinding dan tiang merah sepanjang muka utara
  tambah(new THREE.BoxGeometry(W, 1.0, 0.12), merah, cx, 0.5, Z - 0.06);
  for (let i = 0; i <= 8; i++) tambah(new THREE.BoxGeometry(0.45, T, 0.16), merah, X + 0.25 + ((W - 0.5) * i) / 8, T / 2, Z - 0.08);
  // menara tengah
  const mw = 7, mt = T + 2.8;
  tambah(new THREE.BoxGeometry(mw, mt, 4), krim, cx, mt / 2, Z + 1.3);
  for (const s of [-1, 1]) tambah(new THREE.BoxGeometry(0.55, mt, 0.2), merah, cx + s * (mw / 2 - 0.28), mt / 2, Z - 0.75);
  gabel(mw / 2 + 0.7, 2.8, 9.5, cx, mt, Z - 1.3);
  halangan.push({ x0: cx - mw / 2, x1: cx + mw / 2, z0: Z - 0.7, z1: Z });
  // jata ringkas dan nama sekolah di menara
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d');
  g.fillStyle = '#f1e2b4'; g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#e2c64a'; g.strokeStyle = '#27407f'; g.lineWidth = 8; g.beginPath(); g.moveTo(196, 30); g.lineTo(316, 30); g.lineTo(316, 120); g.quadraticCurveTo(316, 180, 256, 205); g.quadraticCurveTo(196, 180, 196, 120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#27407f'; g.fillRect(212, 96, 88, 10); g.font = 'bold 40px Georgia,serif'; g.textAlign = 'center'; g.fillText('RP', 256, 86);
  g.font = 'bold 34px Georgia,serif'; g.fillText('SMK RANTAU PANJANG KLANG', 256, 276, 490);
  const tp = new THREE.CanvasTexture(c); tp.colorSpace = THREE.SRGBColorSpace; tp.anisotropy = 4;
  const papan = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.25), new THREE.MeshBasicMaterial({ map: tp })); papan.rotation.y = Math.PI; papan.position.set(cx, T + 0.6, Z - 0.72); pentas.add(papan);
  // anjung masuk berbumbung A di atas tiang merah
  const ah = 4.3, az0 = Z - 5.4;
  for (const s of [-1, 1]) for (const pz of [az0 + 0.3, Z - 0.5]) { const px = cx + s * 3.6; tambah(new THREE.BoxGeometry(0.45, ah, 0.45), merah, px, ah / 2, pz); halangan.push({ x0: px - 0.25, x1: px + 0.25, z0: pz - 0.25, z1: pz + 0.25 }); }
  tambah(new THREE.BoxGeometry(8.4, 0.3, 5.6), krim, cx, ah + 0.15, Z - 2.7);
  gabel(4.9, 2.3, 5.9, cx, ah + 0.3, az0 - 0.25);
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
  if (nama === 'Pintu Satu') continue; // Pintu Satu ada gerbang sendiri (lihat gerbangDepan)
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.6, 0.8), mat('#3a4a55'));
    t.position.set(M(x) + s * 3.4, 1.3, M(y)); t.castShadow = true; pentas.add(t);
  }
}

// ---------- Pagar sempadan (dinding tak nampak + garis) ----------
const PX0 = 1, PX1 = 196, PZ0 = 6, PZ1 = 266.2; // pagar selatan ikut garis cikgu (z 266.2)
const SEMPADAN = { x0: PX0 - 6, x1: PX1 + 6, z0: PZ0 - 8, z1: PZ1 + 8 };
{
  const celah = 3.2; // separuh lebar pintu
  const tinggi = 1.8, bahanP = mat('#4a5560');
  const gx = GATES.map(g => M(g[1])), gz = GATES.map(g => M(g[2]));
  function dinding(x0, z0, x1, z1, gaps) { // gaps: senarai kedudukan sepanjang paksi
    const mendatar = z0 === z1; const a = mendatar ? x0 : z0, b = mendatar ? x1 : z1;
    const pot = [a, ...gaps.flatMap(g => [g - celah, g + celah]), b];
    for (let i = 0; i < pot.length; i += 2) {
      const u = pot[i], v = pot[i + 1]; if (v - u < 0.1) continue;
      const w = mendatar ? v - u : 0.2, d = mendatar ? 0.2 : v - u;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, tinggi, d), bahanP);
      m.position.set(mendatar ? (u + v) / 2 : x0, tinggi / 2, mendatar ? z0 : (u + v) / 2);
      m.castShadow = true; pentas.add(m);
      halangan.push(mendatar ? { x0: u, x1: v, z0: z0 - 0.1, z1: z0 + 0.1 } : { x0: x0 - 0.1, x1: x0 + 0.1, z0: u, z1: v });
    }
  }
  dinding(PX0, PZ0, PX1, PZ0, [gx[2]]);   // atas: Pintu Tiga
  dinding(PX0, PZ1, PX1, PZ1, [gx[0], gx[1]]);   // bawah: Pintu Satu dan Pintu Dua
  dinding(PX0, PZ0, PX0, PZ1, []);         // kiri
  dinding(PX1, PZ0, PX1, PZ1, []);         // kanan
}

// ---------- Gerbang depan Pintu Satu (ikut gambar sebenar: tembok krim, tiang berkembar, papan SELAMAT DATANG) ----------
{
  const gx = M(GATES[0][1]), gz = PZ1, krim = mat('#e9d39a'), krimGelap = mat('#d9bf7e'), celah = 3.2;
  const tambah = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; pentas.add(o); return o; };
  const papan = (teks, w, h, latar, warna, saiz, bingkai) => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
    g.fillStyle = latar; g.fillRect(0, 0, c.width, c.height);
    if (bingkai) { g.strokeStyle = bingkai; g.lineWidth = 14; g.strokeRect(10, 10, c.width - 20, c.height - 20); }
    g.fillStyle = warna; g.font = `bold ${saiz}px Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, c.width / 2, c.height / 2 + 4, c.width - 80);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
  };
  for (const s of [-1, 1]) {
    const px = gx + s * (celah + 0.8);
    tambah(new THREE.BoxGeometry(6.4, 1.95, 0.5), krim, gx + s * (celah + 1.6 + 3.2), 0.975, gz);          // tembok rendah
    tambah(new THREE.BoxGeometry(6.5, 0.12, 0.6), krimGelap, gx + s * (celah + 1.6 + 3.2), 2.0, gz);        // kepala tembok
    tambah(new THREE.BoxGeometry(1.6, 2.2, 1.0), krim, px, 1.1, gz);                                         // tapak tiang
    tambah(new THREE.BoxGeometry(1.8, 0.14, 1.2), krimGelap, px, 2.27, gz);
    halangan.push({ x0: px - 0.8, x1: px + 0.8, z0: gz - 0.5, z1: gz + 0.5 });
    for (const o of [-0.42, 0.42]) {                                                                          // tiang berkembar
      tambah(new THREE.CylinderGeometry(0.17, 0.19, 2.9, 12), krim, px + o, 2.34 + 1.45, gz);
      tambah(new THREE.BoxGeometry(0.5, 0.16, 0.5), krimGelap, px + o, 2.34 + 2.98, gz);
    }
    const biru = papan(s < 0 ? 'SMK RANTAU PANJANG' : '#RPsmart', 4.6, 1.3, '#3b4fa8', '#ffffff', 150, '#e8e8f5'); // papan biru di tembok, menghadap luar
    biru.position.set(gx + s * (celah + 1.6 + 3.1), 1.05, gz + 0.26); pentas.add(biru);
  }
  const lebar = 2 * (celah + 0.8) + 1.9;
  tambah(new THREE.BoxGeometry(lebar, 0.42, 0.7), mat('#2e241b'), gx, 5.62, gz);                             // rasuk gerbang
  tambah(new THREE.BoxGeometry(lebar + 0.2, 0.08, 0.8), mat('#c9a13b'), gx, 5.87, gz);                       // jalur emas
  for (const sisi of [1, -1]) {                                                                               // papan SELAMAT DATANG, dua muka
    const sd = papan('SELAMAT DATANG', 6.6, 1.15, '#2e241b', '#e3b93f', 190, '#c9a13b');
    sd.position.set(gx, 6.5, gz + sisi * 0.1); if (sisi < 0) sd.rotation.y = Math.PI; pentas.add(sd);
  }
  tambah(new THREE.BoxGeometry(6.7, 1.2, 0.16), mat('#2e241b'), gx, 6.5, gz);
  tambah(new THREE.BoxGeometry(3.2, 0.14, 0.2), mat('#c9a13b'), gx, 7.17, gz); // hiasan emas ringkas di atas papan
}

// ---------- Garisan padang & gelanggang ----------
function garis(x, z, w, d, y = 0.07, warna = '#ffffff') {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), mat(warna)); m.position.set(x, y, z); pentas.add(m);
}
function petak(x, z, w, d) { // bingkai garisan
  garis(x + w / 2, z, w, 0.12); garis(x + w / 2, z + d, w, 0.12); garis(x, z + d / 2, 0.12, d); garis(x + w, z + d / 2, 0.12, d);
}
function gol(x, z, lebar, hadapKanan) {
  for (const dz of [-lebar / 2, lebar / 2]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2, 0.1), mat('#f0f0f0')); t.position.set(x, 1, z + dz); pentas.add(t);
  }
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, lebar), mat('#f0f0f0')); p.position.set(x, 2, z); pentas.add(p);
}
{
  const pd = F.find(f => f.id === 'padang').r, [px, py, pw, ph] = pd.map(M);
  petak(px + 3, py + 3, pw - 6, ph - 6);
  garis(px + pw / 2, py + ph / 2, pw - 6, 0.12);
  const c = new THREE.Mesh(new THREE.RingGeometry(9, 9.12, 40), mat('#ffffff')); c.rotation.x = -Math.PI / 2; c.position.set(px + pw / 2, 0.08, py + ph / 2); pentas.add(c);
  gol(px + 3, py + ph / 2, 7.3); gol(px + pw - 3, py + ph / 2, 7.3);
  const fu = F.find(f => f.id === 'futsal').r.map(M);
  petak(fu[0] + 2, fu[1] + 2, fu[2] - 4, fu[3] - 4); garis(fu[0] + fu[2] / 2, fu[1] + fu[3] / 2, fu[2] - 4, 0.1);
  gol(fu[0] + 2, fu[1] + fu[3] / 2, 3); gol(fu[0] + fu[2] - 2, fu[1] + fu[3] / 2, 3);
  const tk = F.find(f => f.id === 'takraw').r.map(M);
  petak(tk[0] + 1, tk[1] + 1, tk[2] - 2, tk[3] - 2); garis(tk[0] + tk[2] / 2, tk[1] + tk[3] / 2, 0.1, tk[3] - 2);
  // petak parkir
  for (const f of F.filter(f => f.t === 'parkir')) for (const [x, y, w, h] of (f.parts || [f.r]).slice(0, 1)) {
    const [X, Z, W, D] = [x, y, w, h].map(M); const panjang = W > D;
    for (let i = 1; i < (panjang ? W : D) / 2.6; i++) panjang ? garis(X + i * 2.6, Z + D / 2, 0.08, Math.min(D, 5) * 0.95, 0.075) : garis(X + W / 2, Z + i * 2.6, Math.min(W, 5) * 0.95, 0.08, 0.075);
  }
}

// Segmen jalan (meter), untuk pastikan tiang koridor tak berdiri atas jalan kereta
const SEGJALAN = [];
for (const d of ROADS) { const p = titikJalan(d).map(([x, y]) => [M(x), M(y)]); for (let i = 0; i < p.length - 1; i++) SEGJALAN.push([p[i], p[i + 1]]); }
function diJalan(x, z) {
  for (const [[ax, az], [bx, bz]] of SEGJALAN) {
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; if (l2 < 1e-6) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    if (Math.hypot(x - (ax + t * dx), z - (az + t * dz)) < LEBAR_JALAN / 2 + 0.1) return true;
  }
  return false;
}

// ---------- Koridor berbumbung (Taman Refleksologi -> Tempat Letak Basikal) ----------
const KORIDOR = [[29.8, 188.8, 72.4, 2.4], [99.8, 184.4, 2.4, 6.8], [99.8, 184.4, 45.7, 2.4],
  [76.0, 185.3, 2.4, 3.5], [76.0, 191.2, 2.4, 3.7],
  [24.8, 175.2, 2.4, 13.6], [24.8, 188.8, 5.0, 2.4], [24.8, 191.2, 2.4, 16.5],
  [91.0, 148.9, 13.9, 2.2], [102.7, 137.1, 2.2, 11.8], [102.7, 134.9, 63.9, 2.2],
  [24.8, 148.9, 66.2, 2.2],
  // koridor selatan Blok Hibiscus dari Laman Inovasi Lestari -> Parkir Terbuka 3 (Galeri RC, Teratak Koperasi dan Sudut Mesra dibuang)
  [71.3, 212.6, 84.8, 2.2], [153.9, 214.8, 2.2, 50.0], // koridor utara-selatan di timur Parkir 3 (ke Parkir Terbuka 2)
  [37.3, 212.5, 11.7, 2.2],
  [26.0, 151.1, 2.2, 24.1]]; // Anjung Koperasi -> Dataran PIBG (dataran sudah berbumbung) // koridor sepanjang tepi utara Blok Ixora // koridor Ixora -> tepi barat dan utara Blok Kenanga // koridor utara-selatan di Taman Refleksologi, bersambung ke koridor utama // dua yang terakhir: silang utara-selatan (Frangipani <-> Bougainvilla), bumbung tak bertindih // [x, z, lebar, dalam] dalam meter
// Di mana koridor melintasi jalan kereta: bumbung dan lantai putus sepanjang lebar jalan, diganti lintasan zebra
function lintasanJalan(ax, az, bx, bz) { // senarai [mula, akhir] sepanjang garisan tengah koridor (meter dari titik mula)
  const rx = bx - ax, rz = bz - az, pj = Math.hypot(rx, rz), out = [];
  for (const [[cx, cz], [ex, ez]] of SEGJALAN) {
    const sx = ex - cx, sz = ez - cz, sl = Math.hypot(sx, sz); if (sl < 1e-6) continue;
    const bawah = rx * sz - rz * sx; if (Math.abs(bawah) / (pj * sl) < 0.4) continue; // selari: bukan lintasan
    const t = ((cx - ax) * sz - (cz - az) * sx) / bawah, u = ((cx - ax) * rz - (cz - az) * rx) / bawah;
    if (t < 0 || t > 1 || u < 0 || u > 1) continue;
    const sin = Math.abs(bawah) / (pj * sl), sisi = Math.min(6, LEBAR_JALAN / 2 / sin + 0.3);
    out.push([t * pj - sisi, t * pj + sisi]);
  }
  out.sort((a, b) => a[0] - b[0]);
  const gabung = [];
  for (const iv of out) { const l = gabung[gabung.length - 1]; if (l && iv[0] <= l[1]) l[1] = Math.max(l[1], iv[1]); else gabung.push([...iv]); }
  return gabung;
}
for (const [x, z, w, d] of KORIDOR) {
  const mendatar = w >= d, pj = mendatar ? w : d;
  const [ax, az, bx, bz] = mendatar ? [x, z + d / 2, x + w, z + d / 2] : [x + w / 2, z, x + w / 2, z + d];
  const jalan = lintasanJalan(ax, az, bx, bz).map(([a, b]) => [Math.max(0, a), Math.min(pj, b)]).filter(([a, b]) => b > a);
  const bina = (a, b) => { if (b - a < 0.6) return; // sebahagian koridor yang berbumbung
    const rx = mendatar ? x + a : x, rz = mendatar ? z : z + a, rw = mendatar ? b - a : w, rd = mendatar ? d : b - a;
    rata(rx, rz, rw, rd, '#b9b6ab', 0.06); bumbungTiang(rx, rz, rw, rd, 3.0, '#b5382c', true); };
  let kini = 0;
  for (const [a, b] of jalan) {
    bina(kini, a); kini = b;
    for (let u = a + 0.5; u < b - 0.2; u += 0.75) { // garisan zebra merentas lebar koridor
      garis(mendatar ? x + u : x + w / 2, mendatar ? z + d / 2 : z + u, mendatar ? 0.4 : w, mendatar ? d : 0.4, 0.09);
    }
  }
  bina(kini, pj);
}

// ---------- Meja bulat batu dengan kerusi (kawasan lapang antara Kantin dan Pintu Satu) ----------
const MEJA_BULAT = [[32.5, 260.4], [40, 260.4], [47.5, 260.4]];
{
  const batu = mat('#c9c5b8'), batuGelap = mat('#a9a598');
  const atasMeja = new THREE.CylinderGeometry(0.75, 0.75, 0.1, 14), kakiMeja = new THREE.CylinderGeometry(0.22, 0.3, 0.7, 10), kerusi = new THREE.CylinderGeometry(0.24, 0.2, 0.45, 10);
  for (const [mx, mz] of MEJA_BULAT) {
    rata(mx - 2, mz - 2, 4, 4, '#bdb9ad', 0.04); // tapak simen
    const a = new THREE.Mesh(atasMeja, batu); a.position.set(mx, 0.78, mz); a.castShadow = true;
    const k = new THREE.Mesh(kakiMeja, batuGelap); k.position.set(mx, 0.39, mz); pentas.add(a, k);
    halangan.push({ x0: mx - 0.6, x1: mx + 0.6, z0: mz - 0.6, z1: mz + 0.6 });
    for (let i = 0; i < 4; i++) { // empat kerusi bulat
      const s = Math.PI / 4 + (i * Math.PI) / 2, kx = mx + Math.cos(s) * 1.25, kz = mz + Math.sin(s) * 1.25;
      const c = new THREE.Mesh(kerusi, batu); c.position.set(kx, 0.265, kz); c.castShadow = true; pentas.add(c);
      halangan.push({ x0: kx - 0.2, x1: kx + 0.2, z0: kz - 0.2, z1: kz + 0.2 });
    }
  }
}

// ---------- Kebun dan fertigasi (tepi pagar kiri, z 184.5-213.3) ----------
const KEBUN = [1.8, 184.5, 4.6, 28.8]; // [x, z, lebar, dalam] dalam meter
{
  const [kx, kz, kw] = KEBUN;
  rata(kx, kz, kw, 13, '#7a5a3a', 0.05); // tanah kebun
  for (let i = 0; i < 4; i++) { // batas sayur
    const bx = kx + 0.3 + i * 1.15;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 11), mat('#5a3d27')); b.position.set(bx + 0.45, 0.2, kz + 1 + 5.5); b.receiveShadow = true;
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 10.6), mat(i % 2 ? '#5cb85c' : '#3f9a45')); h.position.set(bx + 0.45, 0.41, kz + 1 + 5.5);
    pentas.add(b, h);
  }
  const fz = kz + 14.5, fd = 14.3; // rumah lindung fertigasi
  rata(kx, fz, kw, fd, '#a9a28f', 0.05);
  bumbungTiang(kx, fz, kw, fd, 2.6, '#bfe3ee');
  for (let i = 0; i < 2; i++) { // rak tanaman + paip
    const rx = kx + 0.55 + i * 2.2;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 12), mat('#d4d8da')); r.position.set(rx + 0.45, 0.45, fz + 1.15 + 6); r.castShadow = true;
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.15, 11.6), mat('#4caf50')); h.position.set(rx + 0.45, 0.97, fz + 1.15 + 6);
    const pa = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 12), mat('#ffffff')); pa.position.set(rx + 0.45, 1.1, fz + 1.15 + 6);
    pentas.add(r, h, pa);
    halangan.push({ x0: rx, x1: rx + 0.9, z0: fz + 1.15, z1: fz + 13.15 });
  }
}

// ---------- Pokok ----------
{
  const batang = new THREE.CylinderGeometry(0.2, 0.28, 2.2, 6), daun = new THREE.IcosahedronGeometry(1.7, 0);
  const bb = mat('#6b4a2f'), bd = mat('#2f7d3a');
  const letak = (x, z) => {
    if (z > 235 && z < 242 && x > 76 && x < 107) return;
    if (x > 164 && x < 171 && z > 189.5 && z < 207) return; // bangsal motosikal // kosongkan barisan tiang bendera
    if (x > KEBUN[0] - 1.5 && x < KEBUN[0] + KEBUN[2] + 1.5 && z > KEBUN[1] - 1.5 && z < KEBUN[1] + KEBUN[3] + 1.5) return;
    for (const [mx, mz] of MEJA_BULAT) if (Math.abs(x - mx) < 3.5 && Math.abs(z - mz) < 3.5) return;
    for (const [kx, kz, kw, kd] of KORIDOR) if (x > kx - 1.5 && x < kx + kw + 1.5 && z > kz - 1.5 && z < kz + kd + 1.5) return;
    for (const h of halangan) if (x > h.x0 - 1.5 && x < h.x1 + 1.5 && z > h.z0 - 1.5 && z < h.z1 + 1.5) return;
    const t = new THREE.Mesh(batang, bb); t.position.set(x, 1.1, z); t.castShadow = true;
    const d = new THREE.Mesh(daun, bd); d.position.set(x, 3.4, z); d.castShadow = true; pentas.add(t, d);
    halangan.push({ x0: x - 0.3, x1: x + 0.3, z0: z - 0.3, z1: z + 0.3 });
  };
  let n = 0; const rnd = () => ((n = (n * 9301 + 49297) % 233280) / 233280); n = 7;
  const jalanTaman = F.filter(f => f.t === 'taman' && f.r);
  for (const f of jalanTaman) { const [x, y, w, h] = f.r.map(M); const bil = Math.max(1, Math.round(w * h / 90)); for (let i = 0; i < bil; i++) letak(x + 1 + rnd() * (w - 2), y + 1 + rnd() * (h - 2)); }
  for (let z = PZ0 + 4; z < PZ1 - 3; z += 14) { letak(PX1 - 3, z); letak(PX0 + 3, z); } // sepanjang pagar
}

// ---------- Papan nama bangunan ----------
const papan = [];
{
  const buat = (teks) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const g = c.getContext('2d'); g.fillStyle = 'rgba(20,28,32,.85)'; g.beginPath(); g.roundRect(4, 4, 504, 88, 22); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 44px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, 256, 50, 480);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
    sp.scale.set(8, 1.5, 1); sp.renderOrder = 10; return sp;
  };
  for (const f of F) {
    if (!['blok', 'kemudahan', 'dataran'].includes(f.t) || f.id === 'sinar' || !(f.r || f.parts)) continue;
    const [x, y, w, h] = (f.parts ? f.parts[0] : f.r).map(M);
    const tinggi = f.t === 'blok' ? f.fl.length * TINGGI_ARAS : TINGGI_ARAS;
    const sp = buat(f.n); sp.position.set(x + w / 2, tinggi + 2.2, y + h / 2); sp.userData.xz = [x + w / 2, y + h / 2]; sp.userData.besar = f.t === 'blok' || f.id === 'pibg';
    sp.visible = false; pentas.add(sp); papan.push(sp);
  }
  const pd = F.find(f => f.id === 'padang').r.map(M);
  const sp = buat('Padang Sekolah'); sp.position.set(pd[0] + pd[2] / 2, 3, pd[1] + pd[3] / 2); sp.userData.xz = [pd[0] + pd[2] / 2, pd[1] + pd[3] / 2]; sp.userData.besar = true; pentas.add(sp); papan.push(sp);
}

// ---------- Barisan tiang bendera (13 negeri + Wilayah Persekutuan, Jalur Gemilang di tengah) ----------
// Jalur Gemilang dilukis betul. Bendera negeri ialah versi ringkas (warna utama sahaja), bukan rekaan rasmi.
const benderaBergerak = [];
{
  const tekstur = (lukis) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; lukis(c.getContext('2d'), 256, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const bintang = (g, cx, cy, ro, ri, n) => {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) { const r = i % 2 ? ri : ro, a = -Math.PI / 2 + (i * Math.PI) / n; g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    g.closePath(); g.fill();
  };
  const jalurGemilang = (g, w, h) => {
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#cc0001'; g.fillRect(0, (i * h) / 14, w, h / 14 + 1); }
    const ch = (8 * h) / 14; g.fillStyle = '#010066'; g.fillRect(0, 0, w / 2, ch);
    g.fillStyle = '#ffcc00'; g.beginPath(); g.arc(w * 0.22, ch / 2, ch * 0.33, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#010066'; g.beginPath(); g.arc(w * 0.255, ch / 2, ch * 0.27, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffcc00'; bintang(g, w * 0.33, ch / 2, ch * 0.3, ch * 0.13, 14);
  };
  const jalur = (warna, menegak) => (g, w, h) => {
    warna.forEach((c, i) => { g.fillStyle = c; menegak ? g.fillRect((i * w) / warna.length, 0, w / warna.length + 1, h) : g.fillRect(0, (i * h) / warna.length, w, h / warna.length + 1); });
  };
  const sukuan = (a, b) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); };
  const kiri = [
    ['Johor', jalur(['#1e3a8a', '#cc0001'], true)], ['Kedah', jalur(['#cc0001', '#1c8a3c'], false)], ['Kelantan', jalur(['#cc0001'], false)],
    ['Melaka', jalur(['#cc0001', '#ffffff'], false)], ['Negeri Sembilan', jalur(['#ffcc00', '#cc0001', '#111111'], false)],
    ['Pahang', jalur(['#111111', '#ffffff'], false)], ['Pulau Pinang', jalur(['#4aa3df', '#1e3a8a'], false)],
  ];
  const kanan = [
    ['Perak', jalur(['#111111', '#ffffff', '#ffcc00'], false)], ['Perlis', jalur(['#1e3a8a', '#ffcc00'], false)],
    ['Sabah', jalur(['#1e3a8a', '#ffffff', '#cc0001'], false)], ['Sarawak', jalur(['#ffcc00', '#111111', '#cc0001'], false)],
    ['Selangor', sukuan('#ffcc00', '#cc0001')], ['Terengganu', jalur(['#ffffff', '#111111'], true)],
    ['Wilayah Persekutuan', jalur(['#1e3a8a', '#ffffff'], false)],
  ];
  const senaraiB = [...kiri, ['Malaysia', jalurGemilang], ...kanan];
  const pasang = (nama, lukis, x, z, fasa) => {
    const malaysia = nama === 'Malaysia';
    const tinggi = malaysia ? 8.5 : 6.5, lebar = malaysia ? 1.7 : 1.3, tbg = malaysia ? 0.85 : 0.65;
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, tinggi, 8), mat('#d8d8d8'));
    tiang.position.set(x, tinggi / 2, z); tiang.castShadow = true; pentas.add(tiang);
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat('#e0b94a')); bola.position.set(x, tinggi + 0.08, z); pentas.add(bola);
    const geo = new THREE.PlaneGeometry(lebar, tbg, 10, 1);
    const bd = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tekstur(lukis), side: THREE.DoubleSide }));
    bd.position.set(x + lebar / 2 + 0.05, tinggi - tbg / 2 - 0.1, z); pentas.add(bd);
    benderaBergerak.push({ geo, asal: Float32Array.from(geo.attributes.position.array), lebar, fasa });
    halangan.push({ x0: x - 0.12, x1: x + 0.12, z0: z - 0.12, z1: z + 0.12 });
  };
  // Barisan utama di Parkir Terbuka 1
  const x0 = 79.0, x1 = 104.2, zBaris = 238.2;
  senaraiB.forEach(([nama, lukis], i) => pasang(nama, lukis, x0 + ((x1 - x0) * i) / (senaraiB.length - 1), zBaris, i * 0.7));
  // Tiga tiang di tepi pentas Dataran Sinar Ilmu (sementara: Selangor, Jalur Gemilang, Sabah. Cikgu akan tukar)
  const lukisan = Object.fromEntries(senaraiB);
  [['Selangor', 103.6], ['Malaysia', 106.0], ['Sabah', 108.4]].forEach(([nama, z], i) => pasang(nama, lukisan[nama], 151.2, z, 5 + i * 0.9));
}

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

// ---------- Zoom ----------
let zum = 1, zumSasaran = 1;
let yaw = 0, panX = 0, panZ = 0, putarArah = 0;
const ELEV_ASAL = 0.832; let elev = ELEV_ASAL, condongArah = 0; // sudut pandangan dari tanah (radian) // putaran kamera & anjakan pandangan (meter)
const PUSAT_PETA = [98, 142];
const ZUM_MIN = 0.45, ZUM_MAX = 28;
function bukaPeta() {
  if (zumSasaran > 14) { zumSasaran = 1; panX = panZ = 0; yaw = 0; elev = ELEV_ASAL; return; }
  zumSasaran = 24; yaw = 0; elev = ELEV_ASAL; panX = PUSAT_PETA[0] - pemain.position.x; panZ = PUSAT_PETA[1] - pemain.position.z;
}
const ubahZum = f => { zumSasaran = Math.min(ZUM_MAX, Math.max(ZUM_MIN, zumSasaran * f)); };
pelukis.domElement.addEventListener('wheel', e => { e.preventDefault(); ubahZum(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
{
  const jari = new Map(); let jarakLama = 0;
  const c = pelukis.domElement;
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('pointerdown', e => { jari.set(e.pointerId, e); jarakLama = 0; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; });
  c.addEventListener('pointermove', e => {
    if (!jari.has(e.pointerId)) return;
    const lama = jari.get(e.pointerId); jari.set(e.pointerId, e);
    const dx = e.clientX - lama.clientX, dy = e.clientY - lama.clientY;
    if (jari.size === 1) {
      if (e.buttons & 2) { yaw -= dx * 0.006; elev = Math.max(0.1, Math.min(1.4, elev + dy * 0.004)); } // klik kanan: putar dan condong
      else { // klik kiri / satu jari: seret pandangan
        const u = 2 * Math.tan(25 * Math.PI / 180) * 14.9 * zum / c.clientHeight;
        panX -= (Math.cos(yaw) * dx + Math.sin(yaw) * dy * 1.3) * u;
        panZ -= (-Math.sin(yaw) * dx + Math.cos(yaw) * dy * 1.3) * u;
        panX = Math.max(-320, Math.min(320, panX)); panZ = Math.max(-320, Math.min(320, panZ));
      }
    }
    if (jari.size === 2) {
      const [a, b] = [...jari.values()]; const j = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (jarakLama) ubahZum(jarakLama / j); jarakLama = j;
    }
  });
  const tamat = e => { jari.delete(e.pointerId); jarakLama = 0; c.style.cursor = 'grab'; };
  c.style.cursor = 'grab';
  c.addEventListener('pointerup', tamat); c.addEventListener('pointercancel', tamat);
  for (const [id, arah, jenis] of [['pkiri', 1, 'p'], ['pkanan', -1, 'p'], ['pnaik', 1, 'c'], ['pturun', -1, 'c']]) { // tahan butang untuk putar licin
    const b = document.getElementById(id);
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (jenis === 'p') putarArah = arah; else condongArah = arah; });
    const henti = () => { putarArah = 0; condongArah = 0; };
    b.addEventListener('pointerup', henti); b.addEventListener('pointercancel', henti); b.addEventListener('lostpointercapture', henti);
  }
  document.getElementById('zdekat').onclick = () => ubahZum(0.7);
  document.getElementById('zjauh').onclick = () => ubahZum(1.43);
  document.getElementById('zpeta').onclick = bukaPeta;
  addEventListener('keydown', e => { if (e.code === 'KeyR') elev = Math.min(1.4, elev + 0.08); if (e.code === 'KeyF') elev = Math.max(0.1, elev - 0.08); if (e.code === 'KeyQ') yaw += 0.12; if (e.code === 'KeyE') yaw -= 0.12; if (e.code === 'Equal' || e.code === 'NumpadAdd') ubahZum(0.8); if (e.code === 'Minus' || e.code === 'NumpadSubtract') ubahZum(1.25); if (e.code === 'KeyM') bukaPeta(); });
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
const senarai = F.filter(f => f.r || f.parts).map(f => ({ n: f.n, aras: f.fl ? f.fl.length : 0, t: f.t, r: (f.parts || [f.r]).map(([x, y, w, h]) => [M(x), M(y), M(w), M(h)]) }));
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

// ---------- Model 3D siap (KayKit City Builder Bits, lesen CC0): kereta, bangku, pokok renek, lampu jalan ----------
{
  const pemuat = new GLTFLoader(), ASAS = import.meta.env.BASE_URL + 'aset/kaykit/';
  const muat = (nama, ukuran, paksi) => new Promise(res => pemuat.load(ASAS + nama + '.gltf', g => { // skala model ikut ukuran sebenar (meter)
    const o = g.scene, k = new THREE.Box3().setFromObject(o), sz = k.getSize(new THREE.Vector3());
    const dim = paksi === 'y' ? sz.y : Math.max(sz.x, sz.z); o.scale.setScalar(ukuran / dim);
    const k2 = new THREE.Box3().setFromObject(o); o.position.y -= k2.min.y; // duduk atas tanah
    o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    const bekas = new THREE.Group(); bekas.add(o); bekas.userData.panjangX = sz.x >= sz.z; res(bekas);
  }, undefined, () => res(null)));
  const rawak = n => ((Math.sin(n * 91.7 + 13.3) * 43758.5453) % 1 + 1) % 1;
  const bebas = (x, z, r) => !diJalan(x, z) && !halangan.some(h => x > h.x0 - r && x < h.x1 + r && z > h.z0 - r && z < h.z1 + r) && !KORIDOR.some(([kx, kz, kw, kd]) => x > kx - r && x < kx + kw + r && z > kz - r && z < kz + kd + r);
  Promise.all([muat('car_sedan', 4.3), muat('car_hatchback', 3.9), muat('car_stationwagon', 4.5), muat('bench', 1.8), muat('bush', 1.1, 'y'), muat('streetlight', 6, 'y')]).then(([sedan, hatch, wagon, bangku, renek, lampu]) => {
    const kereta = [sedan, hatch, wagon].filter(Boolean), cat = ['#ffffff', '#ffd6d6', '#d6e4ff', '#e2e2e2', '#fff2c2', '#d9f2dd'];
    let bil = 0;
    const letakKereta = (x, z, melintangX) => { // melintangX: badan kereta selari paksi x
      if (!kereta.length || rawak(++bil) > 0.42) return; // lebih kurang 4 daripada 10 petak berisi
      const asal = kereta[bil % kereta.length], k = asal.clone();
      const warna = cat[Math.floor(rawak(bil + 50) * cat.length)];
      k.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(warna); } });
      k.rotation.y = (asal.userData.panjangX === melintangX ? 0 : Math.PI / 2) + (rawak(bil + 7) > 0.5 ? Math.PI : 0);
      k.position.set(x, 0.05, z); pentas.add(k);
      halangan.push(melintangX ? { x0: x - 2.1, x1: x + 2.1, z0: z - 0.9, z1: z + 0.9 } : { x0: x - 0.9, x1: x + 0.9, z0: z - 2.1, z1: z + 2.1 });
    };
    for (const f of F.filter(f => f.t === 'parkir' && !['kastam', 'pibg', 'bangsalmoto', 'sinar'].includes(f.id))) { // petak sama dengan garisan parkir
      const [X, Z, W, D] = (f.parts ? f.parts[0] : f.r).map(M), panjang = W > D;
      for (let i = 0; i + 1 <= (panjang ? W : D) / 2.6; i++) panjang ? letakKereta(X + (i + 0.5) * 2.6, Z + D / 2, false) : letakKereta(X + W / 2, Z + (i + 0.5) * 2.6, true);
    }
    for (const zc of [89, 96.5, 101.5, 113.5, 118.5]) for (let x = 127.8; x < 151.6; x += 2.6) letakKereta(x, zc, false); // Dataran Sinar Ilmu
    if (lampu) for (const [x, z] of [[120.6, 80.6], [157.4, 80.6], [120.6, 132.6], [157.4, 106], [120.6, 106], [57, 262], [150, 262], [158.5, 240]]) {
      if (!bebas(x, z, 0.6)) continue;
      const l = lampu.clone(); l.position.set(x, 0, z); l.rotation.y = x < 100 ? 0 : Math.PI; pentas.add(l); halangan.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15 });
    }
    let n = 0;
    for (const f of F.filter(f => f.t === 'taman')) for (const r of (f.parts || [f.r])) { // bangku dan pokok renek di taman
      if (!r) continue; // taman berbentuk poligon dilangkau
      const [X, Z, W, D] = r.map(M); if (W < 3 || D < 3) continue; n++;
      const cx = X + W / 2, cz = Z + D / 2;
      if (bangku && bebas(cx, cz, 1.2)) { const b = bangku.clone(); b.rotation.y = (bangku.userData.panjangX === (W >= D) ? 0 : Math.PI / 2); b.position.set(cx, 0.04, cz); pentas.add(b); halangan.push(W >= D ? { x0: cx - 0.9, x1: cx + 0.9, z0: cz - 0.3, z1: cz + 0.3 } : { x0: cx - 0.3, x1: cx + 0.3, z0: cz - 0.9, z1: cz + 0.9 }); }
      if (renek) for (const [px, pz] of [[X + 0.8, Z + 0.8], [X + W - 0.8, Z + D - 0.8], [X + W - 0.8, Z + 0.8], [X + 0.8, Z + D - 0.8]].slice(0, 2 + (n % 3))) {
        if (!bebas(px, pz, 0.7)) continue;
        const s = renek.clone(), sk = 0.8 + rawak(n + px) * 0.6; s.scale.setScalar(sk); s.position.set(px, 0.04, pz); s.rotation.y = rawak(pz) * 6; pentas.add(s);
        halangan.push({ x0: px - 0.35, x1: px + 0.35, z0: pz - 0.35, z1: pz + 0.35 });
      }
    }
  });
}

// ---------- Mod Semak ----------
{
  const butang = document.getElementById('semak'), panel = document.getElementById('infoSemak');
  const peninjau = new THREE.Raycaster(); peninjau.camera = kamera;
  let hidup = false, pin = [];
  const penanda = [];
  const tanda = (x, y, z, warna) => {
    const g = new THREE.Group();
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), new THREE.MeshBasicMaterial({ color: warna, depthTest: false }));
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6, 6), new THREE.MeshBasicMaterial({ color: warna, depthTest: false }));
    tiang.position.y = 3; bola.position.y = 6; bola.renderOrder = tiang.renderOrder = 20;
    g.add(tiang, bola); g.position.set(x, y, z); pentas.add(g); return g;
  };
  const kosong = () => { for (const m of penanda) pentas.remove(m); penanda.length = 0; pin = []; if (garisPin) { pentas.remove(garisPin); garisPin = null; } };
  let garisPin = null;
  const cari = (x, z) => {
    let dalam = null, luas = 1e9, dekat = null, jauh = 1e9;
    for (const f of senarai) for (const [rx, rz, rw, rd] of f.r) {
      if (x >= rx && x <= rx + rw && z >= rz && z <= rz + rd && rw * rd < luas) { luas = rw * rd; dalam = { f, r: [rx, rz, rw, rd] }; }
      const j = Math.hypot(Math.max(rx - x, 0, x - (rx + rw)), Math.max(rz - z, 0, z - (rz + rd)));
      if (j < jauh) { jauh = j; dekat = { f, r: [rx, rz, rw, rd] }; }
    }
    return { dalam, dekat, jauh };
  };
  const f1 = n => n.toFixed(1);
  // Nota cikgu: tanda banyak tempat, tulis arahan di setiap satu, kemudian salin semuanya sekali gus
  const KUNCI = 'budakrp-nota'; let nota = [];
  try { nota = JSON.parse(localStorage.getItem(KUNCI)) || []; } catch { nota = []; }
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(nota)); } catch { /* storan tak tersedia: nota kekal sehingga halaman ditutup */ } };
  const penandaNota = [];
  const namaTempat = q => { const { dalam, dekat, jauh } = cari(q.x, q.z); return dalam ? dalam.f.n : `${f1(jauh)} m dari ${dekat.f.n}`; };
  function lukisNota() {
    for (const m of penandaNota) pentas.remove(m); penandaNota.length = 0;
    if (!hidup) return;
    nota.forEach((n, i) => {
      const g = tanda(n.pin[0].x, 0, n.pin[0].z, '#ffd60a');
      const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d');
      k.fillStyle = '#1b1b1b'; k.font = 'bold 44px system-ui,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(String(i + 1), 32, 35);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); sp.scale.set(1.6, 1.6, 1); sp.position.y = 6; sp.renderOrder = 21; g.add(sp);
      penandaNota.push(g);
    });
  }
  const teksNota = () => 'Nota BUDAK RP (' + nota.length + ' perkara)\n' + nota.map((n, i) =>
    `${i + 1}. ${n.teks}\n   A: x ${f1(n.pin[0].x)}, z ${f1(n.pin[0].z)} (${namaTempat(n.pin[0])})` + (n.pin[1] ? `\n   B: x ${f1(n.pin[1].x)}, z ${f1(n.pin[1].z)} (${namaTempat(n.pin[1])})` : '')).join('\n');
  const alatNota = () => `<div class="alatNota"><button data-a="tambah"${pin.length ? '' : ' disabled'}>＋ Tulis nota di sini</button><button data-a="salin"${nota.length ? '' : ' disabled'}>Salin semua (${nota.length})</button><button data-a="padam"${nota.length ? '' : ' disabled'}>Padam semua</button></div>`
    + (nota.length ? '<div class="senaraiNota">' + nota.map((n, i) => `<div><b>${i + 1}.</b> ${n.teks.replace(/[<>&]/g, '')} <button data-buang="${i}">✕</button></div>`).join('') + '</div>' : '');
  panel.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.buang) { nota.splice(+b.dataset.buang, 1); simpan(); lukisNota(); kemasPanel(); return; }
    if (b.dataset.a === 'tambah' && pin.length) {
      const teks = (prompt('Tulis apa yang cikgu mahu di tempat ini:') || '').trim(); if (!teks) return;
      nota.push({ teks, pin: pin.map(q => ({ x: q.x, z: q.z })) }); simpan(); kosong(); lukisNota(); kemasPanel();
    } else if (b.dataset.a === 'salin') {
      const t = teksNota(); let ok = false;
      try { await navigator.clipboard.writeText(t); ok = true; } catch { /* guna kotak teks di bawah */ }
      panel.innerHTML = (ok ? '<b>Sudah disalin.</b> Tampal dalam chat Claude.' : '<b>Tekan lama pada teks di bawah, pilih semua dan salin:</b>') + `<textarea readonly rows="6">${t.replace(/[<>&]/g, '')}</textarea><div class="alatNota"><button data-a="tutup">Kembali</button></div>`;
    } else if (b.dataset.a === 'padam') { if (confirm('Padam semua nota?')) { nota = []; simpan(); lukisNota(); kemasPanel(); } }
    else if (b.dataset.a === 'tutup') kemasPanel();
  });
  function kemasPanel() {
    if (!hidup) { panel.hidden = true; return; }
    panel.hidden = false;
    if (!pin.length) { panel.innerHTML = '<b>Mod Semak</b><br>Ketuk tempat pada peta (satu atau dua pin), kemudian tekan <b>＋ Tulis nota di sini</b>. Ulang untuk semua tempat, dan akhir sekali tekan <b>Salin semua</b> lalu tampal dalam chat.' + alatNota(); return; }
    panel.innerHTML = pin.map((q, i) => {
      const { dalam, dekat, jauh } = cari(q.x, q.z);
      const nama = dalam ? dalam.f.n + (dalam.f.aras ? ` (${dalam.f.aras} aras)` : '') : `Kawasan terbuka, ${f1(jauh)} m dari ${dekat.f.n}`;
      const r = (dalam || dekat).r;
      return `<b>Pin ${'AB'[i]}</b>: ${nama}<br>Kedudukan: <b>x ${f1(q.x)} m, z ${f1(q.z)} m</b> (x dari tepi kiri, z dari tepi atas)<br>${(dalam || dekat).f.n}: kiri ${f1(r[0])}, atas ${f1(r[1])}, saiz ${f1(r[2])} × ${f1(r[3])} m`;
    }).join('<hr>') + (pin.length === 2 ? `<hr><b>Jarak A ke B: ${f1(Math.hypot(pin[0].x - pin[1].x, pin[0].z - pin[1].z))} m</b> (ikut garis lurus; x ${f1(pin[1].x - pin[0].x)}, z ${f1(pin[1].z - pin[0].z)})` : '') + alatNota();
  }
  butang.onclick = () => { hidup = !hidup; butang.classList.toggle('on', hidup); if (!hidup) kosong(); lukisNota(); kemasPanel(); };
  addEventListener('keydown', e => { if (e.code === 'KeyC') butang.onclick(); });
  let turun = null; const c = pelukis.domElement;
  c.addEventListener('pointerdown', e => { turun = [e.clientX, e.clientY, e.pointerType]; });
  c.addEventListener('pointerup', e => {
    if (!hidup || !turun || Math.hypot(e.clientX - turun[0], e.clientY - turun[1]) > 6 || e.button === 2) return;
    const r = c.getBoundingClientRect();
    peninjau.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), kamera);
    const sasaran = pentas.children.filter(o => o !== pemain && !o.isSprite && !o.isLight);
    const kena = peninjau.intersectObjects(sasaran, true).find(h => h.object.isMesh && h.object.geometry.type !== 'CylinderGeometry' || false);
    let titik = kena && kena.point;
    if (!titik) { const t = -peninjau.ray.origin.y / peninjau.ray.direction.y; if (t > 0) titik = peninjau.ray.at(t, new THREE.Vector3()); }
    if (!titik) return;
    if (pin.length === 2) kosong();
    pin.push({ x: titik.x, z: titik.z });
    penanda.push(tanda(titik.x, 0, titik.z, pin.length === 1 ? '#ff3b30' : '#2f7bff'));
    if (garisPin) { pentas.remove(garisPin); garisPin = null; }
    if (pin.length === 2) {
      garisPin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(pin[0].x, 0.3, pin[0].z), new THREE.Vector3(pin[1].x, 0.3, pin[1].z)]), new THREE.LineBasicMaterial({ color: '#ffe14d', depthTest: false }));
      garisPin.renderOrder = 20; pentas.add(garisPin);
    }
    kemasPanel();
  });
}

// ---------- Saiz & gelung ----------
function ubahSaiz() {
  const w = bekas.clientWidth, h = bekas.clientHeight;
  pelukis.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix();
}
new ResizeObserver(ubahSaiz).observe(bekas); ubahSaiz();

let lariHidup = false;
{ const bl = document.getElementById('lari'); bl.onclick = () => { lariHidup = !lariHidup; bl.classList.toggle('on', lariHidup); }; }
const jam = new THREE.Clock(); let fasa = 0;
const kedudukanKamera = new THREE.Vector3(); let kameraSedia = false;
pelukis.setAnimationLoop(() => {
  const dt = Math.min(jam.getDelta(), 0.05);
  for (const a of awan) { a.position.x += dt * 1.2; if (a.position.x > 470) a.position.x = -270; }
  let ix = joy.x, iz = joy.y;
  if (kekunci.KeyA || kekunci.ArrowLeft) ix -= 1;
  if (kekunci.KeyD || kekunci.ArrowRight) ix += 1;
  if (kekunci.KeyW || kekunci.ArrowUp) iz -= 1;
  if (kekunci.KeyS || kekunci.ArrowDown) iz += 1;
  const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
  { const rx = ix * Math.cos(yaw) + iz * Math.sin(yaw), rz = -ix * Math.sin(yaw) + iz * Math.cos(yaw); ix = rx; iz = rz; }
  if (l > 0.08) { const r = Math.exp(-dt * 4); panX *= r; panZ *= r; } // bila jalan, pandangan kembali ke watak
  const pecut = lariHidup || kekunci.ShiftLeft || kekunci.ShiftRight; // butang Lari atau kekunci Shift: 3x laju
  const laju = (pecut ? 9.6 : 3.2) * Math.min(1, l);
  const gerak = l > 0.08;
  if (gerak) {
    pemain.position.x += (ix / Math.max(l, 1)) * laju * dt * (l > 1 ? 1 : 1);
    pemain.position.z += (iz / Math.max(l, 1)) * laju * dt;
    selesai(pemain.position);
    const sasaran = Math.atan2(ix, iz);
    let selisih = ((sasaran - hadap + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    hadap += selisih * Math.min(1, dt * 12);
    pemain.rotation.y = hadap;
    fasa += dt * Math.min(laju, 6.5) * 2.4; // had ayunan kaki supaya tak terlalu laju bila lari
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
  yaw += putarArah * dt * 1.8; elev = Math.max(0.1, Math.min(1.4, elev + condongArah * dt * 0.9));
  zum += (zumSasaran - zum) * Math.min(1, dt * 6);
  pentas.fog.far = 220 * Math.max(1, zum); pentas.fog.near = 90 * Math.max(1, zum);
  const fx = p.x + panX, fz = p.z + panZ, sy = Math.sin(yaw), cy = Math.cos(yaw);
  const D = 14.9 * zum, dm = D * Math.cos(elev), tg = D * Math.sin(elev);
  const sasaranKam = new THREE.Vector3(fx + dm * sy, tg, fz + dm * cy);
  if (!kameraSedia) { kedudukanKamera.copy(sasaranKam); kameraSedia = true; }
  kedudukanKamera.lerp(sasaranKam, Math.min(1, dt * 5));
  kamera.position.copy(kedudukanKamera);
  kamera.lookAt(kedudukanKamera.x - dm * sy, 1, kedudukanKamera.z - dm * cy);
  matahari.position.set(p.x + 25, 45, p.z + 15); matahari.target.position.set(p.x, 0, p.z);

  const kk = Math.max(1, zum / 5.5);
  for (const sp of papan) { sp.visible = (zum > 4 ? sp.userData.besar : Math.hypot(sp.userData.xz[0] - p.x, sp.userData.xz[1] - p.z) < 70); sp.scale.set(8 * kk, 1.5 * kk, 1); }
  { const tt = performance.now() / 1000;
    for (const f of benderaBergerak) { const pos = f.geo.attributes.position; for (let i = 0; i < pos.count; i++) { const ox = f.asal[i * 3], u = (ox + f.lebar / 2) / f.lebar; pos.setZ(i, Math.sin(u * 5 - tt * 3 + f.fasa) * 0.12 * u); } pos.needsUpdate = true; } }
  masaNama -= dt; if (masaNama <= 0) { masaNama = 0.25; kemasNama(p); }
  pelukis.render(pentas, kamera);
});
