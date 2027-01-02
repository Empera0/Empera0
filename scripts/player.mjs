// A window that looks like it plays a video. GitHub does not play videos from other places in a README,
// so the screen shows a silent GIF from the folder clips, and a click on the window opens the real video.
// A video without a GIF gets a drawn screen: a name and bars that jump to a beat.
import fs from 'node:fs';
import { C, Grid, picture, widthOf, wrap, dice, mix } from './grid.mjs';
import { BARS, win, raised, sunken, button, fade } from './windows.mjs';
import { percent, stars, shining, TWINKLE } from './scenes.mjs';

const LINE = 10;
const times = (n, make) => Array.from({ length: n }, (_, i) => make(i));

/** 'Now playing: title. A sentence. Another one. 3:56. Watch on YouTube. The screen says NAME, then plays a silent minute of it.' */
function track(words) {
  const [, label, rest] = words.match(/^(.*?):\s+([\s\S]*)$/) ?? [null, 'Now playing', words], parts = rest.split(/\.\s+|\.$/).map(part => part.trim()).filter(Boolean);
  const length = parts.find(part => /^\d{1,2}:[0-5]\d$/.test(part)), press = parts.find(part => /^watch\b/i.test(part)) ?? 'Watch it';
  const says = /^the screen says ([^,]+)/i, name = parts.find(part => says.test(part))?.match(says)[1] ?? 'EMPERA', [title = '', ...more] = parts.filter(part => part !== length && part !== press && !says.test(part));
  return { label, title, more, length, press, name };
}

// ---------------------------------------------------------------- what is on the screen

/** The GIF with the same name as the picture: 252 x 142 for the wide window, and one with -phone, 127 x 71, for the small one. */
function clip(file, wide) {
  const at = new URL(`clips/${file}${wide ? '' : '-phone'}.gif`, import.meta.url);
  return fs.existsSync(at) ? fs.readFileSync(at).toString('base64') : '';
}

/** Bars that jump to a beat, and above them a name whose letters go up and down like a wave. */
function show(w, h, name) {
  const g = new Grid(w, h), r = dice(11), BEAT = 1;
  fade(g, 0, 0, w, h, ['#12062e', '#1b0b40', '#2b1055', '#43186f', '#5b1f8a', '#7a2499'], true);
  let css = TWINKLE, body = g.svg() + stars(r, Math.round(w / 3.4), w, Math.round(h * 0.7));

  // the name, as large as it fits
  const size = [4, 3, 2].find(n => widthOf(name, true) * n + 16 <= w) ?? 1, high = size > 2 ? [0, -2, -3, -2, 0, 2, 3, 2] : [0, -1, -2, -1, 0, 1, 2, 1], top = Math.round(h * 0.4 - 3.5 * size);
  let at = Math.round((w - widthOf(name, true) * size) / 2);
  [...name].forEach((letter, i) => {
    if (letter !== ' ') body += `<g class="e" style="animation-delay:${-0.25 * (i % 8)}s">${shining(letter, size).svg(at - 2 * size - 2, top - 4 * size - 2)}</g>`;
    at += (widthOf(letter, true) + 1) * size;
  });
  css += `.e{animation:e ${BEAT * 2}s step-end infinite}@keyframes e{${high.map((y, k) => `${k * 12.5}%{transform:translateY(${y}px)}`).join('')}}`;

  // the bars: the same long bar every time, pushed down as far as it has to be
  const broad = w > 180 ? 5 : 4, next = broad + 2, many = Math.floor((w + 2) / next), left = Math.round((w - many * next + 2) / 2), parts = Math.floor((h * 0.36) / 3), bar = new Grid(broad, parts * 3);
  const shades = ['#ffb8e4', '#ff71ce', '#ff4fb0', '#e0389e', '#b94be0', '#8f5cf5', '#6f78ff', '#4f8dff', '#37b6f2', '#2de2e6'];
  times(parts, k => bar.box(0, k * 3, broad, 2, shades[Math.min(9, parts > 12 ? k : Math.round(k * 1.5))]));
  const ZONES = [1, 0.86, 0.68, 0.5], KICK = [1, 0.78, 0.55, 0.36], STEPS = 16;
  ZONES.forEach((high, zone) => times(3, kind => {
    const name = `b${zone * 3 + kind}`, low = times(STEPS, s => 3 * (parts - Math.max(1, Math.min(parts, Math.round(parts * high * (KICK[s % 4] * (0.62 + 0.38 * r()) + 0.14 * r()))))));
    css += `.${name}{transform:translateY(${low[1]}px);animation:${name} ${BEAT * 2}s step-end infinite}@keyframes ${name}{${low.map((y, s) => (s && low[s - 1] === y ? '' : `${percent(s / STEPS)}{transform:translateY(${y}px)}`)).join('')}}`;
  }));
  // bars that move alike are one group, so that the browser has less to do
  const groups = times(12, () => '');
  times(many, i => { groups[Math.min(3, Math.floor((Math.abs(i - many * 0.3) / (many * 0.7)) * 4)) * 3 + ((i * 2) % 3)] += `<use href="#b" x="${left + i * next}" y="${h - parts * 3}"/>`; });
  body += `<defs><g id="b">${bar.svg()}</g></defs>${groups.map((bars, i) => `<g class="b${i}">${bars}</g>`).join('')}`;

  // what a recorder wrote in the corner
  const sign = new Grid(40, 12).text('PLAY', 1, 2, C.night, true).text('PLAY', 0, 1, C.white, true), arrow = new Grid(8, 9).typed(1, 1, ARROWS.play, { '#': C.night }).typed(0, 0, ARROWS.play, { '#': C.white });
  body += sign.svg(7, 6) + `<g class="a">${arrow.svg(7 + widthOf('PLAY', true) + 4, 7)}</g>`;
  css += '.a{animation:a 2s step-end infinite}@keyframes a{70%{visibility:hidden}}';
  return { body, css };
}

// ---------------------------------------------------------------- the parts around it

const ARROWS = {
  play: '#..../##.../###../####./###../##.../#....',
  pause: '##.##/##.##/##.##/##.##/##.##/##.##/##.##',
  stop: '######/######/######/######/######/######',
  back: '#....#/#...##/#..###/#.####/#..###/#...##/#....#',
  on: '#....#/##...#/###..#/####.#/###..#/##...#/#....#',
};

/** A disc that turns. It looks the same after half a turn, so two drawings are enough: the other two are these, a quarter further. */
function disc(r) {
  const s = r * 2 + 1, c = r + 0.5, colours = [C.pink, C.lilac, C.cyan, C.mint, C.lemon, C.peach];
  const side = turn => new Grid(s, s).where((x, y) => { const d = Math.hypot(x - c, y - c); return d <= r + 0.2 && d > r * 0.17; }, (i, j) => {
    const x = i + 0.5 - c, y = j + 0.5 - c, d = Math.hypot(x, y), a = (((Math.atan2(y, x) - turn) % Math.PI) + Math.PI) % Math.PI, k = a / 1.15;
    if (d > r - 0.9 || d < r * 0.17 + 1) return C.slate;
    if (d < r * 0.38) return d > r * 0.38 - 1 ? C.shade : C.light;
    return k < 1 ? colours[Math.min(5, Math.floor(k * 6 + (mix(i, j) - 0.5) * 0.9 + 0.01 < 0 ? 0 : k * 6 + (mix(i, j) - 0.5) * 0.9))] : mix(i, j) > 0.5 + Math.abs(a - 2.15) ? C.white : C.face;
  }).svg(-r, -r);
  // the middle of the grid is half a square away from 0,0, so a quarter turn goes around that point
  const quarter = ' transform="rotate(90 .5 .5)"';
  return {
    body: `<defs><g id="c0">${side(0)}</g><g id="c1">${side(Math.PI / 4)}</g></defs>${times(4, i => `<g class="y${i}"><use href="#c${i % 2}"${i > 1 ? quarter : ''}/></g>`).join('')}`,
    css: times(4, i => `.y${i}{${i ? 'visibility:hidden;' : ''}animation:y${i} 1s step-end infinite}@keyframes y${i}{0%{visibility:${i ? 'hidden' : 'visible'}}${i ? `${i * 25}%{visibility:visible}` : ''}${i < 3 ? `${(i + 1) * 25}%{visibility:hidden}` : ''}}`).join(''),
  };
}

/** The time, which runs until the video would be over and then starts again. */
function clock(length, x, y) {
  const [minutes, rest] = length.split(':').map(Number), seconds = minutes * 60 + rest, all = Math.max(60, Math.ceil(seconds / 60) * 60), most = all / 60, wide = widthOf(String(most - 1));
  const strip = (n, width) => { const g = new Grid(width, n * 9); times(n, k => g.text(String(k), width - widthOf(String(k)), k * 9, C.cyan)); return g.svg(); };
  const field = (name, at, width, drawn) => `<svg x="${at}" y="${y}" width="${width}" height="7"><g class="${name}">${drawn}</g></svg>`, run = (name, long, n) => `.${name}{animation:${name} ${long}s steps(${n}) infinite}@keyframes ${name}{to{transform:translateY(${-n * 9}px)}}`;
  const face = new Grid(wide + 14 + 60, 7).text(':', wide + 1, 0, C.cyan).text(`/ ${length}`, wide + 17, 0, '#7ba7c9'), end = new Grid(wide + 14, 7).box(0, 0, wide + 14, 7, C.black).text(length, wide + 13 - widthOf(length), 0, C.cyan), over = seconds / all;
  return {
    body: face.svg(x, y) + field('m', x, wide, strip(most, wide)) + field('t', x + wide + 3, 4, strip(6, 4)) + field('u', x + wide + 8, 4, strip(10, 4)) + (over < 1 ? `<g class="z">${end.svg(x, y)}</g>` : ''),
    css: run('m', all, most) + run('t', 60, 6) + run('u', 10, 10) + (over < 1 ? `.z{visibility:hidden;animation:z ${all}s step-end infinite}@keyframes z{0%{visibility:hidden}${percent(over)}{visibility:visible}}` : ''),
    all, over,
  };
}

export function video(words, w, { name: file } = {}) {
  const { label, title, more, length, press, name } = track(words), wide = w > 300, inner = w - 3 - 8, sw = wide ? 252 : inner - 8, sh = Math.round((sw * 9) / 16);
  const top = 29, seek = top + sh + 4 + 4, keys = seek + 8 + 4, end = keys + 15, panel = wide ? { x: 6 + sw + 4 + 4, w: inner + 4 - 2 - (6 + sw + 8) } : { x: 6, w: inner - 4 };
  const rows = [...wrap(title, panel.w - 14, true).map(line => [line, true]), ...more.flatMap(part => wrap(part, panel.w - 14).map(line => [line, false]))], text = rows.length * LINE;
  return {
    least: wide ? end + 3 + 12 + 4 + 3 : end + 4 + 4 + 5 + text + 3 + 4 + 17 + 4 + 4 + 3,
    draw(h) {
      const g = new Grid(w, h), front = new Grid(w, h), say = (words, x, y) => front.text(words, x, y);
      win(g, 0, 0, w, h, 'Media Player', { bar: BARS.page, field: null, menu: wide ? ['File', 'View', 'Play', 'Help'] : ['File', 'Play', 'Help'], status: wide ? [{ draw: (x, y) => say('Click to open the video', x, y + 1) }, { width: 62, draw: (x, y) => say('1 video', x, y + 1) }] : null });
      sunken(g, 6, top, sw + 4, sh + 4, C.night);
      const screen = show(sw, sh, name), film = clip(file, wide);
      // whoever asked for less movement sees the drawn screen, standing still, instead of the GIF
      const shown = film ? `<g class="n">${screen.body}</g><image class="v" width="${sw}" height="${sh}" preserveAspectRatio="none" href="data:image/gif;base64,${film}"/>` : screen.body;
      let body = `<svg x="8" y="${top + 2}" width="${sw}" height="${sh}">${shown}</svg>`, css = screen.css + (film ? '.v{image-rendering:pixelated}.n{display:none}@media(prefers-reduced-motion:reduce){.v{display:none}.n{display:inline}}' : '');

      // the time line, with a handle that moves two squares at a time
      const long = Math.floor((sw + 4 - 8) / 2) * 2, time = length ? clock(length, 0, 0) : { all: 240, over: 1 };
      g.rim(6, seek + 2, long + 8, 4, C.shade, C.white).box(7, seek + 3, long + 6, 2, C.black);
      const handle = raised(new Grid(8, 9), 0, 0, 8, 9);
      body += `<svg x="7" y="${seek + 3}" width="${long + 6}" height="2"><path class="k" fill="${C.rose}" d="M${-long} 0h${long + 2}v2h${-long - 2}z"/></svg>`;
      css += `.k{animation:k ${time.all}s infinite}@keyframes k{0%{transform:translateX(0);animation-timing-function:steps(${long / 2})}${percent(time.over)}${time.over < 1 ? ',to' : ''}{transform:translateX(${long}px)}}`;

      // the buttons, and the clock next to them
      const names = wide || w > 180 ? ['play', 'pause', 'stop', 'back', 'on'] : ['play', 'pause', 'stop'];
      names.forEach((name, i) => {
        const x = 6 + i * 18, down = name === 'play', [across, high] = [ARROWS[name].indexOf('/'), ARROWS[name].split('/').length];
        if (down) g.box(x, keys, 17, 15, C.light).rim(x, keys, 17, 15, C.black, C.white).rim(x + 1, keys + 1, 15, 13, C.shade, C.light); else raised(g, x, keys, 17, 15);
        front.typed(x + Math.ceil((17 - across) / 2) + (down ? 1 : 0), keys + Math.ceil((15 - high) / 2) + (down ? 1 : 0), ARROWS[name], { '#': C.black });
      });
      let at = 6 + names.length * 18 + 4;
      if (length) {
        const room = widthOf(length) + 12 + widthOf(`/ ${length}`), box = wide ? room + 10 : Math.min(room + 10, 6 + sw + 4 - at);
        sunken(g, at, keys, box, 15, C.black);
        const face = clock(length, at + Math.floor((box - room) / 2) + 2, keys + 4);
        body += face.body;
        css += face.css;
        at += box + 6;
      }
      // how loud it is
      if (wide) {
        const x = 6 + sw + 4 - 46;
        front.typed(x, keys + 3, '....#..../...##..#./#####...#/#####.#.#/#####.#.#/#####.#.#/#####...#/...##..#./....#....', { '#': C.black });
        times(8, i => g.box(x + 14 + i * 4, keys + 11 - i, 3, i + 2, i < 6 ? [C.cyan, '#4fb4f0', '#7d6bff', '#b94be0', C.rose, C.pink][i] : C.shade));
      }

      // what is playing
      const low = h - 3 - 4 - (wide ? 15 : 0), press1 = low - 2 - 17, field = wide ? { y: top, h: press1 - 5 - top } : { y: end + 4, h: press1 - 4 - end - 4 };
      sunken(g, panel.x, field.y, panel.w, field.h);
      let y = field.y + 7;
      if (wide) {
        raised(g, panel.x + 2, field.y + 2, panel.w - 4, 14);
        front.text(label, panel.x + 7, field.y + 5);
        const free = field.h - 18 - text - 6, r = Math.min(26, Math.floor((free - 8) / 2));
        y = field.y + field.h - 2 - text - 4;
        if (r > 8) { const turning = disc(r); body += `<g transform="translate(${panel.x + Math.floor(panel.w / 2)} ${field.y + 16 + Math.round(free / 2)})">${turning.body}</g>`; css += turning.css; }
      }
      for (const [line, bold] of rows) { if (wide) front.centred(line, panel.x + panel.w / 2, y, C.black, bold); else front.text(line, panel.x + 7, y, C.black, bold); y += LINE; }
      const broad = Math.min(panel.w - 4, Math.max(60, widthOf(press) + 24));
      button(g, panel.x + Math.round((panel.w - broad) / 2), press1, broad, 17, press, { focus: true });
      return picture(w, h, words, g.svg() + front.svg() + body + `<g class="k">${handle.svg(6, seek)}</g>`, css);
    },
  };
}
