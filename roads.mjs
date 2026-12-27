import { stops } from "./stopData.js";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
let edges = stops.map((s) => stops.map((t) => t.id).filter((i) => i !== s.id)),
  stack = [0],
  walk = [],
  routes = {};
while (stack.length) {
  let a = edges[stack.at(-1)];
  if (a.length) stack.push(a.pop());
  else walk.push(stack.pop());
}
for (let k = 0; k < walk.length - 1; k += 48) {
  let seq = walk.slice(k, k + 49);
  let url =
    "https://router.project-osrm.org/route/v1/driving/" +
    seq.map((i) => stops[i].lng + "," + stops[i].lat).join(";") +
    "?overview=false&steps=true&geometries=geojson&continue_straight=false";
  let file = k + ".tmp";
  if (!fs.existsSync(file))
    execFileSync("curl.exe", ["-fsSL", "--retry", "2", url, "-o", file]);
  let {
    routes: [{ legs }],
  } = JSON.parse(fs.readFileSync(file));
  console.log(k, legs.length);
  legs.forEach(({ distance, duration, steps }, i) => {
    let coords = steps
      .flatMap((s) => s.geometry.coordinates)
      .map(([lng, lat]) => [+lat.toFixed(5), +lng.toFixed(5)]);
    function simplify(arr) {
      if (arr.length < 3) return arr;
      let [x, y] = arr[0],
        [u, v] = arr.at(-1),
        max = 0.00017,
        j = 0;
      arr.forEach(([a, b], i) => {
        let t = Math.max(
            0,
            Math.min(
              1,
              ((a - x) * (u - x) + (b - y) * (v - y)) /
                ((u - x) ** 2 + (v - y) ** 2 || 1),
            ),
          ),
          d = Math.hypot(x + (u - x) * t - a, y + (v - y) * t - b);
        if (d > max) {
          max = d;
          j = i;
        }
      });
      return j
        ? [
            ...simplify(arr.slice(0, j + 1)).slice(0, -1),
            ...simplify(arr.slice(j)),
          ]
        : [arr[0], arr.at(-1)];
    }
    routes[seq[i] + "-" + seq[i + 1]] = [
      Math.round(distance),
      Math.ceil(duration / 60),
      simplify(coords),
    ];
  });
  await new Promise((r) => setTimeout(r, 1250));
}
fs.writeFileSync("roads.json", JSON.stringify(routes));
