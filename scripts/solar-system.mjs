// Draws solar-system.svg. Run it with: node scripts/solar-system.mjs
//
// The planets carry the names of my projects. They keep the real speeds of Mercury, Venus and so on
// next to each other: one round of the Earth takes a minute. The distances are not to scale.
import fs from 'node:fs';
import { C, f, deg, rad, rng, pebble, SIZE, letterDefs, caps, word, rimmed, widthOf, arc, LETTERING } from './drawing.mjs';

// The names on the map, written the way they are on GitHub.
const NAMES = {
  sun: 'Storage', cat: 'Empera', belt: 'Asteroid belt', comet: 'Comet',
  // the planets from the inside to the outside: short names fit the small orbits, Jupiter is the biggest project
  mercury: 'BasisERA', venus: 'LastCircle', earth: 'TranslateEra', mars: 'ImageCompressor', jupiter: 'Deadlock BCMA', saturn: 'UnderMaintenancePages',
};
for (const who in NAMES) NAMES[who] = caps(NAMES[who]);

const W = 1600, H = 900, YEAR = 60;   // seconds for one round of the Earth
const SUN = 118;

// ---------------------------------------------------------------- small tools

const mod = (a, n) => ((a % n) + n) % n;

/** Cloudy noise between about -1 and 1. */
function clouds(seed) {
  const r = rng(seed), table = Array.from({ length: 4096 }, () => r()), ease = t => t * t * (3 - 2 * t);
  const at = (i, j) => table[((j & 63) << 6) | (i & 63)];
  const one = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j);
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x, y, layers = 3) => {
    let sum = 0, size = 0.5;
    for (let k = 0; k < layers; k++) { sum += one(x, y) * size; x = x * 2 + 17.3; y = y * 2 + 9.1; size /= 2; }
    return (sum / (1 - 0.5 ** layers)) * 2 - 1;
  };
}

/** Outline of every area where field(x, y) is above zero, as one smooth path. This is what makes the printed-looking patches. */
function patches(field, size, step, f = n => String(Math.round(n * 10) / 10)) {
  const n = Math.ceil((2 * size) / step), v = [], next = new Map(), where = new Map();
  for (let j = 0; j <= n; j++) v.push(Array.from({ length: n + 1 }, (_, i) => (i && j && i < n && j < n ? field(-size + i * step, -size + j * step) : -1)));
  const cross = (i, j, k, l) => {
    const key = `${i},${j},${k}`, a = v[j][i], b = v[l][k], t = a / (a - b);
    if (!where.has(key)) where.set(key, [-size + (i + (k - i) * t) * step, -size + (j + (l - j) * t) * step]);
    return key;
  };
  const TABLE = { 1: 'LT', 2: 'TR', 3: 'LR', 4: 'RB', 5: 'LTRB', 6: 'TB', 7: 'LB', 8: 'BL', 9: 'BT', 10: 'TRBL', 11: 'BR', 12: 'RL', 13: 'RT', 14: 'TL' };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const code = (v[j][i] > 0) + 2 * (v[j][i + 1] > 0) + 4 * (v[j + 1][i + 1] > 0) + 8 * (v[j + 1][i] > 0);
    const side = { T: () => cross(i, j, i + 1, j), B: () => cross(i, j + 1, i + 1, j + 1), L: () => cross(i, j, i, j + 1), R: () => cross(i + 1, j, i + 1, j + 1) };
    const way = TABLE[code] ?? '';
    for (let k = 0; k < way.length; k += 2) next.set(side[way[k]](), side[way[k + 1]]());
  }
  let d = '';
  while (next.size) {
    const loop = [];
    for (let key = next.keys().next().value; next.has(key);) { const to = next.get(key); loop.push(where.get(key)); next.delete(key); key = to; }
    if (loop.length < 5) continue;
    const half = i => { const a = loop[i % loop.length], b = loop[(i + 1) % loop.length]; return `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; };
    d += `M${half(0)}Q` + loop.map((_, i) => { const p = loop[(i + 1) % loop.length]; return `${f(p[0])} ${f(p[1])} ${half(i + 1)}`; }).join(' ') + 'z';
  }
  return d;
}

// ---------------------------------------------------------------- things that move

const clock = (seconds, share) => `animation-duration:${f(seconds * 10) / 10}s;animation-delay:${f(-share * seconds * 10) / 10}s`;

/** Something on a round orbit. `at` is where it starts, in degrees from the right, against the clock like the real ones. */
let turnover = '';
function orbiting({ name = '', radius, years, at, size, body, off = 13 }) {
  const T = years * YEAR, turn = `<g class="turn" style="transform:rotate(${-at}deg);${clock(T, at / 360)}"><g transform="translate(${radius})">${body}</g>`;
  if (!name) return `${turn}</g>`;
  const start = deg((size + 15) / radius), long = deg(widthOf(name) / (radius + off + SIZE / 2));
  const lag = mod(at - start - long / 2, 360);      // the middle of the name; it turns over when it crosses the horizon
  const id = `o${radius}`, half = Math.round((25 / T) * 1000) / 1000;
  turnover += `@keyframes ${id}u{0%{opacity:0}${half}%{opacity:1}${50 - half}%{opacity:1}50%,100%{opacity:0}}@keyframes ${id}d{0%,50%{opacity:0}${50 + half}%{opacity:1}${100 - half}%{opacity:1}100%{opacity:0}}.${id}u{animation:${id}u linear infinite}.${id}d{animation:${id}d linear infinite}`;
  const name2 = flip => rimmed(arc(name, radius + off, start, flip));
  return `${turn}<g class="word"><g class="${id}u" style="opacity:${+(lag < 180)};${clock(T, lag / 360)}">${name2(false)}</g>`
    + `<g class="${id}d" style="opacity:${+(lag >= 180)};${clock(T, lag / 360)}">${name2(true)}</g></g></g>`;
}

/** Something on a long orbit. It falls towards the sun, swings around it and slows down again, as Kepler has it. */
function flight(id, { near, far, towards, years, share }) {
  const a = (near + far) / 2, e = (far - near) / (far + near), b = Math.sqrt(near * far), t = rad(towards);
  const spot = E => {
    const u = a * (Math.cos(E) - e), v = b * Math.sin(E), x = u * Math.cos(t) - v * Math.sin(t), y = -(u * Math.sin(t) + v * Math.cos(t));
    return { x, y, r: Math.hypot(x, y) };
  };
  const tail = (E, p) => {
    let turn = deg(Math.atan2(p.y, p.x));
    while (turn > -towards - deg(E) + 180) turn -= 360;
    while (turn < -towards - deg(E) - 180) turn += 360;
    return `rotate(${f(turn)}deg) scale(${f(Math.min(1, (near * 1.25) / p.r + 0.12) * 100) / 100},1)`;
  };
  let move = '', swing = '';
  for (let i = 0; i <= 72; i++) {
    const E = (i / 72) * 2 * Math.PI, p = spot(E), when = `${Math.round(((E - e * Math.sin(E)) / (2 * Math.PI)) * 1e5) / 1e3}%`;
    move += `${when}{transform:translate(${f(p.x)}px,${f(p.y)}px)}`;
    swing += `${when}{transform:${tail(E, p)}}`;
  }
  let E = share * 2 * Math.PI;
  for (let i = 0; i < 40; i++) E = share * 2 * Math.PI + e * Math.sin(E);
  const p = spot(E), time = clock(years * YEAR, share);
  // the name goes on the sunny side, away from the tail, and is dropped between the planets, where it would cover theirs
  const shown = { R: p => p.x > 0 && p.r > 400, L: p => p.x <= 0 && p.r > 400 };
  const visible = side => {
    let frames = '', was = shown[side](spot(0));
    frames += `0%{opacity:${+was}}`;
    for (let i = 1; i <= 720; i++) {
      const q = (i / 720) * 2 * Math.PI, now = shown[side](spot(q)), when = ((q - e * Math.sin(q)) / (2 * Math.PI)) * 100;
      if (now !== was) frames += `${f(when)}%{opacity:${+was}}${f(when + 0.4)}%{opacity:${+now}}`;
      was = now;
    }
    return `@keyframes ${id}${side}{${frames}100%{opacity:${+was}}}.${id}${side}{animation:${id}${side} linear infinite}`;
  };
  return {
    css: `@keyframes ${id}{${move}}.${id}{animation:${id} linear infinite}`,
    tailCss: `@keyframes ${id}T{${swing}}.${id}T{animation:${id}T linear infinite}`,
    path: `<ellipse cx="${f(-a * e)}" rx="${f(a)}" ry="${f(b)}" transform="rotate(${-towards})"/>`,
    open: `<g class="${id}" style="transform:translate(${f(p.x)}px,${f(p.y)}px);${time}">`,
    sideCss: visible('R') + visible('L'),
    name: (text, gap, colour) => [['R', -gap - widthOf(text), +shown.R(p)], ['L', gap, +shown.L(p)]].map(([side, x, o]) => `<g class="${id}${side}" style="opacity:${o};${time}"><g class="word" style="stroke:${colour}">${rimmed(word(text, x, 9))}</g></g>`).join(''),
    tail: `<g class="${id}T" style="transform:${tail(E, p)};${time}">`,
  };
}

// ---------------------------------------------------------------- the bodies

let clips = '';
/** A flat disc with patches of other colours, and the side away from the sun in the dark. */
function ball(id, size, base, layers, { shade = 0.42, step = size / 13 } = {}) {
  clips += `<clipPath id="k${id}"><circle r="${size}"/></clipPath>`;
  const skin = `<g clip-path="url(#k${id})">` + layers.map(([colour, field]) => `<path fill="${colour}" d="${patches((x, y) => (Math.hypot(x, y) < size * 1.12 ? field(x / size, y / size) : -1), size * 1.16, step)}"/>`).join('') + '</g>';
  const dark = `<path fill="${C.night}" fill-opacity="${shade}" d="M0 ${-size}A${size} ${size} 0 0 1 0 ${size}A${f(size * 1.18)} ${f(size * 1.18)} 0 0 0 0 ${-size}z"/>`;
  return `<circle r="${size}" fill="${base}"/>${skin}${dark}`;
}

function bodies() {
  const n = [3, 11, 19, 27, 35, 43, 51].map(clouds);
  const swirl = (x, y, k) => { const a = Math.atan2(y, x) + k * (1.1 - Math.hypot(x, y)), r = Math.hypot(x, y); return [Math.cos(a) * r, Math.sin(a) * r]; };
  return {
    mercury: ball('me', 17, C.slate, [[C.stone, (x, y) => n[0](x * 2.6 + 4, y * 2.6) - 0.08], [C.line, (x, y) => n[1](x * 3.4, y * 3.4 + 7) - 0.3]]),
    venus: ball('ve', 29, C.lime, [
      ['#f6f9c4', (x, y) => Math.sin(5.2 * y + 5 * n[1](x * 1.3 + 2, y * 1.3)) - 0.42],
      [C.teal, (x, y) => Math.sin(4.6 * y + 6 * n[2](x * 1.4, y * 1.4 + 5) + 2) - 0.86],
    ]),
    earth: ball('ea', 31, C.sea, [
      [C.mint, (x, y) => n[3](x * 1.7 + 3.4, y * 1.7 + 1.2) + 0.1],
      [C.ice, (x, y) => { const [u, v] = swirl(x - 0.1, y + 0.05, 3.4); return Math.sin(6.4 * u + 2.6 * n[4](u * 2.2, v * 2.2)) - 0.74; }],
    ]),
    mars: ball('ma', 23, C.pink, [
      [C.rose, (x, y) => n[5](x * 2.1 + 8, y * 2.1 + 2) - 0.06], [C.blush, (x, y) => n[6](x * 2.8, y * 2.8) - 0.3],
      [C.ice, (x, y) => 0.13 - Math.hypot(x * 0.55 + 0.1, y + 0.98) + 0.12 * n[0](x * 5, y * 5)],
    ]),
    ceres: ball('ce', 9, C.line, [[C.stone, (x, y) => n[2](x * 2, y * 2 + 3) - 0.1]], { step: 1 }),
    jupiter: ball('ju', 76, C.lilac, [
      [C.ice, (x, y) => Math.sin(9.5 * y + 1.3 * n[4](x * 1.5, y * 4) + 0.4) - 0.55],
      [C.blush, (x, y) => Math.sin(9.5 * y + 1.5 * n[5](x * 1.6 + 5, y * 4) + 3.5) - 0.72],
      ['#7f86dd', (x, y) => Math.sin(19 * y + 1.8 * n[6](x * 2, y * 5) + 1.6) - 0.9],
      [C.pink, (x, y) => 1 - Math.hypot((x + 0.28) / 0.25, (y - 0.33) / 0.14) + 0.2 * n[1](x * 4, y * 4)],
    ], { step: 4 }),
    saturn: ball('sa', 44, C.mint, [
      [C.teal, (x, y) => Math.sin(8.5 * y + 0.8 * n[2](x * 1.2, y * 4)) - 0.5], [C.lime, (x, y) => Math.sin(8.5 * y + 0.8 * n[3](x * 1.2, y * 4) + 2.4) - 0.86],
    ], { step: 2.4 }),
  };
}

function sun() {
  const r = rng(7), n = [61, 71, 83].map(clouds);
  // short hairs all around the edge
  const edge = (out, seed) => {
    const q = rng(seed), points = [];
    for (let a = 0; a < 360; a += q.range(0.8, 1.9)) {
      const base = SUN + out + 1.6 * n[0](Math.cos(rad(a)) * 4, Math.sin(rad(a)) * 4) * 2;
      points.push([a, base]);
      if (q() < 0.42) { const lean = q.range(-2.2, 2.2); points.push([a + 0.35 + lean, base + q.range(2.5, 8.5)], [a + 0.75, base]); }
    }
    return `M${points.map(([a, s]) => `${f(Math.cos(rad(a)) * s)} ${f(Math.sin(rad(a)) * s)}`).join('L')}z`;
  };
  clips += `<clipPath id="ksun"><circle r="${SUN - 1}"/></clipPath>`;
  const layer = (colour, field, step = 3.6) => `<path fill="${colour}" d="${patches((x, y) => (Math.hypot(x, y) < SUN + 4 ? field(x / SUN, y / SUN) : -1), SUN + 8, step, n => String(Math.round(n * 2) / 2))}"/>`;
  // the noise bends itself, so the patches look brushed on instead of cut out
  const paint = (k, size, seed, level) => (x, y) => {
    const u = x * size + seed, v = y * size - seed;
    return n[k](u + 0.8 * n[(k + 1) % 3](u * 0.8, v * 0.8 + 5), v + 0.8 * n[(k + 2) % 3](u * 0.8 + 8, v * 0.8), 5) - level;
  };
  return `<g class="spin" style="animation-duration:170s"><path fill="${C.lime}" d="${edge(1.5, 5)}"/></g>`
    + `<g class="spin" style="animation-duration:120s"><path fill="${C.pink}" d="${edge(-1, 9)}"/><g clip-path="url(#ksun)">`
    + layer('#f03fa3', paint(2, 2.7, 9, 0.15)) + layer('#ff93d2', paint(0, 2.9, 3, 0.12)) + layer(C.lime, (x, y) => paint(1, 3.3, 6, 0.33)(x, y) - 0.6 * Math.exp(-((x / 0.95) ** 4) - (y / 0.24) ** 2), 2.8)
    + '</g></g>';
}

// ---------------------------------------------------------------- the belt, the stars, the comet

function belt() {
  const r = rng(29), n = clouds(97);
  // Three rings, the inner ones faster. A third of each ring is drawn and used three times.
  return [[462, 512, 3.49, 175], [518, 574, 4.44, 235], [580, 634, 5.46, 190]].map(([from, to, years, count], ring) => {
    const colours = [C.line, C.mint, C.teal, C.pink], stones = colours.map(() => ''), taken = [];
    for (let tries = 0; taken.length < count && tries < 20000; tries++) {
      const a = r.range(0, 120), at = r.range(from, to), x = Math.cos(rad(a)) * at, y = Math.sin(rad(a)) * at;
      if (n(x / 70, y / 70, 2) + r.range(-0.5, 0.5) < -0.22) continue;
      const size = 1.3 + 4.6 * r() ** 2.5;
      if (taken.some(([u, v, s]) => Math.hypot(u - x, v - y) < s + size + 5)) continue;
      taken.push([x, y, size]);
      const roll = r();
      stones[roll < 0.56 ? 0 : roll < 0.8 ? 1 : roll < 0.955 ? 2 : 3] += pebble(r, x, y, size);
    }
    const third = `<g id="b${ring}">${stones.map((d, i) => `<path fill="${colours[i]}" d="${d}"/>`).join('')}</g>`;
    return `<g class="turn" style="${clock(years * YEAR, ring * 0.31)}">${third}<use href="#b${ring}" transform="rotate(120)"/><use href="#b${ring}" transform="rotate(240)"/></g>`;
  }).join('');
}

function stars() {
  const r = rng(41), groups = ['', '', '', ''], seen = [];
  while (seen.length < 150) {
    const x = r.range(8, W - 8), y = r.range(8, H - 8), size = 0.9 + 3 * r() ** 3, away = Math.hypot(x - W / 2, y - H / 2);
    if (away < SUN + 14 || (x > 1370 && y > 690) || seen.some(([u, v]) => Math.hypot(u - x, v - y) < 46)) continue;
    seen.push([x, y]);
    groups[seen.length % 4] += pebble(r, x, y, size);
  }
  return groups.map((d, i) => `<path fill="${C.ice}" ${i ? `class="blink" style="animation-duration:${[0, 5.3, 7.1, 9.7][i]}s"` : 'opacity=".9"'} d="${d}"/>`).join('');
}

/** The cat. Star maps around 1800 really had one, called Felis. */
function cat(x, y) {
  const points = [[-52, -62], [-24, -36], [22, -38], [50, -66], [58, -4], [30, 42], [-2, 56], [-34, 44], [-60, 0]], eyes = [[-22, 2], [22, 0]];
  const whiskers = 'M-64 24L-94 18M-62 34L-91 41M62 20L93 12M60 30L91 35';
  return `<g transform="translate(${x} ${y})rotate(-9)"><g fill="none" stroke="${C.pink}" stroke-width="1.9" stroke-linejoin="round"><path d="M${points.map(p => p.join(' ')).join('L')}z"/><path d="${whiskers}" stroke-width="1.5"/></g>`
    + points.map(([u, v], i) => `<circle class="blink" style="animation-duration:${f(3.1 + ((i * 7) % 5))}s" cx="${u}" cy="${v}" r="${i % 3 ? 4 : 5.4}" fill="${C.pink}"/>`).join('')
    + eyes.map(([u, v]) => `<circle cx="${u}" cy="${v}" r="5" fill="${C.lime}"/>`).join('') + '</g>';
}

// ---------------------------------------------------------------- the picture

function picture() {
  const b = bodies(), grain = clouds(5);
  const comet = flight('comet', { near: 146, far: 676, towards: -20, years: 3.3, share: 0.81 });
  const icarus = flight('icarus', { near: 139, far: 436, towards: 196, years: 1.12, share: 0.085 });
  const rays = Array.from({ length: 7 }, (_, i) => { const s = i - 3; return `M${f(17 - Math.abs(s) * 2)} ${f(s * 4.1)}L${f(214 + 26 * Math.cos(s * 2.3) - Math.abs(s) * 12)} ${f(s * 9)}`; }).join('');

  const moon = `<circle r="47" fill="none" stroke="${C.line}" stroke-width="1.1" opacity=".55"/><g class="turn" style="animation-duration:4.85s"><circle cx="47" r="7" fill="${C.ice}"/><path d="M47 -7a7 7 0 0 1 0 14a9 9 0 0 0 0 -14z" fill="${C.slate}"/></g>`;
  const ring = `<g transform="rotate(-24)">`, hoop = (from, to) => `<path d="M${-from} 0A${from} ${f(from * 0.3)} 0 0 ${to} ${from} 0" fill="none"/>`;
  const saturn = `<g class="keep" style="transform:rotate(27deg);${clock(29.46 * YEAR, 27 / 360)}">${ring}<g stroke="${C.ice}" stroke-width="9">${hoop(76, 1)}</g><g stroke="${C.lilac}" stroke-width="5">${hoop(88, 1)}</g></g></g>${b.saturn}`
    + `<g class="keep" style="transform:rotate(27deg);${clock(29.46 * YEAR, 27 / 360)}">${ring}<g stroke="${C.ice}" stroke-width="9">${hoop(76, 0)}</g><g stroke="${C.lilac}" stroke-width="5">${hoop(88, 0)}</g></g></g>`;

  const orbits = [164, 238, 318, 398, 716, 830].map(q => `<circle r="${q}"/>`).join('');
  const beltName = arc(NAMES.belt, 594, -deg(widthOf(NAMES.belt) / 2 / 603), false);

  const body = `<rect width="${W}" height="${H}" rx="12" fill="${C.space}"/>${stars()}`
    + `<g transform="translate(${W / 2} ${H / 2})"><g fill="none" stroke="${C.line}" stroke-width="2.2">${orbits}</g></g>`
    + cat(1484, 778) + `<g class="word" style="stroke:${C.pink}">${rimmed(word(NAMES.cat, 1484 - widthOf(NAMES.cat) / 2, 872))}</g>`
    + `<g transform="translate(${W / 2} ${H / 2})">`
    + belt()
    + `<g fill="none" stroke-width="1.8" stroke-dasharray="13 9"><g stroke="${C.line}">${comet.path}</g><g stroke="${C.pink}">${icarus.path}</g></g>`
    + `<g class="word">${rimmed(beltName)}</g>`
    + sun() + `<g class="word" style="stroke:${C.space};stroke-width:3.5">${word(NAMES.sun, -widthOf(NAMES.sun, 21) / 2, 10.5, 21)}</g>`
    + orbiting({ radius: 519, years: 4.6, at: 168, size: 9, body: b.ceres })
    + orbiting({ name: NAMES.saturn, radius: 830, years: 29.46, at: 27, size: 78, body: saturn, off: -62 })
    + orbiting({ name: NAMES.jupiter, radius: 716, years: 11.86, at: 183, size: 76, body: `<g class="keep" style="transform:rotate(183deg);${clock(11.86 * YEAR, 183 / 360)}"><g transform="rotate(-12)">${b.jupiter.replace(/<path fill="[^"]*" fill-opacity.*$/, '')}</g></g>${b.jupiter.match(/<path fill="[^"]*" fill-opacity.*$/)[0]}` })
    + orbiting({ name: NAMES.mars, radius: 398, years: 1.881, at: 52, size: 23, body: b.mars })
    + orbiting({ name: NAMES.earth, radius: 318, years: 1, at: 338, size: 54, body: b.earth + moon })
    + orbiting({ name: NAMES.venus, radius: 238, years: 0.615, at: 112, size: 29, body: b.venus })
    + orbiting({ name: NAMES.mercury, radius: 164, years: 0.2408, at: 232, size: 17, body: b.mercury })
    + `${icarus.open}<circle r="7.5" fill="${C.pink}"/></g>`
    + `${comet.open}${comet.tail}<path d="${rays}" fill="none" stroke="${C.ice}" stroke-width="2" stroke-linecap="round"/></g><circle r="15.5" fill="${C.ice}"/><path d="${patches((x, y) => (Math.hypot(x, y) < 14 ? grain(x / 7, y / 7) - 0.12 : -1), 16, 1.6)}" fill="${C.slate}"/>${comet.name(NAMES.comet, 29, C.ice)}</g>`
    + '</g>';

  const css = `@keyframes turn{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}.turn{animation:turn linear infinite}`
    + `@keyframes keep{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.keep{animation:keep linear infinite}.spin{animation:turn linear infinite}`
    + turnover
    + `@keyframes blink{50%{opacity:.35}}.blink{animation:blink ease-in-out infinite}`
    + comet.css + comet.tailCss + comet.sideCss + icarus.css
    + LETTERING
    + '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="A moving map with my projects as planets">`
    + `<style>${css}</style><defs>${clips}${letterDefs()}</defs>${body}</svg>\n`;
}

const svg = picture();
if (/NaN|undefined|Infinity/.test(svg)) throw new Error('a number went wrong');
fs.writeFileSync(new URL('../solar-system.svg', import.meta.url), svg);
console.log(`solar-system.svg  ${(svg.length / 1024).toFixed(0)} KB`);
