import { additionalRoutes } from "./additionalGuides.js";

// Each day lists an area followed by stops at approximate access points.
// The daily transport amount is an editable group allowance in rupees.
export const routes = {
  ...additionalRoutes,
  Jaisalmer: [
    950,
    [
      "Golden City",
      ["Jaisalmer Fort", 26.9125, 70.9139],
      ["Patwon Ki Haveli", 26.9162, 70.9157],
      ["Gadisar Lake", 26.9087, 70.9227],
    ],
    [
      "Northern outskirts",
      ["Vyas Chhatri", 26.9232, 70.9078],
      ["Bada Bagh", 26.9584, 70.8956],
      ["Amar Sagar", 26.9234, 70.8663],
    ],
    [
      "Thar Desert",
      ["Kuldhara", 26.8907, 70.7855],
      ["Khaba village", 26.81148, 70.6734],
      ["Sam Sand Dunes", 26.8304, 70.5317],
    ],
  ],
  Jaipur: [
    750,
    [
      "Pink City",
      ["Hawa Mahal", 26.9239, 75.8267],
      ["City Palace", 26.9258, 75.8238],
      ["Jantar Mantar", 26.9248, 75.8246],
    ],
    [
      "Amer & hills",
      ["Amber Fort", 26.9855, 75.8517],
      ["Jaigarh Fort", 26.9851, 75.8453],
      ["Nahargarh Fort", 26.9373, 75.8155],
    ],
    [
      "Central Jaipur",
      ["Birla Mandir", 26.892, 75.8164],
      ["Albert Hall Museum", 26.9117, 75.8195],
      ["Bapu Bazaar", 26.9166, 75.824],
    ],
  ],
  Manali: [
    1100,
    [
      "Old Manali",
      ["Hadimba Devi Temple", 32.2483, 77.1805],
      ["Explore Old Manali", 32.2534, 77.1798],
      ["Manu Temple", 32.2564, 77.1778],
    ],
    [
      "Beas Valley",
      ["Vashisht Temple", 32.2657, 77.1888],
      ["Beas River at Nehru Kund", 32.2851, 77.1769],
      ["Solang Valley", 32.3164, 77.1573],
    ],
    [
      "Naggar road",
      ["Jagatsukh", 32.1965, 77.2016],
      ["Naggar Castle", 32.1139, 77.1667],
      ["Roerich Art Gallery", 32.1184, 77.1678],
    ],
  ],
  Munnar: [
    1200,
    [
      "Munnar town",
      ["Tea Museum", 10.0946, 77.0524],
      ["Blossom Park", 10.0723, 77.0566],
      ["Pothamedu View Point", 10.0587, 77.0602],
    ],
    [
      "Top Station road",
      ["Mattupetty Dam", 10.1064, 77.1237],
      ["Echo Point", 10.1217, 77.1515],
      ["Top Station", 10.1247, 77.244],
    ],
    [
      "Marayoor road",
      ["Eravikulam National Park", 10.1516, 77.0614],
      ["Lakkam Waterfalls", 10.18904, 77.11116],
      ["Marayoor", 10.2733, 77.1621],
    ],
  ],
  "New Delhi": [
    650,
    [
      "Old Delhi",
      ["Red Fort", 28.6562, 77.2375],
      ["Chandni Chowk", 28.656, 77.2301],
      ["Jama Masjid", 28.6507, 77.2334],
    ],
    [
      "Central Delhi",
      ["Humayun’s Tomb", 28.5933, 77.2473],
      ["Lodhi Garden", 28.593, 77.2196],
      ["India Gate", 28.6129, 77.2295],
    ],
    [
      "South Delhi",
      ["Qutub Minar", 28.5244, 77.1855],
      ["Hauz Khas Village", 28.5545, 77.1952],
      ["Dilli Haat INA", 28.5733, 77.2073],
    ],
  ],
  Mumbai: [
    800,
    [
      "Colaba & Fort",
      ["Gateway of India", 18.922, 72.8347],
      ["Walk through Kala Ghoda", 18.9277, 72.8316],
      ["Marine Drive at dusk", 18.9388, 72.8244],
    ],
    [
      "Malabar Hill",
      ["Mani Bhavan", 18.9599, 72.8115],
      ["Hanging Gardens", 18.9568, 72.8051],
      ["Girgaon Chowpatty", 18.9543, 72.8121],
    ],
    [
      "Bandra & Juhu",
      ["Bandra Fort", 19.0423, 72.8183],
      ["Carter Road Promenade", 19.0725, 72.8227],
      ["Juhu Beach", 19.0989, 72.8267],
    ],
  ],
  Varanasi: [
    550,
    [
      "Southern ghats",
      ["Sunrise at Assi Ghat", 25.288, 83.0066],
      ["Durga Kund", 25.2884, 82.9997],
      ["Tulsi Manas Temple", 25.2865, 83.0013],
    ],
    [
      "Old city",
      ["Bharat Mata Temple", 25.3174, 82.9883],
      ["Godowlia", 25.3097, 83.0066],
      ["Dashashwamedh Ghat", 25.3063, 83.0101],
    ],
    [
      "Sarnath",
      ["Chaukhandi Stupa", 25.374, 83.0242],
      ["Sarnath Museum", 25.3792, 83.024],
      ["Dhamek Stupa", 25.381, 83.0246],
    ],
  ],
  Alleppey: [
    850,
    [
      "Alappuzha coast",
      ["Alleppey Lighthouse", 9.4931, 76.3194],
      ["Alappuzha Beach", 9.4936, 76.317],
      ["Vijay Beach Park", 9.4973, 76.3166],
    ],
    [
      "Backwaters",
      ["Finishing Point jetty", 9.5058, 76.3541],
      ["Punnamada Lake shore", 9.5253, 76.3561],
      ["Mannancherry", 9.568, 76.352],
    ],
    [
      "Marari coast",
      ["International Coir Museum", 9.5603, 76.3317],
      ["Marari Beach", 9.6016, 76.2984],
      ["Arthunkal Basilica", 9.6328, 76.3027],
    ],
  ],
  Udaipur: [
    650,
    [
      "Old city",
      ["Jagdish Temple", 24.5794, 73.6835],
      ["City Palace", 24.5764, 73.6835],
    ],
    [
      "Northern lakes",
      ["Saheliyon Ki Bari", 24.6031, 73.6852],
      ["Fateh Sagar Lake", 24.6013, 73.6741],
    ],
    [
      "Sajjangarh",
      ["Sajjangarh Biological Park", 24.5933, 73.6466],
      ["Monsoon Palace", 24.5933, 73.639],
    ],
  ],
  Agra: [
    550,
    [
      "Mughal Agra",
      ["Taj Mahal", 27.1678, 78.042],
      ["Agra Fort", 27.1795, 78.0217],
    ],
    [
      "East bank",
      ["Itmad-ud-Daulah", 27.1929, 78.0308],
      ["Mehtab Bagh", 27.1795, 78.0425],
    ],
    [
      "Sikandra",
      ["Mariam’s Tomb", 27.2188, 77.9405],
      ["Akbar’s Tomb", 27.2205, 77.9502],
    ],
  ],
  Rishikesh: [
    550,
    [
      "Tapovan",
      ["Lakshman Jhula west bank", 30.1263, 78.3292],
      ["Neer Garh waterfall trailhead", 30.145, 78.3406],
    ],
    [
      "Swarg Ashram",
      ["Parmarth Niketan", 30.1169, 78.3133],
      ["Beatles Ashram", 30.1088, 78.3124],
    ],
    [
      "Town ghats",
      ["Bharat Mandir", 30.1063, 78.2951],
      ["Triveni Ghat", 30.1032, 78.2991],
    ],
  ],
  Visakhapatnam: [
    700,
    [
      "RK Beach",
      ["INS Kursura Museum", 17.7179, 83.3307],
      ["TU-142 Aircraft Museum", 17.719, 83.33],
    ],
    [
      "Northern coast",
      ["Kailasagiri", 17.7494, 83.3429],
      ["Rushikonda Beach", 17.7826, 83.3854],
    ],
    [
      "Bheemili road",
      ["Thotlakonda", 17.828, 83.408],
      ["Bheemunipatnam Beach", 17.8914, 83.4551],
    ],
  ],
  Tawang: [
    1500,
    [
      "Monastery hill",
      ["Tawang Monastery", 27.5861, 91.8581],
      ["Tawang market", 27.586, 91.864],
    ],
    [
      "Town outskirts",
      ["Urgelling Monastery", 27.5655, 91.859],
      ["Tawang War Memorial", 27.583, 91.873],
    ],
    [
      "Jang valley",
      ["Jang", 27.58337, 91.9802],
      ["Nuranang Falls", 27.58954, 91.98406],
    ],
  ],
  Guwahati: [
    650,
    [
      "Nilachal",
      ["Kamakhya Temple", 26.1664, 91.7063],
      ["Maligaon", 26.1583, 91.6924],
    ],
    [
      "Riverside",
      ["Uzan Bazar", 26.1901, 91.7564],
      ["Brahmaputra Heritage Centre", 26.1904, 91.7464],
    ],
    [
      "Central Guwahati",
      ["Assam State Museum", 26.1849, 91.7529],
      ["Dighalipukhuri", 26.1856, 91.7512],
    ],
  ],
  Patna: [
    500,
    [
      "Riverfront",
      ["Golghar", 25.6205, 85.1395],
      ["Gandhi Maidan", 25.6176, 85.145],
    ],
    [
      "Museum district",
      ["Patna Museum", 25.6127, 85.131],
      ["Bihar Museum", 25.6077, 85.122],
    ],
    [
      "Patna City",
      ["Takht Sri Patna Sahib", 25.5962, 85.2294],
      ["Patna Sahib station market", 25.5858, 85.228],
    ],
  ],
  Jagdalpur: [
    1000,
    [
      "Town",
      ["Bastar Palace", 19.0841, 82.024],
      ["Dalpat Sagar", 19.094, 82.018],
    ],
    [
      "Chitrakote road",
      ["Lohandiguda", 19.191, 81.792],
      ["Chitrakote Falls", 19.207, 81.697],
    ],
    [
      "Kanger Valley",
      ["Tirathgarh Falls", 18.914, 81.866],
      ["Darbha", 18.88, 81.913],
    ],
  ],
  Ahmedabad: [
    550,
    [
      "Old city",
      ["Jama Masjid", 23.0236, 72.587],
      ["Manek Chowk", 23.0234, 72.5892],
    ],
    [
      "Sabarmati",
      ["Sabarmati Ashram", 23.0608, 72.5809],
      ["Riverfront Flower Park", 23.0137, 72.57],
    ],
    [
      "Gandhinagar road",
      ["Adalaj Stepwell", 23.1668, 72.58],
      ["Gandhinagar Sector 1", 23.19, 72.63],
    ],
  ],
  Kurukshetra: [
    500,
    [
      "Sacred tanks",
      ["Brahma Sarovar", 29.9592, 76.826],
      ["Sannihit Sarovar", 29.963, 76.839],
    ],
    [
      "Thanesar",
      ["Sheikh Chilli’s Tomb", 29.9755, 76.828],
      ["Sthaneshwar Mahadev Temple", 29.976, 76.823],
    ],
    [
      "Western road",
      ["Kurukshetra University", 29.956, 76.816],
      ["Jyotisar", 29.947, 76.77],
    ],
  ],
  Ranchi: [
    800,
    ["Kanke", ["Rock Garden", 23.4, 85.306], ["Kanke Dam", 23.401, 85.303]],
    [
      "Morabadi",
      ["Tagore Hill", 23.403, 85.338],
      ["Morabadi Ground", 23.389, 85.332],
    ],
    [
      "Eastern falls",
      ["Jonha Falls", 23.342, 85.608],
      ["Hundru Falls", 23.45, 85.659],
    ],
  ],
  Bengaluru: [
    700,
    [
      "Central district",
      ["Cubbon Park", 12.9763, 77.5929],
      ["Vidhana Soudha", 12.9796, 77.5907],
    ],
    [
      "South Bengaluru",
      ["Lalbagh Botanical Garden", 12.9507, 77.5848],
      ["Bull Temple", 12.9437, 77.5683],
    ],
    [
      "Palace district",
      ["Bangalore Palace", 12.9987, 77.592],
      ["National Gallery of Modern Art", 12.9896, 77.588],
    ],
  ],
  Bhopal: [
    650,
    [
      "Upper Lake",
      ["Van Vihar", 23.2293, 77.363],
      ["Boat Club", 23.247, 77.38],
    ],
    [
      "Shyamla Hills",
      ["Tribal Museum", 23.235, 77.387],
      ["State Museum", 23.236, 77.383],
    ],
    [
      "Sanchi",
      ["Sanchi Museum", 23.483, 77.735],
      ["Sanchi Stupa", 23.4794, 77.7396],
    ],
  ],
  Imphal: [
    850,
    [
      "City centre",
      ["Kangla Fort", 24.807, 93.939],
      ["Ima Keithel market", 24.808, 93.936],
    ],
    [
      "Northern Imphal",
      ["Imphal War Cemetery", 24.823, 93.948],
      ["Manipur State Museum", 24.804, 93.938],
    ],
    ["Loktak", ["Moirang", 24.497, 93.777], ["Sendra Hill", 24.518, 93.798]],
  ],
  Shillong: [
    900,
    [
      "Central Shillong",
      ["Ward’s Lake", 25.575, 91.886],
      ["Police Bazaar", 25.578, 91.883],
    ],
    [
      "Upper Shillong",
      ["Elephant Falls", 25.536, 91.822],
      ["Mawphlang village", 25.452, 91.749],
    ],
    [
      "Umiam road",
      ["Don Bosco Museum", 25.593, 91.882],
      ["Umiam Lake", 25.66, 91.898],
    ],
  ],
  Aizawl: [
    850,
    [
      "Central Aizawl",
      ["Mizoram State Museum", 23.734, 92.718],
      ["Bara Bazar", 23.729, 92.716],
    ],
    [
      "West Aizawl",
      ["Solomon’s Temple", 23.727, 92.68],
      ["Bawngkawn", 23.753, 92.726],
    ],
    [
      "Reiek road",
      ["Tlawng river crossing", 23.712071, 92.664214],
      ["Reiek village", 23.696, 92.606],
    ],
  ],
  Kohima: [
    900,
    [
      "Town centre",
      ["Kohima War Cemetery", 25.667, 94.11],
      ["Kohima market", 25.67, 94.11],
    ],
    [
      "Heritage villages",
      ["Kisama Heritage Village", 25.622, 94.107],
      ["Jakhama", 25.596, 94.111],
    ],
    ["Western hills", ["Jotsoma", 25.654, 94.073], ["Khonoma", 25.651, 94.022]],
  ],
  Puri: [
    650,
    [
      "Old Puri",
      ["Jagannath Temple", 19.8048, 85.8181],
      ["Golden Beach", 19.795, 85.821],
    ],
    [
      "Craft villages",
      ["Chandanpur", 19.881, 85.807],
      ["Raghurajpur craft village", 19.887, 85.817],
    ],
    [
      "Konark coast",
      ["Konark Sun Temple", 19.8876, 86.0945],
      ["Chandrabhaga Beach", 19.865, 86.117],
    ],
  ],
  Amritsar: [
    600,
    [
      "Old city",
      ["Golden Temple", 31.62, 74.8765],
      ["Jallianwala Bagh", 31.6206, 74.8802],
    ],
    [
      "Heritage quarter",
      ["Partition Museum", 31.6261, 74.8786],
      ["Gobindgarh Fort", 31.6291, 74.859],
    ],
    [
      "Attari road",
      ["Punjab State War Heroes Memorial", 31.631, 74.806],
      ["Attari border", 31.605, 74.577],
    ],
  ],
  Gangtok: [
    950,
    [
      "Town centre",
      ["Flower Exhibition Centre", 27.3327, 88.6169],
      ["MG Marg", 27.327, 88.612],
    ],
    [
      "Monastery hill",
      ["Enchey Monastery", 27.338, 88.619],
      ["Ganesh Tok", 27.341, 88.621],
    ],
    [
      "North Gangtok",
      ["Tashi View Point", 27.368, 88.615],
      ["Bakthang Falls", 27.354, 88.619],
    ],
  ],
  Chennai: [
    650,
    [
      "Mylapore",
      ["Kapaleeshwarar Temple", 13.033, 80.2698],
      ["Marina Lighthouse", 13.0396, 80.2794],
    ],
    [
      "Fort & harbour",
      ["Fort St George", 13.079, 80.287],
      ["George Town", 13.093, 80.282],
    ],
    [
      "South coast",
      ["Besant Nagar Beach", 13.0003, 80.271],
      ["Thiruvanmiyur Beach", 12.979, 80.267],
    ],
  ],
  Hyderabad: [
    700,
    [
      "Old city",
      ["Charminar", 17.3616, 78.4747],
      ["Chowmahalla Palace", 17.3579, 78.4719],
    ],
    [
      "Fort district",
      ["Golconda Fort", 17.3833, 78.4011],
      ["Qutb Shahi Tombs", 17.395, 78.396],
    ],
    [
      "Lakefront",
      ["Birla Mandir", 17.406, 78.47],
      ["Lumbini Park", 17.4105, 78.474],
    ],
  ],
  Agartala: [
    750,
    [
      "Palace district",
      ["Ujjayanta Palace", 23.836, 91.283],
      ["Heritage Park", 23.854, 91.286],
    ],
    [
      "Southern Agartala",
      ["Jagannath Bari", 23.838, 91.28],
      ["Badharghat", 23.795, 91.271],
    ],
    [
      "Melaghar",
      ["Melaghar bazaar", 23.497, 91.33],
      ["Neermahal boat jetty", 23.496, 91.324],
    ],
  ],
  Kolkata: [
    600,
    [
      "Maidan",
      ["Victoria Memorial", 22.5448, 88.3426],
      ["Prinsep Ghat", 22.556, 88.33],
    ],
    [
      "North Kolkata",
      ["College Street", 22.575, 88.363],
      ["Kumartuli", 22.599, 88.36],
    ],
    [
      "Hooghly banks",
      ["Dakshineswar Temple", 22.655, 88.358],
      ["Belur Math", 22.632, 88.355],
    ],
  ],
  "Sri Vijaya Puram": [
    850,
    [
      "Waterfront",
      ["Cellular Jail", 11.674, 92.748],
      ["Marina Park", 11.67, 92.749],
    ],
    [
      "Town & coast",
      ["Anthropological Museum", 11.665, 92.738],
      ["Corbyn’s Cove Beach", 11.646, 92.747],
    ],
    [
      "South Andaman",
      ["Garacharma", 11.61, 92.712],
      ["Chidiya Tapu", 11.506, 92.703],
    ],
  ],
  Chandigarh: [
    550,
    [
      "Lake district",
      ["Rock Garden", 30.752, 76.806],
      ["Sukhna Lake", 30.742, 76.818],
    ],
    [
      "Sector 16 & 17",
      ["Rose Garden", 30.747, 76.782],
      ["Sector 17 Plaza", 30.74, 76.783],
    ],
    [
      "Panchkula",
      ["Yavnika Park", 30.693, 76.855],
      ["Pinjore Gardens", 30.795, 76.915],
    ],
  ],
  Diu: [
    550,
    [
      "Old Diu",
      ["Diu Fort", 20.715, 70.992],
      ["St Paul’s Church", 20.713, 70.987],
    ],
    [
      "Southern shore",
      ["Naida Caves", 20.709, 70.976],
      ["Chakratirth Beach", 20.705, 70.974],
    ],
    [
      "Western coast",
      ["Gangeshwar Temple", 20.70538, 70.95663],
      ["Nagoa Beach", 20.702, 70.916],
    ],
  ],
  Srinagar: [
    950,
    [
      "Dal Lake",
      ["Dal Gate", 34.082, 74.833],
      ["Nehru Park jetty", 34.087, 74.853],
    ],
    [
      "Mughal gardens",
      ["Nishat Bagh", 34.124, 74.881],
      ["Shalimar Bagh", 34.149, 74.873],
    ],
    [
      "Old city",
      ["Jamia Masjid", 34.098, 74.798],
      ["Khanqah-e-Moula", 34.091, 74.804],
    ],
  ],
  Leh: [
    1100,
    [
      "Town centre",
      ["Leh Main Bazaar", 34.164, 77.584],
      ["Leh old town", 34.165, 77.586],
    ],
    [
      "Leh hills",
      ["Leh Palace", 34.166, 77.587],
      ["Shanti Stupa", 34.173, 77.575],
    ],
    [
      "Indus Valley",
      ["Shey Palace", 34.074, 77.633],
      ["Thiksey Monastery", 34.056, 77.667],
    ],
  ],
  Kavaratti: [
    300,
    [
      "Jetty area",
      ["Kavaratti jetty", 10.567, 72.637],
      ["Lagoon waterfront", 10.569, 72.636],
    ],
    [
      "Island centre",
      ["Kavaratti town", 10.563, 72.638],
      ["Western lagoon shore", 10.56, 72.636],
    ],
    [
      "Southern shore",
      ["South Kavaratti", 10.55, 72.633],
      ["Southern beach", 10.546, 72.632],
    ],
  ],
  Puducherry: [
    550,
    [
      "White Town",
      ["Bharathi Park", 11.933, 79.833],
      ["Promenade Beach", 11.932, 79.835],
    ],
    [
      "Town centre",
      ["Botanical Garden", 11.927, 79.822],
      ["Sacred Heart Basilica", 11.925, 79.827],
    ],
    [
      "Auroville road",
      ["Serenity Beach", 11.97, 79.845],
      ["Auroville Visitors Centre", 12.005, 79.809],
    ],
  ],
  Darjeeling: [
    950,
    [
      "Town walks",
      ["Chowrasta", 27.045, 88.268],
      ["Observatory Hill", 27.049, 88.268],
    ],
    [
      "Ghum road",
      ["Tiger Hill", 26.994, 88.284],
      ["Batasia Loop", 27.016, 88.247],
    ],
    [
      "Northern hills",
      ["Happy Valley Tea Estate", 27.05, 88.258],
      ["Himalayan Mountaineering Institute", 27.058, 88.254],
    ],
  ],
  Shimla: [
    850,
    [
      "Town centre",
      ["The Ridge", 31.104, 77.174],
      ["Mall Road", 31.104, 77.17],
    ],
    [
      "Western hills",
      ["Viceregal Lodge", 31.103, 77.142],
      ["Himachal State Museum", 31.102, 77.149],
    ],
    ["Kufri road", ["Green Valley", 31.106, 77.219], ["Kufri", 31.098, 77.268]],
  ],
};
