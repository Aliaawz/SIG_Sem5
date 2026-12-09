"""Generate Raster Map Tiles (.png) pyramid z14..z17 from data/bosscha.geojson."""
import json
import math
from pathlib import Path
from PIL import Image, ImageDraw

ROOT_DIR = Path(__file__).resolve().parent.parent
GEOJSON_PATH = ROOT_DIR / "data" / "bosscha.geojson"
OUT_DIR = ROOT_DIR / "tiles" / "raster"
TILE_SIZE = 256

PYRAMID = (
    [(14, 13089, 8503), (15, 26179, 17006)]
    + [(16, x, y) for x in range(52358, 52360) for y in range(34012, 34014)]
    + [(17, x, y) for x in range(104716, 104720) for y in range(68024, 68028)]
)


def to_px(lon, lat, z, tile_x, tile_y):
    n = 2**z
    px = ((lon + 180.0) / 360.0 * n - tile_x) * TILE_SIZE
    lat_r = math.radians(max(min(lat, 85.05112878), -85.05112878))
    py = ((1.0 - math.asinh(math.tan(lat_r)) / math.pi) / 2.0 * n - tile_y) * TILE_SIZE
    return (px, py)


def draw_polygon(draw, rings, z, tx, ty, fill, outline, width=1):
    outer = [to_px(lon, lat, z, tx, ty) for lon, lat in rings[0]]
    draw.polygon(outer, fill=fill, outline=outline)
    if width > 1:
        draw.line(outer, fill=outline, width=width)
    for hole in rings[1:]:
        inner = [to_px(lon, lat, z, tx, ty) for lon, lat in hole]
        draw.polygon(inner, fill=(248, 250, 252, 255), outline=outline)


def render_tile(features_by_layer, z, tx, ty):
    img = Image.new("RGBA", (TILE_SIZE, TILE_SIZE), (248, 250, 252, 255))
    draw = ImageDraw.Draw(img, "RGBA")

    for f in features_by_layer["landuse"]:
        draw_polygon(draw, f["geometry"]["coordinates"], z, tx, ty, (220, 252, 231, 220), (134, 239, 172, 255))

    road_w = max(1, z - 14)
    for f in features_by_layer["roads"]:
        pts = [to_px(lon, lat, z, tx, ty) for lon, lat in f["geometry"]["coordinates"]]
        if len(pts) >= 2:
            draw.line(pts, fill=(100, 116, 139, 255), width=road_w + 1)
            draw.line(pts, fill=(51, 65, 85, 255), width=road_w)

    for f in features_by_layer["buildings"]:
        draw_polygon(draw, f["geometry"]["coordinates"], z, tx, ty, (253, 230, 138, 240), (217, 119, 6, 255))

    r = 3 if z < 16 else 4
    for f in features_by_layer["poi"]:
        px, py = to_px(*f["geometry"]["coordinates"], z, tx, ty)
        if -r <= px <= TILE_SIZE + r and -r <= py <= TILE_SIZE + r:
            draw.ellipse((px - r, py - r, px + r, py + r), fill=(220, 38, 38, 255), outline=(255, 255, 255, 255))

    out_path = OUT_DIR / str(z) / str(tx) / f"{ty}.png"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "PNG", optimize=True)


def main():
    geojson = json.loads(GEOJSON_PATH.read_text(encoding="utf-8"))
    by_layer = {"landuse": [], "buildings": [], "roads": [], "poi": []}
    for f in geojson["features"]:
        layer = f.get("properties", {}).get("layer")
        if layer in by_layer:
            by_layer[layer].append(f)

    for z, tx, ty in PYRAMID:
        render_tile(by_layer, z, tx, ty)
    print(f"Generated {len(PYRAMID)} raster tiles in {OUT_DIR}")


if __name__ == "__main__":
    main()
