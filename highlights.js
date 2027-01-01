import { itineraryFor } from "./itineraries";
import { additionalCategories } from "./additionalGuides";
import { gems } from "./hiddenGems";
import { sites } from "./local.json";
import { stops } from "./stopData";

export const filters = [
  "All",
  "Hidden gems",
  "Adventure",
  "Abandoned",
  "Historic ruins",
  "Tourist places",
  "Trek points",
  "Viewpoints",
  "Local food",
];

// Indices refer to the same ordered stop records used by the trip planner.
// Food markers identify areas to look for the local dish, not individual vendors.
const categories = {
  ...additionalCategories,
  // Destination: [views, food areas, walks and treks]
  Jaisalmer: [[2, 3, 8], [0]],
  Jaipur: [[0, 4, 5], [8]],
  Manali: [[4, 5], [1]],
  Munnar: [[2, 3, 4, 5, 7], [1]],
  "New Delhi": [[5], [1, 8]],
  Mumbai: [
    [2, 4, 5, 6, 7, 8],
    [5, 8],
  ],
  Varanasi: [[0, 5], [4]],
  Alleppey: [[0, 1, 4, 7], [3]],
  Udaipur: [[3, 5], [0]],
  Agra: [[3], [1]],
  Rishikesh: [[0, 1, 5], [5], [1]],
  Visakhapatnam: [[2, 3, 5], [3]],
  Tawang: [[0, 5], [1]],
  Guwahati: [[0, 3], [2]],
  Patna: [[0], [5]],
  Jagdalpur: [[1, 3, 4], [0]],
  Ahmedabad: [[3], [1]],
  Kurukshetra: [[0, 1], [0]],
  Ranchi: [[1, 2, 4, 5], [3]],
  Bengaluru: [[2], [3]],
  Bhopal: [[1, 5], [1]],
  Imphal: [[5], [1]],
  Shillong: [[2, 5], [1]],
  Aizawl: [[4, 5], [1], [5]],
  Kohima: [[3, 5], [1], [3]],
  Puri: [[1, 5], [0]],
  Amritsar: [[0], [0]],
  Gangtok: [[3, 4, 5], [1]],
  Chennai: [
    [1, 4, 5],
    [3, 4],
  ],
  Hyderabad: [[2, 4], [0]],
  Agartala: [[5], [4]],
  Kolkata: [[1, 5], [2]],
  "Sri Vijaya Puram": [[3, 5], [1]],
  Chandigarh: [[1], [3]],
  Diu: [[0, 3, 5], [5]],
  Srinagar: [[0, 1, 2], [0]],
  Leh: [[2, 3, 4], [0]],
  Kavaratti: [[1, 3, 5], [2]],
  Puducherry: [[1], [1]],
  Darjeeling: [[1, 2, 3], [0]],
  Shimla: [[0, 4, 5], [1]],
  Goa: [
    [0, 1, 2, 6, 7, 8],
    [5, 7],
  ],
  Mussoorie: [[], [10]],
};

// Additional locations from the bundled GeoNames gazetteer.
const landmarks = {
  Bhopal: [
    ["Dhupgarh", "Mountain", "Pachmarhi"],
    ["Chauragarh", "Mountain", "Pachmarhi", true],
  ],
  Bengaluru: [
    ["Savandurga", "Mountain", "Ramanagara", true],
    ["Kudremukh", "Mountain", "Western Ghats", true],
  ],
  Mumbai: [["Kalsubai", "Mountain", "Western Ghats", true]],
  Darjeeling: [["Sandakphu", "Mountain", "Singalila Ridge", true]],
  Ahmedabad: [["Girnar", "Mountain", "Junagadh", true]],
  Ranchi: [["Parasnath", "Mountain", "Giridih", true]],
  Udaipur: [
    ["Kumbhalgarh", "Fort", "Rajsamand"],
    ["Guru Sikhar", "Temple", "Mount Abu"],
  ],
  Shillong: [["Nokrek National Park", "Park", "Garo Hills"]],
};

export function highlights(group) {
  return group.flatMap((place) => {
    const plan = itineraryFor(place);
    if (!plan) return [];
    const [views, food, treks = []] = categories[place.name] || [[], []];
    const pins = plan.stops.map((stop, i) => {
      const hill = place.name === "Mussoorie" ? stops[i] : null;
      const tags = [];
      if (gems[place.name + "|" + stop.name]) tags.push("Hidden gems");
      if (views.includes(i) || hill?.tag === "Views") tags.push("Viewpoints");
      if (food.includes(i)) tags.push("Local food");
      if (treks.includes(i) || hill?.tag === "Treks") tags.push("Trek points");
      if (
        hill?.tag !== "Food" &&
        hill?.tag !== "Treks" &&
        !/market|bazaar|bazar/i.test(stop.name)
      )
        tags.unshift("Tourist places");
      const area = plan.areas[stop.day - 1] || place.name;
      return { stop, place, area, tags, note: hill?.note };
    });
    for (const [name, kind, area, trek] of landmarks[place.name] || []) {
      const site = sites.find(([n, k]) => n === name && k === kind);
      if (!site) continue;
      const tags = trek
        ? ["Trek points", "Viewpoints"]
        : ["Tourist places", "Viewpoints"];
      pins.push({
        landmark: true,
        place,
        stop: { name, lat: site[2], lng: site[3] },
        area,
        tags,
        note: trek ? "Pin marks the summit." : kind,
      });
    }
    return pins;
  });
}
