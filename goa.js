export const goaAreas = ["North Goa", "Old Goa & Panjim", "South Goa"];

// The order matches the rows and columns of the OSRM driving matrix below.
export const goaStops = [
  [
    "Chapora Fort",
    15.6032,
    73.7361,
    100,
    "Walk the ramparts · Water and snacks",
  ],
  ["Vagator Beach", 15.5972, 73.7359, 450, "Beachside lunch"],
  ["Anjuna Beach", 15.5762, 73.7402, 250, "Sunset walk and refreshments"],
  [
    "Basilica of Bom Jesus",
    15.5009,
    73.9116,
    100,
    "Old Goa · Breakfast nearby",
  ],
  ["Sé Cathedral", 15.5037, 73.9128, 0, "Visit the cathedral precinct"],
  [
    "Walk through Fontainhas",
    15.495,
    73.832,
    550,
    "Panjim · Goan fish curry and a café stop",
  ],
  ["Agonda Beach", 15.045, 73.9855, 250, "Morning walk and breakfast"],
  ["Palolem Beach", 15.0101, 74.0232, 500, "Lunch by the bay"],
  ["Patnem Beach", 14.999, 74.0325, 300, "Sunset and snacks"],
].map(([name, lat, lng, allowance, note], index) => ({
  name,
  lat,
  lng,
  allowance,
  note,
  index,
  day: Math.floor(index / 3) + 1,
}));
