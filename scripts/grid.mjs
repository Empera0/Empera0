// The drawing board. Everything is drawn on a grid of big square pixels, the way old screens did it,
// and then written down as SVG. One square is two pixels wide on the page.

export const C = {
  // the sixteen colours every old Windows had, as far as they are needed
  black: '#000', white: '#fff', face: '#c0c0c0', light: '#dfdfdf', shade: '#808080', navy: '#000080', sky: '#1084d0', teal: '#008080',
  // and the sunset
  night: '#12062e', dusk: '#2b1055', grape: '#5b1f8a', plum: '#8e2aa8', rose: '#e0389e', pink: '#ff71ce', blush: '#ffb8e4',
  peach: '#ff9a76', sun: '#ffd166', lemon: '#fff3a0', cyan: '#2de2e6', ice: '#b5f6ff', sea: '#0aa3b5', blue: '#3f5bff', lilac: '#b79bff',
  mint: '#3ddc97', leaf: '#0f8f63', red: '#f0325a', brown: '#9a4b2c', sand: '#e8cf9f', orange: '#f58a2e', gold: '#d9a441', steel: '#9aa4bf', slate: '#4a4a68', note: '#ffffe1',
};

// ---------------------------------------------------------------- the letters

// Seven squares high for a capital letter. A number in front says how many squares lower the letter starts.
const LETTERS = {
  A: '.###./#...#/#...#/#####/#...#/#...#/#...#', B: '####./#...#/#...#/####./#...#/#...#/####.', C: '.###./#...#/#..../#..../#..../#...#/.###.',
  D: '####./#...#/#...#/#...#/#...#/#...#/####.', E: '####/#.../#.../###./#.../#.../####', F: '####/#.../#.../###./#.../#.../#...',
  G: '.###./#...#/#..../#..##/#...#/#...#/.###.', H: '#...#/#...#/#...#/#####/#...#/#...#/#...#', I: '###/.#./.#./.#./.#./.#./###',
  J: '...#/...#/...#/...#/...#/#..#/.##.', K: '#...#/#..#./#.#../##.../#.#../#..#./#...#', L: '#.../#.../#.../#.../#.../#.../####',
  M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#', N: '#...#/##..#/##..#/#.#.#/#..##/#..##/#...#', O: '.###./#...#/#...#/#...#/#...#/#...#/.###.',
  P: '####./#...#/#...#/####./#..../#..../#....', Q: '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#', R: '####./#...#/#...#/####./#.#../#..#./#...#',
  S: '.###./#...#/#..../.###./....#/#...#/.###.', T: '#####/..#../..#../..#../..#../..#../..#..', U: '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
  V: '#...#/#...#/#...#/#...#/.#.#./.#.#./..#..', W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#', X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  Y: '#...#/#...#/.#.#./..#../..#../..#../..#..', Z: '#####/....#/...#./..#../.#.../#..../#####',
  a: '2.##./...#/.###/#..#/.###', b: '#.../#.../###./#..#/#..#/#..#/###.', c: '2.##/#../#../#../.##', d: '...#/...#/.###/#..#/#..#/#..#/.###',
  e: '2.##./#..#/####/#.../.###', f: '.##/.#./###/.#./.#./.#./.#.', g: '2.###/#..#/#..#/#..#/.###/...#/.##.', h: '#.../#.../###./#..#/#..#/#..#/#..#',
  i: '#/./#/#/#/#/#', j: '.#/../.#/.#/.#/.#/.#/.#/#.', k: '#.../#.../#..#/#.#./##../#.#./#..#', l: '#/#/#/#/#/#/#', m: '2####./#.#.#/#.#.#/#.#.#/#.#.#',
  n: '2###./#..#/#..#/#..#/#..#', o: '2.##./#..#/#..#/#..#/.##.', p: '2###./#..#/#..#/#..#/###./#.../#...', q: '2.###/#..#/#..#/#..#/.###/...#/...#',
  r: '2#.#/##./#../#../#..', s: '2.###/#.../.##./...#/###.', t: '1.#./###/.#./.#./.#./.##', u: '2#..#/#..#/#..#/#..#/.###', v: '2#...#/#...#/.#.#./.#.#./..#..',
  w: '2#...#/#.#.#/#.#.#/#.#.#/.#.#.', x: '2#...#/.#.#./..#../.#.#./#...#', y: '2#..#/#..#/#..#/#..#/.###/...#/.##.', z: '2####/..#./.#../#.../####',
  0: '.##./#..#/#..#/#..#/#..#/#..#/.##.', 1: '.#./##./.#./.#./.#./.#./###', 2: '.##./#..#/...#/..#./.#../#.../####', 3: '.##./#..#/...#/.##./...#/#..#/.##.',
  4: '...#/..##/.#.#/#..#/####/...#/...#', 5: '####/#.../###./...#/...#/#..#/.##.', 6: '.##./#.../#.../###./#..#/#..#/.##.', 7: '####/...#/...#/..#./..#./.#../.#..',
  8: '.##./#..#/#..#/.##./#..#/#..#/.##.', 9: '.##./#..#/#..#/.###/...#/...#/.##.',
  '.': '6#', ',': '6.#/#.', ':': '3#/./#', ';': '3.#/../.#/#.', '!': '#/#/#/#/#/./#', '?': '.##./#..#/...#/..#./.#../..../.#..', "'": '#/#', '"': '#.#/#.#',
  '-': '4###', '_': '7####', '/': '..#/..#/.#./.#./.#./#../#..', '\\': '#../#../.#./.#./.#./..#/..#', '(': '.#/#./#./#./#./#./#./.#', ')': '#./.#/.#/.#/.#/.#/.#/#.',
  '[': '##/#./#./#./#./#./#./##', ']': '##/.#/.#/.#/.#/.#/.#/##', '+': '2..#../..#../#####/..#../..#..', '#': '1.#.#./#####/.#.#./#####/.#.#.',
  '&': '.#.../#.#../#.#../.#.../#.#.#/#..#./.##.#', '@': '.####./#....#/#.##.#/#.##.#/#.###./#...../.####.', '%': '##..#/##..#/...#./..#../.#.../#..##/#..##',
  '*': '1#.#/.#./#.#', '=': '3####/..../####', '<': '2..#/.#./#../.#./..#', '>': '2#../.#./..#/.#./#..', '|': '#/#/#/#/#/#/#/#', '~': '3.#.#/#.#.', '·': '4#', '♥': '1.#.#./#####/#####/.###./..#..',
  ı: '2#/#/#/#/#', ç: '2.##/#../#../#../.##/.#./#..', ş: '2.###/#.../.##./...#/###./.#../#...', Ç: '.###./#...#/#..../#..../#..../#...#/.###./..#../.#...', Ş: '.###./#...#/#..../.###./....#/#...#/.###./..#../.#...',
};
// letters with something above them: the plain letter, what goes on top, and how high
const TOPS = { ğ: ['g', '#..#/.##.', -1], ü: ['u', '#..#', 0], ö: ['o', '#..#', 0], Ğ: ['G', '#...#/.###.', -3], Ü: ['U', '#...#', -2], Ö: ['O', '#...#', -2], İ: ['I', '.#.', -2] };
// bold letters are the plain ones twice, one square apart; these would fill up that way
const BOLD = {
  M: '##...##/###.###/#######/##.#.##/##...##/##...##/##...##', W: '##...##/##...##/##...##/##.#.##/#######/###.###/##...##', m: '2#######./##.##.##/##.##.##/##.##.##/##.##.##', w: '2##.#.##/##.#.##/##.#.##/#######/.##.##.',
};
const SPACE = 3;
// signs that other keyboards make, and what is drawn for them
const SAME = { '“': '"', '”': '"', '„': '"', '‘': "'", '’': "'", '–': '-', '—': '-', '•': '·', '\u00a0': ' ' };

const glyphs = new Map();
/** The squares of one letter, as [x, y] pairs, and how wide it is. */
function glyph(letter, bold = false) {
  // é is drawn as e, and a sign that nobody has drawn as a question mark
  if (!LETTERS[letter] && !TOPS[letter]) letter = SAME[letter] ?? letter.normalize('NFD')[0];
  const name = letter + (bold ? '*' : '');
  if (!glyphs.has(name)) {
    const [base, top, high] = TOPS[letter] ?? [letter], text = (bold && BOLD[base]) || (LETTERS[base] ?? LETTERS['?']), low = /^\d[.#]/.test(text) ? Number(text[0]) : 0;
    const squares = [], add = (rows, y) => rows.split('/').forEach((row, j) => [...row].forEach((mark, i) => mark === '#' && squares.push([i, y + j])));
    add(low ? text.slice(1) : text, low);
    if (top) add(top, high);
    if (bold && !BOLD[base]) for (const [i, j] of [...squares]) squares.push([i + 1, j]);
    glyphs.set(name, { squares, width: text.replace(/^\d(?=[.#])/, '').split('/')[0].length + (bold && !BOLD[base]) });
  }
  return glyphs.get(name);
}

/** How many squares wide some words are. */
export const widthOf = (words, bold = false) => [...words].reduce((sum, letter) => sum + (letter === ' ' ? SPACE : glyph(letter, bold).width + 1), -1);

/** Breaks words into lines that are not wider than that. */
export function wrap(words, width, bold = false) {
  const lines = [];
  for (const word of words.split(' ')) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && widthOf(longer, bold) <= width) lines[lines.length - 1] = longer; else lines.push(word);
  }
  return lines;
}

// ---------------------------------------------------------------- the grid

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Between 0 and 1, different for neighbouring squares: what old programs used to mix two colours. */
export const mix = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

export class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.squares = new Array(w * h).fill('');
    this.under = new Array(w * h).fill('');
    this.boxes = [];
  }

  at(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? '' : this.squares[y * this.w + x]; }

  dot(x, y, colour) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.squares[y * this.w + x] = colour;
    return this;
  }

  /** Every square where the test says yes. The colour can be a function of the place. */
  where(test, colour, x0 = 0, y0 = 0, x1 = this.w, y1 = this.h) {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, x1); x++) {
      if (test(x + 0.5, y + 0.5)) this.squares[y * this.w + x] = typeof colour === 'function' ? colour(x, y) : colour;
    }
    return this;
  }

  box(x, y, w, h, colour) {
    this.where(() => true, colour, x, y, x + w, y + h);
    if (typeof colour === 'string' && w * h >= 30 && w > 1 && h > 1) {
      const a = Math.max(0, x), b = Math.max(0, y), c = Math.min(this.w, x + w), d = Math.min(this.h, y + h);
      this.boxes.push([a, b, c - a, d - b, colour]);
      for (let j = b; j < d; j++) for (let i = a; i < c; i++) this.under[j * this.w + i] = colour;
    }
    return this;
  }

  /** A thin frame: one colour for the top and the left, another for the right and the bottom. */
  rim(x, y, w, h, colour, other = colour) {
    return this.box(x, y, w, 1, colour).box(x, y, 1, h, colour).box(x, y + h - 1, w, 1, other).box(x + w - 1, y, 1, h, other);
  }

  disc(cx, cy, rx, colour, ry = rx) { return this.where((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, colour, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1); }

  /** The line around a disc, one square thick. */
  ring(cx, cy, rx, colour, ry = rx) {
    const inside = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    return this.where((x, y) => inside(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1)), colour, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1);
  }

  /** A filled shape through its corners, given as 'x,y x,y …'. */
  shape(corners, colour) {
    const p = corners.split(' ').map(pair => pair.split(',').map(Number)), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => p.reduce((odd, [ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length]; return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !odd : odd; }, false);
    return this.where(inside, colour, Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1);
  }

  /** A line from corner to corner, given as 'x,y x,y …'. */
  line(corners, colour, thick = 1) {
    const p = corners.split(' ').map(pair => pair.split(',').map(Number)), off = Math.floor((thick - 1) / 2);
    const put = (x, y) => this.box(x - off, y - off, thick, thick, colour);
    if (p.length === 1) return put(...p[0]);
    for (let i = 0; i + 1 < p.length; i++) {
      let [x, y] = p[i];
      const [u, v] = p[i + 1], dx = Math.abs(u - x), dy = -Math.abs(v - y), sx = Math.sign(u - x), sy = Math.sign(v - y);
      for (let wrong = dx + dy; ;) {
        put(x, y);
        if (x === u && y === v) break;
        const twice = 2 * wrong;
        if (twice >= dy) { wrong += dy; x += sx; }
        if (twice <= dx) { wrong += dx; y += sy; }
      }
    }
    return this;
  }

  /** A small drawing typed in with the keyboard: every sign is a square, and the key says which colour it has. */
  typed(x, y, rows, key) {
    rows.trim().split(/\s*\n\s*|\//).forEach((row, j) => [...row].forEach((sign, i) => key[sign] && this.dot(x + i, y + j, key[sign])));
    return this;
  }

  /** Puts another grid on top. */
  paste(other, x = 0, y = 0, turned = false) {
    for (let j = 0; j < other.h; j++) for (let i = 0; i < other.w; i++) {
      const colour = other.squares[j * other.w + (turned ? other.w - 1 - i : i)];
      if (colour) this.dot(x + i, y + j, colour);
    }
    return this;
  }

  /** Changes one colour into another, where the test says yes. */
  swap(from, to, test = () => true) {
    return this.where((x, y) => this.at(x - 0.5, y - 0.5) === from && test(x, y), to);
  }

  /** A thin line around everything that is there. */
  edge(colour = C.black) {
    const around = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (!this.at(x, y) && (this.at(x - 1, y) || this.at(x + 1, y) || this.at(x, y - 1) || this.at(x, y + 1))) around.push([x, y]);
    }
    for (const [x, y] of around) this.dot(x, y, colour);
    return this;
  }

  /** Words with the top of the capital letters at y. */
  text(words, x, y, colour = C.black, bold = false) {
    for (const letter of words) {
      if (letter === ' ') { x += SPACE; continue; }
      const { squares, width } = glyph(letter, bold);
      for (const [i, j] of squares) this.dot(x + i, y + j, typeof colour === 'function' ? colour(x + i, y + j) : colour);
      x += width + 1;
    }
    return this;
  }

  centred(words, x, y, colour, bold) { return this.text(words, Math.round(x - widthOf(words, bold) / 2), y, colour, bold); }

  /** The same drawing three times as big, with the stairs in it made smoother. */
  tripled() {
    const big = new Grid(this.w * 3, this.h * 3);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const [A, B, D_, D, E, F, G, H, I] = [-1, 0, 1].flatMap(j => [-1, 0, 1].map(i => this.at(x + i, y + j)));
      const tl = D === B && D !== H && B !== F, tr = B === F && B !== D && F !== H, bl = H === D && H !== F && D !== B, br = F === H && F !== B && H !== D;
      const nine = [tl ? D : E, (tl && E !== D_) || (tr && E !== A) ? B : E, tr ? F : E, (bl && E !== A) || (tl && E !== G) ? D : E, E, (tr && E !== I) || (br && E !== D_) ? F : E, bl ? D : E, (br && E !== G) || (bl && E !== I) ? H : E, br ? F : E];
      nine.forEach((colour, k) => big.dot(x * 3 + (k % 3), y * 3 + Math.floor(k / 3), colour));
    }
    return big;
  }

  doubled() {
    const big = new Grid(this.w * 2, this.h * 2);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const E = this.at(x, y), up = this.at(x, y - 1), left = this.at(x - 1, y), right = this.at(x + 1, y), down = this.at(x, y + 1);
      big.dot(x * 2, y * 2, left === up && left !== down && up !== right ? up : E).dot(x * 2 + 1, y * 2, up === right && up !== left && right !== down ? right : E)
        .dot(x * 2, y * 2 + 1, down === left && down !== right && left !== up ? left : E).dot(x * 2 + 1, y * 2 + 1, right === down && right !== up && down !== left ? down : E);
    }
    return big;
  }

  /** The grid as SVG, with as few shapes as possible: big areas as rectangles, thin things as strokes, every second square as a dashed line. */
  svg(dx = 0, dy = 0) {
    const { w, h, squares, under, boxes } = this, done = new Uint8Array(w * h), areas = {}, strokes = {}, dashes = {};
    // the big boxes first, in the order they were drawn; after that only what is different from them
    let out = '', last = null;
    for (const [x, y, a, b, colour] of boxes) {
      if (colour !== last) out += `${last ? '"/>' : ''}<path fill="${colour}" d="`;
      out += `M${x + dx} ${y + dy}h${a}v${b}h${-a}z`;
      last = colour;
    }
    if (last) out += '"/>';
    for (let i = 0; i < w * h; i++) {
      if (under[i] && !squares[i]) throw new Error('a box was wiped out again');
      if (under[i] === squares[i]) done[i] = 1;
    }
    const free = (x, y, colour) => x < w && y < h && !done[y * w + x] && squares[y * w + x] === colour;
    const mark = (x, y, a, b) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) done[(y + j) * w + x + i] = 1; };
    // every second square, along a row or down a column
    for (const [sx, sy] of [[1, 0], [0, 1]]) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const colour = squares[y * w + x];
      if (!colour || done[y * w + x]) continue;
      let n = 0;
      while (free(x + 2 * n * sx, y + 2 * n * sy, colour) && !free(x + (2 * n + 1) * sx, y + (2 * n + 1) * sy, colour)) n++;
      if (n < 5) continue;
      for (let k = 0; k < n; k++) done[(y + 2 * k * sy) * w + x + 2 * k * sx] = 1;
      (dashes[colour] ??= []).push(sx ? `M${x + dx} ${y + dy + 0.5}h${2 * n - 1}` : `M${x + dx + 0.5} ${y + dy}v${2 * n - 1}`);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const colour = squares[y * w + x];
      if (!colour || done[y * w + x]) continue;
      const row = (i, j, n) => { for (let k = 0; k < n; k++) if (!free(i + k, j, colour)) return false; return true; };
      const column = (i, j, n) => { for (let k = 0; k < n; k++) if (!free(i, j + k, colour)) return false; return true; };
      let a = 1, b = 1, p = 1, q = 1;
      while (free(x + a, y, colour)) a++;
      while (row(x, y + b, a)) b++;
      while (free(x, y + q, colour)) q++;
      while (column(x + p, y, q)) p++;
      if (p * q > a * b) [a, b] = [p, q];
      mark(x, y, a, b);
      if (a > 1 && b > 1) (areas[colour] ??= []).push(`M${x + dx} ${y + dy}h${a}v${b}h${-a}z`);
      else (strokes[colour] ??= []).push([x, y, a - 1, b - 1]);
    }
    const near = (u, v) => `m${u}${v < 0 ? '' : ' '}${v}`;
    for (const colour in areas) out += `<path fill="${colour}" d="${areas[colour].join('')}"/>`;
    for (const colour in dashes) out += `<path class="d" stroke="${colour}" d="${dashes[colour].join('')}"/>`;
    for (const colour in strokes) {
      let pen = null, d = '';
      for (const [x, y, a, b] of strokes[colour]) {
        d += pen ? near(x - pen[0], y - pen[1]) : `M${x + dx + 0.5} ${y + dy + 0.5}`;
        d += b ? `v${b}` : `h${a}`;
        pen = [x + a, y + b];
      }
      out += `<path stroke="${colour}" d="${d}"/>`;
    }
    return out;
  }
}

// ---------------------------------------------------------------- the file

/** A whole picture: a grid of w by h squares, what is on it, and how it moves. */
export function picture(w, h, name, body, css = '') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}" role="img" aria-label="${name.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}" shape-rendering="crispEdges" fill="none" stroke-linecap="square">`
    + `<style>.d{stroke-linecap:butt;stroke-dasharray:1 1}${css}${css ? '@media(prefers-reduced-motion:reduce){*{animation:none!important}}' : ''}</style>${body}</svg>\n`;
  // (the letters of a GIF inside the picture can say anything)
  if (/NaN|undefined|Infinity/.test(svg.replace(/base64,[^"]*/g, ''))) throw new Error(`a number went wrong in ${name}`);
  return svg;
}

/** Random numbers that are the same every time. */
export function dice(seed) {
  const roll = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Object.assign(roll, { from: (a, b) => a + Math.floor(roll() * (b - a + 1)), of: list => list[Math.floor(roll() * list.length)] });
}
