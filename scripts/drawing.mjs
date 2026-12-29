// What both pictures share: the colours, the stones and the letters.

export const C = {
  space: '#1c3959', night: '#122a45',
  ice: '#e2eef4', line: '#b8d0da', slate: '#7f9dbb', stone: '#48698f',
  mint: '#1cf2b0', teal: '#1fb79c', sea: '#2c84e6',
  pink: '#ff62bd', rose: '#d93a97', blush: '#ffb0dd', lilac: '#a7a6f4', lime: '#dcf266',
};

export const f = n => String(Math.round(n * 10) / 10);
export const deg = r => (r * 180) / Math.PI, rad = d => (d * Math.PI) / 180;

/** Random numbers that come out the same every time, so the picture does too. */
export function rng(seed) {
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + (b - a) * next();
  next.pick = list => list[Math.floor(next() * list.length)];
  return next;
}

/** A small uneven pebble. `slim` is how much longer than wide it may get. */
export function pebble(r, x, y, size, slim = 1.5) {
  const n = size < 1.6 ? 4 : size < 3 ? 5 : size < 6.5 ? 7 : 9, long = r.range(1, slim), turn = r.range(0, 6.3), start = r.range(0, 6.3);
  let d = '', was;
  for (let i = 0; i < n; i++) {
    const a = start + (i / n) * 6.283, s = size * r.range(0.8, 1.15), u = Math.cos(a) * s * long, v = Math.sin(a) * s;
    const p = [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)].map(q => Math.round(q * 10) / 10);
    d += was ? `${f(p[0] - was[0])} ${f(p[1] - was[1])} ` : `M${p[0]} ${p[1]}l`;
    was = p;
  }
  return `${d.trimEnd()}z`;
}

// ---------------------------------------------------------------- lettering
// The letters are lines, not a font: a picture in a README cannot load one. Width and path, 100 high.

const LETTERS = {
  A: [72, 'M0 100L36 0L72 100M13 66H59'],
  B: [62, 'M0 49H38C54 49 62 58 62 74C62 91 54 100 38 100H0V0H36C50 0 57 9 57 24C57 40 50 49 36 49'],
  C: [68, 'M68 18C60 6 49 0 37 0C13 0 0 20 0 50C0 80 13 100 37 100C49 100 60 94 68 82'],
  D: [70, 'M0 0H30C57 0 70 19 70 50C70 81 57 100 30 100H0Z'],
  E: [56, 'M56 0H0V100H56M0 49H48'],
  F: [54, 'M54 0H0V100M0 50H46'],
  G: [72, 'M70 19C62 6 51 0 38 0C13 0 0 20 0 50C0 80 13 100 38 100C52 100 64 94 72 84V53H42'],
  H: [66, 'M0 0V100M66 0V100M0 49H66'],
  I: [0, 'M0 0V100'],
  J: [40, 'M40 0V70C40 90 33 100 20 100C8 100 0 92 0 78'],
  K: [64, 'M0 0V100M61 0L0 62M23 40L64 100'],
  L: [52, 'M0 0V100H52'],
  M: [82, 'M0 100V0L41 62L82 0V100'],
  N: [68, 'M0 100V0L68 100V0'],
  O: [96, 'M48 0C18 0 0 20 0 50C0 80 18 100 48 100C78 100 96 80 96 50C96 20 78 0 48 0Z'],
  P: [62, 'M0 100V0H38C55 0 62 11 62 28C62 45 55 56 38 56H0'],
  Q: [96, 'M48 0C18 0 0 20 0 50C0 80 18 100 48 100C78 100 96 80 96 50C96 20 78 0 48 0ZM60 72L94 104'],
  R: [64, 'M0 100V0H38C55 0 62 11 62 27C62 44 55 54 38 54H0M36 54L64 100'],
  S: [60, 'M58 16C52 5 43 0 31 0C13 0 3 9 3 25C3 42 17 46 31 50C47 54 60 59 60 76C60 91 49 100 31 100C15 100 6 94 0 82'],
  T: [68, 'M0 0H68M34 0V100'],
  U: [68, 'M0 0V64C0 88 12 100 34 100C56 100 68 88 68 64V0'],
  V: [70, 'M0 0L35 100L70 0'],
  W: [104, 'M0 0L26 100L52 22L78 100L104 0'],
  X: [66, 'M0 0L66 100M66 0L0 100'],
  Y: [68, 'M0 0L34 52L68 0M34 52V100'],
  Z: [64, 'M2 0H62L0 100H64'],
  0: [62, 'M31 0C11 0 0 19 0 50C0 81 11 100 31 100C51 100 62 81 62 50C62 19 51 0 31 0Z'],
  1: [26, 'M0 22L26 0V100'],
  2: [58, 'M2 24C4 9 14 0 29 0C46 0 56 10 56 26C56 40 48 50 36 62L0 100H58'],
  3: [58, 'M3 17C8 6 17 0 29 0C45 0 55 9 55 24C55 39 45 47 29 47H20M29 47C47 47 58 57 58 73C58 90 46 100 29 100C15 100 5 94 0 82'],
  4: [64, 'M48 100V0L0 70H64'],
  5: [58, 'M52 0H10L5 46C11 40 19 37 29 37C47 37 58 49 58 68C58 88 46 100 28 100C14 100 5 94 0 83'],
  6: [60, 'M52 12C47 4 40 0 32 0C11 0 0 21 0 54C0 84 11 100 31 100C49 100 60 88 60 69C60 50 49 39 32 39C17 39 4 49 0 62'],
  7: [56, 'M0 0H56L18 100'],
  8: [60, 'M30 47C14 47 5 38 5 24C5 9 15 0 30 0C45 0 55 9 55 24C55 38 46 47 30 47C12 47 0 57 0 73C0 90 12 100 30 100C48 100 60 90 60 73C60 57 48 47 30 47Z'],
  9: [60, 'M8 88C13 96 20 100 28 100C49 100 60 79 60 46C60 16 49 0 29 0C11 0 0 12 0 31C0 50 11 61 28 61C43 61 56 51 60 38'],
  '-': [40, 'M0 52H40'],
};
export const SIZE = 18;                // height of a label
const GAP = 0.66;                      // space between its letters
const BLANK = { ' ': 1.2, '\u2009': 0.55 };
const used = new Set();
const letter = (ch, how) => { used.add(ch); return `<use href="#c${ch.codePointAt(0)}" transform="${how}"/>`; };
export const letterDefs = () => [...used].map(ch => {
  const [width, path] = LETTERS[ch], k = SIZE / 100;
  const d = path.replace(/([A-Z])([^A-Z]*)/g, (_, cmd, list) => cmd + (list.trim() ? list.trim().split(/[\s,]+/).map(Number) : [])
    .map((n, i) => f((cmd === 'H' || (cmd !== 'V' && i % 2 === 0) ? n - width / 2 : n - 100) * k)).join(' '));
  return `<path id="c${ch.codePointAt(0)}" d="${d}"/>`;
}).join('');
const steps = (text, size) => [...text].map(ch => {
  if (ch in BLANK) return BLANK[ch] * size;
  if (!LETTERS[ch]) throw new Error(`there is no letter for "${ch}" yet, add it to LETTERS`);
  return (LETTERS[ch][0] / 100) * size + GAP * size;
});

/** LastCircle becomes LAST CIRCLE with a narrow gap. A name keeps its own spelling in the list and stays readable in capitals. */
export const caps = name => name.replace(/([a-z])(?=[A-Z])/g, '$1\u2009').toUpperCase();

/** A straight word. x is its left edge, y its base line. */
export function word(text, x, y, size = SIZE) {
  let out = '';
  for (const [i, wide] of steps(text, size).entries()) {
    if (!(text[i] in BLANK)) out += letter(text[i], `translate(${f(x + (wide - GAP * size) / 2)} ${f(y)})${size === SIZE ? '' : `scale(${f((size / SIZE) * 10) / 10})`}`);
    x += wide;
  }
  return out;
}
let names = 0;
/** The same letters twice: a wide rim in the colour of space, then the letters themselves. */
export const rimmed = letters => { const id = `n${++names}`; return `<use href="#${id}" class="rim"/><g id="${id}">${letters}</g>`; };
export const widthOf = (text, size = SIZE) => steps(text, size).reduce((a, b) => a + b, 0) - GAP * size;

/** A word along a circle, from the angle `start` on, clockwise. Flipped, it stays readable in the lower half. */
export function arc(text, radius, start, flip) {
  let a = start * rad(1) * (radius + SIZE / 2), out = '';
  const list = [...text], fine = n => String(Math.round(n * 1000) / 1000), wide = steps(text, SIZE);
  if (flip) { list.reverse(); wide.reverse(); }
  for (const [i, ch] of list.entries()) {
    const angle = deg((a + (wide[i] - GAP * SIZE) / 2) / (radius + SIZE / 2));
    if (!(ch in BLANK)) out += letter(ch, flip ? `rotate(${fine(angle - 90)})translate(0 ${f(radius + SIZE)})` : `rotate(${fine(angle + 90)})translate(0 ${f(-radius)})`);
    a += wide[i];
  }
  return out;
}

/** The style of all lettering. The rim keeps lines and stones away from it. */
export const LETTERING = `.rim{stroke:${C.space};stroke-width:13}.word{fill:none;stroke:${C.ice};stroke-width:2.7;stroke-linecap:round;stroke-linejoin:round}`;
