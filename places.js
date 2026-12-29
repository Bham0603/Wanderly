import { guides } from "./guides";
import { additionalGuides } from "./additionalGuides";
import pinPhotos from "./pinPhotos.json";
import { stories, storyFor } from "./stories";

function destinationImage(name, id) {
  const scene = stories[storyFor(name)]?.passage;
  return scene?.endsWith("-view")
    ? "/" + scene.replace("-view", "-card") + ".webp"
    : "/" + id + ".webp";
}
export const places = [
  [
    "Jaipur",
    "Rajasthan",
    "Heritage Cities",
    "Oct – Mar",
    "Hawa Mahal|Amber Fort|Dal baati churma|Nahargarh Fort at sunset|Block printing in Bagru",
  ],
  [
    "Goa",
    "Goa",
    "Beaches Nature",
    "Nov – Feb",
    "Basilica of Bom Jesus|Palolem Beach|Goan fish curry|Chapora Fort|Walk through Fontainhas",
  ],
  [
    "Manali",
    "Himachal Pradesh",
    "Mountains Nature",
    "Mar – Jun",
    "Hadimba Devi Temple|Solang Valley|Steamed siddu|Beas River at Nehru Kund|Explore Old Manali",
  ],
  [
    "Varanasi",
    "Uttar Pradesh",
    "Spiritual Heritage Cities",
    "Oct – Mar",
    "Dashashwamedh Ghat|Sarnath|Kachori sabzi|Sunrise at Assi Ghat|Evening Ganga Aarti",
  ],
  [
    "Udaipur",
    "Rajasthan",
    "Heritage Cities",
    "Oct – Mar",
    "City Palace|Saheliyon Ki Bari|Dal kachori|Monsoon Palace|Boat ride on Lake Pichola",
  ],
  [
    "Alleppey",
    "Kerala",
    "Nature Beaches",
    "Nov – Feb",
    "Alappuzha Beach|Marari Beach|Karimeen pollichathu|Vembanad Lake|Backwater houseboat ride",
  ],
  [
    "Agra",
    "Uttar Pradesh",
    "Heritage Cities",
    "Oct – Mar",
    "Taj Mahal|Agra Fort|Agra petha|Mehtab Bagh|Visit Fatehpur Sikri",
  ],
  [
    "Mumbai",
    "Maharashtra",
    "Cities Beaches Heritage",
    "Nov – Feb",
    "Gateway of India|Elephanta Caves|Vada pav|Marine Drive at dusk|Walk through Kala Ghoda",
  ],
  [
    "Rishikesh",
    "Uttarakhand",
    "Spiritual Mountains Nature",
    "Sep – Apr",
    "Triveni Ghat|Beatles Ashram|Aloo ke gutke|Ram Jhula|Yoga by the Ganges",
  ],
  [
    "Munnar",
    "Kerala",
    "Mountains Nature",
    "Sep – Mar",
    "Tea Museum|Eravikulam National Park|Appam with stew|Top Station|Tea garden walk",
  ],
  ...guides,
  [
    "Jaisalmer",
    "Rajasthan",
    "Heritage Cities Nature",
    "Oct – Mar",
    "Jaisalmer Fort|Sam Sand Dunes|Ker sangri|Gadisar Lake|Patwon Ki Haveli",
  ],
  ...additionalGuides,
].map(([name, state, tags, season, list, cover], id) => ({
  id,
  name,
  state,
  tags,
  season,
  activities: list.split("|"),
  image: cover ? pinPhotos[name + "|" + cover][0] : destinationImage(name, id),
}));
