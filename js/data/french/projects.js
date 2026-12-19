export const frenchItems = {
  pathfinder: {
    role: 'Projet ISN, en solo',
    summary:
      'Un visualiseur d’A* interactif : on dessine des murs, on déplace le départ et l’arrivée, et on le regarde chercher.',
    did: [
      'Écrit A* à la main, avec trois heuristiques',
      'Créé un terrain de bruit où chaque case a son propre coût',
      'Ajouté le dessin des murs et les points de départ et d’arrivée déplaçables',
    ],
    body: [
      [
        'L’idée',
        'Je voulais voir comment un algorithme de recherche de chemin réfléchit vraiment, case par case.',
      ],
      [
        'Comment c’est fait',
        'Python et Pygame. A* écrit de zéro, et un bruit de turbulence maison pour les terrains pondérés.',
      ],
      [
        'Pourquoi ça compte',
        'C’était pendant le confinement, et ça m’a montré à quel point un projet peut être complexe. A* est revenu sans cesse ensuite : dans mon TIPE sur les drones, puis dans mon jeu de zombies.',
      ],
    ],
  },
  wildfire: {
    title: 'Simulation de feux de forêt',
    role: 'TIPE, équipe de trois',
    summary:
      'Une simulation de feu de forêt nourrie par de vraies données satellite, et comparée à de vrais incendies.',
    did: [
      'Modélisé la propagation du feu par un automate cellulaire',
      'Alimenté le modèle avec le relief, la végétation et le vent issus de données satellite',
      'Comparé le résultat aux incendies détectés par la NASA',
    ],
    body: [
      [
        'La question',
        'Nous voulions comprendre comment un feu de forêt se propage, et quels facteurs comptent le plus.',
      ],
      [
        'Comment c’est fait',
        'Un automate cellulaire en Python et Pygame, alimenté par les données Google Earth Engine de la Côte d’Azur, avec un cache local pour rester rapide.',
      ],
      ['Le résultat', 'Environ 72 % d’accord avec de vrais incendies détectés par NASA FIRMS.'],
    ],
  },
  bubulle: {
    role: 'Projet perso, en solo',
    summary: 'Un site de vocabulaire créé pour ma propre classe de prépa. Nous étions sept à l’utiliser.',
    did: [
      'Construit le site avec Django',
      'Transformé automatiquement les fichiers de cours en flashcards',
      'Ajouté des quiz écrits qui ramènent les mots les moins sus, et des groupes de travail',
    ],
    body: [
      [
        'Le problème',
        'En prépa, notre vocabulaire d’anglais et nos citations de français arrivaient en longues listes, et faire les flashcards à la main prenait des heures.',
      ],
      [
        'Ce que j’ai construit',
        'On envoie un fichier de cours, on obtient des flashcards et des quiz écrits qui ramènent les mots manqués. Les leçons se partagent avec un groupe.',
      ],
      [
        'Le résultat',
        'Sept camarades s’en sont servis pour réviser. C’était la première fois que d’autres utilisaient quelque chose que j’avais créé.',
      ],
    ],
  },
  drone: {
    title: 'Livraison par drone',
    role: 'TIPE, équipe de trois',
    summary: 'Des drones de livraison qui trouvent leur chemin dans un Paris en 3D construit sous Blender.',
    did: [
      'Modélisé une partie de Paris sous Blender à partir de données réelles',
      'Comparé A* et Dijkstra en 3D',
      'Planifié des tournées à plusieurs arrêts, et comparé drones et camions',
    ],
    body: [
      [
        'La question',
        'Nous voulions savoir : de combien une livraison par drone est-elle plus courte qu’en camion, dans une vraie ville ?',
      ],
      [
        'Comment c’est fait',
        'Un Paris en 3D modélisé sous Blender, transformé en nuage de points navigable avec Open3D, A* et Dijkstra en 3D, et un solveur du voyageur de commerce pour plusieurs arrêts.',
      ],
      [
        'Ce que j’ai appris',
        'C’était mon premier modèle Blender, et j’ai beaucoup appris sur les graphes. A*, déjà dans Pathfinder, était de retour.',
      ],
    ],
  },
  'event-app': {
    title: 'Organisateur de soirées',
    role: 'Projet perso, en solo',
    summary: 'Une application Android pour organiser des soirées : qui apporte quoi, et qui a payé quoi.',
    did: [
      'Développé l’application en Kotlin avec Firebase',
      'Créé une liste partagée de qui apporte quoi',
      'Ajouté le partage des dépenses, une messagerie et des photos',
    ],
    body: [
      [
        'Le problème',
        'Chaque soirée entre amis, c’était cinquante messages pour savoir qui apporte les boissons. Alors j’ai créé une application pour ça.',
      ],
      [
        'Ce que j’ai construit',
        'Des événements avec une liste partagée de choses à apporter, avec les quantités, le partage des dépenses, une messagerie de groupe et des photos, le tout synchronisé en direct.',
      ],
      ['Où ça en est', 'En pause, mais elle m’a appris Android et les données en temps réel.'],
    ],
  },
  zombie: {
    title: 'Survie zombie',
    role: 'Projet perso, en solo',
    summary: 'Un jeu de survie vu de dessus, écrit de zéro en C++.',
    did: [
      'Écrit la boucle de jeu et le rendu de zéro',
      'Fait chasser le joueur par les zombies avec A*',
      'Ajouté un éclairage dynamique et une carte aléatoire',
    ],
    body: [
      [
        'L’idée',
        'Unreal Engine m’avait montré l’envers du décor. Cette fois, je voulais faire un jeu sans aucun moteur, pour vraiment comprendre.',
      ],
      [
        'Comment c’est fait',
        'C++ et SDL2 : ma propre boucle de jeu, les sprites, les collisions et l’éclairage dynamique. Les zombies vous poursuivent avec A*.',
      ],
      ['Ce que j’ai appris', 'La gestion de la mémoire, et beaucoup de respect pour les moteurs de jeu.'],
    ],
  },
  'japanese-app': {
    title: 'Appli de japonais',
    role: 'Projet perso, en solo',
    summary:
      'L’application Android que j’ai créée pour apprendre le japonais avant d’y vivre, avec écriture manuscrite et une IA avec qui discuter.',
    did: [
      'Suivi les chapitres de Minna no Nihongo',
      'Ajouté la reconnaissance d’écriture pour les kana et les kanji',
      'Créé un partenaire de discussion IA qui utilise les mots déjà appris',
    ],
    body: [
      [
        'L’idée',
        'J’allais enfin partir au Japon, alors je voulais apprendre le vocabulaire de mon manuel avant le départ.',
      ],
      [
        'Comment c’est fait',
        'Kotlin et Firebase, une zone d’écriture pour les kana et les kanji, des quiz IA qui acceptent plusieurs orthographes, et un partenaire de discussion qui s’en tient aux mots que j’avais appris.',
      ],
      ['Ce que j’ai appris', 'Comment mêler du code d’application classique et des modèles d’IA.'],
    ],
  },
  'cooling-table': {
    title: 'Table de refroidissement',
    role: 'Élève ingénieur en stage, SFAAT',
    summary: 'Une table hydraulique pour refroidir des batteries, construite à l’atelier.',
    did: [
      'Assemblé la tuyauterie et le circuit hydraulique',
      'Construit l’interface de commande',
      'Dépanné le matériel avec les techniciens',
    ],
    body: [
      [
        'Le contexte',
        'Le cursus d’ingénieur prévoit un mois en atelier. Je suis allé chez SFAAT, une petite entreprise de Colomiers.',
      ],
      [
        'Ce que j’ai fait',
        'Avec les techniciens, j’ai construit et testé une table de refroidissement hydraulique pour batteries : la tuyauterie, l’interface de commande et le dépannage.',
      ],
      ['Ce que j’ai appris', 'Ce que c’est de travailler sur du vrai matériel, loin d’un écran.'],
    ],
  },
  'pokemon-ar': {
    title: 'Cartes Pokémon en RA',
    role: 'Projet à l’université Keio',
    summary:
      'Pointez votre téléphone vers une carte Pokémon, et le Pokémon en sort, avec le prix de la carte en direct.',
    did: [
      'Reconnu les cartes Pokémon par suivi d’image',
      'Placé un modèle 3D sur chaque carte',
      'Écrit des outils pour traiter plus de 800 cartes',
    ],
    body: [
      [
        'L’idée',
        'J’étais à Tokyo, dans un cours de réalité mixte, et je voulais donner vie aux cartes Pokémon.',
      ],
      [
        'Comment c’est fait',
        'Unity et AR Foundation pour le suivi des cartes, une API de cartes à collectionner pour les prix en direct, et des outils maison pour traiter plus de 800 cartes et modèles par lots.',
      ],
      ['Où c’est né', 'À Tokyo, pour mon cours de réalité mixte, pendant mon échange à Keio.'],
    ],
  },
  trading: {
    title: 'Marché à agents',
    role: 'Projet de master IA',
    summary: 'Un marché où des agents logiciels négocient entre eux, du calme jusqu’au krach.',
    did: [
      'Modélisé un teneur de marché et des traders à stratégies sous forme d’agents',
      'Écrit un moteur d’actualités qui pilote les phases du marché',
      'Ajouté le temps accéléré et des graphiques en direct',
    ],
    body: [
      [
        'L’idée',
        'Je voulais voir si un marché pouvait apparaître tout seul, juste avec des agents qui suivent chacun leur stratégie.',
      ],
      [
        'Comment c’est fait',
        'Java et JADE : un teneur de marché, des traders et un moteur d’actualités qui pilote le scénario : calme, tendance, bulle, krach, reprise.',
      ],
      [
        'Ce que ça montre',
        'On regarde la bulle grossir, puis éclater, avec des statistiques et des graphiques en direct, en temps accéléré.',
      ],
    ],
  },
  'park-a-paris': {
    role: 'Freelance, full stack',
    summary:
      'Une application de réservation de parkings privés de courte durée à Paris, créée en freelance, du premier écran à la production.',
    did: [
      'Développé l’application iOS et Android avec React Native',
      'Développé le backend Django et le site web',
      'Intégré les paiements Stripe, en français et en anglais',
    ],
    body: [
      [
        'La demande',
        'J’étais encore à Centrale quand le père d’un camarade m’a contacté : il avait besoin d’aide pour construire son projet de parking.',
      ],
      [
        'Ce que j’ai construit',
        'Une application multiplateforme, un site web et un backend Django pour réserver des places privées à l’heure, avec paiement Stripe, en français et en anglais.',
      ],
      [
        'Où ça en est',
        'Le projet est allé jusqu’en production. Il est plutôt en pause aujourd’hui, mais c’est toujours le plus gros que j’aie construit.',
      ],
    ],
  },
  'eco-rag': {
    role: 'Projet de master IA',
    summary: 'Réécrit une recette pour réduire son empreinte carbone : 35 à 45 % de CO₂ en moins en moyenne.',
    did: [
      'Indexé 2,2 millions de recettes avec SBERT et ChromaDB',
      'Noté les ingrédients avec la base Agribalyse',
      'Réécrit les étapes de cuisine avec un LLM',
    ],
    body: [
      [
        'L’idée',
        'Je voulais utiliser l’IA pour quelque chose d’utile : garder le plat, mais baisser son CO₂.',
      ],
      [
        'Comment c’est fait',
        'Une chaîne RAG : recherche sémantique dans 2,2 millions de recettes, données carbone d’Agribalyse, substituts choisis par similarité, et Qwen 2.5 pour réécrire les étapes afin qu’elles aient toujours du sens.',
      ],
      ['Le résultat', '35 à 45 % de CO₂ en moins en moyenne.'],
    ],
  },
  wine: {
    role: 'Projet à Centrale, en binôme',
    summary:
      'Un tableau de bord interactif sur les vignobles AOP français : comment le soleil, la pente, l’altitude et l’orientation s’accordent avec la production.',
    did: [
      'Associé les parcelles de vigne aux aires AOP avec Python et GeoPandas',
      'Construit un tableau de bord à quatre onglets avec D3 et Observable Plot',
      'Relié les onglets : choisir un département met à jour tous les graphiques',
    ],
    body: [
      [
        'La question',
        'Nous étions curieux : le soleil, la pente, l’altitude et l’orientation expliquent-ils la quantité de vin produite par chaque région AOP ?',
      ],
      [
        'Comment c’est fait',
        'Des données ouvertes (parcelles du RPG, aires AOC, production 2024, ensoleillement) traitées en Python, puis présentées en quatre onglets : Production, Caractéristiques, Impact et Synthèse.',
      ],
      [
        'Ce qu’on a trouvé',
        'Il n’y a pas de règle simple. Les vignobles productifs sont surtout en plaine et sur des pentes douces (moins de 300 m et de 6°), la plupart sont orientés au sud, et les meilleurs rendements viennent avec un ensoleillement modéré, de 1 600 à 2 100 heures par an. La géographie façonne le caractère d’un vin plus que son volume.',
      ],
    ],
  },
  'tech-watch': {
    title: 'Le véhicule défini par l’IA',
    role: 'Projet à Centrale',
    summary: 'Un rapport sur les voitures, qui passent du « défini par logiciel » au « défini par l’IA ».',
    did: [
      'Étudié le passage aux véhicules définis par l’IA',
      'Couvert les modèles, les puces et les usages',
      'Écrit une vision pour 2030',
    ],
    body: [
      ['Le sujet', 'De petits modèles de langage qui tournent directement sur les puces des voitures.'],
      ['Ce qu’il couvre', 'Les modèles et le matériel, les usages et le marché, et une vision pour 2030.'],
      [
        'Pourquoi ce choix',
        'Les voitures et l’IA sont deux de mes choses préférées, et j’étais curieux de voir où elles se rencontrent.',
      ],
    ],
  },
  'workflow-executor': {
    title: 'Exécuteur de workflows',
    role: 'Stagiaire SDE, Amazon',
    summary: 'Un exécuteur de workflows sur mesure, renforcé par des agents.',
    did: [
      'Construit un exécuteur de workflows sur mesure',
      'Ajouté des agents pour les étapes qui demandent du jugement',
      'Gardé des contrôles stricts autour de ce que produisent les agents',
    ],
    body: [
      [
        'Le contexte',
        'Mon stage chez Amazon Luxembourg, dans l’équipe quick commerce Europe. Il a mené à mon poste à temps plein.',
      ],
      [
        'Ce que j’ai construit',
        'Un exécuteur de workflows sur mesure : il déroule un travail comme une chaîne d’étapes, dans l’ordre, du début à la fin.',
      ],
      [
        'Où interviennent les agents',
        'Les étapes simples s’exécutent telles qu’elles sont écrites. Les agents prennent celles qui demandent de lire ou de juger, et des contrôles déterministes valident leur travail avant l’étape suivante.',
      ],
    ],
  },
  potage: {
    role: 'Projet perso',
    summary:
      'L’application de recettes toute calme que je voulais pour moi, comme un vieux livre de famille.',
    did: [
      'Importé des recettes depuis n’importe quel site',
      'Créé un mode cuisine pas à pas avec minuteurs',
      'Tout gardé hors ligne et sans publicité',
    ],
    body: [
      [
        'L’idée',
        'Je voulais juste cuisiner, sans les pubs, les bannières de cookies et l’histoire de la vie de l’auteur avant la recette.',
      ],
      [
        'Comment c’est fait',
        'React Native et Expo, SQLite avec Drizzle. On colle un lien pour importer une recette, on ajuste les portions, puis on cuisine pas à pas avec des minuteurs.',
      ],
      [
        'Pourquoi',
        'Quand un outil n’existe pas comme je le voudrais, j’aime le construire moi-même, avec l’aide de l’IA et de la programmation.',
      ],
    ],
  },
  animenikki: {
    role: 'Projet perso',
    summary: 'Un petit suivi d’anime que j’ai créé pour moi.',
    did: [
      'Construit une application web qui marche d’abord en local',
      'Ajouté une extension de navigateur',
      'Synchronisé les listes avec MyAnimeList',
    ],
    body: [
      ['L’idée', 'Je regarde des animes depuis le confinement, et je voulais en garder la trace à ma façon.'],
      [
        'Comment c’est fait',
        'React, une extension de navigateur et un petit proxy vers MyAnimeList, avec un stockage local d’abord et une synchronisation.',
      ],
      ['Pourquoi', 'Comme Potage, c’est un outil que je construis parce que je l’utilise.'],
    ],
  },
  'car-game': {
    title: 'Jeu de voiture au Japon',
    role: 'Projet perso, en cours',
    summary: 'Un jeu de voiture au Japon, avec une vraie physique de conduite. En cours de développement.',
    did: [
      'Écrit la physique des pneus, des suspensions et de la transmission',
      'Généré des routes de campagne japonaise à partir d’une seule graine',
      'Fait en sorte que chaque réglage change la conduite',
    ],
    body: [
      [
        'L’idée',
        'J’adore le sim racing et j’adore le Japon, alors je réunis les deux dans un jeu : du drift qui demande un vrai talent, dans un endroit apaisant.',
      ],
      [
        'Comment c’est fait',
        'Godot. La physique des pneus, des suspensions, du moteur, de la boîte et du différentiel, d’après de vraies références, et une campagne japonaise sans fin avec ses routes de montagne, ses villages et ses sanctuaires.',
      ],
      ['Où ça en est', 'C’est encore en cours. Je le construis étape par étape, pour le plaisir.'],
    ],
  },
  'first-games': {
    title: 'Jeux vidéo',
    summary:
      'World of Tanks depuis 2012, compétitions comprises, mais aussi Minecraft, Gran Turismo 5 et Cyberpunk 2077.',
  },
  unreal: {
    title: 'Les blueprints d’Unreal Engine',
    summary: 'En seconde, à quinze ans, les blueprints m’ont montré l’envers du décor des jeux.',
  },
  codingame: {
    title: 'CodinGame à minuit',
    summary: 'Les énigmes qui m’ont fait tomber amoureux de la programmation, et rêver de big tech.',
  },
  'lockdown-run': {
    title: 'Courir pendant le confinement',
    summary: 'Printemps 2020 : la course, le sport, et beaucoup plus de code.',
  },
  'woods-run': {
    title: 'Courir dans les bois',
    summary:
      'Des sentiers, des racines et de la boue. J’ai couru plusieurs semi-marathons, mais c’est ce que je préfère.',
  },
  hiking: {
    title: 'Randonnée au Luxembourg',
    summary: 'Des sentiers de forêt sur les petites montagnes du Luxembourg.',
  },
  tokyo: { summary: 'Six mois dans le pays qui me trottait dans la tête depuis toujours.' },
  'sim-rig': {
    summary: 'J’ai commencé par le drift dans Assetto Corsa, et maintenant je cours dans Le Mans Ultimate.',
  },
  'esp32-lights': {
    title: 'Lumières ESP32',
    summary: 'Une imprimante 3D, un fer à souder et des cartes ESP32.',
  },
  guitar: {
    title: 'Guitare',
    summary:
      'Autodidacte, comme pour la programmation. Des accords au hasard, juste pour me détendre et créer.',
  },
  'ssd-grocery': { summary: 'Mon équipe chez Amazon Luxembourg depuis octobre 2026.' },
};
export const frenchTags = {
  Algorithms: 'Algorithmes',
  'Satellite data': 'Données satellite',
  AI: 'IA',
  AR: 'RA',
  Hardware: 'Matériel',
  Hydraulics: 'Hydraulique',
  'Data viz': 'Dataviz',
  Research: 'Recherche',
  Automotive: 'Automobile',
  Automation: 'Automatisation',
  Physics: 'Physique',
  'Game dev': 'Jeu vidéo',
};
export const frenchHow = {
  wine: {
    intro:
      'Un script Python avec GeoPandas place chaque parcelle de vigne dans son aire AOC (chaque limite est élargie de 50 m, et sinon on prend l’aire la plus proche à moins de 500 m). Il calcule ensuite la pente et l’altitude pondérées par la surface, et une orientation moyenne, par appellation et par département. Le site est fait avec D3 et Observable Plot : cartes choroplèthes, top 10, histogrammes, nuages de points avec droite de régression et score de corrélation, et une rose des orientations. Un clic sur un département le sélectionne dans tous les onglets.',
    points: [
      'Orientation moyennée sur un cercle, pour que 1° et 359° ne donnent pas 180°',
      'Corrélation de Pearson entre le rendement et la pente, l’altitude ou l’ensoleillement',
      'Quatre onglets reliés : Production, Caractéristiques, Impact, Synthèse',
      'Réalisé pour le cours de visualisation interactive de données (MOS 9.1)',
    ],
  },
  pathfinder: {
    intro:
      'Une fenêtre Pygame affiche une grille. On peint des murs à la souris, on déplace le départ et l’arrivée, puis Entrée lance A* : il développe toujours la case ouverte dont f = g + h est le plus petit, et le chemin se remonte depuis l’arrivée, de parent en parent. En mode bruit, chaque case a un poids : un pas coûte plus cher sur un terrain « cher », et le chemin le contourne. Les poids viennent d’un bruit lissé, additionné sur plusieurs octaves puis transformé en motif de marbre, pour un terrain continu plutôt qu’aléatoire.',
    points: [
      'Déplacements dans 4 directions : un pas coûte 10 sur terrain plat, poids × 10 sur terrain bruité',
      'Heuristique euclidienne adaptée au coût des cases, avec des variantes Manhattan et au carré dans le code',
      'Bruit de turbulence : bruit lissé additionné de la taille 64 à 1, puis un « marbre » en sinus',
      'Touches : Entrée pour résoudre, R pour recommencer, N et G pour passer du bruit à la grille',
    ],
  },
  wildfire: {
    intro:
      'La carte est une grille de parcelles de la Côte d’Azur. Chacune est remplie depuis Google Earth Engine (couvert arboré, altitude, température, humidité, vent) et gardée dans une base SQLite locale. Un automate cellulaire à 8 voisins fait passer chaque case d’intacte à chauffée, en feu, en refroidissement, puis brûlée. Une case reçoit la chaleur de ses voisines en feu et s’enflamme quand cette chaleur atteint 1. La vitesse de propagation augmente avec la température, le vent et l’air sec, puis elle est multipliée par un facteur de direction du vent, un facteur de pente et un facteur de végétation.',
    points: [
      'Données : couvert arboré Copernicus, altitude SRTM, météo NOAA GFS, images Landsat 8',
      'Le facteur de vent croît de façon exponentielle avec la vitesse du vent dans la direction de propagation',
      'Le facteur de pente favorise un feu qui monte ; celui de végétation croît avec le couvert arboré',
      'Les distances utilisent la formule de haversine ; les détections NASA FIRMS peuvent être superposées pour comparer',
    ],
  },
  drone: {
    intro:
      'Le relief et les bâtiments de Paris, modélisés sous Blender, sont chargés avec Open3D et échantillonnés en nuage de points. Une grille de 300 × 300 est posée sur la ville, et chaque case prend la hauteur de son point le plus haut. Un véhicule n’entre que dans les cases plus basses que son altitude : 45 m pour le drone, le niveau de la rue pour le camion. Dijkstra et A* trouvent les itinéraires, dessinés en 3D au-dessus de la ville. Pour plusieurs arrêts, le camion essaie tous les ordres possibles et garde le plus court, tandis que le drone fait un aller-retour par arrêt.',
    points: [
      'Grille de navigation de 300 × 300 construite à partir du nuage de points des bâtiments',
      'A* à 8 voisins avec une heuristique en ligne droite',
      'Voyageur de commerce par force brute pour le camion, sans les doublons inversés',
      'Un clic pour placer le dépôt et les arrêts sur une carte 2D, puis la comparaison des deux trajets en 3D',
    ],
  },
  bubulle: {
    intro:
      'Un site Django en trois parties : les leçons de vocabulaire d’anglais, les citations de français à apprendre par cœur, et les utilisateurs avec leurs groupes. On crée une leçon en tapant des paires de mots ou en chargeant un fichier .txt ou .docx : chaque ligne « mot : traduction » devient une flashcard. Dans le quiz, on tape la réponse et elle est vérifiée tout de suite. Chaque carte retient combien de fois elle a été posée et réussie, les cartes manquées reviennent en fin de tour, et les plus faibles passent toujours en premier. Les admins partagent des leçons avec tout le groupe, et chacun peut en partager une avec un lien privé.',
    points: [
      'On envoie un fichier .txt ou .docx et chaque ligne devient une flashcard',
      'Les réponses acceptent chacun des sens séparés par « , » ou « / », avec ou sans les parties entre parenthèses',
      'Des compteurs par utilisateur sur chaque carte ; le paquet est trié par nombre de bonnes réponses',
      'Des groupes avec admins, et des leçons partagées par lien privé',
    ],
  },
  'event-app': {
    intro:
      'Une application Android native en Kotlin, sur Firebase. Chaque écran d’événement écoute en direct son nœud de la Realtime Database : les membres avec leur couleur, une messagerie, la liste des choses à apporter et les dépenses. On réserve des unités d’un article en touchant des points de couleur, et tout le monde voit qui apporte quoi et ce qui manque. Chaque dépense est partagée entre les personnes concernées, ce qui donne un solde par personne, puis les débiteurs sont associés aux créditeurs pour produire une courte liste de « qui rembourse qui ».',
    points: [
      'Firebase Auth, Realtime Database avec écoute en direct, et Storage pour les photos',
      'Chaque article retient combien d’unités chaque membre apporte',
      'Soldes : le payeur est crédité, chaque personne concernée est débitée de sa part',
      'Des notifications qui ouvrent le bon événement, et des demandes d’ami',
    ],
  },
  zombie: {
    intro:
      'Écrit en C++ avec SDL2, avec des classes pour la fenêtre, la carte, une classe de base Human partagée par le joueur et les zombies, les armes, les balles, la lumière et la recherche de chemin. La carte fait 50 × 50 tuiles : l’herbe est tirée au hasard, les buissons bloquent le passage. Un zombie qui vous voit lance A* sur la grille deux fois par seconde et suit les points de passage. Les zombies apparaissent sans cesse sur les tuiles libres, et seuls ceux proches du joueur sont mis à jour. Un halo lumineux qui pulse, mélangé à la scène, donne l’ambiance de nuit.',
    points: [
      'A* à 8 voisins, coût √2 en diagonale, sur une std::priority_queue',
      'Les zombies voient à 200 px, frappent à 10 points de dégâts avec une seconde d’attente',
      'Animations par planches de sprites, retournées quand on regarde à gauche',
      'Une lumière en mélange additif dont la taille suit une sinusoïde',
    ],
  },
  'japanese-app': {
    intro:
      'Une application Android en Kotlin avec Firebase Auth et Firestore, qui contient vos leçons et les chapitres de Minna no Nihongo. Un script a chargé le vocabulaire du manuel dans Firestore et s’est servi d’un LLM pour traduire les sens en français. Pendant que vous écrivez une leçon, un LLM devine le mot que vous tapez d’après le contexte et propose son écriture japonaise et sa lecture. Le partenaire de discussion reçoit votre vocabulaire et ne doit répondre qu’avec des mots connus. Les quiz d’écriture envoient vos traits à la reconnaissance d’encre japonaise de Google ML Kit.',
    points: [
      'Écriture dessinée sur une vue maison, reconnue par ML Kit Digital Ink',
      'Llama 3 70B sur Groq, à qui l’on demande du JSON, relancé si la réponse est illisible',
      'Un partenaire de discussion limité aux mots déjà appris',
      'Leçons et progression par chapitre gardées dans Firestore',
    ],
  },
  'park-a-paris': {
    intro:
      'Une application Expo (React Native) parle à une API REST Django avec connexion JWT. Les parkings contiennent des places, et les places des réservations. Quand vous choisissez un début et une fin, le serveur ne renvoie que les places sans réservation qui se chevauche, affichées sur une carte. Une nouvelle réservation est gardée 30 minutes, le temps de se connecter et de payer. Le paiement passe par un PaymentIntent Stripe créé sur le serveur, et réglé dans l’application avec la feuille de paiement de Stripe.',
    points: [
      'Deux réservations se gênent quand l’une commence avant la fin de l’autre, et finit après son début',
      'Les réservations non payées expirent au bout de 30 minutes',
      'Authentification JWT, le jeton gardé sur le téléphone',
      'PaymentIntent Stripe côté serveur, PaymentSheet dans l’application',
    ],
  },
  'tech-watch': {
    intro:
      'Un site statique en HTML, CSS et JavaScript simples, avec une scène de particules Three.js derrière chaque page. Sur l’accueil, une voiture 3D devient des milliers de points, ses roues tournent sur leurs propres axes, et elle avance sur une route de particules quand on défile. Les particules s’écartent de la souris puis reviennent. La page des modèles montre un réseau de neurones où des impulsions passent de couche en couche. Le texte couvre les petits modèles de langage sur les puces des voitures : quels modèles, quelles puces, et les astuces pour les faire tenir.',
    points: [
      'Une voiture faite de points échantillonnés sur la surface du modèle',
      'Position de défilement adoucie pour que la voiture glisse',
      'Les particules fuient la souris, avec ressort et amortissement',
      'Couvre Phi, Llama 3.2, Gemma 3, Ministral, NVIDIA DRIVE Thor et Snapdragon Ride',
    ],
  },
  animenikki: {
    intro:
      'Un monorepo avec une application web React 19 et des extensions de navigateur qui partagent le même cœur, les mêmes données et la même synchronisation. Votre bibliothèque vit dans le navigateur (IndexedDB) et peut se synchroniser avec Supabase : les lignes modifiées montent, les plus récentes descendent, et la dernière modification l’emporte. Le catalogue vient de MyAnimeList par un petit Cloudflare Worker qui cache la clé d’API et garde les réponses, avec AniList et Kitsu en secours. L’extension repère l’épisode que vous regardez et retrouve l’anime en comparant les titres, la saison et le nombre d’épisodes.',
    points: [
      'Recommandations calculées sur votre appareil à partir des « les fans aiment aussi », des genres, des studios et de la qualité',
      'Les notes récentes comptent davantage, et les résultats sont répartis entre différents types d’anime',
      'Une chaîne de secours entre les sources de données, avec un disjoncteur',
      'Chaque réponse d’API validée avec zod',
    ],
  },
};
