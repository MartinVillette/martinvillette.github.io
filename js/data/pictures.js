// items with a picture of their own; the others get a drawn one (art/cards.js)
const withPicture = [
  'pathfinder',
  'wildfire',
  'bubulle',
  'drone',
  'event-app',
  'zombie',
  'japanese-app',
  'cooling-table',
  'pokemon-ar',
  'trading',
  'park-a-paris',
  'eco-rag',
  'workflow-executor',
  'potage',
  'car-game',
  'wine',
  'animenikki',
  'tech-watch',
];
export const pictures = Object.fromEntries(withPicture.map((id) => [id, `images/${id}.webp`]));
