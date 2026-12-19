// flights: each one tells one side of the story. A stop is one scene with its subtitles and pins: [item id, position 0 to 1 along the stop]. themed:true means stops are topics, not periods, so the year lines show ranges. Every flight ends in the same unwritten void.
export const flights = [
  {
    id: 'story',
    code: 'AF 101',
    title: 'The whole story',
    route: 'Tournefeuille → Luxembourg',
    gate: 'A1',
    chapters: [
      {
        scene: 'tournefeuille',
        title: 'Where it started',
        era: 'Games, then code',
        years: [2017, 2020],
        items: [
          ['first-games', 0.18],
          ['unreal', 0.45],
          ['codingame', 0.74],
        ],
        lines: [
          [0.04, 'I’ve played video games for as long as I can remember: World of Tanks, Minecraft…'],
          [
            0.25,
            'In Grade 10, at fifteen, I opened Unreal Engine to make my own. Its blueprints taught me how games work behind the scenes.',
          ],
          [
            0.53,
            'Then I discovered real programming languages, CodinGame and LeetCode. I taught myself, and fell in love with programming…',
          ],
          [0.8, '…and started dreaming of working at a big tech company one day.'],
        ],
      },
      {
        scene: 'lockdown',
        title: 'Lockdown',
        era: 'The world stopped',
        years: [2020, 2020],
        items: [
          ['lockdown-run', 0.26],
          ['pathfinder', 0.62],
        ],
        lines: [
          [
            0.04,
            'Spring 2020. The end of Grade 12, my last year of high school, and suddenly the world stopped.',
          ],
          [0.27, 'One hour outside a day, within a kilometre of home. So I ran, and did a lot of sport.'],
          [
            0.49,
            'I watched my first anime, but mostly, I coded. With Pathfinder and the A* algorithm, I discovered how complex a project can get.',
          ],
          [0.78, 'When the roads opened again, undergraduate maths and physics were waiting.'],
        ],
      },
      {
        scene: 'bellevue',
        title: 'Preparatory classes',
        era: 'Undergraduate years',
        years: [2020, 2023],
        items: [
          ['wildfire', 0.22],
          ['bubulle', 0.5],
          ['drone', 0.78],
        ],
        lines: [
          [
            0.04,
            'Undergraduate maths and physics at Lycée Bellevue, in Toulouse, from morning to late at night.',
          ],
          [
            0.22,
            'Taylor expansions, Maxwell’s equations, Michelson interferometers, and an oral exam every week.',
          ],
          [
            0.4,
            'After two years, it was finally time for the competitive exams! The results came, and I wasn’t that proud. I knew I could do better…',
          ],
          [0.62, '…so I chose to do the second year again, to aim higher and do my best.'],
          [
            0.77,
            'Along the way, I built a wildfire simulation, delivery drones and Bubulle, for school or just during the summer break.',
          ],
        ],
      },
      {
        scene: 'centrale',
        title: 'Centrale Lyon',
        era: 'General engineering in Écully',
        years: [2023, 2026],
        items: [
          ['cooling-table', 0.14],
          ['event-app', 0.33],
          ['park-a-paris', 0.52],
          ['zombie', 0.7],
          ['eco-rag', 0.88],
        ],
        lines: [
          [0.04, 'With my new results, I chose Centrale Lyon, in the woods of Écully.'],
          [
            0.14,
            'I’ve always been passionate about programming, but I was curious about science in general.',
          ],
          [
            0.27,
            'Fluid mechanics, strength of materials, electronics, signals, maths, physics: a bit of everything.',
          ],
          [
            0.4,
            'For my first internship, I spent a month on the shop floor of SFAAT, a small company, building a battery-cooling table with the technicians.',
          ],
          [
            0.58,
            'During those years, I was also contacted to build a freelance app for a parking project in Paris, all the way to production.',
          ],
          [
            0.73,
            'Then it was time to specialise, and to learn more about the world we were heading towards…',
          ],
          [0.86, '…so I chose a double degree in AI, to understand the technology instead of fearing it.'],
        ],
      },
      {
        scene: 'japan',
        title: 'Japan',
        era: 'Six months at Keio',
        years: [2025, 2025],
        items: [
          ['japanese-app', 0.24],
          ['tokyo', 0.5],
          ['pokemon-ar', 0.76],
        ],
        lines: [
          [0.04, 'Japan had been on my mind forever. In 2025, thanks to an exchange, I finally lived there.'],
          [0.24, 'To prepare, I had built an app the summer before, to help me learn Japanese.'],
          [
            0.43,
            'Six months at Keio University in Tokyo: computer vision, mixed reality, and a lot of walking.',
          ],
          [0.64, 'There, for my mixed reality class, I made Pokémon cards come alive in AR.'],
          [0.82, 'I was speechless. This experience will stay with me forever.'],
        ],
      },
      {
        scene: 'luxembourg',
        title: 'Luxembourg',
        era: 'Software engineer at Amazon',
        years: [2026, 2026],
        items: [
          ['workflow-executor', 0.25],
          ['potage', 0.52],
          ['car-game', 0.8],
        ],
        lines: [
          [
            0.04,
            'Today, I’m a software development engineer (SDE) at Amazon, on the Kirchberg plateau in Luxembourg.',
          ],
          [0.25, 'The big-tech dream from the CodinGame days came true. All the effort paid off.'],
          [
            0.42,
            'First, an internship in the EU quick commerce team. It led to a full-time job in the Sub-Same-Day Grocery team.',
          ],
          [
            0.65,
            'On the side, I still build for fun. Turning the ideas in my head into real things is what makes me happy…',
          ],
          [0.87, '…and I still have plenty of ideas.'],
        ],
      },
    ],
  },
  {
    id: 'studies',
    code: 'AF 201',
    title: 'Studies',
    route: 'Toulouse → Lyon',
    gate: 'B2',
    chapters: [
      {
        scene: 'bellevue',
        title: 'Preparatory classes',
        era: 'Lycée Bellevue, Toulouse',
        years: [2020, 2023],
        items: [
          ['wildfire', 0.22],
          ['bubulle', 0.5],
          ['drone', 0.78],
        ],
        lines: [
          [
            0.04,
            'After high school, I chose preparatory classes: three years of maths and physics, the French route into engineering schools.',
          ],
          [
            0.31,
            'Algebra, analysis, electromagnetism, optics, thermodynamics, and a first taste of quantum physics.',
          ],
          [
            0.54,
            'I did the second year twice, because I knew I could do better. That extra year led me to Centrale Lyon.',
          ],
          [0.77, 'With two classmates, I also did two research projects: wildfires, then delivery drones.'],
        ],
      },
      {
        scene: 'centrale',
        title: 'Centrale Lyon',
        era: 'General engineering',
        years: [2023, 2026],
        items: [
          ['wine', 0.3],
          ['tech-watch', 0.66],
        ],
        lines: [
          [
            0.04,
            'I chose Centrale Lyon because I was curious about science in general, not only programming.',
          ],
          [
            0.33,
            'Fluid mechanics, solid mechanics and materials, electronics, signal processing, maths: a bit of everything.',
          ],
          [
            0.65,
            'But I always came back to code: data stories about vineyards, and a report on cars that think for themselves.',
          ],
        ],
      },
      {
        scene: 'japan',
        title: 'Keio University',
        era: 'Exchange semester in Tokyo',
        years: [2025, 2025],
        items: [['pokemon-ar', 0.5]],
        lines: [
          [0.04, 'As part of my studies, I had the chance to spend six months at Keio University, in Tokyo.'],
          [0.39, 'I studied computer vision, mixed reality and human-agent interaction.'],
          [0.68, 'A new language, a new country, and the same love for building things.'],
        ],
      },
      {
        scene: 'lyon',
        title: 'Master in AI',
        era: 'Lyon 1, double degree',
        years: [2025, 2026],
        items: [
          ['trading', 0.3],
          ['eco-rag', 0.66],
        ],
        lines: [
          [
            0.04,
            'Back in Lyon, it was time to specialise, so I chose a double degree: a master in artificial intelligence.',
          ],
          [0.43, 'I wanted to understand the technology behind the AI wave, instead of just fearing it.'],
          [0.77, 'LLMs, agents, and a lot of recipes.'],
        ],
      },
    ],
  },
  {
    id: 'work',
    code: 'AF 301',
    title: 'Work experience',
    route: 'Colomiers → Luxembourg',
    gate: 'C3',
    chapters: [
      {
        scene: 'sfaat',
        title: 'SFAAT',
        era: 'Shop-floor internship',
        years: [2024, 2024],
        items: [['cooling-table', 0.5]],
        lines: [
          [0.04, 'My first internship: a month on the shop floor of SFAAT, a small company in Colomiers.'],
          [0.4, 'With the technicians, I built a hydraulic cooling table for batteries.'],
          [0.72, 'Real hardware, real problems, far from a screen.'],
        ],
      },
      {
        scene: 'paris',
        title: 'Park à Paris',
        era: 'Freelance, during Centrale Lyon',
        years: [2025, 2025],
        items: [['park-a-paris', 0.5]],
        lines: [
          [
            0.04,
            'While I was still at Centrale, a schoolfriend’s father contacted me: he needed help with his parking project.',
          ],
          [0.42, 'So I built a mobile app, a website and a backend, all the way to production.'],
          [0.71, 'It’s my biggest project so far, even if it’s mostly on pause now.'],
        ],
      },
      {
        scene: 'luxembourg',
        title: 'Amazon Luxembourg',
        era: 'Software development engineer',
        years: [2026, 2026],
        items: [
          ['workflow-executor', 0.34],
          ['ssd-grocery', 0.7],
        ],
        lines: [
          [0.04, 'Then came Amazon, in Luxembourg: the big-tech dream of my CodinGame days.'],
          [
            0.3,
            'First, an internship in the EU quick commerce team, where I built a custom workflow executor, reinforced by agents.',
          ],
          [
            0.65,
            'It led to a full-time job: today, I’m a software development engineer in the Sub-Same-Day Grocery team.',
          ],
        ],
      },
    ],
  },
  {
    id: 'projects',
    code: 'AF 401',
    title: 'Things I built',
    route: 'By type, not by date',
    gate: 'D4',
    themed: true,
    label: 'Type',
    chapters: [
      {
        scene: 'games',
        title: 'Games',
        era: 'Made to be played',
        years: [2024, 2026],
        items: [
          ['zombie', 0.32],
          ['car-game', 0.72],
        ],
        lines: [
          [0.04, 'This flight isn’t a timeline. It’s sorted by type, oldest first within each.'],
          [0.36, 'Games come first, because they are what made me want to program.'],
          [0.64, 'From a zombie game written from scratch in C++ to a car game with real tyre physics.'],
        ],
      },
      {
        scene: 'apps',
        title: 'Apps',
        era: 'For people I know',
        years: [2022, 2025],
        items: [
          ['bubulle', 0.16],
          ['event-app', 0.4],
          ['japanese-app', 0.62],
          ['park-a-paris', 0.85],
        ],
        lines: [
          [0.04, 'Then come the apps, usually made for people I know.'],
          [0.33, 'My classmates, my friends’ parties, and my own Japanese lessons.'],
          [0.67, 'And a freelance app that went all the way to production.'],
        ],
      },
      {
        scene: 'home',
        title: 'Everyday tools',
        era: 'Made for me',
        years: [2026, 2026],
        items: [
          ['potage', 0.34],
          ['animenikki', 0.7],
        ],
        lines: [
          [0.04, 'These are the tools I make just for myself.'],
          [
            0.31,
            'When something is missing in my daily life or my hobbies, I build it, often with the help of AI.',
          ],
          [0.75, 'A recipe book, an anime diary…'],
        ],
      },
      {
        scene: 'sim',
        title: 'Simulations',
        era: 'Models of the real world',
        years: [2022, 2025],
        items: [
          ['wildfire', 0.2],
          ['drone', 0.5],
          ['trading', 0.8],
        ],
        lines: [
          [0.04, 'I’ve always been curious about science, so I also build small models of the real world.'],
          [0.44, 'Fires, drones and markets: I wanted to see how they behave.'],
          [0.76, 'This is where maths gets fun.'],
        ],
      },
      {
        scene: 'data',
        title: 'AI, AR and data',
        era: 'Lately',
        years: [2025, 2026],
        items: [
          ['pokemon-ar', 0.2],
          ['eco-rag', 0.5],
          ['wine', 0.8],
        ],
        lines: [
          [0.04, 'And the most recent: AI, augmented reality and data.'],
          [0.35, 'Cards that come alive, recipes with less CO₂, vineyards on a map.'],
          [0.7, 'The next one is still an idea in my head.'],
        ],
      },
    ],
  },
  {
    id: 'hobbies',
    code: 'AF 501',
    title: 'Hobbies',
    route: 'Games → Hills',
    gate: 'E5',
    themed: true,
    label: 'Hobby',
    chapters: [
      {
        scene: 'arena',
        title: 'Video games',
        era: 'Since forever',
        years: [2008, 2026],
        items: [['first-games', 0.5]],
        lines: [
          [0.04, 'When I’m not working, it starts with games. It always has.'],
          [0.28, 'Gran Turismo 5 as a kid, then Minecraft and Cyberpunk 2077.'],
          [0.51, 'And World of Tanks since 2012. I even played a few competitions!'],
          [0.76, 'Games are also what made me want to build things.'],
        ],
      },
      {
        scene: 'music',
        title: 'Guitar',
        era: 'Four years of chords',
        years: [2015, 2019],
        items: [['guitar', 0.5]],
        lines: [
          [0.04, 'Before code took over, there was guitar, from 2015 to 2019.'],
          [0.36, 'I taught myself, just like programming.'],
          [0.61, 'It was my way to relax: playing random chords, and enjoying being creative.'],
        ],
      },
      {
        scene: 'woods',
        title: 'Running',
        era: 'Through the woods',
        years: [2020, 2026],
        items: [['woods-run', 0.5]],
        lines: [
          [0.04, 'I started running during lockdown, one hour a day, and more seriously at nineteen.'],
          [0.39, 'I’ve finished several half marathons since.'],
          [0.63, 'But what I love most is running in nature: trails, roots and mud, through the woods.'],
        ],
      },
      {
        scene: 'hiking',
        title: 'Hiking',
        era: 'Luxembourg’s little mountains',
        years: [2026, 2026],
        items: [['hiking', 0.5]],
        lines: [
          [0.04, 'When I moved to Luxembourg, I discovered hiking.'],
          [0.32, 'The “mountains” here are small, but the views from the top are worth the climb.'],
          [0.69, 'It’s a good way to spend a Sunday away from screens.'],
        ],
      },
      {
        scene: 'touge',
        title: 'Sim racing & Japan',
        era: 'Wheel in hand',
        years: [2024, 2026],
        items: [
          ['sim-rig', 0.32],
          ['tokyo', 0.72],
        ],
        lines: [
          [0.04, 'For two years now, I’ve been sim racing, wheel in hand.'],
          [0.3, 'I started by drifting in Assetto Corsa, and now I race in Le Mans Ultimate.'],
          [
            0.62,
            'And then there is Japan: I’ve loved its culture and its cars for as long as I can remember.',
          ],
        ],
      },
      {
        scene: 'desk',
        title: 'Making',
        era: 'Printer and soldering iron',
        years: [2025, 2026],
        items: [['esp32-lights', 0.5]],
        lines: [
          [0.04, 'Last year, I got a 3D printer and a soldering iron.'],
          [0.32, 'I mostly play with ESP32 boards: lights, sensors, small DIY projects.'],
          [0.66, 'After years of code on a screen, I can finally hold what I build.'],
        ],
      },
    ],
  },
];

export const voidLines = [
  [0.06, 'Up ahead, the map isn’t drawn yet.'],
  [0.42, 'The next project, the next idea. Still to be written.'],
];
