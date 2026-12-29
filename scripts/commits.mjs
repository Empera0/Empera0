// Draws commits.svg: the last twelve months on GitHub as a belt of stones, one for each day.
// Run it with: node scripts/commits.mjs
// GitHub runs it every morning as well, see .github/workflows/commits.yml.
import fs from 'node:fs';
import { C, f, deg, rng, pebble, SIZE, letterDefs, word, widthOf, arc, LETTERING } from './drawing.mjs';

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

async function calendar() {
  const token = process.env.GITHUB_TOKEN;
  const { total, days } = token ? await fromApi(token).catch(problem => { console.log(`interface: ${problem.message}, reading the page instead`); return fromPage(); }) : await fromPage();
  // better an old picture than a wrong one
  if (days.length < 360 || days.reduce((sum, day) => sum + day.count, 0) !== total) throw new Error(`the calendar does not add up: ${days.length} days, ${total} in total`);
  return { total, days };
}

// ---------------------------------------------------------------- the picture

const W = 1600, H = 392;
const BEND = 3000, MIDDLE = 206;      // the belt hangs from a circle this big, and its middle row is this far down
const STEP = 28;                      // from one day to the next
const RAMP = ['#1f8f88', '#1fae99', '#1dd0a5', C.mint];     // few to many
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function picture({ total, days }) {
  const r = rng(12), busy = days.map(day => day.count).filter(Boolean).sort((a, b) => a - b), max = busy.at(-1) ?? 1;
  const size = n => 4.4 + 8.4 * Math.sqrt(n / max);
  // the colour says which quarter of the busy days it is in, so one huge day does not fade all the others
  const tint = n => RAMP[n === max ? 3 : [0.25, 0.5, 0.75].filter(q => n > busy[Math.floor(q * (busy.length - 1))]).length];
  // one column for each week, from Sunday at the top to Saturday, as on the profile page
  const first = new Date(`${days[0].date}T00:00Z`).getUTCDay(), weeks = Math.ceil((first + days.length) / 7);
  const angle = week => ((week - (weeks - 1) / 2) * STEP) / BEND, spot = (a, far) => [far * Math.sin(a), far * Math.cos(a) - BEND];
  const orbit = BEND + 3 * STEP + 26, end = angle(weeks) + 0.03;

  const colours = [C.stone, '#6886aa', ...RAMP], stones = Object.fromEntries(colours.map(colour => [colour, '']));
  let names = '', beads = '';
  for (const [i, { date, count }] of days.entries()) {
    const a = angle(Math.floor((i + first) / 7)), [x, y] = spot(a, BEND + (((i + first) % 7) - 3) * STEP);
    if (count) stones[tint(count)] += pebble(r, x, y, size(count), 1.15);
    else stones[colours[+(r() < 0.35)]] += pebble(r, x + r.range(-4, 4), y + r.range(-4, 4), 1.5 + 2.4 * r() ** 2);
    if (date.endsWith('-01')) {
      const [u, v] = spot(a, orbit), name = MONTHS[date.slice(5, 7) - 1], under = orbit + 15;
      beads += `<circle cx="${f(u)}" cy="${f(v)}" r="5"/>`;
      names += arc(name, under, 90 - deg(a) - deg(widthOf(name) / under / 2), true);
    }
  }

  const [x0, y0] = spot(-end, orbit), [x1, y1] = spot(end, orbit), title = `${total} ${total === 1 ? 'CONTRIBUTION' : 'CONTRIBUTIONS'} IN THE LAST 12 MONTHS`;
  // the key: what one contribution looks like, and what the busiest day does
  let key = '', x = W - 44 - widthOf('A DAY');
  key += word('A DAY', x, SIZE / 2);
  let samples = '';
  for (const n of max > 1 ? [max, 1] : [1]) {
    x -= 24 + widthOf(String(n));
    key += word(String(n), x, SIZE / 2);
    x -= 12 + size(n);
    samples += `<path fill="${tint(n)}" d="${pebble(r, x, 0, size(n), 1.15)}"/>`;
    x -= size(n);
  }

  const body = `<rect width="${W}" height="${H}" rx="12" fill="${C.space}"/>`
    + `<g transform="translate(${W / 2} ${MIDDLE})"><path d="M${f(x0)} ${f(y0)}A${orbit} ${orbit} 0 0 0 ${f(x1)} ${f(y1)}" fill="none" stroke="${C.line}" stroke-width="2.2"/><g fill="${C.line}">${beads}</g>`
    + colours.map(colour => `<path fill="${colour}" d="${stones[colour]}"/>`).join('') + '</g>'
    + `<g class="word" style="stroke:${C.line}" transform="translate(${W / 2} ${MIDDLE - BEND})">${names}</g>`
    + `<g class="word">${word(title, W / 2 - widthOf(title) / 2, 62)}</g>`
    + `<g transform="translate(0 ${H - 45})">${samples}<g class="word">${key}</g></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title.toLowerCase()}">`
    + `<style>${LETTERING}</style><defs>${letterDefs()}</defs>${body}</svg>\n`;
}

const svg = picture(await calendar());
if (/NaN|undefined|Infinity/.test(svg)) throw new Error('a number went wrong');
fs.writeFileSync(new URL('../commits.svg', import.meta.url), svg);
console.log(`commits.svg  ${(svg.length / 1024).toFixed(0)} KB`);
