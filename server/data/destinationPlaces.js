const places = {
  goa: {
    cuisine: 'Goan seafood and Portuguese-influenced cuisine',
    sights: [
      ['Basilica of Bom Jesus', 'See the UNESCO-listed baroque basilica and its richly decorated interior.'],
      ['Fort Aguada', 'Walk the old laterite fort walls for views over the Arabian Sea.'],
      ['Fontainhas, Panaji', 'Wander the Latin Quarter’s colourful lanes and Portuguese-era balconies.'],
      ['Chapora Fort', 'Climb to the hilltop ruins for a wide view over the coast.'],
      ['Anjuna Flea Market', 'Browse local crafts and market stalls; check which day it operates.'],
      ['Palolem Beach', 'Spend time along the palm-fringed crescent beach in South Goa.']
    ],
    indoor: [['Goa State Museum', 'Explore exhibits on Goa’s art, history and cultural heritage.'], ['Museum of Christian Art', 'View religious art and craftsmanship in Old Goa.']],
    food: [['Vinayak Family Restaurant', 'Try a Goan fish thali and local seafood.'], ['Ritz Classic, Panaji', 'Order a seafood thali at this well-known Panaji restaurant.'], ['Gunpowder, Assagao', 'Explore regional South Indian and Goan flavours in a leafy setting.'], ["Martin's Corner", 'Choose Goan seafood and grilled specialities in Betalbatim.']]
  },
  manali: {
    cuisine: 'Himachali dishes and mountain café fare',
    sights: [
      ['Hidimba Devi Temple', 'Visit the cedar-forest shrine known for its distinctive timber architecture.'],
      ['Manu Temple, Old Manali', 'Walk up through Old Manali to this riverside temple.'],
      ['Solang Valley', 'Take in the mountain scenery; adventure activities are seasonal and weather-dependent.'],
      ['Vashisht Temple and hot springs', 'See the village temples and traditional bathing springs.'],
      ['Jogini Waterfall trail', 'Hike from Vashisht through pine forest to the waterfall.'],
      ['Old Manali', 'Explore the village lanes, wooden homes and riverside paths.']
    ],
    indoor: [['Museum of Himachal Culture & Folk Art', 'See regional craft, architecture and folk-culture exhibits.'], ['Nicholas Roerich Art Gallery', 'Browse paintings and the former home of the Russian artist in Naggar.']],
    food: [['Café 1947', 'Try wood-fired pizza or pasta by the Beas River.'], ["Johnson's Café", 'Look for trout dishes and Himachali ingredients.'], ['Chopsticks, Manali', 'Choose Tibetan and Asian dishes near Mall Road.'], ["Dylan's Toasted & Roasted", 'Stop for coffee and freshly baked treats in Old Manali.']]
  },
  jaipur: {
    cuisine: 'Rajasthani thali, dal baati churma and pyaaz kachori',
    sights: [
      ['Amber Fort', 'Explore the hilltop fort’s courtyards, halls and mirrored Sheesh Mahal.'],
      ['Hawa Mahal', 'See Jaipur’s honeycomb façade and visit the museum inside.'],
      ['City Palace, Jaipur', 'Tour the royal courtyards, galleries and palace museums.'],
      ['Jantar Mantar, Jaipur', 'View the monumental astronomical instruments at this UNESCO site.'],
      ['Nahargarh Fort', 'Visit the hilltop fort for views across the Pink City.'],
      ['Albert Hall Museum', 'Browse the art, arms and decorative-arts collections in the historic museum.']
    ],
    indoor: [['Albert Hall Museum', 'Browse the art, arms and decorative-arts collections in the historic museum.'], ['Anokhi Museum of Hand Printing', 'Learn about block-printing traditions and see textile exhibits near Amber.']],
    food: [['Laxmi Misthan Bhandar (LMB)', 'Try Rajasthani thali and traditional sweets in the old city.'], ['Rawat Mishthan Bhandar', 'Order Jaipur’s famous pyaaz kachori.'], ['Lassiwala, MI Road', 'Take a break for the classic clay-cup lassi.'], ['Chokhi Dhani', 'Sample Rajasthani dishes in a village-themed dining experience.']]
  },
  kerala: {
    cuisine: 'Kerala sadya, appam, stew and Malabar seafood',
    sights: [
      ['Alappuzha backwaters', 'Take a locally operated boat through Kerala’s canals and lagoons.'],
      ['Fort Kochi', 'Walk the heritage district, waterfront and colonial-era streets.'],
      ['Munnar tea gardens', 'See the highland tea estates and mountain viewpoints.'],
      ['Eravikulam National Park', 'Explore the montane grasslands; check seasonal park access before visiting.'],
      ['Mattancherry Palace', 'Visit the palace museum and its Kerala murals.'],
      ['Kovalam Lighthouse Beach', 'Climb the lighthouse when open and enjoy the coastal views.']
    ],
    indoor: [['Mattancherry Palace', 'View the palace’s murals and exhibits on Kerala’s royal history.'], ['Kerala Folklore Museum, Kochi', 'Explore traditional architecture, masks and folk-art collections.']],
    food: [['Kashi Art Café, Fort Kochi', 'Stop for café fare and cake in a courtyard setting.'], ['Kayees Rahmathulla Café, Kochi', 'Try the well-known biryani at this long-running local restaurant.'], ['Paragon Restaurant, Kozhikode', 'Choose Malabar biryani or seafood specialities.'], ['Grand Pavilion, Kochi', 'Sample Kerala dishes and regional seafood.']]
  },
  munnar: {
    cuisine: 'Kerala meals, appam and stew, tea and local spices',
    sights: [
      ['Eravikulam National Park', 'Explore the high-altitude grasslands and check seasonal access restrictions before visiting.'],
      ['Tea Museum, Munnar', 'Learn about the region’s tea-growing history and processing.'],
      ['Mattupetty Dam', 'Visit the reservoir and surrounding hills; boating is subject to local operation.'],
      ['Top Station', 'Take in the Western Ghats views; check road and weather conditions.'],
      ['Attukad Waterfalls', 'Walk to the falls through the plantation landscape, using care on wet paths.'],
      ['Kundala Lake', 'See the mountain lake and nearby tea estates.']
    ],
    indoor: [['Tea Museum, Munnar', 'Explore tea-making equipment and the history of the local estates.'], ['Carmelagiri Elephant Park', 'Check current animal-welfare standards and visitor operations before planning a visit.']],
    food: [['Rapsy Restaurant', 'Try Kerala meals and local favourites in central Munnar.'], ['Saravana Bhavan, Munnar', 'Choose South Indian vegetarian dishes.'], ['Hotel Sri Nivas', 'Sample a local vegetarian meal near the town centre.'], ['Tea Tales Café', 'Stop for tea, coffee and café dishes after a day outdoors.']]
  },
  varanasi: {
    cuisine: 'Banarasi chaat, kachori-sabzi and local sweets',
    sights: [
      ['Dashashwamedh Ghat', 'Walk the main riverfront ghat and see the evening Ganga Aarti from a respectful distance.'],
      ['Kashi Vishwanath Temple', 'Visit the major Shiva temple; review current entry and security guidance first.'],
      ['Sarnath', 'Explore the Buddhist archaeological site, Dhamek Stupa and museum.'],
      ['Assi Ghat', 'Spend time at the southern end of the ghats and watch life along the river.'],
      ['Ramnagar Fort', 'Visit the riverside fort and its museum across the Ganges.'],
      ['Manikarnika Ghat', 'Learn about the ghat’s cultural significance respectfully from public areas.']
    ],
    indoor: [['Sarnath Archaeological Museum', 'See Buddhist sculptures and artefacts from the Sarnath site.'], ['Bharat Kala Bhavan Museum', 'Browse art, textiles and historic collections at Banaras Hindu University.']],
    food: [['Kashi Chaat Bhandar', 'Try local tamatar chaat and other Banarasi snacks.'], ['Blue Lassi Shop', 'Choose a lassi from the many fruit and flavour options.'], ['Baati Chokha Restaurant', 'Sample the regional baati-chokha meal.'], ['Deena Chaat Bhandar', 'Stop for kachori and Banarasi street-food favourites.']]
  },
  rishikesh: {
    cuisine: 'North Indian vegetarian food and Garhwali specialities',
    sights: [
      ['Beatles Ashram (Chaurasi Kutia)', 'Explore the former ashram’s meditation domes and murals.'],
      ['Triveni Ghat', 'Visit the riverfront ghat, especially around the evening ceremony.'],
      ['Laxman Jhula area', 'Walk the riverside neighbourhood and check locally for current bridge access.'],
      ['Neer Garh Waterfall', 'Follow the forest trail to the waterfall; use caution during monsoon.'],
      ['Parmarth Niketan', 'Visit the riverside ashram and attend public events when available.'],
      ['Ram Jhula', 'Explore the suspension bridge area and nearby riverside temples.']
    ],
    indoor: [['Parmarth Niketan', 'Join a yoga or meditation session and learn about the ashram’s programmes.'], ['Swarg Ashram bookshops and cafés', 'Explore the riverside lanes and covered shops during rainy weather.']],
    food: [['Chotiwala Restaurant', 'Try North Indian vegetarian thali near the river.'], ['Little Buddha Café', 'Choose a riverside table for café dishes and a view of the Ganges.'], ['Bistro Nirvana', 'Sample vegetarian dishes in a garden setting.'], ['The 60’s Café', 'Enjoy a relaxed meal overlooking the river.']]
  },
  udaipur: {
    cuisine: 'Rajasthani thali, laal maas and lake-side dining',
    sights: [
      ['City Palace, Udaipur', 'Tour the palace courtyards, balconies and galleries above Lake Pichola.'],
      ['Lake Pichola', 'Take a boat ride when services are operating and see the palaces from the water.'],
      ['Jagdish Temple', 'See the detailed stone carvings at this central Hindu temple.'],
      ['Saheliyon-ki-Bari', 'Walk the historic garden with fountains and marble features.'],
      ['Sajjangarh Monsoon Palace', 'Visit the hilltop palace for sunset and views over the lakes.'],
      ['Bagore Ki Haveli', 'Explore the restored haveli museum near Gangaur Ghat.']
    ],
    indoor: [['Bagore Ki Haveli Museum', 'Explore the rooms, costumes and arts of the historic haveli.'], ['City Palace Museum', 'Browse royal collections and interiors at the palace.']],
    food: [['Ambrai Restaurant', 'Enjoy Mewari dishes with views across Lake Pichola.'], ['Natraj Dining Hall', 'Try a traditional Rajasthani thali.'], ["Jheel's Ginger Coffee Bar", 'Stop for café fare beside the lake.'], ['Khamma Ghani Restaurant', 'Choose regional dishes in a traditional setting.']]
  },
  bali: {
    cuisine: 'Balinese nasi campur, satay lilit and babi guling',
    sights: [
      ['Uluwatu Temple', 'Visit the clifftop sea temple; observe local dress guidance and keep distance from monkeys.'],
      ['Tanah Lot Temple', 'See the sea temple at the coast; access around the rocks depends on tide.'],
      ['Tegallalang Rice Terraces', 'Walk the subak-irrigated terraces and support local land access rules.'],
      ['Tirta Empul Temple', 'See the water temple and follow its visitor and bathing customs.'],
      ['Sacred Monkey Forest Sanctuary, Ubud', 'Walk the forest paths and temple grounds while keeping food secured.'],
      ['Ubud Art Market', 'Browse crafts and textiles in central Ubud.']
    ],
    indoor: [['Agung Rai Museum of Art (ARMA)', 'Explore Balinese and Indonesian art in Ubud.'], ['Bali Museum, Denpasar', 'See exhibits on Balinese history, art and culture.']],
    food: [['Warung Mak Beng, Sanur', 'Try the well-known fish soup and fried-fish set.'], ['Nasi Ayam Kedewatan Ibu Mangku', 'Sample Balinese chicken rice in Ubud.'], ['Babi Guling Pak Malen, Seminyak', 'Order the Balinese roast-pork rice plate.'], ['Warung Babi Guling Ibu Oka, Ubud', 'Try the traditional babi guling set meal.']]
  },
  dubai: {
    cuisine: 'Emirati dishes, Levantine mezze and Persian kebabs',
    sights: [
      ['Burj Khalifa', 'See the downtown landmark; reserve observation-deck entry ahead for a timed visit.'],
      ['Al Fahidi Historical Neighbourhood', 'Walk the restored lanes, wind towers and courtyard houses.'],
      ['Dubai Creek and Al Seef', 'Explore the historic creekside district and take an abra across the water.'],
      ['Dubai Frame', 'Visit the landmark’s galleries and city-view walkway.'],
      ['Museum of the Future', 'See the interactive exhibitions; timed tickets are recommended.'],
      ['Jumeirah Mosque', 'Join a guided visit to learn about the mosque and local culture.']
    ],
    indoor: [['Museum of the Future', 'Explore the interactive exhibitions; book timed tickets in advance.'], ['Dubai Museum at Al Fahidi Fort', 'Learn about Dubai’s history in the historic fort.']],
    food: [['Al Ustad Special Kabab', 'Try Persian-style kebabs at this long-running Bur Dubai restaurant.'], ['Ravi Restaurant, Satwa', 'Choose Pakistani curries and grilled dishes.'], ['Arabian Tea House, Al Fahidi', 'Sample Emirati breakfast and local dishes in a courtyard.'], ['Bu Qtair, Umm Suqeim', 'Try the seafood; check opening hours before heading over.']]
  },
  paris: {
    cuisine: 'French bistro classics, pastries and market produce',
    sights: [
      ['Eiffel Tower', 'Visit the tower and Champ de Mars; book timed access for the upper levels.'],
      ['Louvre Museum', 'Plan a focused visit to the collection and reserve a timed entry.'],
      ['Notre-Dame Cathedral', 'See the cathedral and Île de la Cité; check current visitor access.'],
      ['Montmartre and Sacré-Cœur', 'Walk the hilltop neighbourhood and basilica viewpoints.'],
      ["Musée d’Orsay", 'Explore the Impressionist collection inside the former railway station.'],
      ['Sainte-Chapelle', 'See the medieval stained glass on Île de la Cité.']
    ],
    indoor: [['Louvre Museum', 'Choose a few galleries in advance and reserve timed entry.'], ["Musée d’Orsay", 'Browse Impressionist works in the former Gare d’Orsay.'], ['Musée de l’Orangerie', 'See Monet’s Water Lilies and the modern-art collection.']],
    food: [['Bouillon Chartier, Grands Boulevards', 'Try classic French brasserie dishes in a Belle Époque dining room.'], ["L’As du Fallafel, Le Marais", 'Order the popular falafel pita; expect a queue at busy times.'], ['Café de Flore, Saint-Germain-des-Prés', 'Take a classic café stop in the historic Saint-Germain quarter.'], ['Du Pain et des Idées', 'Pick up traditional pastries and breads; check its weekly opening days.']]
  },
  tokyo: {
    cuisine: 'Sushi, ramen, tempura and Tokyo neighbourhood dining',
    sights: [
      ['Sensō-ji Temple, Asakusa', 'Visit Tokyo’s oldest temple and walk through Nakamise shopping street.'],
      ['Meiji Jingū', 'Walk the forest approach to the shrine near Harajuku.'],
      ['Shibuya Crossing', 'See the famous crossing from street level or a nearby public viewpoint.'],
      ['Shinjuku Gyoen National Garden', 'Explore the landscaped gardens; check seasonal opening hours.'],
      ['Tsukiji Outer Market', 'Browse seafood stalls and food shops in the market lanes.'],
      ['Tokyo National Museum', 'See Japanese art and historical objects in Ueno Park.']
    ],
    indoor: [['Tokyo National Museum', 'Explore Japanese art and history in the Ueno Park galleries.'], ['teamLab Planets TOKYO', 'Walk through the immersive digital-art installations; reserve entry.'], ['Edo-Tokyo Museum', 'Explore the city’s history; verify current reopening status before visiting.']],
    food: [['Tsukiji Outer Market', 'Choose sushi or tamagoyaki from the market’s specialist stalls.'], ['Ichiran Shibuya', 'Try tonkotsu ramen at the Shibuya branch.'], ['Asakusa Imahan', 'Order sukiyaki or shabu-shabu near Asakusa.'], ['Uobei Shibuya Dogenzaka', 'Try the quick-service sushi ordering experience.']]
  },
  maldives: {
    cuisine: 'Maldivian mas huni, garudhiya and fresh reef fish',
    sights: [
      ['Malé Friday Mosque', 'See the coral-stone mosque from outside and respect visitor access rules.'],
      ['Malé Fish Market', 'Observe the daily fish trade beside the harbour.'],
      ['Sultan Park and National Museum', 'Walk the central garden and visit the museum during opening hours.'],
      ['Hulhumalé Beach', 'Spend time at the public beach and follow local swimwear guidance.'],
      ['Malé waterfront', 'Explore the harbourfront and nearby public squares.']
    ],
    indoor: [['National Museum of the Maldives', 'Browse objects from the islands’ royal and cultural history.'], ['Maldives Islamic Centre', 'See the central mosque complex respectfully; confirm visitor access.']],
    food: [['Seagull Café House, Malé', 'Try Maldivian curry and seafood in a garden café.'], ['The SeaHouse Maldives', 'Choose seafood and views over the harbour.'], ['Salt Café & Restaurant', 'Sample local and international dishes in central Malé.'], ['Symphony Restaurant, Malé', 'Explore Maldivian and South Asian menu favourites.']]
  },
  singapore: {
    cuisine: 'Hainanese chicken rice, laksa, satay and hawker-centre dishes',
    sights: [
      ['Gardens by the Bay', 'Explore the outdoor gardens and conservatories; reserve conservatory tickets.'],
      ['Marina Bay waterfront', 'Walk the bay promenade past the city skyline.'],
      ['Merlion Park', 'See the waterfront landmark and views across Marina Bay.'],
      ['Chinatown Heritage Centre', 'Learn about early migrant life in the restored shophouses.'],
      ['National Gallery Singapore', 'Browse Southeast Asian art in the former civic buildings.'],
      ['Singapore Botanic Gardens', 'Walk the UNESCO-listed gardens and National Orchid Garden.']
    ],
    indoor: [['National Gallery Singapore', 'Explore Southeast Asian art in the former City Hall and Supreme Court.'], ['National Museum of Singapore', 'See exhibitions on the island’s history and culture.']],
    food: [['Tian Tian Hainanese Chicken Rice, Maxwell Food Centre', 'Try the signature chicken rice at the hawker centre.'], ['Lau Pa Sat', 'Browse the food stalls and try satay in the evening.'], ['Jumbo Seafood, Riverside Point', 'Order chilli crab or other Singapore seafood favourites.'], ['328 Katong Laksa', 'Try the well-known Katong-style laksa.']]
  },
  bangkok: {
    cuisine: 'Pad Thai, boat noodles, som tam and Thai street food',
    sights: [
      ['The Grand Palace', 'Visit the palace complex and Temple of the Emerald Buddha; observe the dress code.'],
      ['Wat Arun', 'See the riverside temple and its decorated central prang.'],
      ['Wat Pho', 'Explore the temple grounds and Reclining Buddha.'],
      ['Yaowarat Road, Chinatown', 'Walk the street-food district and historic shopfronts.'],
      ['Chatuchak Weekend Market', 'Browse the market when it is open, mainly on weekends.'],
      ['Jim Thompson House Museum', 'Tour the traditional teak houses and Asian-art collection.']
    ],
    indoor: [['Jim Thompson House Museum', 'Explore the traditional teak house and Southeast Asian art collection.'], ['Museum Siam', 'Visit the interactive museum on Thai identity and history.']],
    food: [['Thipsamai Pad Thai', 'Try the signature pad Thai; queues can be long at peak times.'], ['Jay Fai', 'Visit the famous street-food restaurant; check current hours and booking rules.'], ['Somboon Seafood, Surawong', 'Order curry-fried crab and other seafood dishes.'], ['Or Tor Kor Market', 'Browse prepared Thai dishes and seasonal fruit at the market.']]
  },
  kyoto: {
    cuisine: 'Kyoto kaiseki, tofu, matcha sweets and obanzai',
    sights: [
      ['Fushimi Inari Taisha', 'Walk through the thousands of vermilion torii gates; the full hillside route takes several hours.'],
      ['Kiyomizu-dera', 'Explore the hillside temple and its wooden stage overlooking Kyoto.'],
      ['Kinkaku-ji (Golden Pavilion)', 'See the gold-leaf pavilion reflected in its garden pond.'],
      ['Arashiyama Bamboo Grove', 'Walk the bamboo paths early to avoid the busiest crowds.'],
      ['Nishiki Market', 'Browse Kyoto ingredients, pickles and snack stalls; follow vendor rules for eating.'],
      ['Gion and Hanamikoji Street', 'Walk the traditional district respectfully and do not photograph private residents.']
    ],
    indoor: [['Kyoto National Museum', 'Explore Japanese art and history collections; check the current exhibition schedule.'], ['Kyoto International Manga Museum', 'Browse the manga collection in a former school building.']],
    food: [['Nishiki Market', 'Try Kyoto pickles, tofu dishes and seasonal snacks from market vendors.'], ['Gion Kappa', 'Look for Kyoto-style small plates and seasonal ingredients.'], ['Honke Owariya', 'Try soba at this long-running Kyoto noodle restaurant.'], ['Izuju', 'Sample Kyoto-style saba sushi near Yasaka Shrine.']]
  },
  rome: {
    cuisine: 'Roman pasta, supplì, pizza al taglio and gelato',
    sights: [
      ['Colosseum', 'Tour the amphitheatre and reserve timed entry; the Roman Forum ticket is often combined.'],
      ['Roman Forum and Palatine Hill', 'Walk the archaeological centre of ancient Rome with water and sun protection.'],
      ['Pantheon', 'Visit the ancient temple and check current entry arrangements.'],
      ['Trevi Fountain', 'See the fountain early or later in the evening to avoid peak crowds.'],
      ['Vatican Museums and Sistine Chapel', 'Reserve a timed visit and allow several hours for the galleries.'],
      ['Piazza Navona', 'Explore the Baroque piazza and Bernini’s Fountain of the Four Rivers.']
    ],
    indoor: [['Borghese Gallery', 'See the sculpture and painting collection; timed reservations are essential.'], ['Capitoline Museums', 'Explore Roman sculpture and city history on Capitoline Hill.']],
    food: [['Da Enzo al 29', 'Try Roman classics in Trastevere; queues are common and opening days can vary.'], ['Roscioli Salumeria con Cucina', 'Order Roman pasta and cured meats; reservations are recommended.'], ['Pizzarium Bonci', 'Choose pizza al taglio by the slice.'], ['Forno Campo de’ Fiori', 'Pick up Roman pizza bianca and baked goods near the market square.']]
  },
  amsterdam: {
    cuisine: 'Dutch pancakes, herring, Indonesian rijsttafel and stroopwafels',
    sights: [
      ['Rijksmuseum', 'Explore Dutch art and history, including Rembrandt’s Night Watch.'],
      ['Anne Frank House', 'Visit the preserved hiding place; reserve tickets well in advance.'],
      ['Van Gogh Museum', 'Follow the artist’s work through the permanent collection; book a timed entry.'],
      ['Canal Ring', 'Walk the UNESCO-listed canals and bridges or take a licensed canal cruise.'],
      ['Vondelpark', 'Take a break among the lawns and paths in the city’s best-known park.'],
      ['Jordaan', 'Explore the independent shops, canals and small courtyards of the historic neighbourhood.']
    ],
    indoor: [['Rijksmuseum', 'Spend time with the Dutch Masters and decorative arts collection.'], ['Van Gogh Museum', 'View the artist’s paintings and letters; timed tickets are advised.']],
    food: [['Foodhallen', 'Choose from local food stalls in a restored tram depot.'], ['Café de Klos', 'Try the grilled ribs and hearty Dutch-style dishes.'], ['Winkel 43', 'Stop for Dutch apple pie in the Jordaan.'], ['Moeders', 'Sample home-style Dutch dishes in a relaxed dining room.']]
  },
  'cape town': {
    cuisine: 'Cape Malay curries, braai, seafood and South African wine',
    sights: [
      ['Table Mountain', 'Take the cableway or hike only when conditions are safe; check weather and operating status.'],
      ['Robben Island Museum', 'Take the ferry tour and book tickets in advance.'],
      ['Kirstenbosch National Botanical Garden', 'Walk the indigenous gardens and canopy walkway on the eastern slopes.'],
      ['Bo-Kaap', 'Explore the historic neighbourhood and its Cape Malay heritage respectfully.'],
      ['Cape Point', 'Visit the nature reserve and coastal viewpoints; allow time for the drive.'],
      ['V&A Waterfront', 'Walk the working harbour district and browse its shops and museums.']
    ],
    indoor: [['Zeitz Museum of Contemporary Art Africa', 'Explore contemporary African art in the converted grain silo.'], ['District Six Museum', 'Learn about the forced removals and history of District Six.']],
    food: [['Bo-Kaap Kombuis', 'Try Cape Malay dishes such as bobotie and curry.'], ['Kalky’s, Kalk Bay', 'Order fish and chips at the harbour-side seafood counter.'], ['Mzansi Restaurant', 'Sample home-style South African food and local music.'], ['The Test Kitchen Fledgelings', 'Look for a seasonal tasting menu and book ahead.']]
  },
  reykjavik: {
    cuisine: 'Icelandic lamb, seafood, skyr and rye bread',
    sights: [
      ['Hallgrímskirkja', 'Visit the church and, when open, take the lift for city and mountain views.'],
      ['Harpa Concert Hall', 'Explore the glass façade and check for concerts or public events.'],
      ['Sun Voyager', 'See the waterfront sculpture along the walking path by the bay.'],
      ['Perlan', 'Visit the nature exhibitions and indoor ice cave; the observation deck has city views.'],
      ['Old Harbour', 'Walk the harbourfront and look for local boat excursions.'],
      ['Laugavegur', 'Explore the central shopping street, cafés and colourful side streets.']
    ],
    indoor: [['National Museum of Iceland', 'Follow Iceland’s history from settlement to the modern era.'], ['Perlan', 'Explore the interactive glaciers and northern-lights exhibitions indoors.']],
    food: [['Bæjarins Beztu Pylsur', 'Try the well-known Icelandic hot dog with its classic toppings.'], ['Café Loki', 'Sample Icelandic dishes near Hallgrímskirkja.'], ['Sægreifinn (The Sea Baron)', 'Try the lobster soup and seafood by the old harbour.'], ['Hlemmur Mathöll', 'Choose from several food counters in the renovated bus terminal.']]
  },
  queenstown: {
    cuisine: 'New Zealand lamb, local produce, seafood and Central Otago wine',
    sights: [
      ['Queenstown Gardens', 'Walk the lakeside gardens and sculpture trail.'],
      ['Skyline Queenstown', 'Ride the gondola for views over Lake Wakatipu and the Remarkables.'],
      ['Lake Wakatipu waterfront', 'Follow the town-centre lakeside path and enjoy the mountain scenery.'],
      ['Arrowtown Historic Chinese Settlement', 'Explore the preserved settlement and gold-rush history.'],
      ['Glenorchy waterfront', 'Take the scenic drive to Glenorchy and walk the lagoon boardwalk.'],
      ['Kiwi Park', 'Learn about native wildlife and conservation in the central wildlife park.']
    ],
    indoor: [['Toi o Tahuna Art Gallery', 'Browse contemporary New Zealand art in the town centre.'], ['Lakes District Museum, Arrowtown', 'Explore the region’s gold-mining and settlement history.']],
    food: [['Fergburger', 'Try the popular made-to-order burger shop; expect a queue at peak times.'], ['Fergbaker', 'Pick up pies and pastries in central Queenstown.'], ['The Cow', 'Choose pizza or pasta in the long-running stone cottage restaurant.'], ['Botswana Butchery', 'Book ahead for New Zealand produce and lakeside dining.']]
  },
  london: {
    cuisine: 'British pub classics, South Asian food, pies and afternoon tea',
    sights: [
      ['Tower of London', 'Explore the fortress and Crown Jewels; book entry ahead for busy dates.'],
      ['British Museum', 'See the major collections and plan a few galleries for your visit.'],
      ['Westminster Abbey', 'Tour the historic church; check service times and visitor access.'],
      ['National Gallery, Trafalgar Square', 'Browse European paintings in the central collection.'],
      ['Borough Market', 'Explore the food market and its local produce and street-food stalls.'],
      ['St Paul’s Cathedral', 'Visit the cathedral and climb to the galleries when open.']
    ],
    indoor: [['British Museum', 'Explore the galleries covering world history and archaeology.'], ['Tate Modern', 'Browse modern and contemporary art in the former power station.']],
    food: [['Dishoom, Covent Garden', 'Try the Bombay-inspired café menu; queues are common at peak times.'], ['Rules, Covent Garden', 'Sample traditional British dishes at the historic restaurant.'], ['Borough Market', 'Choose lunch from the market’s many independent food stalls.'], ['The Harp, Covent Garden', 'Stop for a classic pub meal and a local ale.']]
  },
  'new york': {
    cuisine: 'New York pizza, bagels, deli sandwiches and diverse neighbourhood food',
    sights: [
      ['Central Park', 'Walk the park’s paths and landmarks; choose a route to fit your time.'],
      ['Metropolitan Museum of Art', 'Plan a few galleries in advance for this extensive collection.'],
      ['Statue of Liberty and Ellis Island', 'Book the official ferry and allow time for security and museum visits.'],
      ['Brooklyn Bridge', 'Walk the bridge on its pedestrian path and continue into Brooklyn.'],
      ['9/11 Memorial & Museum', 'Visit the memorial and reserve museum entry for a timed visit.'],
      ['Grand Central Terminal', 'See the main concourse, celestial ceiling and public food hall.']
    ],
    indoor: [['Metropolitan Museum of Art', 'Explore a small selection of galleries in the encyclopedic collection.'], ['American Museum of Natural History', 'Visit the natural-science halls and check special-exhibition times.']],
    food: [['Katz’s Delicatessen', 'Order a pastrami sandwich at the historic Lower East Side deli.'], ["Di Fara Pizza", 'Try a classic New York-style slice in Brooklyn.'], ['Russ & Daughters Café', 'Choose smoked fish and bagels on the Lower East Side.'], ['Xi’an Famous Foods', 'Try hand-pulled noodles and Xi’an-style dishes.']]
  },
  switzerland: {
    cuisine: 'Swiss rösti, cheese fondue, chocolate and regional specialities',
    sights: [
      ['Jungfraujoch', 'Take the mountain railway for high-alpine views; reserve tickets and check weather.'],
      ['Lauterbrunnen Valley', 'Walk the valley floor and view its waterfalls and village scenery.'],
      ['Matterhorn viewpoint, Zermatt', 'See the Matterhorn from village viewpoints or a mountain railway, conditions permitting.'],
      ['Chapel Bridge, Lucerne', 'Walk the covered wooden bridge and explore the old town.'],
      ['Lake Geneva waterfront', 'Explore the lakeside promenade and public gardens.'],
      ['Bern Old City', 'Walk the UNESCO-listed arcades, fountains and medieval streets.']
    ],
    indoor: [['Swiss Museum of Transport, Lucerne', 'Explore transport, aviation and communications exhibits.'], ['Kunsthaus Zürich', 'Browse Swiss and international art collections.']],
    food: [['Zeughauskeller, Zürich', 'Try Swiss classics in the historic armoury restaurant.'], ['Hiltl, Zürich', 'Sample vegetarian dishes at the long-running restaurant.'], ['Swiss Chuchi, Zürich', 'Order fondue or rösti in the old town.'], ['Restaurant Fritschi, Lucerne', 'Try Swiss dishes beside the Chapel Bridge area.']]
  }
};

function normalizeDestinationName(destination) {
  return String(destination?.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function getCuratedDestinationPlaces(destination) {
  const name = normalizeDestinationName(destination);
  const match = places[name] || Object.entries(places).find(([key]) => name.startsWith(`${key} `) || name.startsWith(`${key},`))?.[1];
  if (!match) return null;
  const expectedCountries = {
    goa: ['india'], manali: ['india'], jaipur: ['india'], kerala: ['india'], munnar: ['india'], varanasi: ['india'],
    rishikesh: ['india'], udaipur: ['india'], bali: ['indonesia'], dubai: ['united arab emirates'],
    paris: ['france'], tokyo: ['japan'], maldives: ['maldives'], singapore: ['singapore'],
    bangkok: ['thailand'], switzerland: ['switzerland'], kyoto: ['japan'], rome: ['italy'],
    amsterdam: ['the netherlands', 'netherlands'], 'cape town': ['south africa'],
    reykjavik: ['iceland'], queenstown: ['new zealand'], london: ['united kingdom', 'great britain', 'england'],
    'new york': ['united states', 'united states of america']
  }[name];
  if (expectedCountries && !expectedCountries.includes(normalizeDestinationName({ name: destination.country }))) return null;
  return {
    ...match,
    sights: match.sights.map(([name, detail]) => ({ name, detail })),
    indoor: match.indoor.map(([name, detail]) => ({ name, detail })),
    food: match.food.map(([name, detail]) => ({ name, detail }))
  };
}

module.exports = { getCuratedDestinationPlaces };
