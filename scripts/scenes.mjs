// The two big moving pictures: the desktop at the top of the page, and my projects as planets.
import { C, Grid, picture, widthOf, dice, mix } from './grid.mjs';
import { BARS, win, raised, button, fade } from './windows.mjs';
import { DESKTOP, POINTER, cat } from './icons.mjs';
import { TINY } from './marks.mjs';

const place = (x, y) => `transform:translate(${x}px,${y}px)`;
const percent = part => `${+(part * 100).toFixed(3)}%`;

/** Single squares, as one path. */
const specks = list => list.map(([x, y]) => `M${x + 0.5} ${y + 0.5}h0`).join('');

/** Stars that go off and on, in three groups so that they do not do it together. */
function stars(r, n, w, h, free = () => true) {
  const groups = [[], [], []];
  for (let k = 0; k < n; k++) { const x = r.from(1, w - 2), y = r.from(1, h - 2); if (free(x, y)) groups[k % 3].push([x, y]); }
  return [C.white, C.blush, C.ice].map((colour, i) => `<path class="s${i}" stroke="${colour}" d="${specks(groups[i].filter((_, k) => k % 3 === 0))}"/><path stroke="${colour}" d="${specks(groups[i].filter((_, k) => k % 3))}"/>`).join('');
}
const TWINKLE = '.s0{animation:s 5s step-end infinite}.s1{animation:s 7s step-end -2s infinite}.s2{animation:s 6s step-end -4s infinite}@keyframes s{0%{visibility:visible}86%{visibility:hidden}}';

// ---------------------------------------------------------------- the desktop

const SKY = ['#12062e', '#1b0b40', '#2b1055', '#43186f', '#5b1f8a', '#7a2499', '#9a2ba3', '#bd34a4', '#e0389e', '#f25c9b', '#ff7f93', '#ff9a76', '#ffbe78'];
const CHROME = ['#2de2e6', '#7ceff2', '#b5f6ff', '#dffbff', '#ffffff', '#ffffff', '#3a1078', '#6a1f9a', '#a52fb0', '#e0389e', '#ff71ce', '#ffb8e4', '#ffe9f7'];

function palm(g, x, y, tall, lean, colour) {
  let top = [x, y];
  for (let t = 0; t <= 1; t += 1 / tall) { top = [x + lean * t * t, y - tall * t]; g.box(Math.round(top[0]), Math.round(top[1]), t < 0.3 ? 4 : 3, 2, colour); }
  const [cx, cy] = [Math.round(top[0]) + 1, Math.round(top[1])];
  // how far the tip of a leaf is away, and how high it rises on the way
  for (const [u, v, rise] of [[-25, 13, 15], [-24, 1, 13], [-15, -9, 8], [-15, 20, 14], [-3, -14, 2], [14, -10, 8], [24, 0, 13], [25, 12, 15], [14, 19, 13]]) {
    for (let s = 0; s <= 1; s += 0.02) {
      const px = Math.round(cx + u * s), py = Math.round(cy + v * s * s - rise * 4 * s * (1 - s) * 0.62);
      g.box(px, py, 2, s < 0.8 ? 2 : 1, colour);
      if (px % 2 === 0) g.box(px, py, 1, 2 + Math.round(5 * Math.sin(Math.PI * Math.min(1, s * 0.9 + 0.1))), colour);
    }
  }
  g.box(cx - 2, cy + 1, 3, 3, colour).box(cx + 2, cy + 2, 3, 3, colour);
}

/** Shining letters with a dark line around them and a pink shadow. */
function shining(words, times) {
  const small = new Grid(widthOf(words, true) + 4, 14).text(words, 2, 4, C.white, true), large = times === 3 ? small.tripled() : small.doubled();
  const top = 4 * times, tall = 7 * times, face = new Grid(large.w + 6, large.h + 6);
  for (let y = 0; y < large.h; y++) for (let x = 0; x < large.w; x++) if (large.at(x, y)) {
    const t = Math.max(0, Math.min(0.999, (y - top) / tall)) * CHROME.length;
    face.dot(x + 2, y + 2, CHROME[Math.floor(t)]);
  }
  const line = new Grid(face.w, face.h).paste(face).edge(C.night).edge(C.night);
  const shadow = new Grid(face.w + 3, face.h + 3);
  for (let y = 0; y < line.h; y++) for (let x = 0; x < line.w; x++) if (line.at(x, y)) for (let k = 1; k <= 3; k++) shadow.dot(x + k, y + k, C.rose);
  return shadow.paste(line);
}

const SUNSET = '..sssss../.sssssss./sssssssss/ooooooooo/........./ooooooooo/........./.ppppppp./..ppppp..';

/** 'Name, also known as Nickname. …' */
export function desktop(words, w) {
  const phone = w < 200, h = phone ? 222 : 218, floor = h - 17, horizon = phone ? 118 : 130, cx = Math.round(w / 2);
  const name = (words.match(/^([^,.]+)/)?.[1] ?? 'Empera').toLocaleUpperCase('tr'), nick = (words.match(/also known as ([^.,]+)/)?.[1] ?? '').toUpperCase();
  return {
    least: h,
    draw() {
      const g = new Grid(w, h), front = new Grid(w, h), r = dice(5);
      fade(g, 0, 0, w, horizon, SKY, true);
      // the sun, with more and more sky between its stripes
      const sun = phone ? 42 : 54, sy = horizon - (phone ? 20 : 24), rays = ['#fff3a0', '#ffe07a', '#ffd166', '#ffb45e', '#ff9a5e', '#ff7f6e', '#ff5f86', '#f0409a', '#e0389e'];
      const gap = y => { const k = (y - (sy - 10)) / 8; return k >= 0 && (y - (sy - 10)) % 8 < 1 + Math.floor(k / 2); };
      const sky = new Grid(w, h).paste(g);
      g.where((x, y) => (x - cx) ** 2 + (y - sy) ** 2 <= sun * sun && y < horizon && !gap(Math.floor(y)), (x, y) => rays[Math.max(0, Math.min(8, Math.floor(((y - sy + sun) / (horizon - sy + sun)) * 9 + (x % 2 === y % 2 ? 0.25 : 0))))], cx - sun - 1, sy - sun - 1, cx + sun + 2, horizon);
      // hills
      const hill = line => { const pts = line.split(' '), close = `${pts.at(-1).split(',')[0]},${horizon} ${pts[0].split(',')[0]},${horizon}`; g.shape(`${line} ${close}`, '#2b1055').line(line, C.rose); };
      const y = k => horizon - k;
      hill(`0,${y(20)} ${Math.round(w * 0.04)},${y(28)} ${Math.round(w * 0.09)},${y(15)} ${Math.round(w * 0.14)},${y(21)} ${Math.round(w * 0.2)},${y(8)} ${Math.round(w * 0.25)},${y(12)} ${Math.round(w * 0.31)},${y(1)}`);
      hill(`${Math.round(w * 0.7)},${y(1)} ${Math.round(w * 0.76)},${y(14)} ${Math.round(w * 0.81)},${y(9)} ${Math.round(w * 0.87)},${y(24)} ${Math.round(w * 0.93)},${y(13)} ${w - 1},${y(25)}`);
      // the floor: the lines that run away stand still, the others come closer
      fade(g, 0, horizon, w, floor - horizon, ['#3b1272', '#2b1055', '#1b0b40', '#12062e'], true);
      const deep = floor - horizon, lines = new Grid(w, h);
      for (let k = -20; k <= 20; k++) lines.line(`${cx + k * 7},${horizon} ${cx + k * 46},${floor}`, '#a52fb0');
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (j < horizon || j >= floor) lines.dot(i, j, '');
      lines.box(0, horizon, w, 1, C.pink);
      let waves = '';
      for (let k = 0; k < 6; k++) {
        const rows = new Set();
        let last = 999;
        for (let d = 1 - k / 6; d < 16; d++) { const at = Math.round(deep / (d + 0.02)); if (at >= deep) continue; if (last - at < 3) break; rows.add(horizon + at); last = at; }
        waves += `<path class="w${k ? '' : ' w0'}" style="animation-delay:${-(1 - k / 6).toFixed(3) * 1.2}s" stroke="${C.pink}" d="${[...rows].map(at => `M.5 ${at}.5h${w - 1}`).join('')}"/>`;
      }
      const trees = new Grid(w, h);
      if (!phone) { palm(trees, 128, horizon + 20, 68, -9, '#1b0b40'); palm(trees, 268, horizon + 15, 58, 9, '#1b0b40'); } else { palm(trees, 20, horizon + 14, 58, -5, '#1b0b40'); palm(trees, 122, horizon + 10, 48, 6, '#1b0b40'); }

      // my name
      const lineOf = phone ? name.split(' ') : [name], big = lineOf.map(part => shining(part, phone ? 2 : 3));
      let at = phone ? 20 : 30;
      for (const line of big) { front.paste(line, Math.round(cx - line.w / 2) + 1, at); at += line.h - (phone ? 10 : 6); }
      if (nick) {
        const spaced = [...nick].join(phone ? ' ' : '  '), under = new Grid(widthOf(spaced, true) + 4, 12).text(spaced, 2, 2, C.cyan, true).edge(C.night);
        front.paste(under, Math.round(cx - under.w / 2), at - (phone ? 1 : 1));
      }

      // what lies on the desktop
      if (!phone) [['computer', 'My Computer'], ['folder', 'My Projects'], ['bin', 'Recycle Bin']].forEach(([icon, label], i) => {
        const top = 8 + i * 52;
        front.paste(DESKTOP[icon], 16, top).centred(label, 33, top + 36, C.night).centred(label, 32, top + 35, C.white);
      });

      // the bar at the bottom
      front.box(0, floor, w, 17, C.face).box(0, floor, w, 1, C.light).box(0, floor + 1, w, 1, C.white);
      raised(front, 2, floor + 3, 46, 13).typed(5, floor + 5, SUNSET, { s: C.sun, o: C.peach, p: C.rose }).text('Start', 16, floor + 6, C.black, true);
      let x = 52;
      for (const [label, down] of phone ? [['Hello', true]] : [['about.txt', false], ['Symbols', false], ['Solar System', false], ['Hello', true]]) {
        const wide = widthOf(label) + 12;
        if (down) { front.box(x, floor + 3, wide, 13, C.light).rim(x, floor + 3, wide, 13, C.black, C.white).text(label, x + 6, floor + 7); } else raised(front, x, floor + 3, wide, 13).text(label, x + 6, floor + 6);
        x += wide + 3;
      }
      const tray = phone ? 50 : 56;
      front.rim(w - tray - 2, floor + 3, tray, 13, C.shade, C.white).box(w - tray + 1, floor + 5, 13, 9, C.navy).text('TR', w - tray + 2, floor + 6, C.white).text('12', w - 31, floor + 6).text('00', w - 17, floor + 6);
      const colon = `<path class="c" stroke="#000" d="M${w - 20 + 0.5} ${floor + 8.5}h0m0 3h0"/>`;

      // the window that was dragged across the screen and left copies of itself behind
      const dw = phone ? 104 : 118, dh = 50, hello = new Grid(dw, dh), room = win(hello, 0, 0, dw, dh, 'Hello', { bar: BARS.ai, signs: ['close'], shadow: false, field: null });
      hello.centred('Welcome to my page!', dw / 2, 20);
      button(hello, Math.round(dw / 2) - 18, 32, 36, 14, 'OK');
      const copies = phone ? 5 : 10, spot = i => (phone ? [30 - i * 5, 112 + i * 6] : [Math.round(282 - i * 1.5 - 9 * Math.sin((i / 9) * Math.PI)), 92 + Math.round(i * 5.2)]);
      const [lx, ly] = spot(copies - 1), YEAR = 16, from = 0.1, each = 0.022, gone = 0.74;
      let trail = '', css = `.w{visibility:hidden}.w0{visibility:visible}.w{animation:w 1.2s step-end infinite}@keyframes w{0%{visibility:visible}16.667%{visibility:hidden}}.c{animation:c 2s step-end infinite}@keyframes c{50%{visibility:hidden}}${TWINKLE}`;
      for (let i = 0; i < copies; i++) {
        const [u, v] = spot(i);
        trail += `<use class="h${i}" href="#h" x="${u}" y="${v}"/>`;
        css += `.h${i}{animation:h${i} ${YEAR}s step-end infinite}@keyframes h${i}{0%{visibility:${i ? 'hidden' : 'visible'}}${i ? `${percent(from + each * i)}{visibility:visible}` : ''}${percent(gone)}{visibility:hidden}${i ? '' : '97%{visibility:visible}'}}`;
      }
      // the mouse: it drags the window, goes to OK, clicks, and comes back
      const ok = [lx + Math.round(dw / 2) + 6, ly + 38], grip = i => { const [u, v] = spot(i); return [u + dw - 27, v + 6]; }, way = [];
      for (let i = 0; i < copies; i++) way.push([i ? from + each * i : 0, ...grip(i)]);
      const between = (a, b, t0, t1, n) => { for (let k = 1; k <= n; k++) way.push([t0 + ((t1 - t0) * k) / n, Math.round(a[0] + ((b[0] - a[0]) * k) / n), Math.round(a[1] + ((b[1] - a[1]) * k) / n)]); };
      between(grip(copies - 1), ok, 0.58, 0.66, 6);
      between(ok, grip(0), 0.84, 0.95, 9);
      css += `.m{${place(...ok)};animation:m ${YEAR}s step-end infinite}@keyframes m{${way.map(([t, u, v]) => `${percent(t)}{${place(u, v)}}`).join('')}}`
        + `.k{visibility:hidden;animation:k ${YEAR}s step-end infinite}@keyframes k{0%{visibility:hidden}71%{visibility:visible}${percent(gone)}{visibility:hidden}}`
        + '.t{animation:t 2.6s step-end infinite}.t2{visibility:hidden;animation:t2 2.6s step-end infinite}@keyframes t{50%{visibility:hidden}}@keyframes t2{50%{visibility:visible}}';
      const pressed = new Grid(36, 14).box(0, 0, 36, 14, C.face).rim(0, 0, 36, 14, C.black).rim(1, 1, 34, 12, C.shade).centred('OK', 19, 4);
      const catX = phone ? w - 34 : 160, pets = `<g class="t">${cat(0).svg(catX, floor - 27)}</g><g class="t2">${cat(1).svg(catX, floor - 27)}</g>`, body = `${g.svg()}${stars(r, phone ? 40 : 110, w, Math.round(horizon * 0.62))}${lines.svg()}${waves}${trees.svg()}${front.svg()}${colon}`
        + `<defs><g id="h">${hello.svg()}</g></defs>${trail}<g class="k">${pressed.svg(lx + Math.round(dw / 2) - 18, ly + 32)}</g>${pets}<g class="m">${POINTER.svg()}</g>`;
      return picture(w, h, words, body, css);
    },
  };
}

// ---------------------------------------------------------------- the planets

/** A ball with light from the top left, in a few colours mixed square by square. */
function ball(size, shades, paint = null) {
  const g = new Grid(size * 2 + 1, size * 2 + 1), c = size + 0.5;
  return g.where((x, y) => (x - c) ** 2 + (y - c) ** 2 <= (size + 0.2) ** 2, (i, j) => {
    const u = (i + 0.5 - c) / size, v = (j + 0.5 - c) / size, z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), light = Math.max(0, -0.58 * u - 0.58 * v + 0.57 * z);
    const set = paint?.(u, v) ?? shades;
    return set[Math.max(0, Math.min(set.length - 1, Math.floor(light * set.length * 0.98 + (mix(i, j) - 0.5) * 0.9)))];
  });
}

const PLANETS = [
  { size: 4, ball: () => ball(4, ['#3a3a5c', '#6c7596', '#9aa4bf', '#e6ebf7']) },
  { size: 6, ball: () => ball(6, ['#7a2f1c', '#c8622a', '#f58a2e', '#ffd166', '#fff3a0']) },
  { size: 7, ball: () => ball(7, ['#101a6b', '#2b44c9', '#3f7bff', '#8fd8ff'], (u, v) => (Math.sin(u * 5 + 1) + Math.cos(v * 4.4 + u * 2) > 0.75 ? ['#075a40', '#0f8f63', '#3ddc97', '#b9f7d4'] : null)) },
  { size: 5, ball: () => ball(5, ['#5c1230', '#b01f48', '#f0325a', '#ff9a76']) },
  { size: 13, ball: () => ball(13, ['#5b1f8a', '#8e2aa8', '#e0389e', '#ff71ce', '#ffb8e4'], (u, v) => {
    if (((u - 0.3) / 0.3) ** 2 + ((v - 0.35) / 0.16) ** 2 < 1) return ['#7a1230', '#c11f4a', '#f0325a', '#ff7f8a', '#ffb0a0'];
    return [-0.72, -0.3, 0.12, 0.62].some((at, i) => Math.abs(v - at + Math.sin(u * 7 + i) * 0.03) < 0.11) ? ['#5b1f5a', '#a5487a', '#ff9a76', '#ffc49a', '#ffe6c9'] : null;
  }) },
  { size: 10, rings: true, ball: () => ball(10, ['#6b4a2c', '#b08a4e', '#e8cf9f', '#fff0cf'], (u, v) => (Math.abs(v + 0.15) < 0.12 || Math.abs(v - 0.45) < 0.1 ? ['#8a5a3c', '#d09a5e', '#ffd9a0', '#fff7e0'] : null)) },
];

/** A name in a small yellow box, the way a button told you what it does. */
function tip(words, mark = null, bold = false) {
  const left = mark ? 12 : 3, g = new Grid(left + widthOf(words, bold) + 3, 13);
  g.box(0, 0, g.w, 13, C.note).rim(0, 0, g.w, 13, C.black);
  if (mark) g.paste(TINY[mark], 2, 2);
  return g.text(words, left, 3, C.black, bold);
}

/** 'My projects as planets. Around a sun called S go: A, B with AI, C. The cat is called D.' */
export function solar(words, w) {
  const phone = w < 200, h = phone ? 282 : 236;
  const sunName = words.match(/sun called ([^:.]+?)(?:\s+go)?[:.]/)?.[1] ?? 'Sun', catName = words.match(/cat is called ([^.]+)/)?.[1] ?? 'Cat';
  const list = (words.match(/go:\s*([^.]*)\./)?.[1] ?? '').split(/,\s*|\s+and\s+(?=[A-Z])/).filter(Boolean).map(entry => ({ name: entry.replace(/ with(?:out)? AI$/i, ''), mark: / with AI$/i.test(entry) ? 'ai' : / without AI$/i.test(entry) ? 'hand' : null }));
  return {
    least: h,
    draw() {
      const g = new Grid(w, h), r = dice(21), room = win(g, 0, 0, w, h, phone ? 'Solar System' : 'Solar System - my projects', { bar: BARS.page, menu: phone ? ['File', 'View', 'Help'] : ['File', 'View', 'Planets', 'Help'], field: C.night,
        status: [...(phone ? [] : [{ draw: (x, y) => g.text(`${list.length} planets, 1 sun and 1 cat`, x, y + 1) }]), { width: 82, draw: (x, y) => { g.paste(TINY.ai, x, y); g.text('with AI', x + 11, y + 1); } }, { width: phone ? 73 : 92, draw: (x, y) => { g.paste(TINY.hand, x, y); g.text('without AI', x + 11, y + 1); } }] });
      const x0 = room.x + 2, y0 = room.y + 2, iw = room.w - 4, ih = room.h - 4, cx = Math.round(iw / 2), view = phone ? ih - 16 - list.length * 15 : ih, cy = Math.round(view / 2);
      const wide = phone ? [20, 28, 36, 44, 53, 56] : [46, 69, 92, 114, 147, 182], high = phone ? [19, 26, 33, 41, 50, 58] : [22, 31, 39, 46, 56, 66];
      const space = new Grid(iw, ih), glow = new Grid(iw, ih);
      // a little mist, and the ways the planets go
      const mist = (x, y, s, colour) => glow.where((i, j) => { const d = Math.hypot((i - x) / s, ((j - y) / s) * 1.7); return d < 1 && mix(Math.floor(i), Math.floor(j)) > 0.45 + d * 0.55; }, colour);
      mist(iw * 0.16, ih * 0.22, iw * 0.2, '#241050'); mist(iw * 0.86, ih * 0.74, iw * 0.24, '#241050'); mist(iw * 0.84, ih * 0.16, iw * 0.12, '#0e2a55');
      list.forEach((_, i) => {
        for (let a = 0, last = null; a < Math.PI * 2; a += 0.002) {
          const spot = [Math.round(cx + wide[i] * Math.cos(a)), Math.round(cy + high[i] * Math.sin(a))];
          if (!last || Math.hypot(spot[0] - last[0], spot[1] - last[1]) >= 3) { space.dot(...spot, i % 2 ? '#6b4fb0' : '#4a6cc0'); last = spot; }
        }
      });
      const belt = [];
      for (let k = 0; k < (phone ? 50 : 150); k++) { const a = r() * Math.PI * 2, s = 0.5 + (r() - 0.5) * 0.45; belt.push([Math.round(cx + (wide[3] + (wide[4] - wide[3]) * s) * Math.cos(a)), Math.round(cy + (high[3] + (high[4] - high[3]) * s) * Math.sin(a))]); }
      // the sun
      const size = phone ? 12 : 15, sun = new Grid(size * 2 + 1, size * 2 + 1), rays = ['#fff3a0', '#ffe07a', '#ffd166', '#ffb45e', '#ff9a5e', '#ff7f6e', '#ff5f86', '#e0389e'];
      sun.where((x, y) => (x - size - 0.5) ** 2 + (y - size - 0.5) ** 2 <= (size + 0.2) ** 2 && ![size + 3, size + 7, size + 8, size + 11, size + 12].includes(Math.floor(y)), (x, y) => rays[Math.min(7, Math.floor((y / (size * 2 + 1)) * 8))]);

      // every planet takes a step on the same beat, so the picture is drawn only a few times a second
      const BEAT = 0.25;
      let css = TWINKLE, moving = '';
      const listed = [];
      const order = list.map((entry, i) => ({ entry, i })).reverse();
      for (const { entry, i } of order) {
        const kind = PLANETS[i % PLANETS.length], a = wide[i], b = high[i], around = 2 * Math.PI * Math.sqrt((a * a + b * b) / 2), beats = i > 2 ? 2 : 1;
        const n = Math.round(around / 1.9), long = n * beats * BEAT, start = [3.6, 0.9, 5.1, 2.3, 3.6, 5.75][i % 6], label = phone ? null : tip(entry.name, entry.mark);
        const half = label ? Math.ceil(label.w / 2) : 0, steps = [], shifts = [];
        for (let k = 0; k < n; k++) {
          const t = start - (k / n) * Math.PI * 2, x = Math.round(cx + a * Math.cos(t)), y = Math.round(cy + b * Math.sin(t)), to = Math.max(half + 1, Math.min(iw - half - 1, x)) - x, side = y < cy ? -kind.size - 16 : kind.size + 3;
          if (!steps.length || steps.at(-1)[1] !== x || steps.at(-1)[2] !== y) steps.push([k / n, x, y]);
          if (!shifts.length || shifts.at(-1)[1] !== to || shifts.at(-1)[2] !== side) shifts.push([k / n, to, side]);
        }
        const keys = list => list.map(([t, x, y]) => `${percent(t)}{${place(x, y)}}`).join('');
        css += `.p${i}{${place(steps[0][1], steps[0][2])};animation:p${i} ${long}s step-end infinite}@keyframes p${i}{${keys(steps)}}`;
        if (label) css += `.q${i}{${place(shifts[0][1], shifts[0][2])};animation:q${i} ${long}s step-end infinite}@keyframes q${i}{${keys(shifts)}}`;
        const body = kind.ball(), c = kind.size;
        let drawn = body.svg(-c, -c);
        if (kind.rings) {
          const back = new Grid(45, 17), front = new Grid(45, 17), ring = (grid, test) => { for (const [rx, ry, colour] of [[21, 6.5, '#7ceff2'], [19, 5.6, C.sea], [17, 4.7, '#b5f6ff']]) grid.where((x, y) => { const d = ((x - 22.5) / rx) ** 2 + ((y - 8.5) / ry) ** 2; return d <= 1 && ((x - 22.5) / (rx - 1.6)) ** 2 + ((y - 8.5) / (ry - 1.1)) ** 2 > 1 && test(y); }, colour); };
          ring(back, y => y < 8.5); ring(front, y => y >= 8.5);
          drawn = back.svg(-22, -8) + drawn + front.svg(-22, -8);
        }
        if (i === 2) drawn += `<path stroke="#dfe4f2" d="M10.5 -7.5h1m-1 1h1"/>`;
        moving += `<g class="p${i}">${drawn}${label ? `<g class="q${i}">${label.svg(-half, 0)}</g>` : ''}</g>`;
        if (phone) listed[i] = drawn;
      }
      const catX = iw - (phone ? 33 : 36), catY = view - 29, catTip = tip(catName, null, true);
      const sunText = new Grid(widthOf(sunName, true) + 4, 13).text(sunName, 2, 2, C.white, true).edge(C.night);
      // on a phone the names do not fit next to the planets, so they stand in a list
      let under = '';
      if (phone) {
        const names = new Grid(iw, ih).box(0, view, iw, ih - view, C.white).box(0, view, iw, 1, C.black);
        raised(names, 0, view + 1, iw, 12).text('My projects', 5, view + 4);
        list.forEach((entry, i) => names.text(entry.name, 19, view + 18 + i * 15).paste(entry.mark ? TINY[entry.mark] : new Grid(1, 1), iw - 9, view + 17 + i * 15));
        under = names.svg() + list.map((_, i) => `<svg x="1" y="${view + 14 + i * 15}" width="17" height="15" viewBox="${PLANETS[i % 6].size > 7 ? '-22 -19 44 38' : '-7 -7 17 15'}">${listed[i]}</svg>`).join('');
      }
      const shoot = `<g class="f"><path stroke="#fff" d="M.5 .5h2"/><path stroke="${C.ice}" d="M3.5 -.5h3"/><path stroke="${C.lilac}" d="M7.5 -1.5h4m1 -1h5"/></g>`;
      css += `.f{visibility:hidden;animation:f 13s step-end infinite}@keyframes f{0%{visibility:hidden}60%{visibility:visible;${place(Math.round(iw * 0.72), 12)}}60.8%{${place(Math.round(iw * 0.66), 16)}}61.6%{${place(Math.round(iw * 0.6), 20)}}62.4%{${place(Math.round(iw * 0.54), 24)}}63.2%{visibility:hidden}}`
        + '.t{animation:t 3s step-end infinite}.t2{visibility:hidden;animation:t2 3s step-end infinite}@keyframes t{50%{visibility:hidden}}@keyframes t2{50%{visibility:visible}}';
      const body = `${g.svg()}<svg x="${x0}" y="${y0}" width="${iw}" height="${ih}">${glow.svg()}${stars(r, phone ? 90 : 210, iw, ih)}${space.svg()}<path stroke="#8a86b8" d="${specks(belt.filter((_, k) => k % 3))}"/><path stroke="#c9c4ee" d="${specks(belt.filter((_, k) => k % 3 === 0))}"/>${shoot}`
        + `${sun.svg(cx - size, cy - size)}${sunText.svg(cx - Math.round(sunText.w / 2) + 1, cy - 5)}${moving}${under}`
        + `<g class="t">${cat(0).svg(catX, catY)}</g><g class="t2">${cat(1).svg(catX, catY)}</g>${catTip.svg(Math.min(iw - catTip.w - 1, catX + 14 - Math.round(catTip.w / 2)), catY - 14)}</svg>`;
      return picture(w, h, words, body, css);
    },
  };
}
