# BosschaMap — Android MapLibre, Auto-Release APK & Landing Page CrootJS

Implementasi tugas **Minggu 4** pada branch `android-maplibre`:

1. **Aplikasi Android MapLibre Native (`app/`)**:
   - Menggunakan `org.maplibre.gl:android-sdk:11.13.5` (Kotlin, minSdk 24, targetSdk 35).
   - Memuat piramid **Vector Map Tile (`.pbf`)** dan **Raster Map Tile (`.png`)** Observatorium Bosscha, Lembang (`z14–z17`) dari GitHub Pages (`https://aliaawz.github.io/SIG_Sem5/tiles/...`).
   - Dilengkapi tombol cepat `Z14`–`Z17` serta toggle mode **Vector / Raster**.
2. **GitHub Actions Autotag & Release APK (`.github/workflows/release.yml`)**:
   - Otomatis berjalan setiap `git push` ke `main` atau `android-maplibre` (dan manual via `workflow_dispatch`).
   - Menghitung tag semver berikutnya (`v1.0.0`, `v1.0.1`, dst.), mem-build signed release APK (`gradle assembleRelease`), membuat & mem-push tag, lalu merilis `bosschamap-<tag>.apk` dan `bosschamap.apk` ke **GitHub Releases**.
3. **Landing Page Android dengan CrootJS (`landing/`)**:
   - Dibangun dengan HTML, CSS, dan ES6 Module JavaScript menggunakan `crootjs/lib@0.0.40` (`api.min.js` + `element.min.js`).
   - Mengambil versi & ukuran `.apk` terbaru langsung dari GitHub Releases API (`Aliaawz/SIG_Sem5`) dan menyediakan tombol download langsung ke `releases/latest/download/bosschamap.apk`.
   - Untuk hosting landing page terpisah di `https://aliaawz.github.io/` (tanpa menimpa server VMT Minggu 3 di `Aliaawz/SIG_Sem5`), isi folder `landing/` bisa dipush ke repository `Aliaawz/Aliaawz.github.io`.

## Build Lokal (Opsional, membutuhkan JDK 17 + Android SDK + Gradle 8.10+)

```bash
gradle assembleRelease
```

## Checklist Video Tutorial
1. Tunjukkan kode Android (`MainActivity.kt`, `activity_main.xml`, `app/build.gradle.kts`) dan koneksi MapLibre ke server VMT GitHub Pages.
2. Tunjukkan `.github/workflows/release.yml` lalu lakukan `git push` ke branch `android-maplibre` untuk memicu auto-tag dan build APK di tab **Actions**.
3. Tunjukkan hasil tag & file `.apk` di halaman **GitHub Releases** (`https://github.com/Aliaawz/SIG_Sem5/releases`), serta buka `landing/index.html` untuk melihat landing page CrootJS yang membaca rilis terbaru.
