// Packs the whole site into one file, dist/index.html, that opens with a double click.
// Run: node tools/build.mjs
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFile(join(root, file), 'utf8');

const IMPORT = /^import\s+(?:[^'"]*?\s+from\s+)?['"](.+?)['"];\n/gm;
const EXPORT = /^export (?=const|let|function|async)/gm;

// modules in the order the browser would run them
async function collect(file, modules = new Map()) {
  if (modules.has(file)) return modules;
  modules.set(file, null);
  const source = await read(file);
  for (const [, path] of source.matchAll(IMPORT))
    await collect(posix.join(posix.dirname(file), path), modules);
  modules.delete(file);
  return modules.set(file, source.replace(IMPORT, '').replace(EXPORT, ''));
}

// every name shares one scope in the packed file, so each may be declared only once
function checkNames(modules) {
  const owners = new Map();
  for (const [file, source] of modules) {
    for (const [, name] of source.matchAll(/^(?:const|let|(?:async )?function) ([\w$]+)/gm)) {
      if (owners.has(name)) throw new Error(`"${name}" is declared in ${owners.get(name)} and in ${file}`);
      owners.set(name, file);
    }
  }
}

async function replaceAsync(text, pattern, replace) {
  const parts = await Promise.all([...text.matchAll(pattern)].map((match) => replace(...match)));
  return text.replace(pattern, () => parts.shift());
}

const modules = await collect('js/main.js');
checkNames(modules);

const ids = (await readdir(join(root, 'images'))).map((file) => file.replace('.webp', ''));
const images = await Promise.all(ids.map((id) => readFile(join(root, `images/${id}.webp`), 'base64')));
const entries = ids.map((id, i) => `  '${id}': 'data:image/webp;base64,${images[i]}',`);
modules.set('js/data/pictures.js', `const pictures = {\n${entries.join('\n')}\n};\n`);

const script = [...modules].map(([file, source]) => `// ${file}\n${source.trim()}\n`).join('\n');

let html = await read('index.html');
const icon = Buffer.from(await read('plane-icon.svg')).toString('base64');
html = html
  .replace('href="plane-icon.svg"', `href="data:image/svg+xml;base64,${icon}"`)
  .replace(/ *<link rel="apple-touch-icon".*\n/, '');
html = await replaceAsync(
  html,
  /<link rel="stylesheet" href="(css\/.+?)"\s*\/?>/g,
  async (_, file) => `<style>\n${await read(file)}</style>`,
);
html = await replaceAsync(
  html,
  /<script src="(js\/.+?)"><\/script>/g,
  async (_, file) => `<script>\n${await read(file)}</script>`,
);
html = html.replace(
  /<script type="module" src="js\/main\.js"><\/script>/,
  () => `<script type="module">\n${script}</script>`,
);

await mkdir(join(root, 'dist'), { recursive: true });
await writeFile(join(root, 'dist/index.html'), html);
console.log(`dist/index.html: ${modules.size} modules, ${Math.round(html.length / 1024)} KB`);
