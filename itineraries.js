import { routes } from "./circuits.js";
import { goaAreas, goaStops } from "./goa.js";
import { stops as hillStops } from "./stopData.js";
import seconds from "./driveTimes.json" with { type: "json" };

// Suggested meal and refreshment budgets per traveller, not venue prices.
const meals = {
  standard: [150, 350, 200],
  city: [200, 500, 250],
  hills: [180, 400, 220],
};
const cities = new Set([
  "Mumbai",
  "New Delhi",
  "Bengaluru",
  "Chennai",
  "Kolkata",
  "Hyderabad",
]);
function mealEstimate(place, index, count) {
  const rates = cities.has(place.name)
    ? meals.city
    : place.tags.includes("Mountains")
      ? meals.hills
      : meals.standard;
  const note = ["Breakfast nearby", "Lunch nearby", "Tea and snacks"][index];
  const allowance =
    count === 2 && index === 1 ? rates[1] + rates[2] : rates[index];
  return {
    note: count === 2 && index === 1 ? "Lunch and refreshments" : note,
    allowance,
  };
}

function mussooriePlan(place) {
  const groups = [
    [0, 5, 3],
    [6, 2, 10],
    [7, 15, 1],
  ];
  const stops = hillStops.map(({ name, lat, lng, id }) => {
    const dayIndex = groups.findIndex((ids) => ids.includes(id));
    const position = groups[dayIndex]?.indexOf(id);
    return {
      name,
      lat,
      lng,
      index: id,
      day: dayIndex + 1,
      ...(dayIndex < 0
        ? { allowance: 0, note: "Additional stop" }
        : mealEstimate(place, position, 3)),
    };
  });
  return {
    areas: ["Town & ridge", "Landour", "Happy Valley & Kempty"],
    transport: 950,
    stops,
    suggested: groups.flat().map((id) => stops[id]),
  };
}

export function itineraryFor(place) {
  if (!place || place.local) return null;
  if (place.name === "Goa")
    return {
      areas: goaAreas,
      transport: 600,
      stops: goaStops,
      suggested: goaStops,
    };
  if (place.name === "Mussoorie") return mussooriePlan(place);
  const circuit = routes[place.name];
  if (!circuit) return null;
  const [transport, ...days] = circuit;
  const stops = [];
  days.forEach(([, ...points], dayIndex) => {
    points.forEach(([name, lat, lng], position) => {
      stops.push({
        name,
        lat,
        lng,
        day: dayIndex + 1,
        index: stops.length,
        ...mealEstimate(place, position, points.length),
      });
    });
  });
  return {
    transport,
    areas: days.map(([area]) => area),
    stops,
    suggested: stops,
  };
}

export function itineraryItems(template, people, dailyTransport) {
  const items = template.suggested.map(({ name, day, allowance, index }) => ({
    name,
    day,
    cost: allowance * people,
    id: index + 1,
    paid: false,
  }));
  if (dailyTransport > 0) {
    for (let day = 1; day <= 3; day++)
      items.push({
        id: template.stops.length + day,
        day,
        name: "Local transport",
        cost: dailyTransport,
        paid: false,
      });
  }
  return items;
}

// OSRM /table/v1/driving, seconds between road access points in stops order.
// Mussoorie uses the same hill-road allowance as its detailed route editor.
function transfer(place, a, b) {
  if (!a || a === b) return { travel: 0 };
  const includesStop = (name) => a.name === name || b.name === name;
  // Uttarakhand Tourism estimates 1–2 hours for the 3 km trail.
  if (
    place === "Chopta" &&
    includesStop("Sari village") &&
    includesStop("Deoria Tal")
  )
    return { travel: 90, mode: "on foot · allow 1–2 hours" };
  // Karnataka Tourism gives 30 minutes for the trail from Om Beach.
  if (place === "Gokarna" && includesStop("Half Moon Beach")) {
    if (includesStop("Om Beach")) return { travel: 30, mode: "on foot" };
    const road = seconds.Gokarna[a.index === 1 ? 1 : 0][b.index === 1 ? 1 : 0];
    return {
      travel: 30 + Math.ceil((road * 1.25) / 300) * 5,
      mode: "by car and on foot via Om Beach",
    };
  }
  const distance = Math.hypot(
    (a.lat - b.lat) * 111,
    (a.lng - b.lng) * 111 * Math.cos((a.lat * Math.PI) / 180),
  );
  if (
    place === "Kavaratti" ||
    (place !== "Mussoorie" && place !== "Goa" && distance < 0.85)
  ) {
    return {
      travel: Math.max(5, Math.ceil(distance * 4) * 5),
      mode: "on foot",
    };
  }
  const duration = seconds[place][a.index][b.index];
  const travel =
    place === "Mussoorie"
      ? 5 + Math.ceil(duration / 300) * 5
      : Math.ceil((duration * 1.25) / 300) * 5;
  let mode = "by car";
  if (place === "Champaner" && includesStop("Kalika Mata Temple"))
    mode = "by car · hill ascent or descent extra";
  if (
    place === "Wayanad" ||
    place === "Chikkamagaluru" ||
    place === "Pelling" ||
    place === "Pachmarhi" ||
    place === "Spiti Valley" ||
    place === "Agumbe" ||
    place === "Yercaud" ||
    place === "Chopta" ||
    place === "Cherrapunji"
  )
    mode = "road time only · allow extra time for trails";
  return {
    travel: Math.max(5, travel),
    mode,
  };
}

export function dayRoute(place, template, items) {
  let previous;
  let minutes = 0;
  const points = [];
  const legs = items.map((item) => {
    const stop = template.stops.find((s) => s.name === item.name);
    if (!stop) return {};
    const leg = transfer(place, previous, stop);
    previous = stop;
    minutes += leg.travel;
    points.push(stop);
    return { ...leg, stop, number: points.length };
  });
  return { legs, minutes, points };
}
