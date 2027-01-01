// The icons: 32 by 32 squares, drawn from simple shapes with a black line around them, like the ones on an old desktop.
import { C, Grid } from './grid.mjs';

const icon = (draw, after = null) => { const g = new Grid(32, 32); draw(g); g.edge(); after?.(g); return g; };
const big = (words, colour, bold = false) => new Grid(40, 12).text(words, 1, 2, colour, bold).doubled();

// ---------------------------------------------------------------- shapes that are used more than once

/** A sheet of paper with a folded corner. */
function page(g, x = 5, y = 1, w = 22, h = 29) {
  g.box(x, y, w, h, C.white).box(x + w - 1, y + 6, 1, h - 6, C.face).box(x, y + h - 1, w, 1, C.face);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) g.dot(x + w - 7 + i, y + j, i > j ? '' : i === j || j === 6 ? C.black : C.light);
  return g;
}

function barrel(g, cx, top, rx, tall, colour, lid, dark) {
  g.disc(cx, top + tall, rx, colour, 3).box(cx - rx, top, rx * 2, tall, colour).box(cx + rx - 3, top, 3, tall + 1, dark).disc(cx, top, rx, lid, 3);
  return g.ring(cx, top, rx, C.black, 3);
}

const ARROW = 'k/kk/kwk/kwwk/kwwwk/kwwwwk/kwwwwwk/kwwwwwwk/kwwwwwwwk/kwwwwwkkkk/kwwkwwk/kwk.kwwk/kk..kwwk/k....kwwk/.....kwwk/......kk';
const KEY = { k: C.black, w: C.white, s: C.face, d: C.shade };

function globe(g, cx, cy, r) {
  g.disc(cx, cy, r, C.blue);
  g.where((x, y) => ((x - cx) / r) ** 2 + ((y - cy) / r) ** 2 <= 1 && Math.sin((x - cx) * 0.55 + 1.3) + Math.cos((y - cy) * 0.5 + (x - cx) * 0.22) > 0.62, C.mint);
  return g.where((x, y) => ((x - cx) / r) ** 2 + ((y - cy) / r) ** 2 <= 1 && ((x - cx + r * 0.35) / r) ** 2 + ((y - cy + r * 0.35) / r) ** 2 > 1, (x, y) => (g.at(x, y) === C.mint ? C.leaf : C.navy));
}

function gear(g, cx, cy, r, colour, hole = '') {
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; g.box(Math.round(cx + Math.cos(a) * r - 1.5), Math.round(cy + Math.sin(a) * r - 1.5), 3, 3, colour); }
  return g.disc(cx, cy, r, colour).disc(cx, cy, r * 0.42, hole);
}

/** The first letter of the Japanese alphabet, which old Windows showed next to the clock. */
const AH = (colour = C.white) => new Grid(22, 21).line('3,5 16,4', colour, 2).line('9,1 9,10 11,16', colour, 2).line('14,7 12,12 8,16 4,17 3,13 6,10 11,8 15,9 18,12 17,16 13,18', colour, 2);
const typed = (rows, colour) => { const list = rows.split('/'), g = new Grid(list[0].length, list.length); return g.typed(0, 0, rows, { '#': colour }); };

const tile = (words) => icon(g => g.box(2, 4, 28, 24, C.navy).rim(2, 4, 28, 24, C.sky, C.night), g => (typeof words === 'string' ? g.paste(big(words, C.white), 3, 5) : g.paste(words, Math.round(16 - words.w / 2), Math.round(16 - words.h / 2))));

// ---------------------------------------------------------------- the symbols

/** With AI: a star, like the one on every AI button. */
export const SPARK = new Grid(13, 13).typed(1, 1, '.....a...../.....a...../....aaa..../....aaa..../..aabwbaa../bbbbwwwbbbb/..ccbwbcc../....ccc..../....ddd..../.....d...../.....d.....', { a: C.rose, b: C.plum, c: C.blue, d: C.cyan, w: C.white }).edge();
/** Without AI: the hand from the old mouse pointer. */
export const HAND = new Grid(13, 14).typed(0, 0, '....kk......./...kwwk....../...kwwk....../...kwwk....../...kwwkkk..../...kwwkwwkk../.kkkwwkwwkwk./kwwkwwwwwwwwk/kwwwwwwwwwwwk/.kwwwwwwwwwwk/..kwwwwwwwwk./..kwwwwwwwwk./...kwwwwwwk../...kkkkkkkk..', KEY);
/** Only I can see the code. */
export const POINTER = new Grid(11, 16).typed(0, 0, ARROW, KEY);

// ---------------------------------------------------------------- the icons, by the name in the README

export const ICONS = {
  // code
  'C++': icon(g => page(g, 3, 1, 26, 29), g => g.paste(big('C', C.navy), 2, 6).paste(big('C', C.blue), 3, 6).box(18, 15, 5, 1, C.rose).box(18, 16, 5, 1, C.rose).box(20, 13, 1, 6, C.rose).box(19, 13, 2, 6, C.rose).box(24, 15, 5, 2, C.rose).box(25, 13, 2, 6, C.rose).box(6, 26, 14, 1, C.face)),
  'C#': icon(g => page(g, 3, 1, 26, 29), g => {
    for (const y of [11, 14, 17, 20, 23]) g.box(5, y, 22, 1, C.steel);
    g.disc(9, 23, 3.6, C.grape, 2.6).box(11, 10, 2, 14, C.grape).shape('13,10 17,14 17,18 15,15 13,14', C.grape);
    g.box(19, 11, 2, 13, C.rose).box(23, 10, 2, 13, C.rose).line('17,15 25,14', C.rose, 2).line('17,20 25,19', C.rose, 2);
  }),
  Java: icon(g => g.disc(14, 28, 13, C.cyan, 2.6).disc(23.5, 18, 5, C.white, 5).disc(23.5, 18, 2.6, '', 2.6).shape('4,13 23,13 22,21 18,27 9,27 5,21', C.white)
    .where((x, y) => x > 15 && x > 30 - y * 0.55 && g.at(x - 0.5, y - 0.5) === C.white && x < 23, C.face, 0, 14).disc(13.5, 13, 9.5, C.white, 3).disc(13.5, 13, 7.5, C.brown, 1.8), g => {
    for (const x of [8, 13, 18]) g.typed(x, 1, '.#/#./#./.#/.#/#./#.', { '#': C.lilac });
  }),
  Python: icon(g => {
    for (const [cy, rx] of [[26.5, 13], [20.5, 11], [15.5, 9]]) {
      g.disc(15, cy, rx + 1, C.black, 4.6).disc(15, cy, rx, C.leaf, 3.6).disc(15, cy - 0.8, rx - 1, C.mint, 2.6);
      for (let x = 15 - rx + 3; x < 15 + rx - 2; x += 5) g.box(Math.round(x), Math.round(cy), 2, 2, C.sun);
    }
    g.line('18,14 21,11 22,7', C.black, 7).line('18,14 21,11 22,7', C.mint, 5).disc(23, 6, 6, C.black, 5).disc(23, 6, 5, C.mint, 4);
  }, g => g.box(24, 4, 2, 2, C.white).dot(25, 5, C.black).box(28, 7, 2, 1, C.red).dot(30, 6, C.red).dot(30, 8, C.red)),
  SQL: icon(g => g.box(1, 3, 28, 23, C.white).box(1, 3, 28, 5, C.blue).box(1, 13, 28, 5, C.lemon), g => {
    for (const x of [10, 19]) g.box(x, 3, 1, 23, C.steel);
    for (const y of [8, 13, 18, 22]) g.box(1, y, 28, 1, C.steel);
    for (const [x, y] of [[3, 5], [12, 5], [21, 5]]) g.box(x, y, 5, 1, C.white);
    for (const [x, y, w] of [[3, 10, 5], [12, 10, 4], [3, 15, 4], [12, 15, 6], [3, 20, 5]]) g.box(x, y, w, 1, C.slate);
    g.line('26,25 30,29', C.black, 4).line('26,25 29,28', C.brown, 2).disc(22, 20, 6.6, C.black).disc(22, 20, 5, C.ice).box(19, 17, 3, 1, C.white).box(19, 17, 1, 3, C.white);
  }),
  HTML: icon(g => page(g, 2, 1, 22, 28), g => g.paste(typed('..#...#.#../.#....#..#./#....#....#/.#...#...#./..#.#...#..', C.rose), 5, 7).box(5, 4, 8, 1, C.face).box(5, 15, 4, 1, C.face).box(5, 18, 3, 1, C.face).paste(globe(new Grid(24, 24), 11.5, 11.5, 9.5).edge(), 9, 9)),
  CSS: icon(g => g.disc(15, 18, 14, C.sand, 11.5).disc(21, 24, 3.2, '', 2.6), g => {
    for (const [x, y, colour] of [[7, 17, C.red], [10, 11.5, C.sun], [17, 10, C.mint], [8.5, 23, C.plum], [23, 15, C.cyan]]) g.disc(x, y, 2.7, C.black).disc(x, y, 2, colour);
    g.line('30,1 20,13', C.black, 4).line('30,1 22,11', C.brown, 2).line('20,12 19,14', C.face, 2).shape('20,13 17,15 15,19 19,17 21,15', C.rose);
  }),
  // frameworks
  'ASP.NET MVC': icon(g => { for (const [x, y, colour] of [[10, 1, C.rose], [2, 19, C.blue], [18, 19, C.leaf]]) g.box(x, y, 12, 11, C.white).box(x, y, 12, 3, colour); },
    g => g.text('M', 14, 4).text('V', 6, 22).text('C', 22, 22).box(16, 13, 1, 3, C.black).box(8, 15, 17, 1, C.black).box(8, 15, 1, 4, C.black).box(24, 15, 1, 4, C.black)),
  'Windows Forms': icon(g => g.box(1, 2, 28, 24, C.face), g => {
    g.rim(1, 2, 28, 24, C.white, C.shade).box(3, 4, 24, 5, C.navy).box(3, 4, 12, 5, C.blue).box(23, 5, 3, 3, C.face).box(4, 12, 7, 1, C.black).box(4, 15, 6, 1, C.black);
    g.box(13, 11, 13, 5, C.white).rim(13, 11, 13, 5, C.shade, C.white).box(4, 19, 11, 5, C.face).rim(4, 19, 11, 5, C.white, C.black).box(7, 21, 5, 1, C.black).typed(18, 14, ARROW, KEY);
  }),
  // databases
  MSSQL: icon(g => { g.box(3, 1, 15, 29, C.steel).box(3, 1, 3, 29, C.light).box(15, 1, 3, 29, C.slate); barrel(g, 22, 15, 8, 12, C.sun, C.lemon, C.gold); }, g => {
    for (const y of [5, 9]) g.box(6, y, 9, 2, C.black).box(6, y + 1, 9, 1, C.light);
    g.box(7, 14, 2, 2, C.mint).box(11, 14, 2, 2, C.red).ring(22, 15, 8, C.black, 3).where((x, y) => Math.abs(y - 21 - Math.sqrt(Math.max(0, 1 - ((x - 22) / 8) ** 2)) * 3) < 0.6, C.gold, 14, 15, 30, 30);
  }),
  MySQL: icon(g => {
    g.shape('1,18 5,13 10,9 16,7 22,9 27,14 29,21 27,24 24,19 19,16 13,16 8,18 3,20', C.sky).shape('14,9 18,2 21,9', C.sky).shape('26,20 21,27 27,26 31,29 31,21', C.sky);
    g.shape('3,18 9,15 14,13 20,14 24,18 19,16 13,16 8,18 3,20', C.ice).shape('15,14 14,23 21,16', C.blue);
  }, g => g.box(8, 13, 2, 2, C.black).dot(8, 13, C.white).line('2,18 7,17', C.navy).typed(1, 29, '##..###..###..###..###..###..##', { '#': C.cyan }).typed(1, 30, '..##...##...##...##...##...##..', { '#': C.sea })),
  PostgreSQL: icon(g => g.disc(7, 12, 6, C.steel, 9).disc(25, 12, 6, C.steel, 9).disc(16, 12, 9, C.steel, 10.5).box(13, 18, 6, 11, C.steel).box(16, 25, 7, 4, C.steel), g => {
    g.disc(5.5, 12, 3, C.blush, 6).disc(26.5, 12, 3, C.blush, 6).line('9,5 9,18', C.slate).line('23,5 23,18', C.slate).box(13, 20, 6, 1, C.slate).box(13, 23, 6, 1, C.slate).box(16, 26, 1, 3, C.slate).box(19, 26, 1, 3, C.slate);
    g.box(11, 10, 2, 3, C.black).box(20, 10, 2, 3, C.black).dot(11, 10, C.white).dot(20, 10, C.white).box(13, 4, 5, 1, C.light);
    g.line('10,19 8,24', C.black, 4).line('10,19 9,23', C.white, 2).line('21,19 24,23', C.black, 4).line('21,19 23,22', C.white, 2);
  }),
  SQLite: icon(g => g.box(1, 4, 25, 26, C.blue).dot(25, 4, '').dot(25, 5, '').dot(24, 4, ''), g => {
    g.box(7, 4, 12, 8, C.light).box(14, 5, 3, 6, C.slate).box(5, 16, 17, 14, C.white).box(7, 19, 9, 1, C.steel).box(7, 22, 7, 1, C.steel).box(7, 25, 6, 1, C.steel).box(1, 4, 1, 26, C.lilac);
    g.shape('31,0 32,7 29,15 23,22 16,26 17,19 20,11 26,4', C.black).shape('30,2 31,7 28,14 22,21 17,24 18,19 21,12 26,5', C.cyan).shape('30,2 31,7 28,14 22,21 17,24 24,13', C.ice).line('29,3 13,30', C.black).line('22,10 25,11', C.sea).line('20,15 23,16', C.sea);
  }),
  // game engines
  'Unreal Engine': icon(g => g.box(1, 2, 30, 22, C.face).box(11, 24, 10, 3, C.shade).box(6, 27, 20, 3, C.face), g => {
    g.rim(1, 2, 30, 22, C.white, C.shade).box(4, 5, 24, 16, C.night).disc(16, 13, 6, C.sun).where((x, y) => ((x - 16) / 6) ** 2 + ((y - 13) / 6) ** 2 <= 1 && y > 10, C.peach).where((x, y) => ((x - 16) / 6) ** 2 + ((y - 13) / 6) ** 2 <= 1 && y > 12, C.rose).box(4, 14, 24, 7, C.dusk);
    g.box(4, 14, 24, 1, C.cyan).box(4, 17, 24, 1, C.cyan).box(15, 14, 2, 7, C.cyan).line('12,14 8,20', C.cyan).line('19,14 23,20', C.cyan).line('8,14 4,17', C.cyan).line('23,14 27,17', C.cyan).rim(4, 5, 24, 16, C.shade, C.white).rim(6, 27, 20, 3, C.white, C.shade).box(26, 22, 2, 1, C.leaf);
  }),
  Unity: icon(g => g.shape('16,1 30,8 16,15 2,8', C.ice).shape('2,8 16,15 16,31 2,24', C.pink).shape('30,8 30,24 16,31 16,15', C.plum), g => g.line('2,8 15,15', C.black).line('29,8 16,15', C.black).box(15, 15, 2, 15, C.black).line('5,11 5,23', C.blush).line('14,2 4,7', C.white)),
  Godot: icon(g => g.box(5, 9, 22, 20, C.sky).box(7, 7, 18, 3, C.sky).box(2, 14, 3, 9, C.steel).box(27, 14, 3, 9, C.steel).box(15, 3, 2, 5, C.steel).disc(16, 3, 2.5, C.rose), g => {
    g.box(5, 9, 2, 20, C.cyan).box(7, 7, 18, 2, C.cyan).box(25, 11, 2, 18, C.navy).disc(11, 16.5, 4.6, C.black).disc(21, 16.5, 4.6, C.black).disc(11, 16.5, 3.6, C.white).disc(21, 16.5, 3.6, C.white).box(11, 16, 2, 3, C.black).box(19, 16, 2, 3, C.black).box(9, 23, 14, 4, C.black).box(10, 24, 12, 2, C.white);
    for (const x of [12, 15, 18]) g.box(x, 24, 1, 2, C.black);
  }),
  // retail
  'Nebim V3': icon(g => g.shape('9,2 12,2 14,5 18,5 20,2 23,2 31,9 27,15 24,13 24,30 8,30 8,13 5,15 1,9', C.pink), g => {
    g.shape('20,4 23,3 30,9 27,14 24,12 24,30 20,30', C.rose).line('12,2 14,5', C.black).line('13,5 18,5', C.black).line('19,4 20,2', C.black).line('8,13 8,17', C.black).line('23,13 23,17', C.black);
    g.shape('13,22 18,17 32,17 32,29 18,29', C.black).shape('15,22.5 19,18 31,18 31,28 19,28', C.sun).box(17, 22, 2, 2, C.black);
    for (const [x, w] of [[21, 1], [23, 2], [26, 1], [28, 1]]) g.box(x, 20, w, 6, C.black);
  }),
  Entegra: icon(g => {
    g.box(3, 12, 26, 18, C.light).box(2, 2, 28, 3, C.grape);
    for (let i = 0; i < 7; i++) g.box(2 + i * 4, 5, 4, 7, i % 2 ? C.white : C.rose).box(3 + i * 4, 12, 2, 1, i % 2 ? C.white : C.rose);
  }, g => {
    for (let i = 0; i < 7; i++) g.dot(2 + i * 4, 12, C.black).dot(5 + i * 4, 12, C.black).box(3 + i * 4, 13, 2, 1, C.black);
    g.box(2, 5, 28, 1, C.black).box(5, 17, 10, 8, C.black).box(6, 18, 8, 6, C.ice).box(10, 18, 1, 6, C.black).box(18, 16, 8, 14, C.black).box(19, 17, 6, 13, C.blue).box(20, 18, 4, 4, C.ice).box(23, 24, 1, 2, C.sun);
  }),
  // studied
  'Computer Programming': icon(g => g.box(5, 12, 22, 14, C.face).box(3, 26, 26, 4, C.face).shape('16,1 31,7 16,13 1,7', C.grape), g => {
    g.rim(5, 12, 22, 14, C.white, C.shade).box(8, 15, 16, 9, C.night).typed(10, 17, '#...../.#..../..#.../.#..../#..###', { '#': C.mint }).box(3, 26, 26, 1, C.white).box(20, 28, 6, 1, C.black).box(5, 28, 2, 1, C.leaf);
    g.shape('16,1 31,7 16,13 1,7', C.black).shape('16,2 29,7 16,12 3,7', C.grape).shape('16,2 29,7 16,7 3,7', C.plum).line('16,7 27,8 27,13', C.sun).box(26, 13, 3, 3, C.sun);
  }),
  'Istanbul Arel University': icon(g => g.shape('16,1 31,10 1,10', C.white).box(2, 10, 28, 4, C.light).box(4, 14, 24, 11, C.dusk).box(2, 25, 28, 2, C.white).box(1, 27, 30, 3, C.light), g => {
    g.shape('16,3 26,9 6,9', C.blush).disc(16, 7, 1.6, C.rose).box(2, 10, 28, 1, C.black).box(2, 13, 28, 1, C.shade);
    for (const x of [5, 11, 17, 23]) g.box(x, 14, 4, 11, C.white).box(x + 3, 14, 1, 11, C.shade).box(x + 1, 14, 1, 11, C.light).box(x - 1, 14, 1, 11, C.black);
    g.box(2, 25, 28, 1, C.black).box(1, 27, 30, 1, C.black).box(2, 29, 28, 1, C.shade);
  }),
  // speaks
  Turkish: tile('TR'),
  English: tile('EN'),
  'Basic Japanese': tile(AH()),
  // likes
  Games: icon(g => g.shape('4,20 28,20 31,30 1,30', C.slate).box(14, 9, 4, 12, C.steel).disc(16, 7, 5.5, C.red).box(23, 16, 5, 4, C.red), g => g.shape('4,20 28,20 29,23 3,23', C.steel).box(14, 9, 1, 11, C.white).disc(14.5, 5.5, 1.8, C.blush).disc(16, 21, 5, C.black, 1.6).box(4, 26, 4, 2, C.sun).box(10, 26, 4, 2, C.cyan).box(24, 16, 3, 1, C.pink)),
  Chess: icon(g => g.shape('8,26 9,20 13,16 15,12 11,14 8,17 5,17 3,14 8,7 9,2 13,5 20,6 25,12 26,19 24,26', C.white).box(6, 26, 21, 4, C.white), g => g.shape('17,6 20,6 25,12 26,19 24,26 19,26 21,18 20,11', C.lilac).box(9, 9, 2, 2, C.black).dot(5, 14, C.black).line('16,11 16,14 14,16', C.steel).box(6, 26, 21, 1, C.black).box(6, 29, 21, 1, C.lilac).box(8, 23, 16, 1, C.steel)),
  Books: icon(g => { for (const [x, y, w, colour] of [[2, 22, 28, C.rose], [4, 13, 25, C.sea], [1, 4, 26, C.sun]]) g.box(x - 1, y - 1, w + 2, 10, C.black).box(x, y, w, 8, colour).box(x + 5, y + 2, w - 5, 5, C.white); }, g => {
    for (const [x, y, w] of [[2, 22, 28], [4, 13, 25], [1, 4, 26]]) g.box(x + 5, y + 3, w - 5, 1, C.face).box(x + 5, y + 5, w - 5, 1, C.face).box(x + 2, y, 1, 8, C.white);
    g.box(21, 9, 3, 1, C.red).box(21, 10, 3, 1, C.black).box(21, 11, 3, 1, C.red);
  }),
  Cats: icon(g => g.shape('3,1 13,9 4,17', C.lilac).shape('29,1 19,9 28,17', C.lilac).disc(16, 19, 13.5, C.lilac, 11), g => {
    g.shape('5,5 11,10 6,13', C.pink).shape('27,5 21,10 26,13', C.pink).where((x, y) => g.at(x - 0.5, y - 0.5) === C.lilac && ((x - 15) / 13) ** 2 + ((y - 17.5) / 10.5) ** 2 > 1 && y > 10, C.grape);
    for (const x of [10, 22]) g.disc(x, 18, 3.6, C.black).disc(x, 18, 2.7, C.mint).box(x - 1, 16, 2, 5, C.black).dot(x - 1, 16, C.white);
    g.box(15, 22, 2, 1, C.rose).box(14, 21, 4, 1, C.rose).line('15,24 13,25', C.black).line('16,24 18,25', C.black).box(1, 21, 5, 1, C.white).box(1, 24, 5, 1, C.white).box(26, 21, 5, 1, C.white).box(26, 24, 5, 1, C.white);
  }),
  Fishing: icon(g => g.disc(17, 20, 11, C.cyan, 7).shape('8,20 1,12 3,20 1,28', C.sea).shape('13,14 19,8 23,14', C.sea).shape('15,26 20,30 21,26', C.sea), g => {
    g.disc(17, 22, 8, C.ice, 4).box(13, 16, 1, 9, C.sea).box(16, 15, 1, 11, C.sea).disc(23.5, 18.5, 2, C.white).box(23, 18, 2, 2, C.black).line('27,22 24,23', C.black).line('30,0 30,15 30,20 28,22', C.black).dot(27, 21, C.black).dot(27, 20, C.black);
  }),
  Basketball: icon(g => g.disc(16, 16, 14.5, C.orange), g => {
    g.where((x, y) => (x - 16) ** 2 + (y - 16) ** 2 <= 14.5 ** 2 && (x - 13) ** 2 + (y - 13) ** 2 > 14 ** 2, C.brown).where((x, y) => (x - 10) ** 2 + (y - 9) ** 2 < 9, C.peach).box(16, 2, 1, 29, C.black).box(2, 16, 29, 1, C.black);
    for (const cx of [1, 31]) g.where((x, y) => (x - 16) ** 2 + (y - 16) ** 2 <= 14.5 ** 2 && Math.abs(Math.hypot(x - cx, (y - 16) * 0.8) - 9) < 0.6, C.black);
  }),
  'Writing stories': icon(g => g.box(3, 4, 20, 26, C.white).box(3, 4, 20, 4, C.sky), g => {
    for (const x of [5, 9, 13, 17, 21]) g.box(x, 2, 1, 4, C.black).box(x, 6, 1, 1, C.white);
    for (const [y, w] of [[11, 15], [14, 13], [17, 15], [20, 9], [23, 6]]) g.box(5, y, w, 1, C.steel);
    g.line('28,7 17,24', C.black, 6).line('28,7 18,22', C.sun, 4).line('29,7 27,10', C.pink, 3).box(15, 25, 3, 3, C.black).shape('16,23 20,25 15,29', C.sand).box(14, 27, 2, 2, C.black).line('28,11 20,23', C.gold);
  }),
};


// ---------------------------------------------------------------- what I use with AI

Object.assign(ICONS, {
  TypeScript: icon(g => page(g, 3, 1, 26, 29), g => g.paste(big('TS', C.blue), 3, 7).box(6, 26, 14, 1, C.face)),
  Rust: icon(g => {
    for (const s of [-1, 1]) g.line(`${16 + s * 8},19 ${16 + s * 12},16 ${16 + s * 12},12`, C.orange, 2).disc(16 + s * 11.5, 8.5, 3.8, C.orange, 4.5).shape(`${16 + s * 11.5},9 ${16 + s * 9.5},3 ${16 + s * 13.5},3`, '')
      .line(`${16 + s * 7},23 ${16 + s * 11},26`, C.orange, 2).line(`${16 + s * 5},25 ${16 + s * 8},29`, C.orange, 2).box(15 + s * 4, 10, 2, 5, C.orange).disc(16 + s * 4, 9, 2.1, C.white);
    g.disc(16, 20, 10, C.orange, 6.5);
  }, g => g.where((x, y) => g.at(x - 0.5, y - 0.5) === C.orange && ((x - 16) / 9.5) ** 2 + ((y - 18.5) / 6) ** 2 > 1 && y > 18 && Math.abs(x - 16) < 10, C.brown).box(12, 8, 1, 2, C.black).box(19, 8, 1, 2, C.black).line('13,21 14,22 18,22 19,21', C.black).box(10, 17, 3, 1, C.peach)),
  React: icon(g => g.disc(16, 16, 15, C.night), g => {
    for (const turn of [0, 1, 2]) for (let k = 0; k < 120; k++) {
      const a = (k / 60) * Math.PI, b = (turn * Math.PI) / 3, u = 12.4 * Math.cos(a), v = 4.6 * Math.sin(a);
      g.dot(Math.floor(16 + u * Math.cos(b) - v * Math.sin(b)), Math.floor(16 + u * Math.sin(b) + v * Math.cos(b)), C.cyan);
    }
    g.disc(16, 16, 2.2, C.pink);
  }),
  Tauri: icon(g => g.box(1, 2, 25, 21, C.face).paste(gear(new Grid(20, 20), 9.5, 9.5, 6.5, C.sun).edge(), 12, 12), g => g.box(2, 3, 23, 4, C.rose).box(2, 3, 12, 4, C.plum).box(21, 4, 2, 2, C.face).box(3, 9, 8, 11, C.white).box(4, 11, 5, 1, C.steel).box(4, 13, 6, 1, C.steel).box(4, 15, 4, 1, C.steel).box(13, 9, 11, 3, C.white)),
  Astro: icon(g => g.shape('10,16 3,25 10,25', C.rose).shape('22,16 29,25 22,25', C.rose).shape('12,24 20,24 16,32', C.sun).disc(16, 13, 6.5, C.white, 12).box(10, 13, 13, 12, C.white), g => g.shape('20,3 23,13 23,25 19,25 20,13', C.face).disc(16, 12, 4, C.black).disc(16, 12, 3, C.cyan).box(14, 10, 2, 1, C.white).box(10, 21, 13, 1, C.plum).shape('14,25 18,25 16,29', C.orange).where((x, y) => y < 6 && g.at(x - 0.5, y - 0.5) !== '' && g.at(x - 0.5, y - 0.5) !== C.black, C.rose)),
  Blender: icon(g => g.shape('9,2 17,20 1,20', C.mint).disc(9, 20, 8, C.mint, 3), g => {
    g.shape('10,3 17,20 15,22 10,23', C.leaf).disc(22, 11, 8.6, C.black).disc(22, 11, 7.6, C.pink).where((x, y) => (x - 22) ** 2 + (y - 11) ** 2 <= 57 && (x - 20) ** 2 + (y - 9) ** 2 > 50, C.rose).box(18, 6, 3, 2, C.white);
    g.shape('17,15 27,19.5 27,27.5 17,32 7,27.5 7,19.5', C.black).shape('17,16 26,20 17,24 8,20', C.ice).shape('8,21 16.5,25 16.5,31 8,27', C.cyan).shape('26,21 17.5,25 17.5,31 26,27', C.sea);
  }),
  PowerShell: icon(g => g.box(1, 4, 30, 24, C.navy), g => g.box(1, 4, 30, 5, C.face).box(2, 5, 20, 3, C.sky).box(27, 5, 3, 3, C.white).paste(big('>', C.white), 2, 8).box(14, 23, 10, 2, C.sun)),
  'Cloudflare Pages': icon(g => g.disc(9, 19, 7.5, C.white).disc(18, 12, 9, C.white).disc(25, 19, 6, C.white).box(8, 18, 18, 8, C.white), g => g.where((x, y) => g.at(x - 0.5, y - 0.5) === C.white && y > 21, C.lilac).box(15, 15, 3, 9, C.rose).shape('16.5,9 22,16 11,16', C.rose)),
  'GitHub Actions': icon(g => gear(g, 15.5, 15.5, 12, C.steel, C.white), g => g.disc(15.5, 15.5, 7.5, C.black).disc(15.5, 15.5, 6.5, C.white).shape('13,11 21,15.5 13,20', C.leaf)),
});

// ---------------------------------------------------------------- the projects

Object.assign(ICONS, {
  'Deadlock BCMA': icon(g => g.box(2, 1, 19, 30, C.slate), g => {
    g.box(2, 1, 19, 1, C.steel).box(2, 1, 1, 30, C.steel).box(4, 3, 15, 6, C.black).box(5, 4, 13, 4, C.mint).box(13, 5, 1, 2, C.leaf).box(15, 5, 2, 2, C.leaf).box(10, 5, 2, 2, C.leaf);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) g.box(4 + i * 4, 11 + j * 5, 3, 3, i === 3 ? C.rose : C.light).box(4 + i * 4, 14 + j * 5, 3, 1, C.black);
    g.box(13, 14, 19, 17, C.black).box(14, 15, 17, 15, C.white).box(16, 23, 3, 6, C.cyan).box(20, 19, 3, 10, C.rose).box(24, 21, 3, 8, C.sun).box(28, 17, 2, 12, C.plum).box(14, 29, 17, 1, C.black);
  }),
  LastCircle: icon(g => g.disc(16, 16, 15, C.cyan).disc(16, 16, 11, C.leaf), g => {
    g.ring(16, 16, 11, C.black).disc(12, 12, 3, C.mint).disc(20, 21, 4, C.mint, 2.5).ring(16, 16, 13, C.white);
    for (const s of [1, -1]) {
      const x = v => 16 + s * (v - 16) - (s < 0 ? 1 : 0), at = text => text.split(' ').map(p => { const [a, b] = p.split(',').map(Number); return `${x(a)},${b}`; }).join(' ');
      g.line(at('25,4 11,18'), C.black, 5).line(at('25,4 11,18'), C.white, 3).line(at('26,5 12,19'), C.steel).line(at('8,17 14,23'), C.black, 4).line(at('8,17 14,23'), C.gold, 2).line(at('10,22 6,26'), C.black, 4).line(at('10,22 6,26'), C.brown, 2);
    }
  }),
  TranslateEra: icon(g => g.box(2, 1, 19, 15, C.blue).dot(2, 1, '').dot(20, 1, '').dot(2, 15, '').dot(20, 15, '').shape('5,16 11,16 5,21', C.blue), g => g.text('A', 8, 5, C.white, true)
    .paste(new Grid(24, 24).box(1, 1, 20, 15, C.rose).dot(1, 1, '').dot(20, 1, '').dot(1, 15, '').dot(20, 15, '').shape('12,16 18,16 18,21', C.rose).edge(), 10, 10)
    .typed(16, 13, '....#..../#########/..#...#../..#...#../...#.#.../....#..../..##.##../##.....##', { '#': C.white })),
  BasisERA: icon(g => g.box(10, 6, 12, 8, C.steel).box(12, 8, 8, 6, '').box(2, 13, 28, 17, C.red), g => g.box(2, 13, 28, 4, C.rose).box(2, 13, 28, 1, C.blush).box(2, 17, 28, 1, C.black).box(13, 15, 6, 6, C.black).box(14, 16, 4, 4, C.sun).box(5, 20, 5, 1, C.pink).box(28, 18, 2, 12, C.brown).box(2, 28, 28, 2, C.brown)),
  ImageCompressor: icon(g => g.box(6, 5, 20, 22, C.white), g => {
    g.box(8, 7, 16, 14, C.dusk).box(8, 10, 16, 4, C.plum).box(8, 13, 16, 3, C.rose).disc(16, 15, 4.5, C.sun).box(8, 16, 16, 5, C.sea).box(13, 17, 6, 1, C.sun).box(14, 19, 4, 1, C.sun).rim(8, 7, 16, 14, C.black);
    for (const s of [0, 1]) g.paste(new Grid(12, 13).shape('1,4 5,4 5,1 11,6.5 5,12 5,9 1,9', C.sun).edge(), s ? 20 : 0, 17, !!s);
  }),
  'oguzgorencan.com': icon(g => globe(g, 15, 15, 13.5), g => g.ring(15, 15, 6, C.ice, 13.5).box(2, 15, 27, 1, C.ice).box(15, 2, 1, 27, C.ice).paste(HAND, 18, 17)),
  UnderMaintenancePages: icon(g => g.box(5, 6, 3, 25, C.steel).box(24, 6, 3, 25, C.steel).box(1, 9, 30, 8, C.sun).box(1, 20, 30, 6, C.sun).disc(6.5, 4, 3.4, C.red).disc(25.5, 4, 3.4, C.red), g => {
    for (const [y, h] of [[9, 8], [20, 6]]) g.where((x, v) => (Math.floor(x) + Math.floor(v)) % 10 < 5, C.black, 1, y, 31, y + h);
    g.box(5, 2, 2, 1, C.white).box(24, 2, 2, 1, C.white);
  }),
  'Login and registration': icon(g => g.line('12,12 27,27', C.steel, 4).box(20, 26, 5, 4, C.steel).disc(10, 10, 8.5, C.steel), g => {
    g.disc(10, 10, 3, C.black).disc(10, 10, 2, C.white).line('13,12 27,26', C.white)
      .paste(new Grid(32, 32).line('20,12 6,26', C.sun, 4).box(4, 20, 5, 4, C.sun).box(8, 25, 5, 4, C.sun).disc(21, 10, 8.5, C.sun).edge(), 0, 0).disc(22, 9, 3, C.black).disc(22, 9, 2, C.white).line('18,12 5,25', C.lemon).ring(21, 10, 7, C.gold);
  }),
  'C learning projects': icon(g => g.box(1, 2, 30, 23, C.brown).line('8,25 5,30', C.brown, 2).line('23,25 26,30', C.brown, 2), g => g.box(3, 4, 26, 19, C.black).box(4, 5, 24, 17, C.leaf).paste(big('C', C.white), 3, 4).typed(18, 8, '######./.....#./.####../......./####...', { '#': C.mint }).box(6, 24, 6, 1, C.white).box(14, 24, 3, 1, C.pink)),
});

// ---------------------------------------------------------------- everything else that is on a desktop

/** My cat, sitting. The tail is at one side or the other. */
export function cat(tail = 0) {
  const g = new Grid(32, 29);
  g.line(tail ? '19,25 25,26 28,22 29,16' : '19,25 25,26 27,21 25,17', C.lilac, 3).shape('5,1 12,6 5,11', C.lilac).shape('22,1 15,6 22,11', C.lilac).disc(13.5, 21, 8, C.lilac, 7).disc(13.5, 10, 9, C.lilac, 6.5).box(7, 25, 13, 3, C.lilac).edge();
  g.shape('6,4 10,7 7,9', C.pink).shape('21,4 17,7 20,9', C.pink).disc(13.5, 22, 4, C.white, 4.5).box(9, 9, 2, 3, C.black).box(16, 9, 2, 3, C.black).dot(9, 9, C.white).dot(16, 9, C.white).box(13, 12, 2, 1, C.rose).box(7, 26, 5, 2, C.white).box(15, 26, 5, 2, C.white).box(12, 25, 1, 3, C.black).box(14, 25, 1, 3, C.black).box(13, 26, 1, 2, C.black);
  return g;
}

export const DESKTOP = {
  computer: icon(g => g.box(5, 1, 22, 18, C.face).box(2, 19, 28, 7, C.face).box(1, 27, 30, 4, C.light), g => {
    g.rim(5, 1, 22, 18, C.white, C.shade).box(8, 4, 16, 11, C.teal).box(10, 6, 8, 6, C.face).box(10, 6, 8, 2, C.navy).box(8, 4, 16, 1, C.black).box(2, 19, 28, 1, C.black).box(2, 20, 28, 1, C.white).box(18, 22, 9, 1, C.black).box(5, 23, 2, 1, C.mint).box(5, 16, 3, 1, C.leaf);
    for (let x = 3; x < 29; x += 3) g.box(x, 28, 2, 1, C.shade).box(x, 30, 2, 1, C.shade);
  }),
  folder: icon(g => g.shape('2,7 4,5 12,5 14,8 29,8 29,27 2,27', C.sun), g => g.box(2, 11, 27, 16, C.lemon).box(2, 10, 27, 1, C.black).box(2, 11, 27, 1, C.white).box(2, 26, 27, 1, C.gold).box(28, 11, 1, 16, C.gold)),
  bin: icon(g => g.shape('5,7 27,7 25,31 7,31', C.ice).disc(16, 7, 12, C.ice, 3).shape('11,6 13,1 20,3 21,7', C.white), g => {
    g.ring(16, 7, 12, C.sea, 3).disc(16, 7, 9, C.sea, 1.6).shape('11,7 13,2 19,3 20,7', C.white).line('8,11 9,29', C.sea).line('24,11 23,29', C.sea).paste(typed('....##..../...#..#.../..#....#../.###..###./.#......#./#........#/##########', C.leaf), 11, 15);
  }),
  info: icon(g => g.disc(16, 13, 14.5, C.white, 12.5).shape('18,23 25,20 26,31', C.white), g => g.disc(16, 6.5, 2, C.blue).box(13, 10, 5, 2, C.blue).box(14, 10, 4, 9, C.blue).box(12, 19, 8, 2, C.blue)),
};

export { icon, page, big, barrel, globe, gear, typed, ARROW, KEY, AH };
