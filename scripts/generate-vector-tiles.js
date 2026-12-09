// Generate Vector Map Tiles (.pbf) pyramid z14..z17 from data/bosscha.geojson
const fs = require("fs");
const path = require("path");
const geojsonvt = require("geojson-vt");
const vtpbf = require("vt-pbf");

const ROOT_DIR = path.join(__dirname, "..");
const GEOJSON_PATH = path.join(ROOT_DIR, "data", "bosscha.geojson");
const OUT_DIR = path.join(ROOT_DIR, "tiles", "vector");

const PYRAMID = [
  [14, 13089, 8503],
  [15, 26179, 17006],
  ...Array.from({ length: 4 }, (_, i) => [16, 52358 + (i >> 1), 34012 + (i & 1)]),
  ...Array.from({ length: 16 }, (_, i) => [17, 104716 + (i >> 2), 68024 + (i & 3)]),
];

const geojson = JSON.parse(fs.readFileSync(GEOJSON_PATH, "utf-8"));
const byLayer = { landuse: [], buildings: [], roads: [], poi: [] };
for (const feature of geojson.features) {
  const layer = feature.properties?.layer;
  if (byLayer[layer]) byLayer[layer].push(feature);
}

const indices = {};
for (const [layer, features] of Object.entries(byLayer)) {
  indices[layer] = geojsonvt(
    { type: "FeatureCollection", features },
    { maxZoom: 17, indexMaxZoom: 17, indexMaxPoints: 0, extent: 4096, buffer: 64 }
  );
}

for (const [z, x, y] of PYRAMID) {
  const layersObj = {};
  for (const [layer, index] of Object.entries(indices)) {
    const tile = index.getTile(z, x, y);
    if (tile && tile.features.length > 0) layersObj[layer] = tile;
  }
  const dir = path.join(OUT_DIR, String(z), String(x));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${y}.pbf`), vtpbf.fromGeojsonVt(layersObj));
}

console.log(`Generated ${PYRAMID.length} vector tiles in ${OUT_DIR}`);
