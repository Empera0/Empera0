// The parts every old Windows window was made of: the raised frame, the title bar, the menu, the sunken fields and the buttons.
import { C, Grid, widthOf, wrap, mix } from './grid.mjs';

/** Title bars. Blue is for what I use on my own, pink is for what I use with AI, and the rest is purple. */
export const BARS = {
  hand: [C.navy, '#0b2fa3', '#0f5cba', C.sky],
  ai: ['#ff2e97', '#e03bc0', '#a955ef', '#5f8dff', '#21c7e8'],
  page: ['#3a1078', '#5b1f9a', '#8b3fc4', '#c069e0'],
};

/** Goes from colour to colour, from the left to the right, or down. */
export function fade(grid, x, y, w, h, colours, down = false) {
  const long = down ? h : w, parts = colours.length - 1, steps = Math.max(parts, Math.min(parts * 4, Math.floor(long / 5)));
  const rgb = colour => { const hex = colour.slice(1), full = hex.length === 3 ? [...hex].map(d => d + d).join('') : hex; return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16)); };
  const shades = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * parts, k = Math.min(parts - 1, Math.floor(t)), a = rgb(colours[k]), b = rgb(colours[k + 1]);
    return '#' + a.map((value, c) => Math.round(value + (b[c] - value) * (t - k)).toString(16).padStart(2, '0')).join('');
  });
  const edges = shades.map((_, i) => Math.round((i / (steps + 1)) * long)).concat(long);
  shades.forEach((shade, i) => {
    const from = edges[i], size = edges[i + 1] - from;
    if (down) grid.box(x, y + from, w, size, shade); else grid.box(x + from, y, size, h, shade);
  });
  // chequers where one shade meets the next
  shades.slice(1).forEach((shade, i) => {
    const at = edges[i + 1] - 1;
    for (let k = 0; k < (down ? w : h); k++) if (k % 2) grid.dot(down ? x + k : x + at, down ? y + at : y + k, shade);
  });
  return grid;
}

export const raised = (g, x, y, w, h, face = C.face) => g.box(x, y, w, h, face).rim(x, y, w, h, C.white, C.black).rim(x + 1, y + 1, w - 2, h - 2, face === C.face ? C.light : face, C.shade);
export const sunken = (g, x, y, w, h, face = C.white) => g.box(x, y, w, h, face).rim(x, y, w, h, C.shade, C.white).rim(x + 1, y + 1, w - 2, h - 2, C.black, C.light);
/** The flat kind of field at the bottom of a window. */
export const groove = (g, x, y, w, h) => g.rim(x, y, w, h, C.shade, C.white);

export function button(g, x, y, w, h, words, { focus = false } = {}) {
  raised(g, x, y, w, h);
  if (focus) g.rim(x - 1, y - 1, w + 2, h + 2, C.black).where((i, j) => (Math.floor(i) + Math.floor(j)) % 2, C.black, x + 4, y + 3, x + w - 4, y + 4).where((i, j) => (Math.floor(i) + Math.floor(j)) % 2, C.black, x + 4, y + h - 4, x + w - 4, y + h - 3)
    .where((i, j) => (Math.floor(i) + Math.floor(j)) % 2, C.black, x + 3, y + 3, x + 4, y + h - 3).where((i, j) => (Math.floor(i) + Math.floor(j)) % 2, C.black, x + w - 4, y + 3, x + w - 3, y + h - 3);
  return g.centred(words, x + w / 2, y + Math.floor((h - 7) / 2), C.black);
}

const SIGNS = { close: '#...#/.#.#./..#../.#.#./#...#', big: '######/######/#....#/#....#/######', small: '..../..../..../..../####' };

/** How much room a window needs around what is in it. */
export const ROOM = { side: 5, top: 17, bottom: 5, menu: 11, status: 12, shadow: 3 };

/**
 * A window with its shadow. It returns where the inside is.
 * bar: the colours of the title bar. signs: which buttons are on it. menu: words. status: one field for each entry.
 */
export function win(g, x, y, w, h, title, { bar = BARS.page, signs = ['small', 'big', 'close'], menu = null, status = null, icon = null, shadow = true, field = C.white } = {}) {
  if (shadow) g.where((i, j) => (Math.floor(i) + Math.floor(j)) % 2, C.grape, x + 3, y + 3, x + w, y + h);
  if (shadow) { w -= ROOM.shadow; h -= ROOM.shadow; }
  g.box(x, y, w, h, C.face).rim(x, y, w, h, C.light, C.black).rim(x + 1, y + 1, w - 2, h - 2, C.white, C.shade);
  fade(g, x + 3, y + 3, w - 6, 12, bar);
  let right = x + w - 4;
  for (const sign of [...signs].reverse()) {
    right -= 10;
    raised(g, right, y + 4, 10, 10).typed(right + (sign === 'big' ? 2 : sign === 'small' ? 2 : 2), y + 6, SIGNS[sign], { '#': C.black });
    if (sign === 'close') right -= 1;
  }
  let left = x + 6;
  if (icon) { g.paste(icon, x + 5, y + 9 - Math.ceil(icon.h / 2)); left = x + 7 + icon.w; }
  // a title that is too long ends with dots, like it did then
  const room = right - left - 2, bold = widthOf(title, true) <= room;
  let words = title;
  while (widthOf(words, bold) > room && words.length > 4) words = `${words.replace(/\.\.\.$/, '').slice(0, -1).trimEnd()}...`;
  g.text(words, left, y + 5, C.white, bold);

  let top = y + 16, bottom = y + h - 4;
  if (menu) {
    let at = x + 7;
    for (const word of menu) { g.text(word, at, top + 1).box(at, top + 9, widthOf(word[0]), 1, C.black); at += widthOf(word) + 8; }
    top += ROOM.menu;
  }
  if (status) {
    bottom -= ROOM.status;
    let at = x + 4;
    const total = w - 8, fixed = status.slice(1).reduce((sum, entry) => sum + entry.width + 2, 0);
    for (const [i, entry] of status.entries()) {
      const wide = i ? entry.width : total - fixed;
      groove(g, at, bottom + 1, wide, 12);
      entry.draw(at + 3, bottom + 3, wide - 6);
      at += wide + 2;
    }
  }
  if (field) sunken(g, x + 4, top, w - 8, bottom - top, field);
  return { x: x + 4, y: top, w: w - 8, h: bottom - top };
}

/** Pictures with their names under them, side by side, as they lay on a desktop. */
export function icons(g, x, y, w, list, { across, tall, ink = C.black, paper = null } = {}) {
  const slot = w / across;
  list.forEach((entry, i) => {
    const row = Math.floor(i / across), inRow = Math.min(across, list.length - row * across), top = y + row * tall;
    let cx = x + (w - inRow * slot) / 2 + ((i % across) + 0.5) * slot;
    const lines = wrap(entry.name, slot - 2).slice(0, 2), half = Math.max(...lines.map(line => widthOf(line))) / 2 + 1;
    // a long name at the side moves in a little, so that it does not touch the frame
    cx = Math.max(x + half, Math.min(x + w - half, cx));
    g.paste(entry.icon, Math.round(cx - entry.icon.w / 2), top);
    lines.forEach((line, k) => {
      const wide = widthOf(line), at = Math.round(cx - wide / 2), down = top + entry.icon.h + 3 + k * 9;
      if (paper) g.box(at - 1, down - 1, wide + 2, 9, paper);
      g.text(line, at, down, ink);
    });
  });
  return g;
}

export { mix, Grid, C };
