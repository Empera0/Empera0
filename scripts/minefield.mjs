// My commits as a game of Minesweeper: one field for each day of the last twelve months.
import { C, Grid, picture, widthOf } from './grid.mjs';
import { BARS, win, raised, sunken } from './windows.mjs';

const USER = 'Empera0';

// ---------------------------------------------------------------- the numbers

/** The calendar on the profile page, from GitHub's interface. It wants a token, and GitHub hands one to its own runs. */
async function fromApi(token) {
  const query = 'query($user: String!) { user(login: $user) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }';
  const answer = await fetch(process.env.GITHUB_GRAPHQL_URL ?? 'https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'readme-commit-graph' },
    body: JSON.stringify({ query, variables: { user: USER } }),
  });
  const { data, errors, message } = await answer.json();
  if (!data?.user) throw new Error(`${answer.status} ${errors?.[0]?.message ?? message ?? 'no user in the answer'}`);
  const { totalContributions, weeks } = data.user.contributionsCollection.contributionCalendar;
  return { total: totalContributions, days: weeks.flatMap(week => week.contributionDays).map(day => ({ date: day.date, count: day.contributionCount })) };
}

/** The same calendar without a token, read off the public page. */
async function fromPage() {
  const answer = await fetch(`https://github.com/users/${USER}/contributions`, { headers: { 'user-agent': 'readme-commit-graph', 'accept-language': 'en' } });
  if (!answer.ok) throw new Error(`the profile page answered ${answer.status}`);
  const html = await answer.text(), number = text => Number(text.replace(/,/g, '')), counts = {};
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) counts[id] = number(text.match(/^\s*([\d,]+) contribution/)?.[1] ?? '0');
  const days = [...html.matchAll(/<td[^>]*\bdata-date="([\d-]+)"[^>]*>/g)].map(([tag, date]) => ({ date, count: counts[tag.match(/\bid="([^"]+)"/)?.[1]] }));
  return { total: number(html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1] ?? 'none'), days: days.sort((a, b) => (a.date < b.date ? -1 : 1)) };
}

export async function calendar() {
  const token = process.env.GITHUB_TOKEN;
  const { total, days } = token ? await fromApi(token).catch(problem => { console.log(`interface: ${problem.message}, reading the page instead`); return fromPage(); }) : await fromPage();
  // better an old picture than a wrong one
  if (days.length < 360 || days.reduce((sum, day) => sum + day.count, 0) !== total) throw new Error(`the calendar does not add up: ${days.length} days, ${total} in total`);
  return { total, days };
}

// ---------------------------------------------------------------- the parts of the game

const DIGITS = ['', '.#./##./.#./.#./###', '##./..#/.#./#../###', '##./..#/.#./..#/##.', '#.#/#.#/###/..#/..#', '###/#../##./..#/##.', '.##/#../###/#.#/###', '###/..#/.#./.#./.#.', '###/#.#/###/#.#/###', '###/#.#/###/..#/##.'];
const MINE = '#.#.#/.###./##w##/.###./#.#.#', FLAG = 'kff../kffff/kff../k..../k....';
const CELL = 7;
// few to many: always darker
const shadeOf = (n, best) => (n === best ? C.red : n > 9 ? C.grape : n > 5 ? '#d6348f' : n > 2 ? '#ff9ad6' : '#ffdcf0');

const closed = (g, x, y) => g.box(x, y, CELL, CELL, C.face).box(x, y, CELL, 1, C.white).box(x, y, 1, CELL, C.white).box(x + 1, y + CELL - 1, CELL - 1, 1, C.shade).box(x + CELL - 1, y + 1, 1, CELL - 1, C.shade);

function opened(g, x, y, n, best) {
  g.box(x, y, CELL, CELL, shadeOf(n, best)).box(x, y, CELL, 1, C.shade).box(x, y, 1, CELL, C.shade);
  if (n === best) return g.typed(x + 1, y + 1, MINE, { '#': C.black, w: C.white });
  if (n > 9) return g.typed(x + 1, y + 1, FLAG, { f: C.sun, k: C.white });
  return g.typed(x + 2, y + 1, DIGITS[n], { '#': n > 5 ? C.white : C.navy });
}

// the seven lights of a digit, and which of them are on
const LIGHTS = [[1, 0, 4, 1], [5, 1, 1, 4], [5, 6, 1, 4], [1, 10, 4, 1], [0, 6, 1, 4], [0, 1, 1, 4], [1, 5, 4, 1]], ON = ['012345', '12', '01346', '01236', '1256', '02356', '023456', '012', '0123456', '012356'];

function counter(g, x, y, number) {
  const digits = String(number).padStart(3, '0');
  g.box(x, y, digits.length * 9 + 3, 17, C.black).rim(x, y, digits.length * 9 + 3, 17, C.shade, C.white);
  [...digits].forEach((digit, i) => LIGHTS.forEach(([a, b, w, h], k) => g.box(x + 3 + i * 9 + a, y + 3 + b, w, h, ON[digit].includes(k) ? '#ff2a4a' : '#4a0a18')));
}

function face(won) {
  const g = new Grid(21, 21);
  raised(g, 0, 0, 21, 21).disc(10.5, 10.5, 7.6, C.black).disc(10.5, 10.5, 6.6, C.sun);
  if (won) g.box(5, 7, 11, 1, C.black).box(6, 8, 4, 3, C.black).box(11, 8, 4, 3, C.black).dot(7, 8, C.white).dot(12, 8, C.white).box(8, 14, 5, 1, C.black).dot(7, 13, C.black).dot(13, 13, C.black);
  else g.box(7, 8, 2, 2, C.black).box(12, 8, 2, 2, C.black).disc(10.5, 13.5, 2.2, C.black, 1.8);
  return g;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The window with the game. */
export function commits(words, w, { total, days }) {
  const narrow = w < 200, first = new Date(`${days[0].date}T00:00Z`).getUTCDay(), weeks = Math.ceil((first + days.length) / 7);
  // on a phone the year is cut into pieces that lie under each other
  const across = narrow ? 18 : weeks, boards = Math.ceil(weeks / across), tall = 9 + 7 * CELL + 4 + 5, head = narrow ? 52 : 29;
  const best = Math.max(1, ...days.map(day => day.count)), when = days.findLast(day => day.count === best)?.date ?? days[0].date, bestDay = `${Number(when.slice(8))} ${MONTHS[when.slice(5, 7) - 1]} ${when.slice(0, 4)}`;
  const legend = [[g => closed(new Grid(CELL, CELL), 0, 0), 'no commits'], [g => opened(new Grid(CELL, CELL), 0, 0, 3, 99), 'commits that day'], [g => opened(new Grid(CELL, CELL), 0, 0, 12, 99), '10 or more'], [g => opened(new Grid(CELL, CELL), 0, 0, 99, 99), 'busiest day']];
  return {
    least: 16 + 11 + 4 + head + 6 + boards * tall + (narrow ? 26 : 14) + 4 + 3,
    draw(h) {
      const g = new Grid(w, h), top = new Grid(w, h), ww = w - 3;
      win(g, 0, 0, w, h, 'Commits', { bar: BARS.page, icon: new Grid(9, 9).typed(0, 0, '....#..../.#.###.#./..#####../.##w####./#########/.#######./..#####../.#.###.#./....#....', { '#': C.black, w: C.white }), menu: ['Game', 'Help'], field: null });
      // the two counters and the face
      const px = 6, py = 30, pw = ww - 12;
      g.rim(px, py, pw, head, C.shade, C.white).rim(px + 1, py + 1, pw - 2, head - 2, C.shade, C.white);
      const faceX = Math.round(ww / 2 - 10), faceY = py + 4, wideOf = number => String(number).padStart(3, '0').length * 9 + 3;
      counter(g, px + 5, py + 6, total);
      counter(g, px + pw - 5 - wideOf(best), py + 6, best);
      if (narrow) top.text('in 12 months', px + 5, py + 28).text(`busiest: ${bestDay}`, px + 5, py + 39);
      else {
        top.text('contributions in the', px + 11 + wideOf(total), py + 6).text('last 12 months', px + 11 + wideOf(total), py + 16);
        const right = px + pw - 11 - wideOf(best);
        top.text('my busiest day', right - widthOf('my busiest day'), py + 6).text(bestDay, right - widthOf(bestDay), py + 16);
      }
      // the boards
      const covers = {};
      for (let b = 0; b < boards; b++) {
        const from = b * across, many = Math.min(across, weeks - from), bx = Math.round((ww - across * CELL) / 2), by = py + head + 6 + b * tall + 9;
        sunken(g, bx - 2, by - 2, many * CELL + 4, 7 * CELL + 4, C.face);
        days.forEach(({ date, count }, i) => {
          const week = Math.floor((i + first) / 7), x = bx + (week - from) * CELL, y = by + ((i + first) % 7) * CELL;
          if (week < from || week >= from + many) return;
          if (count) { opened(g, x, y, count, best); closed(covers[week] ??= new Grid(w, h), x, y); } else closed(g, x, y);
          if (date.endsWith('-01') && x + 16 < bx + many * CELL + 6) top.text(MONTHS[date.slice(5, 7) - 1], x, by - 11);
        });
      }
      // what the fields mean
      let x = narrow ? 8 : 10;
      const ly = py + head + 6 + boards * tall + 2, space = narrow ? 0 : Math.floor((ww - 20 - legend.reduce((sum, [, text]) => sum + 10 + widthOf(text), 0)) / (legend.length - 1));
      legend.forEach(([make, text], i) => {
        const at = narrow ? [i % 2 ? 72 : 8, ly + Math.floor(i / 2) * 12] : [x, ly];
        top.paste(make(), ...at).text(narrow ? text.replace('commits that day', 'commits') : text, at[0] + 10, at[1]);
        x += 10 + widthOf(text) + space;
      });
      // every now and then a new game starts, and the fields are opened from the left to the right
      const ROUND = 30;
      let css = `.lost{visibility:hidden;animation:lost ${ROUND}s step-end infinite}@keyframes lost{0%{visibility:visible}24%{visibility:hidden}}`, closedAgain = '';
      for (const week in covers) {
        css += `.o${week}{visibility:hidden;animation:o${week} ${ROUND}s step-end infinite}@keyframes o${week}{0%{visibility:visible}${(3 + (week / weeks) * 20).toFixed(1)}%{visibility:hidden}}`;
        closedAgain += `<g class="o${week}">${covers[week].svg()}</g>`;
      }
      const say = `${total} contributions in the last 12 months, and ${best} on ${bestDay}, the busiest day`;
      return picture(w, h, say, `${g.svg()}${top.svg()}${face(true).svg(faceX, faceY)}<g class="lost">${face(false).svg(faceX, faceY)}</g>${closedAgain}`, css);
    },
  };
}
