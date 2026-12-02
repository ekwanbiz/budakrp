# BUDAK RP

Game 3D di pelayar telefon, berlatarkan **SMK Rantau Panjang, Klang**. Murid berjalan dalam sekolah sendiri, berjumpa NPC, main game kecil untuk kumpul syiling, dan guna syiling untuk buka bangunan yang berkunci.

**Main:** https://ekwanbiz.github.io/budakrp/

## Susunan fail

| Fail / folder | Fungsi |
|---|---|
| `index.html` | Halaman yang dibuka oleh pelayar |
| `src/main.js` | Kod game (Three.js) |
| `src/gaya.css` | Rupa butang dan paparan di atas game |
| `public/` | Model 3D, gambar dan bunyi |
| `package.json` | Senarai alat yang digunakan (Three.js, Vite) dan nombor versi |
| `vite.config.js` | Tetapan alat binaan Vite |
| `.github/workflows/terbit.yml` | Terbit game ke GitHub Pages secara automatik |

## Teknologi

- [Three.js](https://threejs.org): enjin 3D
- [Vite](https://vite.dev): alat binaan
- GitHub Pages: hosting percuma
- Supabase: akaun dan simpan progres (akan datang)

## Untuk pembangun

```bash
npm install
npm run dev     # uji di komputer
npm run build   # hasilkan versi untuk diterbitkan (folder dist/)
```
