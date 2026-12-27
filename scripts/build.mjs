import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const source = new URL('../', import.meta.url);
const output = new URL('_site/', source);
const events = JSON.parse(await readFile(new URL('data/events.json', source), 'utf8'));
const template = await readFile(new URL('index.html', source), 'utf8');
const dateFormat = new Intl.DateTimeFormat('en-AU', { dateStyle: 'long', timeZone: 'UTC' });

const metricLabels = {
  fullKhatmahs: 'Full khatmah completions',
  readers: 'Readers',
  registeredListeners: 'Registered listeners',
  operationalVolunteers: 'Operational volunteers',
};

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

function renderMetrics(className, metrics) {
  const items = metrics.map(([label, count]) =>
    `<div><dt>${escapeHtml(label)}</dt><dd>${count}</dd></div>`);
  return `<dl class="${className}">\n${items.join('\n')}\n</dl>`;
}

function renderGathering(event, index) {
  const metrics = Object.entries(metricLabels)
    .filter(([key]) => event[key] !== undefined)
    .map(([key, label]) => [label, event[key]]);

  return `<article class="gathering" aria-labelledby="gathering-${index}">
    <div>
      <time datetime="${escapeHtml(event.date)}">${dateFormat.format(new Date(event.date))}</time>
      <h3 id="gathering-${index}">${escapeHtml(event.city)}</h3>
      <p class="venue">${escapeHtml(event.venue)}</p>
      ${event.address ? `<p class="venue-address">${escapeHtml(event.address)}</p>` : ''}
    </div>
    ${renderMetrics('gathering-metrics', metrics)}
  </article>`;
}

for (const event of events) {
  for (const field of ['city', 'date', 'venue']) {
    if (typeof event[field] !== 'string' || !event[field].trim()) {
      throw new Error(`Each gathering requires a ${field}.`);
    }
  }

  const date = new Date(event.date);
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== event.date) {
    throw new Error(`Use a real date in YYYY-MM-DD format for ${event.city}.`);
  }

  for (const key of Object.keys(metricLabels)) {
    if (key !== 'fullKhatmahs' && event[key] === undefined) continue;
    if (!Number.isSafeInteger(event[key]) || event[key] < 0) {
      throw new Error(`Use a confirmed, non-negative whole number for ${event.city}.${key}.`);
    }
  }

  if (event.readers !== undefined && event.fullKhatmahs > event.readers) {
    throw new Error(`Full khatmah completions cannot exceed readers for ${event.city}.`);
  }
}

const cityCount = new Set(events.map((event) => event.city)).size;
const completions = events.reduce((total, event) => total + event.fullKhatmahs, 0);
const impact = renderMetrics('impact-metrics', [
  ['Completed gatherings', events.length],
  ['Australian cities', cityCount],
  ['Documented full khatmah completions', completions],
]);
const sortedEvents = [...events].sort((first, second) => first.date.localeCompare(second.date));
const archive = `<div class="gatherings">\n${sortedEvents.map(renderGathering).join('\n')}\n</div>`;
const html = template
  .replace('<!-- impact-summary -->', () => impact)
  .replace('<!-- past-gatherings -->', () => archive);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('assets/', source), new URL('assets/', output), { recursive: true });
await writeFile(new URL('index.html', output), html);
console.log('Built Revision Revival in _site/');
