export const guides =
  `Mussoorie|Uttarakhand|Mountains Nature|Mar – Jun|Mall Road|Kempty Falls|Garhwali kafuli|Lal Tibba|Camel’s Back Road
Visakhapatnam|Andhra Pradesh|Beaches Cities|Oct – Mar|INS Kursura Museum|Borra Caves|Bamboo chicken|Kailasagiri|Rushikonda Beach
Tawang|Arunachal Pradesh|Mountains Spiritual|Apr – Jun|Tawang Monastery|Nuranang Falls|Thukpa|Sela Pass|Visit Urgelling Monastery
Guwahati|Assam|Cities Spiritual|Oct – Mar|Kamakhya Temple|Pobitora Wildlife Sanctuary|Masor tenga|Nilachal Hill|Brahmaputra river cruise
Patna|Bihar|Cities Heritage|Oct – Mar|Golghar|Nalanda ruins|Litti chokha|Gandhi Ghat|Bihar Museum
Jagdalpur|Chhattisgarh|Nature|Oct – Feb|Bastar Palace|Chitrakote Falls|Chila|Tirathgarh Falls|Kanger Valley National Park
Ahmedabad|Gujarat|Heritage Cities|Nov – Feb|Jama Masjid|Adalaj Stepwell|Khaman|Sabarmati Riverfront|Old City heritage walk
Kurukshetra|Haryana|Heritage Spiritual|Oct – Mar|Brahma Sarovar|Jyotisar|Bajra khichdi|Sannihit Sarovar|Sheikh Chilli’s Tomb
Ranchi|Jharkhand|Nature Cities|Oct – Mar|Rock Garden|Hundru Falls|Dhuska|Tagore Hill|Dassam Falls
Bengaluru|Karnataka|Cities Nature|Oct – Feb|Bangalore Palace|Nandi Hills|Benne dosa|Lalbagh hill|Cubbon Park
Bhopal|Madhya Pradesh|Cities Heritage|Oct – Mar|Tribal Museum|Sanchi Stupa|Poha jalebi|Upper Lake|Bhimbetka rock shelters
Imphal|Manipur|Cities Nature|Oct – Mar|Kangla Fort|Loktak Lake|Eromba|Sendra Hill|Ima Keithel market
Shillong|Meghalaya|Mountains Nature|Oct – May|Ward’s Lake|Elephant Falls|Jadoh|Shillong Peak|David Scott Trail
Aizawl|Mizoram|Mountains Cities|Oct – Mar|Mizoram State Museum|Reiek|Bai|Durtlang Hills|Solomon’s Temple
Kohima|Nagaland|Mountains Nature|Oct – Apr|Kohima War Cemetery|Khonoma|Smoked pork with bamboo shoot|Puliebadze|Dzukou Valley trek
Puri|Odisha|Spiritual Beaches|Oct – Feb|Jagannath Temple|Konark Sun Temple|Khaja|Golden Beach|Raghurajpur craft village
Amritsar|Punjab|Heritage Spiritual|Oct – Mar|Golden Temple|Attari border|Amritsari kulcha|Golden Temple sarovar|Partition Museum
Gangtok|Sikkim|Mountains Spiritual|Mar – May|Enchey Monastery|Tsomgo Lake|Momos|Tashi View Point|MG Marg
Chennai|Tamil Nadu|Cities Beaches|Nov – Feb|Kapaleeshwarar Temple|Mahabalipuram|Idli and sambar|Marina Lighthouse|Besant Nagar Beach
Hyderabad|Telangana|Heritage Cities|Oct – Feb|Charminar|Golconda Fort|Hyderabadi biryani|Hussain Sagar|Laad Bazaar
Agartala|Tripura|Heritage Cities|Oct – Mar|Ujjayanta Palace|Neermahal|Chakhwi|Rudrasagar Lake|Heritage Park
Kolkata|West Bengal|Heritage Cities|Oct – Feb|Victoria Memorial|Belur Math|Kathi roll|Prinsep Ghat|College Street
Sri Vijaya Puram|Andaman and Nicobar Islands|Beaches Nature|Nov – Apr|Cellular Jail|Ross Island|Grilled reef fish|Chidiya Tapu|Corbyn’s Cove Beach
Chandigarh|Chandigarh|Cities Nature|Oct – Mar|Rock Garden|Pinjore Gardens|Chole bhature|Sukhna Lake|Rose Garden
Diu|Dadra and Nagar Haveli and Daman and Diu|Beaches Heritage|Nov – Feb|Diu Fort|Ghoghla Beach|Fish curry|Chakratirth Beach|Naida Caves
New Delhi|Delhi|Cities Heritage|Oct – Mar|India Gate|Qutub Minar|Chaat|Safdarjung Tomb gardens|Humayun’s Tomb
Srinagar|Jammu and Kashmir|Mountains Nature|Apr – Oct|Dal Lake|Gulmarg|Rogan josh|Pari Mahal|Shikara ride
Leh|Ladakh|Mountains Heritage|Jun – Sep|Leh Palace|Thiksey Monastery|Skyu|Shanti Stupa|Leh old town walk
Kavaratti|Lakshadweep|Beaches Nature|Oct – Mar|Marine Aquarium|Agatti Island|Tuna curry|Kavaratti Lagoon|Glass bottom boat ride
Puducherry|Puducherry|Beaches Cities|Nov – Feb|White Town|Auroville|Prawn curry|Promenade Beach|Botanical Garden
Darjeeling|West Bengal|Mountains Nature|Mar – May|Batasia Loop|Ghum Monastery|Thukpa|Tiger Hill|Happy Valley Tea Estate
Shimla|Himachal Pradesh|Mountains Heritage|Mar – Jun|The Ridge|Kufri|Chana madra|Jakhu Hill|Walk to Chadwick Falls`
    .split("\n")
    .map((line) => {
      const [name, state, tags, season, ...a] = line.split("|");
      return [name, state, tags, season, a.join("|")];
    });

export const extras = {
  Jaisalmer: [
    ["Visit", "Bada Bagh"],
    ["Nearby", "Desert National Park"],
  ],
  Mussoorie: [
    [
      "Treks",
      "George Everest Peak",
      "Walk uphill through forest for a wide view over the Doon Valley.",
    ],
    [
      "Views",
      "Gun Hill",
      "Look across the rooftops and surrounding ridges from above Mall Road.",
    ],
    [
      "Nearby",
      "Landour",
      "Follow the wooded lanes from Char Dukan towards the churches and bakeries.",
    ],
    [
      "Visit",
      "Company Garden",
      "A landscaped garden with flowers and a small boating lake.",
    ],
    [
      "Treks",
      "Cloud’s End forest walk",
      "A quieter woodland outing near the western edge of town.",
    ],
    [
      "Views",
      "Dalai Hills",
      "Look for prayer flags above Happy Valley and a broad mountain backdrop.",
    ],
    ["Food", "Landour Bakehouse", "Stop for cakes and tea in Landour."],
    [
      "Nearby",
      "Bhatta Falls",
      "A waterfall detour on the road towards Dehradun.",
    ],
    [
      "Visit",
      "Mussoorie Heritage Centre",
      "Explore old photographs and stories of the hill station.",
    ],
    [
      "Nearby",
      "Dhanaulti Eco Park",
      "Plan a separate outing among tall deodars on the road to Chamba.",
    ],
    [
      "Treks",
      "Surkanda Devi Temple trek",
      "A hilltop temple walk starting near Kaddukhal, beyond Dhanaulti.",
    ],
    ["Food", "Aloo ke gutke", "Garhwali potatoes tossed with spices."],
    [
      "Visit",
      "Happy Valley",
      "Explore the Tibetan settlement and Shedup Choepelling Temple.",
    ],
  ],
  Manali: [
    ["Treks", "Jogini Falls trek"],
    ["Treks", "Lamadugh trek"],
    ["Views", "Gulaba"],
  ],
  Rishikesh: [
    ["Treks", "Neer Garh waterfall trail"],
    ["Views", "Kunjapuri Temple"],
  ],
  Munnar: [
    ["Treks", "Meesapulimala trek"],
    ["Nearby", "Mattupetty Dam"],
  ],
  Jaipur: [
    ["Treks", "Hathni Kund trek"],
    ["Visit", "City Palace"],
  ],
  Goa: [
    ["Treks", "Dudhsagar Falls trek"],
    ["Views", "Cabo de Rama Fort"],
  ],
  Shimla: [["Treks", "Jakhu Temple trail"]],
  Darjeeling: [["Treks", "Tonglu trek"]],
};
export const notes = [
  "Browse shops and cafés between Library Chowk and Picture Palace.",
  "A popular cascade about 15 km from Mussoorie on the Yamunotri road.",
  "Try this thick leafy green curry with steamed rice.",
  "Head up to Landour for distant Himalayan peaks on a clear day.",
  "Follow the ridge for an evening stroll with valley views.",
];
