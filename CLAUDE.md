# BUDAK RP: panduan untuk Claude

- Pemilik projek ialah seorang cikgu yang tidak menulis kod. Claude menulis semua kod. Terangkan setiap perubahan dalam Bahasa Melayu yang mudah: apa yang berubah, kenapa, dan cara cikgu mengujinya.
- Rujuk dokumen projek claude.ai "BUDAK RP": `reka-bentuk-budak-rp.md` (reka bentuk game), `peta-smkrp.md` (peta, bangunan, tingkat, laluan), `aliran-pembangunan.md` (aliran 8 langkah), `kajian-geng-pekan.md` (rujukan teknikal).
- Prinsip: berfungsi dulu, cantik kemudian. Satu perubahan kecil setiap kali, dan uji sebelum terbit.
- Teknologi: Three.js + Vite, terbit ke GitHub Pages melalui `.github/workflows/terbit.yml`. Laluan asas ialah `/budakrp/`.
- Sasaran peranti: telefon murid biasa. Utamakan model low-poly dan saiz fail kecil.
- Naikkan nombor versi dalam `package.json` setiap kali ada perubahan yang diterbitkan.
- Aset 3D mesti berlesen yang membenarkan penggunaan (contohnya CC0). Jangan ambil aset daripada game lain.
