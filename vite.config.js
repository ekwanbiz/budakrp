import { defineConfig } from 'vite';

// GitHub Pages menerbitkan game di https://ekwanbiz.github.io/budakrp/
// jadi semua fail perlu dimuat dari folder /budakrp/.
export default defineConfig({
  base: '/budakrp/',
  build: {
    // Three.js sendiri lebih kurang 500 KB; ini saiz biasa untuk game 3D.
    chunkSizeWarningLimit: 800,
  },
});
