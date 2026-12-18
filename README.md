# Kos Simulasi 3D (Mode B - 3d-oprekan)

Paket proyek siap unzip & render di GitHub Actions menggunakan **Remotion 4.0.548 + Three.js 0.175.0**.

## Cara Pakai di GitHub
1. Upload `kos-simulasi-3d.zip` lalu ekstrak lewat workflow unzip kamu.
2. Masukkan file audio narasimu (`Generated Audio December 18, 2026 - 10_19AM.wav`) ke folder `public/kos/` dan ganti namanya menjadi **`voice.wav`**.
3. Buka tab **Actions** -> pilih **Render Kos Simulasi 3D** -> klik **Run workflow**.
   - Untuk tes cepat pakai `scale: 1` (1080x1920) dan `crf: 18`.
   - Untuk 2K vertikal pakai `scale: 1.3333` dan `crf: 16`.
4. Setelah selesai (centang hijau), unduh `final_kos_simulasi.mp4` dari bagian **Artifacts**.
