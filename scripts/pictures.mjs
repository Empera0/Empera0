// The pictures themselves. Every function gets the words from the README and the width in squares,
// and answers how high it has to be at least and how to draw it.
import { C, Grid, picture, widthOf, wrap, dice } from './grid.mjs';
import { BARS, win, raised, groove, button, icons, fade } from './windows.mjs';
import { ICONS, SPARK, HAND } from './icons.mjs';
import { MARKS, TINY } from './marks.mjs';
import { desktop, solar } from './scenes.mjs';

const LINE = 10;      // from one line of words to the next

/** An icon for a word, or for the name of its file. 'Nebim' finds 'Nebim V3', and a word without its own icon gets a plain program window. */
function iconFor(name, file = '') {
  const parts = text => text.toLowerCase().split(/[\s-]+/).filter(Boolean), begins = (long, short) => short.length > 0 && short.every((part, i) => part === long[i]);
  const key = ICONS[name] ? name : Object.keys(ICONS).find(key => begins(parts(key), parts(name)) || begins(parts(name), parts(key))) ?? Object.keys(ICONS).find(key => key.toLowerCase().replace(/[^a-z0-9]/g, '') === file.replace(/-/g, ''));
  return ICONS[key ?? 'Windows Forms'];
}

/** 'Title: one, two, three' */
const titled = words => { const [, title, rest] = words.match(/^(.*?):\s*([\s\S]*)$/) ?? [null, '', words]; return { title, list: rest.split(/,\s*/).map(item => item.trim().replace(/\.$/, '')).filter(Boolean) }; };

// ---------------------------------------------------------------- windows full of icons

function iconWindow(words, w, { bar, status, field = C.white, paper = null, paint = null } = {}) {
  const { title, list } = titled(words), inner = w - 3 - 8 - 4;
  const lineWidth = (name, slot) => Math.max(...wrap(name, slot - 2).slice(0, 2).map(line => widthOf(line)));
  const fits = across => {
    const slot = inner / across;
    if (slot < 42) return false;
    return list.every((name, i) => lineWidth(name, slot) <= slot + 8 && wrap(name, slot - 2).length < 3 && ((i + 1) % across === 0 || !list[i + 1] || (lineWidth(name, slot) + lineWidth(list[i + 1], slot)) / 2 + 3 <= slot));
  };
  let across = list.length;
  while (across > 1 && !fits(across)) across--;
  // rows of about the same length
  across = Math.ceil(list.length / Math.ceil(list.length / across));
  const lines = Math.max(...list.map(name => Math.min(2, wrap(name, inner / across - 2).length))), tall = 32 + 3 + lines * 9 + 5, rows = Math.ceil(list.length / across);
  return {
    least: 16 + 7 + rows * tall + 2 + (status ? 12 : 0) + 4 + 3,
    draw(h) {
      const g = new Grid(w, h), top = new Grid(w, h);
      const room = win(g, 0, 0, w, h, title, { bar, field, status: status && [{ draw: (x, y) => { if (status.mark) g.paste(TINY[status.mark], x, y); g.text(status.words, x + (status.mark ? 12 : 0), y + 1); } }] });
      paint?.(g, room);
      icons(top, room.x + 2, room.y + 7 + Math.max(0, Math.floor((room.h - 9 - rows * tall) / 2)), room.w - 4, list.map(name => ({ name, icon: iconFor(name) })), { across, tall, paper });
      return picture(w, h, words, g.svg() + top.svg());
    },
  };
}

/** Squiggles and triangles, like the curtains and the cups of that time. */
function confetti(g, { x, y, w, h }) {
  const r = dice(7), paper = new Grid(w - 4, h - 4);
  const SHAPES = ['.##....##./#..#..#..#/....##....', '..#../.#.#./#...#/#####', '.###./#...#/#...#/#...#/.###.', '..#../..#../#####/..#../..#..', '##../.##./..##/...#', '#.#.#/.#.#./#.#.#', '###/###/###', '#...#/.#.#./..#..'];
  for (let j = 0; j * 15 < h; j++) for (let i = 0; i * 17 < w; i++) paper.typed(i * 17 + r.from(0, 7), j * 15 + r.from(0, 7), r.of(SHAPES), { '#': r.of([C.pink, C.cyan, C.sun, C.lilac, C.mint]) });
  g.paste(paper, x + 2, y + 2);
}

const skills = (words, w) => iconWindow(words, w, { bar: BARS.hand, status: { mark: 'hand', words: 'without AI' } });
const withAi = (words, w) => iconWindow(words, w, { bar: BARS.ai, status: { mark: 'ai', words: 'with AI' } });
const studied = (words, w) => iconWindow(words, w, { bar: BARS.page, status: { words: `${titled(words).list.length} objects` } });
const likes = (words, w) => iconWindow(words, w, { bar: BARS.page, field: '#f6ecff', paper: C.white, paint: confetti });

/** One under the other, with the words on the right. */
function speaks(words, w) {
  const { title, list } = titled(words), tall = 36;
  return {
    least: 16 + 6 + list.length * tall + 4 + 3,
    draw(h) {
      const g = new Grid(w, h), top = new Grid(w, h), room = win(g, 0, 0, w, h, title, { bar: BARS.page }), step = Math.floor((room.h - 6) / list.length);
      const wide = Math.max(...list.map(name => 32 + 10 + widthOf(name, true))), left = room.x + Math.max(6, Math.floor((room.w - wide) / 2));
      list.forEach((name, i) => { const y = room.y + 3 + i * step + Math.floor((step - 32) / 2); top.paste(iconFor(name), left, y).text(name, left + 42, y + 13, C.black, true); });
      return picture(w, h, words, g.svg() + top.svg());
    },
  };
}

// ---------------------------------------------------------------- one window for each project

/** 'Name: what it is. Written in. With AI.' */
function project(words, w, { name: file }) {
  const [, name, rest] = words.match(/^(.*?):\s*([\s\S]*)$/) ?? [null, words, ''], parts = rest.split(/\.\s+|\.$/).map(part => part.trim()).filter(Boolean);
  const last = /^with(out)? ai$/i, mark = parts.some(part => /^with ai$/i.test(part)) ? 'ai' : 'hand', [what = '', ...code] = parts.filter(part => !last.test(part));
  const left = 50, room = w - 3 - left - 9, lines = wrap(what, room), codes = code.length ? wrap(code.join(', '), room) : [];
  return {
    least: 16 + 8 + Math.max(36, lines.length * LINE + 2 + codes.length * LINE) + 5 + 13 + 4 + 3,
    draw(h) {
      const g = new Grid(w, h), top = new Grid(w, h);
      win(g, 0, 0, w, h, name, { bar: BARS[mark], signs: ['close'], field: null });
      top.paste(iconFor(name, file), 10, 23).paste(MARKS[mark], 5, 44);
      lines.forEach((line, i) => top.text(line, left, 25 + i * LINE));
      codes.forEach((line, i) => top.text(line, left, 27 + (lines.length + i) * LINE, mark === 'ai' ? C.plum : C.navy));
      const label = mark === 'ai' ? 'made with AI' : 'made without AI', foot = h - 3 - 4 - 13;
      groove(g, 4, foot, w - 11, 13);
      top.paste(TINY[mark], 8, foot + 2).text(label, 20, foot + 3);
      return picture(w, h, words, g.svg() + top.svg());
    },
  };
}

// ---------------------------------------------------------------- the two windows at the top

function about(words, w) {
  const lines = wrap(words, w - 3 - 8 - 12);
  return {
    least: 16 + 11 + 9 + lines.length * 11 + 10 + 4 + 3,
    draw(h) {
      const g = new Grid(w, h), room = win(g, 0, 0, w, h, 'about.txt - Notepad', { bar: BARS.page, menu: w < 150 ? ['File', 'Edit', 'Help'] : ['File', 'Edit', 'Search', 'Help'] });
      const top = new Grid(w, h);
      lines.forEach((line, i) => top.text(line, room.x + 6, room.y + 6 + i * 11));
      const x = room.x + 8 + widthOf(lines.at(-1)), y = room.y + 4 + (lines.length - 1) * 11;
      return picture(w, h, words, `${g.svg()}${top.svg()}<path class="caret" stroke="#000" d="M${x + 0.5} ${y + 0.5}v10"/>`, '.caret{animation:b 1.1s step-end infinite}@keyframes b{50%{visibility:hidden}}');
    },
  };
}

/** 'Symbols. Hand: … Star: …' */
function symbols(words, w) {
  const rows = [['hand', /Hand:\s*([^.]*)\./], ['ai', /Star:\s*([^.]*)\./]].map(([mark, where]) => ({ mark, lines: wrap(words.match(where)?.[1] ?? '', w - 3 - 32 - 8) }));
  const tall = row => Math.max(17, row.lines.length * LINE + 3), body = rows.reduce((sum, row) => sum + tall(row), 0);
  return {
    least: 16 + 7 + body + 5 + 17 + 8 + 3,
    draw(h) {
      const g = new Grid(w, h), top = new Grid(w, h);
      win(g, 0, 0, w, h, 'Symbols', { bar: BARS.page, signs: ['close'], field: null });
      let y = 23 + Math.max(0, Math.floor((h - this.least) / 2));
      for (const row of rows) {
        top.paste(MARKS[row.mark], 12, y + Math.floor((tall(row) - 14) / 2));
        row.lines.forEach((line, i) => top.text(line, 32, y + Math.floor((tall(row) - row.lines.length * LINE) / 2) + 2 + i * LINE));
        y += tall(row);
      }
      button(g, Math.round((w - 3) / 2) - 24, h - 3 - 8 - 17, 48, 17, 'OK', { focus: true });
      return picture(w, h, words, g.svg() + top.svg());
    },
  };
}

// ---------------------------------------------------------------- the big titles between the parts

const FOLDER = new Grid(15, 12).typed(0, 0, '.kkkkk........./kyyyyyk......../kyyyyyykkkkkkk./kkkkkkkkkkkkkk./klllllllllllgk./klyyyyyyyyyygk./klyyyyyyyyyygk./klyyyyyyyyyygk./klyyyyyyyyyygk./klyyyyyyyyyygk./kggggggggggggk./kkkkkkkkkkkkkk.', { k: C.black, y: C.sun, l: C.lemon, g: C.gold });
const HEADINGS = { know: [BARS.hand, HAND], 'with-ai': [BARS.ai, SPARK], projects: [BARS.page, FOLDER] };

/** Bold lines of about the same length. */
function evenly(words, room) {
  const most = wrap(words, room, true).length;
  for (let width = 30; width < room; width++) { const lines = wrap(words, width, true); if (lines.length === most && lines.every(line => widthOf(line, true) <= width)) return lines; }
  return wrap(words, room, true);
}

function heading(words, w, { name }) {
  const [bar, mark] = HEADINGS[name] ?? [BARS.page, null], text = new Grid(widthOf(words) + 4, 14).text(words, 1, 2, C.white), large = text.doubled();
  const left = mark ? 27 : 10, fits = large.w + left + 8 < w && w > 200, lines = fits ? [] : evenly(words, w - 3 - left - 8);
  return {
    least: fits ? 30 : 19 + lines.length * 11,
    draw(h) {
      const g = new Grid(w, h), top = new Grid(w, h), ww = w - 3, hh = h - 3;
      g.where((i, j) => (Math.floor(i) + Math.floor(j)) % 2, C.grape, 3, 3, w, h);
      raised(g, 0, 0, ww, hh);
      fade(g, 3, 3, ww - 6, hh - 6, bar);
      if (mark) top.paste(mark, 9, Math.round((hh - mark.h) / 2));
      if (fits) { const dark = new Grid(large.w, large.h).paste(large).swap(C.white, C.black); top.paste(dark, left + 1, 4).paste(large, left, 3); }
      else lines.forEach((line, i) => top.text(line, left + 1, 11 + i * 11, C.black, true).text(line, left, 10 + i * 11, C.white, true));
      return picture(w, h, words, g.svg() + top.svg());
    },
  };
}

// ---------------------------------------------------------------- the small buttons with the links

const LINKS = {
  website: { face: [C.night, C.dusk, C.grape], ink: C.cyan, draw: g => g.paste(ICONS['oguzgorencan.com'], 0, 0) },
  linkedin: { face: ['#063b78', '#0a66c2'], ink: C.white },
  discord: { face: ['#3b2f9e', '#6a5cf0'], ink: C.white },
  instagram: { face: ['#5b1f8a', '#c9349f', '#ff9a76'], ink: C.white },
};
const SIGN = {
  website: '..#####../.#..#..#./#..###..#/#########/#..#.#..#/#########/#..###..#/.#..#..#./..#####..',
  linkedin: '...###.../...#.#.../#########/#.......#/#.......#/####.####/#..###..#/#.......#/#########',
  discord: '#########/#.......#/#.#.#.#.#/#.......#/#########/..##...../..#....../........./.........',
  instagram: '..###..../#########/#.......#/#..###..#/#.#...#.#/#.#...#.#/#..###..#/#.......#/#########',
};

/** 88 by 31, the size every link button had. */
function link(words, w, { name }) {
  const { face, ink } = LINKS[name] ?? LINKS.website;
  return {
    least: 31,
    draw() {
      const g = new Grid(88, 31), top = new Grid(88, 31);
      raised(g, 0, 0, 88, 31);
      fade(g, 2, 2, 84, 27, face, true);
      const sign = new Grid(9, 9).typed(0, 0, SIGN[name] ?? SIGN.website, { '#': C.white }), lines = wrap(words, 66), bold = lines.every(line => widthOf(line, true) < 66);
      const block = sign.doubled(), left = 25 + Math.round((60 - Math.max(...lines.map(line => widthOf(line, bold)))) / 2);
      top.paste(new Grid(18, 18).paste(block).swap(C.white, C.black), 6, 8).paste(block, 5, 7);
      lines.forEach((line, i) => top.text(line, left + 1, 13 + i * 9 - (lines.length - 1) * 4, C.black, bold).text(line, left, 12 + i * 9 - (lines.length - 1) * 4, ink, bold));
      return picture(88, 31, words, `${g.svg()}${top.svg()}<path class="lit" stroke="${C.sun}" d="M1.5 1.5h85v28h-85z"/>`, `.lit{visibility:hidden;animation:l 2.4s step-end infinite;animation-delay:${-0.6 * Object.keys(LINKS).indexOf(name)}s}@keyframes l{0%{visibility:visible}25%{visibility:hidden}}`);
    },
  };
}

// ---------------------------------------------------------------- the end of the page

/** What the screen said before you could press the power button. */
function goodbye(words, w) {
  const text = new Grid(widthOf(words) + 4, 14).text(words, 2, 2, C.orange), large = text.doubled(), fits = large.w + 20 < w, lines = wrap(words, w - 16);
  return {
    least: fits ? 54 : 24 + lines.length * 11,
    draw(h) {
      const g = new Grid(w, h), top = new Grid(w, h);
      g.box(0, 0, w, h, C.black);
      if (fits) top.paste(large, Math.round((w - large.w) / 2), Math.round((h - 20) / 2));
      else lines.forEach((line, i) => top.centred(line, w / 2, 12 + i * 11, C.orange));
      return picture(w, h, words, g.svg() + top.svg());
    },
  };
}

export const KINDS = { desktop, about, symbols, headings: heading, skills, 'with-ai': withAi, studied, solar, projects: project, speaks, likes, links: link, goodbye };
