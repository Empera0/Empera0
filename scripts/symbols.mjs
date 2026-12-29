// Draws the small pictures in symbols/, one for every word in the README. Run it with: node scripts/symbols.mjs
//
// They are drawings of my own, not the logos of the products. Every one is drawn around 0 0 and fits into a circle of 36.
import fs from 'node:fs';
import { C, f } from './drawing.mjs';

const VIOLET = '#7f86dd';

// ---------------------------------------------------------------- small tools

const fill = (colour, d) => `<path fill="${colour}" d="${d}"/>`;
const line = (colour, width, d) => `<path fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const dot = (colour, x, y, r) => `<circle fill="${colour}" cx="${x}" cy="${y}" r="${r}"/>`;
const box = (colour, x, y, w, h, r = 0) => `<rect fill="${colour}" x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ''}/>`;
const put = (how, ...parts) => `<g transform="${how}">${parts.join('')}</g>`;
const both = part => part + put('scale(-1 1)', part);

// ---------------------------------------------------------------- the drawings

const moon = colour => fill(colour, 'M7 -15A24 24 0 1 0 7 15A18 18 0 1 1 7 -15z');
const bubble = (colour, letter, flip) => put(flip ? 'scale(-1 1)' : 'scale(1 1)', fill(colour, 'M-15 -25H15C25 -25 30 -19 30 -11V2C30 11 25 16 15 16H4L-13 30L-10 16H-15C-25 16 -30 11 -30 2V-11C-30 -19 -25 -25 -15 -25z')) + line(C.space, 4.2, letter);
const book = (x, y, w, colour) => box(colour, x, y, w, 13, 3) + box(C.ice, x + 7, y + 3, w - 7, 7) + line(C.slate, 1.4, `M${x + 11} ${y + 6.5}H${x + w - 2}`);

const DRAWINGS = {
  // Code
  cpp: moon(C.mint) + dot(C.teal, -28, 6, 3.4) + dot(C.teal, -24, -9, 2.2) + line(C.ice, 4.6, 'M9 -5.5V5.5M3.5 0H14.5M27 -5.5V5.5M21.5 0H32.5'),
  csharp: moon(C.lilac) + dot(VIOLET, -28, -6, 3.4) + dot(VIOLET, -23, 10, 2.2) + line(C.lime, 3.8, 'M14 -11L11 11M24 -11L21 11M7 -4H29M6 4H28'),
  java: `<g class="rise">${line(C.mint, 3.6, 'M-10 -14C-15 -19 -5 -23 -10 -29M2 -14C-3 -19 7 -23 2 -29')}</g>` + line(C.ice, 4.6, 'M14 0H18C28 0 28 14 18 14H12')
    + fill(C.ice, 'M-22 -7H15V6C15 18 7 23 -3.5 23C-14 23 -22 18 -22 6z') + fill(C.pink, 'M-22 0H15V6L14.6 9H-21.6L-22 6z') + line(C.lilac, 4.6, 'M-26 29H19'),
  python: line(C.mint, 10.5, 'M-25 23H12C25 23 25 6 12 6H-9C-21 6 -21 -11 -9 -11H4') + `<path fill="none" stroke="${C.teal}" stroke-width="10.5" stroke-dasharray="4 9" d="M-20 23H12C25 23 25 6 12 6H-9C-21 6 -21 -11 -9 -11H0"/>`
    + line(C.pink, 2.6, 'M20 -12H27L31 -15.5M27 -12L31 -8.5') + fill(C.mint, 'M2 -20C14 -22 23 -18 23 -12C23 -6 14 -2 2 -5.5z') + dot(C.space, 13, -14, 2.4),
  sql: put('rotate(-6)', box(C.ice, -28, -22, 56, 44, 5), fill(C.pink, 'M-28 -10V-17C-28 -20 -26 -22 -23 -22H23C26 -22 28 -20 28 -17V-10z'), box(C.lime, -28, 1, 56, 10), `<path stroke="${C.space}" stroke-width="2.4" d="M-28 -10H28M-28 1H28M-28 11H28M-10 -22V22M9 -22V22"/>`),
  html: line(C.pink, 6.4, 'M-15 -14L-29 0L-15 14M15 -14L29 0L15 14') + line(C.ice, 6.4, 'M6 -20L-6 20'),
  css: both(line(C.lilac, 5.4, 'M-15 -22C-23 -22 -22 -15 -22 -9C-22 -4 -24 0 -30 0C-24 0 -22 4 -22 9C-22 15 -23 22 -15 22')) + dot(C.pink, -10, 0, 4.2) + dot(C.lime, 0, 0, 4.2) + dot(C.mint, 10, 0, 4.2),

  // Frameworks
  aspnet: line(C.ice, 4, 'M0 -18L-20 14H20z') + dot(C.mint, 0, -19, 10.5) + dot(C.pink, -21, 15, 10.5) + dot(C.lilac, 21, 15, 10.5),
  forms: box(C.ice, -28, -23, 56, 44, 5) + fill(C.lilac, 'M-28 -11V-18C-28 -21 -26 -23 -23 -23H23C26 -23 28 -21 28 -18V-11z') + dot(C.space, 7, -17, 2.3) + dot(C.space, 14.5, -17, 2.3) + dot(C.pink, 22, -17, 2.3)
    + box(C.line, -21, -4, 42, 6.5, 2) + box(C.pink, -21, 8, 22, 8, 2.5) + `<path fill="${C.lime}" stroke="${C.space}" stroke-width="2.4" stroke-linejoin="round" d="M3 6L22 17L14 19.5L19 29L13.5 31.5L9 22L3 27z"/>`,
  flutter: put('rotate(10)', `<g class="flap">${both(fill(C.sea, 'M1 0C6 -24 34 -28 33 -9C32 3 16 6 1 2z') + fill(C.mint, 'M1 2C16 3 27 11 21 21C14 29 3 17 1 6z') + dot(C.ice, 22, -11, 3.6) + dot(C.lime, 13, 13, 2.6))}</g>`, both(line(C.ice, 2.2, 'M0 -10C2 -17 6 -21 10 -22')), line(C.ice, 4.8, 'M0 -9V17')),
  firebase: fill(C.pink, 'M3 -33C5 -20 22 -11 22 8C22 23 12 31 0 31C-13 31 -22 23 -22 9C-22 0 -18 -7 -13 -11C-12 -5 -9 -3 -6 -3C-8 -14 -5 -25 3 -33z')
    + `<g class="flicker">${fill(C.lime, 'M1 -7C3 2 13 6 13 16C13 25 7 29 0 29C-8 29 -13 24 -13 17C-13 10 -8 8 -6 3C-5 7 -3 8 0 8C-1 3 -1 -2 1 -7z')}</g>` + fill(C.ice, 'M0 14C3 17 6 19 6 23C6 27 3 28.5 0 28.5C-3 28.5 -6 27 -6 23C-6 19 -3 17 0 14z'),

  // Databases
  mssql: fill(C.pink, 'M-23 -19V19C-23 24 -13 28.5 0 28.5S23 24 23 19V-19z') + `<ellipse fill="${C.blush}" cy="-19" rx="23" ry="9"/>` + line(C.space, 2.6, 'M-23 -6C-23 -1 -13 3 0 3S23 -1 23 -6M-23 7C-23 12 -13 16 0 16S23 12 23 7') + dot(C.lime, -14, -6, 2.4) + dot(C.lime, -14, 7, 2.4) + dot(C.lime, -14, 20, 2.4),
  mysql: line(C.mint, 3.4, 'M-30 27Q-24 21 -18 27T-6 27T6 27T18 27T30 27') + fill(C.sea, 'M-3 -17C-5 -26 -12 -30 -19 -30C-15 -26 -15 -21 -14 -14z')
    + fill(C.sea, 'M33 2C28 -2 26 -4 24 -7C18 -16 8 -21 -3 -20C-17 -18 -25 -8 -27 6L-36 9C-32 12 -29 13 -26 15C-25 19 -23 21 -20 23L-19 10C-15 2 -8 -2 2 -1C12 0 19 5 25 7C29 8 33 6 33 2z')
    + fill(C.ice, 'M33 2C29 3 25 2 21 0C14 -4 4 -6 -4 -4C-10 -2 -15 2 -19 10C-15 2 -8 -2 2 -1C12 0 19 5 25 7C29 8 33 6 33 2z') + fill(C.sea, 'M9 -2C9 6 4 12 -2 14C1 8 0 3 -1 -2z') + dot(C.space, 18, -6, 2.2),
  postgresql: both(`<ellipse fill="${VIOLET}" cx="21" cy="-6" rx="14" ry="18"/><ellipse fill="${C.blush}" cx="22" cy="-5" rx="8.5" ry="12"/>`) + both(line(C.ice, 4.4, 'M9 13C10 18 12 20 15 21')) + dot(C.lilac, 0, -5, 18.5)
    + line(C.lilac, 11, 'M0 4V21C0 27 5 29 10 27') + line(VIOLET, 2, 'M-4 13H4M-4 19H4') + both(dot(C.space, 8, -6, 2.6)),
  sqlite: put('rotate(6)', fill(C.ice, 'M-13 19C-24 -4 -6 -30 26 -34L-9 13z'), fill(C.mint, 'M26 -34C29 -8 14 16 -13 19L-9 13z'), line(C.space, 2.6, 'M-18 25L19 -25'), line(C.space, 2, 'M-19 -1L-12 3M-11 -17L-4 -11M13 8L5 5M22 -9L14 -8'), line(C.ice, 3, 'M-22 30L-16 22')),

  // Game engines
  unreal: put('rotate(40)scale(.94)', `<g class="flicker">${fill(C.lime, 'M-6.5 19C-9 28 -3 33 0 41C3 33 9 28 6.5 19z')}</g>`, both(fill(C.pink, 'M10 0L23 13L22 24L9 16z')), fill(C.ice, 'M0 -35C10 -25 13 -11 13 3L10 18H-10L-13 3C-13 -11 -10 -25 0 -35z'), fill(C.pink, 'M0 -35C5 -30 8.5 -25 10.5 -19H-10.5C-8.5 -25 -5 -30 0 -35z'), dot(C.space, 0, -6, 7), dot(C.mint, 0, -6, 4.4), box(C.slate, -7, 16, 14, 4.5, 1)),
  unity: line(C.lime, 3.4, 'M-37 11A40 11 -17 0 1 37 -11') + put('scale(.82)', fill(C.ice, 'M0 -31L27 -15.5L0 0L-27 -15.5z'), fill(C.lilac, 'M-27 -15.5L0 0V31L-27 15.5z'), fill(VIOLET, 'M27 -15.5L0 0V31L27 15.5z')) + line(C.lime, 3.4, 'M37 -11A40 11 -17 0 1 -37 11'),
  godot: line(C.ice, 3.6, 'M0 -14V-25') + dot(C.pink, 0, -27, 5) + both(box(C.teal, 23, -4, 7, 16, 3)) + box(C.mint, -25, -16, 50, 42, 12) + both(dot(C.ice, 10.5, 1, 8.5) + dot(C.space, 9.5, 1, 4)) + line(C.space, 3, 'M-9 17H9M-4 14.5V19.5M4 14.5V19.5'),

  // Retail
  nebim: put('translate(-3 -1)scale(.93)', fill(C.pink, 'M-10 -24L-32 -13L-24 3L-16 -1V26H16V-1L24 3L32 -13L10 -24C8 -16 -8 -16 -10 -24z'), line(C.blush, 3.4, 'M-10 -24C-8 -15 8 -15 10 -24'), line(C.ice, 2.4, 'M-9 4V16M-4.5 4V16M-1 4V16M3.5 4V16M8 4V16'), line(C.ice, 1.6, 'M23 -5L27 9'),
    put('translate(27 9)rotate(-16)', fill(C.lime, 'M0 -3L7 4V19H-7V4z'), dot(C.space, 0, 4, 1.8))),
  entegra: box(C.lilac, -24, -10, 48, 38, 2) + box(C.space, 4, 5, 14, 23, 2) + box(C.sea, -18, 5, 16, 13, 2) + dot(C.lime, 14.5, 17, 1.7)
    + [0, 1, 2, 3, 4].map(i => fill(i % 2 ? C.ice : C.pink, `M${f(-23 + i * 9.2)} -27H${f(-13.8 + i * 9.2)}L${f(-18 + i * 12 + 0)} -7A6 6 0 0 1 ${-30 + i * 12} -7z`)).join(''),

  // Studied
  cap: fill(VIOLET, 'M-19 0V15C-19 22 -9 26 0 26S19 22 19 15V0z') + fill(C.lilac, 'M0 -24L36 -8L0 8L-36 -8z') + line(C.lime, 2.8, 'M0 -8L28 -4V11') + fill(C.lime, 'M28 9L33 22H23z') + dot(C.lime, 0, -8, 3),
  university: line(C.ice, 2.4, 'M0 -22V-35') + fill(C.pink, 'M1 -36L14 -31.5L1 -27z') + fill(C.lilac, 'M0 -25L31 -9H-31z') + dot(C.space, 0, -14.5, 3) + box(C.ice, -29, -9, 58, 5)
    + [-22, -8, 8, 22].map(x => box(C.ice, x - 3.5, -4, 7, 22)).join('') + box(C.lilac, -29, 18, 58, 5) + box(VIOLET, -34, 23, 68, 5.5, 1.5),

  // Speaks
  turkish: bubble(C.lime, 'M8 -7C5 -11 1 -12 -2 -12C-8 -12 -11 -8 -11 -1C-11 6 -8 10 -2 10C3 10 7 8 9 5V-0.5H1M-7 -20C-5 -16 3 -16 5 -20'),
  english: bubble(C.pink, 'M-11 10L0 -17L11 10M-7 1H7', true),
  japanese: bubble(C.mint, 'M-12 -11C-4 -10 5 -11 12 -13M-3 -19C-5 -10 -5 0 -1 9M6 -7C3 2 -5 9 -10 8C-15 6 -11 -2 -3 -4C6 -6 13 -3 12 3C11 7 7 9 3 10'),

  // Likes
  games: fill(C.lilac, 'M-17 -16H17C28 -16 34 1 35 13C35 23 26 25 21 17C18 12 15 10 10 10H-10C-15 10 -18 12 -21 17C-26 25 -35 23 -35 13C-34 1 -28 -16 -17 -16z') + line(C.space, 5.4, 'M-16 -9V3M-22 -3H-10') + dot(C.lime, 16, -9.5, 3.4) + dot(C.pink, 22, -3, 3.4) + dot(C.space, 16, 3.5, 3.4) + dot(C.ice, 10, -3, 3.4),
  chess: fill(C.ice, 'M-15 19C-15 8 -3 3 0 -5C-6 1 -12 2 -17 5C-22 7 -27 2 -25 -3L-13 -19C-12 -23 -12 -27 -13 -32L-3 -26C14 -25 21 -9 18 19z') + fill(C.slate, 'M-3 -26C14 -25 21 -9 18 19H10C13 -4 8 -17 -3 -26z') + dot(C.space, -8, -15, 2.4) + box(C.pink, -20, 20, 42, 9, 3),
  books: put('translate(0 1)', book(-28, 13, 52, C.pink), book(-22, 0, 50, C.lilac), book(-27, -13, 46, C.mint), put('translate(-3 -13)rotate(-9)', book(-20, -13, 42, C.lime))),
  cats: fill(C.pink, 'M-26 -30L-12 -18C-5 -21 5 -21 12 -18L26 -30C30 -17 30 -6 28 4C25 19 13 26 0 26S-25 19 -28 4C-30 -6 -30 -17 -26 -30z') + both(fill(C.blush, 'M23 -22L15 -15L25 -9z')) + `<g class="wink">${both(`<ellipse fill="${C.lime}" cx="11" cy="-1" rx="6.5" ry="7"/><ellipse fill="${C.space}" cx="11" cy="-1" rx="2.2" ry="5.5"/>`)}</g>`
    + fill(C.space, 'M-3 9H3L0 12.5z') + both(line(C.space, 2, 'M0 12.5C1 16 5 17 8 15') + line(C.ice, 2, 'M19 9L34 6M19 13L33 16')),
  fishing: line(C.ice, 2.8, 'M26 -36V-14C26 -5 14 -5 14 -13L18 -10') + put('translate(-3 9)rotate(-10)', fill(C.teal, 'M-12 0L-29 -14C-25 -5 -25 5 -29 14z'), fill(C.mint, 'M-18 0C-9 -18 15 -20 29 -1C15 18 -9 17 -18 0z'), fill(C.teal, 'M-3 -13C2 -21 9 -21 14 -20L12 -12z'), line(C.lime, 3.4, 'M-4 -7C-1 -3 -1 3 -4 7M4 -8C7 -3 7 3 4 8'), dot(C.space, 18, -4, 2.8)),
  basketball: `<g class="roll">${dot(C.pink, 0, 0, 30)}${fill(C.rose, 'M21 -21.4A30 30 0 0 1 -21 21.4A34 34 0 0 0 21 -21.4z')}${line(C.space, 2.8, 'M0 -30V30M-30 0H30M-21 -21C-9 -10 -9 10 -21 21M21 -21C9 -10 9 10 21 21')}</g>`,
  writing: put('rotate(-6)', box(C.ice, -25, -28, 40, 55, 4), line(C.slate, 2.6, 'M-17 -17H7M-17 -8H7M-17 1H-1M-17 10H-6'), line(C.pink, 2.6, 'M-17 19H-9')) + put('translate(13 5)rotate(38)', fill(C.lime, 'M-5.5 -24H5.5V12H-5.5z'), fill(C.blush, 'M-5.5 12H5.5L0 24z'), fill(C.space, 'M-2 19.6L2 19.6L0 24z'), box(C.pink, -5.5, -30, 11, 7, 2)),
};

// ---------------------------------------------------------------- what moves, and the round window around every drawing

// They change a few times a second at most, so all the pictures together cost the browser next to nothing.
const MOVES = {
  flap: '@keyframes flap{70%,90%{transform:scaleX(.55)}0%,80%{transform:none}}.flap{animation:flap 3.6s step-end infinite}',
  flicker: '@keyframes flicker{25%{transform:scaleY(.86)}50%{transform:scaleY(1.05)}75%{transform:scaleY(.92)}}.flicker{animation:flicker .9s step-end infinite;transform-origin:0 24px}',
  rise: '@keyframes rise{33%{transform:translateY(-1.5px)}66%{transform:translateY(-3px)}}.rise{animation:rise 1.8s step-end infinite}',
  wink: '@keyframes wink{96%{transform:scaleY(.1)}0%,99%{transform:none}}.wink{animation:wink 5s step-end infinite;transform-origin:0 -1px}',
  roll: '@keyframes roll{to{transform:rotate(360deg)}}.roll{animation:roll 12s steps(96) infinite}',
};

const folder = new URL('../symbols/', import.meta.url);
fs.mkdirSync(folder, { recursive: true });
let total = 0;
for (const [name, drawing] of Object.entries(DRAWINGS)) {
  const css = Object.keys(MOVES).filter(move => drawing.includes(`class="${move}"`)).map(move => MOVES[move]).join('');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -48 96 96" width="96" height="96">'
    + (css && `<style>${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>`)
    + `<circle r="47" fill="${C.space}"/>${drawing}</svg>\n`;
  if (/NaN|undefined|Infinity/.test(svg)) throw new Error(`a number went wrong in ${name}`);
  fs.writeFileSync(new URL(`${name}.svg`, folder), svg);
  total += svg.length;
}
console.log(`symbols/  ${Object.keys(DRAWINGS).length} pictures, ${(total / 1024).toFixed(0)} KB together`);
