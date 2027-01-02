import {copyFileSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  buildDossier, htmlFacts, INDEX_HTML_MAX_BYTES, isRelativeSpecifier,
  readGameTree, resolveGamePath, sourceImports
} from './vendor/makefun-game.ts';

const project = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const caps = {
  text_max_bytes: 163840,
  screenshots: {max: 4, max_bytes: 262144},
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

// Classic scripts depend on one another in this order. Keep the cover first
// in filename order, as that is how the kit assigns the cover index.
const scripts = [
  'physics.js', 'bend.js', 'scoring.js', 'grade.js', 'skip.js', 'match.js',
  'sheet.js', 'lines.js', 'sweep.js', 'iceCam.js', 'sparks.js', 'chip.js',
  'recap.js', 'play.js', 'stage.js'
];
const release = {
  game: ['index.html', 'rink.css', ...scripts],
  screenshots: ['1-sweep.jpg', '2-aurora.jpg', '3-raise.jpg', '4-measure.jpg']
};

function checkNode(path: string, directory: boolean, optional = false) {
  const info = lstatSync(path, {throwIfNoEntry: false});
  if (!info) {
    if (optional) return false;
    throw Error('Missing required path: ' + path);
  }
  if (info.isSymbolicLink() || (!directory && info.nlink > 1)) {
    throw Error('Links are not allowed: ' + path);
  }
  if (directory ? !info.isDirectory() : !info.isFile()) {
    throw Error('Wrong file type: ' + path);
  }
  return true;
}

// A previous build can be refreshed in place. Never clean an unfamiliar
// output directory or write through an existing alias to another file.
function checkLayout(root: string, destination: boolean, complete: boolean) {
  if (destination) {
    const ancestors: string[] = [];
    for (let p = root; p !== dirname(p); p = dirname(p)) ancestors.push(p);
    for (const p of ancestors.reverse()) checkNode(p, true, true);
    if (!checkNode(root, true, !complete)) return;
    for (const entry of readdirSync(root)) {
      if (entry === 'dossier.json') checkNode(join(root, entry), false);
      else if (!Object.hasOwn(release, entry)) throw Error('Unexpected output: ' + entry);
    }
  }
  for (const [folder, expected] of Object.entries(release)) {
    const dir = join(root, folder);
    if (!checkNode(dir, true, !complete)) continue;
    const present = new Set(readdirSync(dir));
    for (const name of present) {
      const file = join(dir, name);
      checkNode(file, false);
      if (!expected.includes(name)) throw Error('Unexpected package file: ' + file);
    }
    if (complete) for (const name of expected) {
      if (!present.has(name)) throw Error('Missing required file: ' + join(dir, name));
    }
  }
}

function checkEntry(dir: string) {
  readGameTree(dir, caps);
  const html = readFileSync(join(dir, 'index.html'));
  if (!html.length || html.length > INDEX_HTML_MAX_BYTES) throw Error('Invalid index.html size');
  const facts = htmlFacts(html.toString('utf8'));
  function local(ref: string, from = 'index.html') {
    const path = resolveGamePath(ref.trim(), from);
    if (!path || !release.game.includes(path)) {
      throw Error('Missing or non-local reference in ' + from + ': ' + ref);
    }
    return path;
  }
  const loaded = facts.scripts.map(tag => local(tag.src ?? ''));
  if (loaded.length !== scripts.length || scripts.some((name, i) => loaded[i] !== name)) {
    throw Error('Missing or out-of-order script in index.html. Expected ' + scripts.join(', '));
  }
  for (const {href} of facts.links) if (!href.startsWith('data:')) local(href);
  for (const {src} of facts.resources) if (!src.startsWith('data:')) local(src);
  for (const name of scripts) {
    const js = readFileSync(join(dir, name), 'utf8');
    if (!js.trim()) throw Error('Empty script: ' + name);
    for (const ref of sourceImports(js)) {
      if (!isRelativeSpecifier(ref)) throw Error('Non-local import in ' + name + ': ' + ref);
      local(ref, name);
    }
  }
}

// Read the frame header from the JPEG marker stream, skipping metadata
// by length so an embedded thumbnail cannot supply the dimensions.
function checkScreenshot(path: string) {
  const size = lstatSync(path).size;
  if (size > caps.screenshots.max_bytes) throw Error('JPEG exceeds 256 KiB: ' + path);
  const bytes = readFileSync(path);
  const malformed = () => Error('Incomplete or invalid JPEG: ' + path);
  if (size < 4 || bytes.readUInt16BE(0) !== 0xffd8 || bytes.readUInt16BE(size - 2) !== 0xffd9) {
    throw malformed();
  }
  let framed = false;
  let pos = 2;
  while (pos + 4 < size) {
    if (bytes[pos] !== 0xff) throw malformed();
    while (bytes[pos] === 0xff) pos++;
    if (pos + 3 > size) throw malformed();
    const marker = bytes[pos++];
    const length = bytes.readUInt16BE(pos);
    if (length < 2 || pos + length > size - 2) throw malformed();
    if (marker >= 0xc0 && marker <= 0xc2) {
      if (framed || length < 11 || length !== 8 + 3 * bytes[pos + 7]) throw malformed();
      const height = bytes.readUInt16BE(pos + 3);
      const width = bytes.readUInt16BE(pos + 5);
      if (width !== 1280 || height !== 800) {
        throw Error('Expected 1280x800, got ' + width + 'x' + height + ': ' + path);
      }
      framed = true;
    }
    if (marker === 0xda) {
      if (!framed || length < 8 || pos + length >= size - 2) throw malformed();
      return;
    }
    pos += length;
  }
  throw malformed();
}

function validatePackage(root: string) {
  checkLayout(root, root === output, true);
  checkEntry(join(root, 'game'));
  for (const name of release.screenshots) checkScreenshot(join(root, 'screenshots', name));
}

validatePackage(project);
checkLayout(output, true, false);
for (const [folder, names] of Object.entries(release)) {
  mkdirSync(join(output, folder), {recursive: true});
  for (const name of names) copyFileSync(join(project, folder, name), join(output, folder, name));
}
validatePackage(output);
const dossier = buildDossier(output, caps);
if (dossier.byteLength > 1572864) throw Error('Dossier exceeds 1.5 MiB');
writeFileSync(join(output, 'dossier.json'), dossier);
