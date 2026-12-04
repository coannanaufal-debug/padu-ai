const fs = require("fs");
const path = require("path");
const { feature } = require("topojson-client");

const topo = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "..", "node_modules", "world-atlas", "land-110m.json"),
    "utf8",
  ),
);
const geo = feature(topo, topo.objects.land);
const geoms = geo.features ? geo.features.map((f) => f.geometry) : [geo.geometry];

// Equirectangular: lon -180..180 -> 0..100 ; lat 90..-90 -> 0..100
const project = (lon, lat) => [
  ((lon + 180) / 360) * 100,
  ((90 - lat) / 180) * 100,
];

const paths = [];
for (const g of geoms) {
  const polys = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
  for (const poly of polys) {
    for (const ring of poly) {
      // drop tiny islands to keep the SVG small
      let area = 0;
      for (let i = 0; i < ring.length - 1; i++) {
        const [x1, y1] = project(ring[i][0], ring[i][1]);
        const [x2, y2] = project(ring[i + 1][0], ring[i + 1][1]);
        area += x1 * y2 - x2 * y1;
      }
      if (Math.abs(area) / 2 < 0.45) continue;

      let d = "";
      let prevLon = ring[0][0];
      let prev = null;
      for (let i = 0; i < ring.length; i++) {
        const [lon, lat] = ring[i];
        const [x, y] = project(lon, lat);
        const jump = i > 0 && Math.abs(lon - prevLon) > 180;
        if (i === 0 || jump) d += `M${x.toFixed(2)},${y.toFixed(2)}`;
        else {
          const dx = Math.abs(x - prev[0]);
          const dy = Math.abs(y - prev[1]);
          // skip points closer than 0.25 units
          if (dx + dy < 0.6 && i !== ring.length - 1) {
            prevLon = lon;
            continue;
          }
          d += `L${x.toFixed(2)},${y.toFixed(2)}`;
        }
        prev = [x, y];
        prevLon = lon;
      }
      if (d) paths.push(d);
    }
  }
}

const out = `// Auto-generated from world-atlas land-110m.json (equirectangular, 0..100).
// Ilustratif: garis pantai disederhanakan, bukan peta presisi.
export const LAND_PATHS: string[] = [
${paths.map((d) => `  ${JSON.stringify(d)},`).join("\n")}
];
`;

fs.writeFileSync(path.join(__dirname, "..", "components", "globe-land-paths.ts"), out);
console.log("paths:", paths.length, "bytes:", out.length);
