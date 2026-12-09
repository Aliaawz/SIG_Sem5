# Vector Map Tile (VMT) — Observatorium Bosscha, Lembang

Server statis **Vector Map Tile (`.pbf`)** dan **Raster Map Tile (`.png`)** berbasis piramid `{z}/{x}/{y}` yang di-host di GitHub Pages (`branch: vector-map-tile`).

- **URL GitHub Pages:** https://aliaawz.github.io/SIG_Sem5/
- **Lokasi Terpilih (Anti-Tabrakan):** Observatorium Bosscha, Lembang, Kabupaten Bandung Barat
- **Bounding Box:** `[107.611084, -6.828261, 107.622070, -6.817353]`
- **Sumber Data:** `data/bosscha.geojson` (1.770 fitur OSM: `landuse`, `buildings`, `roads`, `poi`)

## Struktur Piramid Tile (`z = 14..17`)

| Zoom (`z`) | Rentang `x` | Rentang `y` | Jumlah Tile |
|---:|---|---|---:|
| 14 | `13089` | `8503` | 1 |
| 15 | `26179` | `17006` | 1 |
| 16 | `52358..52359` | `34012..34013` | 4 (2×2) |
| 17 | `104716..104719` | `68024..68027` | 16 (4×4) |
| **Total** | | | **22 tile per format** |

## Generate Ulang Tile

```bash
npm install
npm run generate:tiles
```

## Pengujian `curl` dengan Berbagai `(z, x, y)`

### 1. Vector Map Tile (`.pbf`)
```bash
curl -sI https://aliaawz.github.io/SIG_Sem5/tiles/vector/14/13089/8503.pbf
curl -s -o /dev/null -w "Z15 PBF: HTTP %{http_code} | %{size_download} bytes\n" https://aliaawz.github.io/SIG_Sem5/tiles/vector/15/26179/17006.pbf
curl -s -o /dev/null -w "Z16 PBF: HTTP %{http_code} | %{size_download} bytes\n" https://aliaawz.github.io/SIG_Sem5/tiles/vector/16/52359/34013.pbf
curl -s -o /dev/null -w "Z17 PBF: HTTP %{http_code} | %{size_download} bytes\n" https://aliaawz.github.io/SIG_Sem5/tiles/vector/17/104718/68026.pbf
```

### 2. Raster Map Tile (`.png`)
```bash
curl -s -o /dev/null -w "Z14 PNG: HTTP %{http_code} | %{content_type} | %{size_download} bytes\n" https://aliaawz.github.io/SIG_Sem5/tiles/raster/14/13089/8503.png
curl -s -o /dev/null -w "Z15 PNG: HTTP %{http_code} | %{content_type} | %{size_download} bytes\n" https://aliaawz.github.io/SIG_Sem5/tiles/raster/15/26179/17006.png
curl -s -o /dev/null -w "Z16 PNG: HTTP %{http_code} | %{content_type} | %{size_download} bytes\n" https://aliaawz.github.io/SIG_Sem5/tiles/raster/16/52358/34012.png
curl -s -o /dev/null -w "Z17 PNG: HTTP %{http_code} | %{content_type} | %{size_download} bytes\n" https://aliaawz.github.io/SIG_Sem5/tiles/raster/17/104717/68025.png
```

### 3. TileJSON & Uji Tile di Luar Piramid (404)
```bash
curl -s https://aliaawz.github.io/SIG_Sem5/tiles/tilejson.json
curl -s -o /dev/null -w "Out-of-bounds: HTTP %{http_code}\n" https://aliaawz.github.io/SIG_Sem5/tiles/raster/14/0/0.png
```

## Checklist Rekaman Video Tutorial
1. Perlihatkan struktur folder piramid `tiles/raster/{z}/{x}/{y}.png` dan `tiles/vector/{z}/{x}/{y}.pbf` serta `scripts/generate-raster-tiles.py` & `scripts/generate-vector-tiles.js`.
2. Tunjukkan pengaturan **GitHub Pages** di repo `Aliaawz/SIG_Sem5` (branch `vector-map-tile`).
3. Buka `https://aliaawz.github.io/SIG_Sem5/` di browser, klik tombol `Z14` → `Z15` → `Z16` → `Z17` dengan **Tile Grid** aktif untuk menunjukkan pembagian kuadran piramid, lalu nyalakan toggle **Raster Tiles** vs **Vector Tiles**.
4. Jalankan perintah `curl` di atas pada terminal untuk membuktikan HTTP 200 dengan berbagai koordinat `(z, x, y)` dan HTTP 404 untuk koordinat di luar area.
