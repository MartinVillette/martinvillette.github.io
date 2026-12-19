# Paper plane portfolio

My portfolio, told as a story: a paper plane folds itself, then flies over the places and projects that brought me here.

Plain JavaScript modules and [Three.js](https://threejs.org) r128. No framework and no build step: every model in the landscape is drawn by the code.

## Run it

It needs [Node](https://nodejs.org), only to serve the files on your computer:

```sh
node tools/serve.mjs
```

Then open <http://localhost:8000>.

To get one file that opens with a double click:

```sh
node tools/build.mjs
```

It writes `dist/index.html`, with the styles, scripts and pictures inside.

## Where things are

| Folder | What it holds |
| --- | --- |
| `index.html` | The page: top bar, sheets, landing page |
| `css/` | One file per part of the interface, loaded in this order |
| `images/` | Project pictures, named after the project id |
| `js/data/` | All the content: flights, projects, texts, French translation |
| `js/core/` | Settings, shared state, language, the current flight |
| `js/world/` | The 3D world: ground, buildings, vehicles, light, plane, reactions |
| `js/scenes/` | One file per place, from Tournefeuille to Luxembourg |
| `js/art/` | The drawn pictures on the project cards |
| `js/ui/` | Everything on top of the world: cards, pages, map, flight board |
| `js/loader/` | The folding plane of the loading screen |
| `js/main.js` | Start here: loads everything, then starts the loop |

## Change the content

- **A project:** edit `js/data/projects.js` and `js/data/how-it-works.js`, with the French text in `js/data/french/projects.js`.
- **A new project:** add it to those files and to a chapter in `js/data/flights.js`, give it a place in `js/data/profile.js`, and put its picture in `images/<id>.webp`.
- **The order of the projects, or the 30 seconds page:** `js/data/profile.js`.

## Reading the scenes

A scene draws one chapter, 70 units long, with the ground at `-1`.

- `stop` is the chapter, and `along(0.5)` is the point halfway through it.
- `kit` draws small parts such as `kit.box`, `kit.tree` or `kit.man`, and groups them so each kind costs a single draw call.
- The plane flies at `z = 4`. Smaller values of `z` are further away.
