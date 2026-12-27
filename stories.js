export const stories = {
  Jaisalmer: {
    badge: "Thar Desert",
    hero: "thar",
    passage: "trekker",
    intro: [
      "Beyond the golden walls of Jaisalmer,",
      "the Thar stretches to the horizon.",
    ],
    cards: [
      ["In the city", "Golden Fort", "42"],
      ["At sunset", "Sam Dunes", "thar", "Sam Sand Dunes"],
    ],
    heading: ["From the fort", "to the dunes"],
    stops: [
      "Jaisalmer Fort",
      "Patwon Ki Haveli",
      "Gadisar Lake",
      "Bada Bagh",
      "Sam Sand Dunes",
    ],
    season: "October to March",
    tip: "Walk the old city in the morning. Leave the dunes for the last light of the day.",
    accent: "#ffb48d",
    tone: "#271612",
  },
  Mussoorie: {
    badge: "Garhwal Himalayas",
    hero: "mist",
    passage: "mist",
    intro: [
      "Watch the clouds roll over Landour",
      "and the lights flicker on in the valley.",
    ],
    cards: [
      ["On the ridge", "Forest walk", "walk", "Cloud’s End forest walk"],
      ["In Landour", "Char Dukan", "bakery", "Landour"],
    ],
    heading: ["Along the", "misty ridge"],
    stops: [
      "Landour",
      "Lal Tibba",
      "Landour Bakehouse",
      "Camel’s Back Road",
      "Mall Road",
    ],
    season: "March to June",
    tip: "Catch the morning light at Lal Tibba, then follow the lanes of Landour to a bakery. Save Camel’s Back Road for dusk.",
    accent: "#dbc7fa",
    tone: "#171727",
    panorama: "10",
    plant: "cedar",
  },
  Manali: {
    badge: "Himachal Pradesh",
    hero: "snow",
    passage: "scene-2",
    intro: [
      "Follow the Beas through the cedars",
      "to the snow peaks above Manali.",
    ],
    cards: [
      ["By the Beas", "River views", "river", "Beas River at Nehru Kund"],
      ["Among cedars", "Hadimba", "temple", "Hadimba Devi Temple"],
    ],
    heading: ["From the river", "to the peaks"],
    stops: [
      "Hadimba Devi Temple",
      "Explore Old Manali",
      "Steamed siddu",
      "Beas River at Nehru Kund",
      "Solang Valley",
    ],
    season: "March to June",
    tip: "Start among the cedars at Hadimba Temple. Take a break for siddu in Old Manali before following the Beas towards Solang.",
    accent: "#bde1ff",
    tone: "#0b1b2b",
    panorama: "scene-2",
    plant: "pine",
  },
  Goa: {
    badge: "Arabian Sea",
    hero: "coast",
    passage: "coast",
    intro: ["Walk the lanes of Fontainhas", "and follow the tide to Palolem."],
    cards: [
      ["Panjim", "Fontainhas", "lanes", "Walk through Fontainhas"],
      ["South Goa", "Palolem", "boat", "Palolem Beach"],
    ],
    heading: ["Colourful lanes,", "quiet coves"],
    stops: [
      "Basilica of Bom Jesus",
      "Walk through Fontainhas",
      "Goan fish curry",
      "Chapora Fort",
      "Palolem Beach",
    ],
    season: "November to February",
    tip: "Pair the streets of Panjim with the churches of Old Goa. Set aside a separate day for Palolem in the south.",
    accent: "#ffd79e",
    tone: "#092e31",
    panorama: "1",
    plant: "palm",
  },
  Munnar: {
    badge: "Western Ghats",
    hero: "tea",
    passage: "9",
    intro: [
      "Trace the curves of the tea gardens",
      "as the morning mist lifts.",
    ],
    cards: [
      ["In the gardens", "Tea trails", "shoot", "Tea garden walk"],
      ["Above the clouds", "Top Station", "ghats", "Top Station"],
    ],
    heading: ["Tea gardens", "in the clouds"],
    stops: [
      "Top Station",
      "Tea garden walk",
      "Appam with stew",
      "Tea Museum",
      "Eravikulam National Park",
    ],
    season: "September to March",
    tip: "Get an early start for the views at Top Station. Leave time to explore the tea gardens and learn how the leaves are processed.",
    accent: "#d0ec95",
    tone: "#0d251c",
    panorama: "9",
    plant: "sprig",
  },
};
export const storyNames = Object.keys(stories);
export const initialStory =
  storyNames.find(
    (name) =>
      name.toLowerCase() ===
      new URLSearchParams(location.search).get("story")?.toLowerCase(),
  ) || storyNames[0];
