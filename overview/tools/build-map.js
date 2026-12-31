// Regenerates map-data.js from the public-domain US Census outlines in us-atlas.
//   npm install --no-save us-atlas@3 topojson-client@3 && node overview/tools/build-map.js
const fs = require("fs"), path = require("path");
const { feature } = require("topojson-client");
const atlas = require("us-atlas/states-10m.json");
const K = 80, W = -90.6, N = 48.4, C = Math.cos(43.5 * Math.PI / 180);
const px = ([lon, lat]) => `${((lon - W) * C * K).toFixed(1)},${((N - lat) * K).toFixed(1)}`;
const states = atlas.objects.states.geometries.filter(g => g.id === "26" || g.id === "18").map(g => {
  const { type, coordinates } = feature(atlas, g).geometry;
  const polys = type === "Polygon" ? [coordinates] : coordinates;
  return { name: g.properties.name, d: polys.flat().map(r => "M" + r.map(px).join("L") + "Z").join("") };
});
const out = { k: K, west: W, north: N, cos: +C.toFixed(6), width: 496, height: 860, states };
fs.writeFileSync(path.join(__dirname, "..", "map-data.js"), "window.MAP_DATA = " + JSON.stringify(out) + ";\n");
