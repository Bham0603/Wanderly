import roads from "./roads.json";
import { stops } from "./stopData";
export const duration = (m) =>
  [
    Math.floor(m / 60) ? Math.floor(m / 60) + "h" : "",
    m % 60 ? (m % 60) + "m" : "",
  ]
    .filter(Boolean)
    .join(" ") || "0m";
export const clock = (m) =>
  String(Math.floor(m / 60) % 24).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0") +
  (m >= 1440 ? " +" + Math.floor(m / 1440) + "d" : "");
// Allow 5 minutes per transfer and budget at most 22 km/h on hill roads.
export function leg(a, b) {
  if (a === b) return { time: 0, km: 0, points: [] };
  const [meters, minutes, points] = roads[a + "-" + b];
  return {
    time: 5 + 5 * Math.ceil(Math.max(minutes, (meters * 60) / 22000) / 5),
    km: meters / 1000,
    points,
  };
}
function hours(s) {
  const match = s.hours.match(/(\d+) am – (\d+) pm/);
  return match
    ? [Number(match[1]) * 60, (Number(match[2]) + 12) * 60]
    : [0, Infinity];
}
// Earliest finishing open route from a fixed starting point. A feasible earlier
// arrival dominates later arrivals for the same visited subset and end stop.
export function route(ids, start, hour) {
  const targets = ids.filter((i) => i !== start),
    n = targets.length;
  const origin = ids.includes(start) ? [start] : [];
  const begin = hour * 60;
  const windows = stops.map(hours);
  const finish = (i, time) => Math.max(windows[i][0], time) + stops[i].stay;
  const initial = origin.length ? finish(start, begin) : begin;
  function solve(strict) {
    if (!n) return origin;
    const size = 1 << n,
      dp = new Float64Array(size * n).fill(Infinity),
      prev = new Int8Array(size * n).fill(-1);
    const travel = targets.map((i) => targets.map((j) => leg(i, j).time));
    function add(mask, j, t, i) {
      const dest = targets[j],
        end = finish(dest, t),
        k = (mask | (1 << j)) * n + j;
      if (end < dp[k] && (!strict || end <= windows[dest][1])) {
        dp[k] = end;
        prev[k] = i;
      }
    }
    targets.forEach((id, j) => add(0, j, initial + leg(start, id).time, -1));
    for (let mask = 1; mask < size; mask++)
      for (let i = 0; i < n; i++) {
        const t = dp[mask * n + i];
        if (!Number.isFinite(t)) continue;
        for (let j = 0; j < n; j++)
          if (!(mask & (1 << j))) add(mask, j, t + travel[i][j], i);
      }
    let mask = size - 1,
      last = -1,
      best = Infinity,
      order = [];
    for (let i = 0; i < n; i++)
      if (dp[mask * n + i] < best) {
        last = i;
        best = dp[mask * n + i];
      }
    if (last < 0) return null;
    while (last >= 0) {
      order.unshift(targets[last]);
      let before = prev[mask * n + last];
      mask ^= 1 << last;
      last = before;
    }
    return [...origin, ...order];
  }
  const order = solve(true) || solve(false);
  let time = begin,
    drive = 0,
    km = 0;
  const steps = order.map((id, i) => {
    const from = order[i - 1] ?? start,
      road = leg(from, id);
    drive += road.time;
    km += road.km;
    const arrival = time + road.time,
      visit = Math.max(arrival, windows[id][0]);
    time = finish(id, arrival);
    return {
      id,
      from,
      road,
      visit,
      end: time,
      wait: visit - arrival,
      late:
        time > windows[id][1] ||
        (stops[id].hours.includes("Daylight") && (time > 1080 || visit < 360)),
    };
  });
  return { order, steps, drive, km, total: time - begin, end: time };
}
