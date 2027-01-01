// Draws every picture that README.md shows. The words come from the alt="…" texts in README.md,
// so change a word there and the picture follows. Pictures in the same paragraph share the line:
// one is as wide as the page, two are half as wide, three a third.
//
//   node scripts/draw.mjs            all pictures
//   node scripts/draw.mjs commits    only the ones with this in their name
import fs from 'node:fs';
import { KINDS } from './pictures.mjs';
import { commits, calendar } from './minefield.mjs';

const home = new URL('../', import.meta.url), only = process.argv[2] ?? '';
const WIDE = { 1: 410, 2: 204, 3: 135, 4: 100 }, PHONE = 146;
const plain = text => text.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();

const readme = fs.readFileSync(new URL('README.md', home), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const lines = readme.split(/\n\s*\n/).map(block => [...block.matchAll(/(?:<source\b[^>]*\bsrcset="([^"]+)"[^>]*>\s*)?<img\b[^>]*>/g)].map(([tag, phone]) => ({
  file: tag.match(/\bsrc="(pictures\/[^"]+\.svg)"/)?.[1], phone, words: plain(tag.match(/\balt="([^"]*)"/)?.[1] ?? ''),
})).filter(entry => entry.file));

const year = lines.flat().some(({ file }) => file.includes('commits') && file.includes(only)) ? await calendar().catch(problem => problem) : null;

/** How one picture is drawn at some width: it knows how high it has to be at least. */
function prepare({ file, words }, w) {
  const [kind, name = kind] = file.replace(/^pictures\/|\.svg$/g, '').split('/');
  if (kind === 'commits') { if (year instanceof Error) throw year; return commits(words, w, year); }
  if (!KINDS[kind]) throw new Error(`I do not know how to draw ${file}`);
  return KINDS[kind](words, w, { name });
}

let problems = 0, size = 0, count = 0;
const write = (file, svg) => {
  const to = new URL(file, home);
  fs.mkdirSync(new URL('.', to), { recursive: true });
  fs.writeFileSync(to, svg);
  size += svg.length;
  count++;
};

for (const line of lines) {
  const made = [];
  for (const entry of line) {
    if (!entry.file.includes(only)) continue;
    // a picture that cannot be drawn keeps its old file, and the others are drawn all the same
    try { made.push([entry, prepare(entry, WIDE[line.length] ?? 100), entry.phone && prepare(entry, PHONE)]); } catch (problem) { problems++; console.log(`${entry.file}: ${problem.message}`); }
  }
  // neighbours are as high as the highest of them
  const high = Math.max(0, ...made.map(([, drawing]) => drawing.least));
  for (const [entry, drawing, small] of made) {
    try { write(entry.file, drawing.draw(high)); if (small) write(entry.phone, small.draw(small.least)); } catch (problem) { problems++; console.log(`${entry.file}: ${problem.message}`); }
  }
}
console.log(`${count} files, ${Math.round(size / 1024)} KB${problems ? `, ${problems} could not be drawn` : ''}`);
if (problems) process.exitCode = 1;
