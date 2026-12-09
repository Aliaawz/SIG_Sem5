const BOUNDS = [107.611083984375, -6.828261348825109, 107.6220703125, -6.817352822622136];
const CENTER = [107.616577, -6.822807];
const baseUrl = new URL("./", window.location.href).href;

const map = new maplibregl.Map({
  container: "map",
  center: CENTER,
  zoom: 16,
  minZoom: 13,
  maxZoom: 19,
  style: {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: "&copy; OpenStreetMap contributors",
      },
      "bosscha-raster": {
        type: "raster",
        tiles: [`${baseUrl}tiles/raster/{z}/{x}/{y}.png`],
        tileSize: 256,
        minzoom: 14,
        maxzoom: 17,
        bounds: BOUNDS,
      },
      "bosscha-vector": {
        type: "vector",
        tiles: [`${baseUrl}tiles/vector/{z}/{x}/{y}.pbf`],
        minzoom: 14,
        maxzoom: 17,
        bounds: BOUNDS,
      },
    },
    layers: [
      { id: "osm-basemap", type: "raster", source: "osm" },
      {
        id: "raster-tiles",
        type: "raster",
        source: "bosscha-raster",
        layout: { visibility: "none" },
        paint: { "raster-opacity": 0.85 },
      },
      {
        id: "vmt-landuse",
        type: "fill",
        source: "bosscha-vector",
        "source-layer": "landuse",
        paint: { "fill-color": "#86efac", "fill-opacity": 0.45 },
      },
      {
        id: "vmt-roads",
        type: "line",
        source: "bosscha-vector",
        "source-layer": "roads",
        paint: { "line-color": "#334155", "line-width": 2 },
      },
      {
        id: "vmt-buildings",
        type: "fill",
        source: "bosscha-vector",
        "source-layer": "buildings",
        paint: { "fill-color": "#f59e0b", "fill-opacity": 0.75 },
      },
      {
        id: "vmt-buildings-outline",
        type: "line",
        source: "bosscha-vector",
        "source-layer": "buildings",
        paint: { "line-color": "#92400e", "line-width": 1 },
      },
      {
        id: "vmt-poi",
        type: "circle",
        source: "bosscha-vector",
        "source-layer": "poi",
        paint: {
          "circle-radius": 6,
          "circle-color": "#dc2626",
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 1.5,
        },
      },
    ],
  },
});

map.addControl(new maplibregl.NavigationControl(), "top-left");
map.showTileBoundaries = true;

const VECTOR_LAYERS = [
  "vmt-landuse",
  "vmt-roads",
  "vmt-buildings",
  "vmt-buildings-outline",
  "vmt-poi",
];

function updateTileReadout() {
  const z = Math.min(17, Math.max(14, Math.floor(map.getZoom())));
  const { lng, lat } = map.getCenter();
  const n = 2 ** z;
  const x = Math.floor(((lng + 180) / 360) * n);
  const latR = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.asinh(Math.tan(latR)) / Math.PI) / 2) * n);
  document.getElementById("tile-info").textContent = `Tile: z=${z}, x=${x}, y=${y}`;
}

map.on("load", updateTileReadout);
map.on("move", updateTileReadout);
map.on("zoom", updateTileReadout);

function bindVisibility(checkboxId, layerIds) {
  document.getElementById(checkboxId).addEventListener("change", (e) => {
    const vis = e.target.checked ? "visible" : "none";
    for (const id of layerIds) map.setLayoutProperty(id, "visibility", vis);
  });
}

bindVisibility("toggle-vector", VECTOR_LAYERS);
bindVisibility("toggle-raster", ["raster-tiles"]);
bindVisibility("toggle-osm", ["osm-basemap"]);

document.getElementById("toggle-grid").addEventListener("change", (e) => {
  map.showTileBoundaries = e.target.checked;
});

document.querySelectorAll("[data-zoom]").forEach((btn) => {
  btn.addEventListener("click", () => {
    map.flyTo({ center: CENTER, zoom: Number(btn.dataset.zoom) });
  });
});

for (const id of ["vmt-buildings", "vmt-roads", "vmt-landuse", "vmt-poi"]) {
  map.on("click", id, (e) => {
    const p = e.features?.[0]?.properties || {};
    const name = p.name || p.kind || "Tanpa nama";
    new maplibregl.Popup()
      .setLngLat(e.lngLat)
      .setHTML(`<b>${name}</b><br><small>Layer: ${p.layer || id} | ${p.kind || "-"}</small>`)
      .addTo(map);
  });
  map.on("mouseenter", id, () => (map.getCanvas().style.cursor = "pointer"));
  map.on("mouseleave", id, () => (map.getCanvas().style.cursor = ""));
}
