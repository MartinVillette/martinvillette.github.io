// the "How it works" part of each project page
export const howItWorks = {
  wine: {
    intro:
      'A Python and GeoPandas script places each vineyard parcel inside its AOC area (each boundary widened by 50 m, with the nearest area within 500 m as a fallback). It then computes area-weighted slope and altitude, and an average orientation, per appellation and per department. The site is built with D3 and Observable Plot: choropleth maps, top-10 rankings, histograms, scatterplots with a regression line and a correlation score, and a wind rose of orientations. Clicking a department selects it in every tab.',
    points: [
      'Orientation averaged on a circle, so 1° and 359° don’t average to 180°',
      'Pearson correlation between yield and slope, altitude or sunshine',
      'Four linked tabs: Production, Characteristics, Impact, Summary',
      'Made for the interactive data visualisation course (MOS 9.1)',
    ],
  },
  pathfinder: {
    intro:
      'A Pygame window shows a grid. You paint walls with the mouse and drag the start and the end, then Enter runs A*: it always expands the open cell with the lowest f = g + h, and the path is traced back from the goal through parent links. In noise mode every cell has a weight, so a step costs more on “expensive” ground and the path bends around it. The weights come from smoothed value noise summed over several octaves and turned into a marble pattern, so the terrain looks continuous instead of random.',
    points: [
      '4-way moves: a step costs 10 on flat ground, weight × 10 on noise terrain',
      'Euclidean heuristic scaled by the cell cost, with Manhattan and squared variants in the code',
      'Turbulence noise: smoothed noise summed from size 64 down to 1, then a sine “marble”',
      'Keys: Enter to solve, R to reset, N and G to switch between noise and grid',
    ],
  },
  wildfire: {
    intro:
      'The map is a grid of land parcels on the French Riviera. Each one is filled from Google Earth Engine (tree cover, elevation, temperature, humidity, wind) and cached in a local SQLite database. A cellular automaton with 8 neighbours moves each cell from unburned to heating, burning, cooling and burned out. A cell gains heat from its burning neighbours and ignites when that heat reaches 1. The spread rate grows with temperature, wind and dry air, then is multiplied by a wind-direction factor, a slope factor and a vegetation factor.',
    points: [
      'Data: Copernicus tree cover, SRTM elevation, NOAA GFS weather, Landsat 8 imagery',
      'Wind factor grows exponentially with wind speed along the direction of spread',
      'Slope factor favours fire running uphill; vegetation factor grows with tree cover',
      'Distances use the haversine formula; NASA FIRMS detections can be overlaid to compare',
    ],
  },
  drone: {
    intro:
      'Paris terrain and buildings modelled in Blender are loaded with Open3D and sampled into a point cloud. A 300 × 300 grid is laid over the city, and each cell takes the height of its tallest building point. A vehicle can only enter cells lower than its altitude: 45 m for the drone, street level for the truck. Dijkstra and A* find the routes, drawn in 3D over the city. For several stops the truck tries every order of the stops and keeps the shortest, while the drone does a round trip to each stop.',
    points: [
      '300 × 300 navigation grid built from the building point cloud',
      'A* with 8 neighbours and a straight-line heuristic',
      'Brute-force travelling salesman for the truck, reversed duplicates removed',
      'Click to place the depot and stops on a 2D map, then compare both routes in 3D',
    ],
  },
  bubulle: {
    intro:
      'A Django site with three parts: English vocabulary lessons, French quotes to learn by heart, and users with groups. You create a lesson by typing word pairs or loading a .txt or .docx file: every “word : translation” line becomes a flashcard. In the quiz you type the answer and it is checked straight away. Each card remembers how often it was asked and answered right, missed cards come back at the end of the round, and the weakest cards always come first. Group admins share lessons with the whole group, or anyone can share one with a private link.',
    points: [
      'Upload a .txt or .docx file and each line becomes a flashcard',
      'Answers accept any of the meanings split by “,” or “/”, with or without the parts in brackets',
      'Per-user counters on every card; the deck is sorted by fewest correct answers',
      'Groups with admins, and lessons shared by a private link',
    ],
  },
  'event-app': {
    intro:
      'A native Android app in Kotlin on Firebase. Each event screen listens live to its node in the Realtime Database: members with their own colour, a chat, the list of things to bring and the expenses. Members claim units of an item by tapping coloured dots, so everyone sees who brings what and what is still missing. Each expense is split between the people concerned, giving a balance per person, and debtors are then matched with creditors to produce a short “who pays whom” list.',
    points: [
      'Firebase Auth, Realtime Database with live listeners, and Storage for pictures',
      'Items track how many units each member brings',
      'Balances: the payer is credited, everyone concerned is debited their share',
      'Push notifications that open the right event, plus friend requests',
    ],
  },
  zombie: {
    intro:
      'Written in C++ on SDL2, with classes for the window, the map, a Human base class shared by the player and the zombies, guns, bullets, light and a pathfinder. The map is 50 × 50 tiles: grass is picked at random, bushes block movement. A zombie that sees you runs A* on the tile grid twice a second and walks along the waypoints. Zombies keep spawning on free tiles, and only the ones near the player are updated. A pulsing light sprite blended over the scene gives the night look.',
    points: [
      'A* with 8 neighbours, diagonal cost √2, on a std::priority_queue',
      'Zombies see 200 px, hit for 10 damage with a one-second cooldown',
      'Sprite-sheet animations, mirrored when facing left',
      'Additive-blend light whose size follows a sine wave',
    ],
  },
  'japanese-app': {
    intro:
      'An Android app in Kotlin with Firebase Auth and Firestore, holding your own lessons and the Minna no Nihongo chapters. A script loaded the textbook vocabulary into Firestore and used an LLM to translate the meanings into French. While you edit a lesson, an LLM guesses the word you are typing from the lesson’s context and suggests its Japanese and its reading. The chat partner gets your vocabulary and must answer only with words you know. Handwriting quizzes send your strokes to Google ML Kit’s Japanese ink recognition.',
    points: [
      'Handwriting drawn on a custom view, recognised by ML Kit Digital Ink',
      'Llama 3 70B on Groq, asked for JSON and retried if the reply doesn’t parse',
      'A chat partner limited to the words you have already learned',
      'Lessons and progress per chapter stored in Firestore',
    ],
  },
  'park-a-paris': {
    intro:
      'An Expo (React Native) app talks to a Django REST API with JWT login. Car parks hold parking spots, and spots hold bookings. When you pick a start and an end time, the server returns only the spots with no overlapping booking, shown as markers on a map. A new booking is held for 30 minutes while you log in and pay. Payment uses a Stripe PaymentIntent created on the server and paid in the app with Stripe’s payment sheet.',
    points: [
      'Two bookings clash when one starts before the other ends, and ends after it starts',
      'Unpaid reservations expire after 30 minutes',
      'JWT authentication, the token kept on the phone',
      'Stripe PaymentIntent on the server, PaymentSheet in the app',
    ],
  },
  'tech-watch': {
    intro:
      'A static website in plain HTML, CSS and JavaScript, with a Three.js particle scene behind every page. On the home page a 3D car is turned into thousands of points, its wheels spin on their own pivots, and it drives along a road of particles as you scroll. Particles move away from the mouse and spring back. The models page shows a neural network with pulses travelling from layer to layer. The text covers small language models running on in-car chips: which models, which chips, and the tricks that make them fit.',
    points: [
      'Car made of points sampled on the model’s surface',
      'Scroll position eased so the car glides',
      'Mouse repulsion with spring and damping',
      'Covers Phi, Llama 3.2, Gemma 3, Ministral, NVIDIA DRIVE Thor and Snapdragon Ride',
    ],
  },
  animenikki: {
    intro:
      'A monorepo with a React 19 web app and browser extensions sharing the same core, data and sync packages. Your library lives in the browser (IndexedDB) and can sync to Supabase: changed rows go up, newer ones come down, and the latest edit wins. The catalogue comes from MyAnimeList through a small Cloudflare Worker that hides the API key and caches answers, with AniList and Kitsu as fallbacks. The extension notices which episode you are watching and finds the matching anime by comparing titles, season and episode count.',
    points: [
      'Recommendations computed on your own device from “fans also liked”, genres, studios and quality',
      'Recent ratings count more, and results are spread across different kinds of anime',
      'Fallback chain between data sources with a circuit breaker',
      'Every API answer validated with zod',
    ],
  },
};
