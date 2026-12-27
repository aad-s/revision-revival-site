import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const output = new URL('_site/', root);
const events = JSON.parse(await readFile(new URL('data/events.json', root), 'utf8'));
const page = await readFile(new URL('index.html', root), 'utf8');

const labels = {
  readers: 'Readers',
  registeredListeners: 'Registered listeners',
  totalAttendees: 'Reported attendance',
  fullKhatmahs: 'Full khatmah completions',
  operationalVolunteers: 'Operational volunteers',
};
const icons = {
  date: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  venue: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 10 6-10 6z"/></svg>',
};
const dates = new Intl.DateTimeFormat('en-AU', { dateStyle: 'long', timeZone: 'UTC' });

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function metric(label, value) {
  return `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`;
}

let readers = 0;
let allReaderCountsKnown = events.length > 0;
const awaitThumbnailChecks = [];
const gatherings = [...events].sort((a, b) => a.date.localeCompare(b.date)).map((event, index) => {
  for (const key of Object.keys(labels)) {
    const value = event[key];
    if (value == null) continue;
    if (Number.isSafeInteger(value) && value >= 0) continue;
    if (key === 'totalAttendees' && typeof value === 'string' && /^\d+\+$/.test(value)) continue;
    throw new Error(`${event.city}: invalid ${key}`);
  }

  if (event.readers == null) allReaderCountsKnown = false;
  else readers += event.readers;

  const metrics = Object.entries(labels)
    .filter(([key]) => event[key] != null)
    .map(([key, label]) => metric(label, event[key]))
    .join('\n');
  let recap = '';
  if (event.recapUrl) {
    const url = new URL(event.recapUrl);
    if (url.protocol !== 'https:') throw new Error(`${event.city}: use an HTTPS recap URL`);
    let thumbnail = '';
    if (event.recapThumbnail) {
      if (!/^assets\/images\/[\w.-]+$/.test(event.recapThumbnail)) {
        throw new Error(`${event.city}: use a recap thumbnail in assets/images/`);
      }
      awaitThumbnailChecks.push(readFile(new URL(event.recapThumbnail, root)));
      thumbnail = `<img src="${escapeHtml(event.recapThumbnail)}" alt="" loading="lazy" width="176" height="99">`;
    }
    recap = `<a class="recap" href="${escapeHtml(url.href)}" aria-label="Watch the ${escapeHtml(event.city)} recap">${thumbnail}
      <span>${icons.play} Watch the recap</span>
    </a>`;
  }

  return `<article class="gathering" aria-labelledby="gathering-${index}">
    <div>
      <time datetime="${escapeHtml(event.date)}">${icons.date} ${dates.format(new Date(event.date))}</time>
      <h3 id="gathering-${index}">${escapeHtml(event.city)}</h3>
      <p class="venue">${icons.venue} ${escapeHtml(event.venue)}</p>
      ${event.address ? `<p class="venue-address">${escapeHtml(event.address)}</p>` : ''}
    </div>
    ${metrics ? `<dl class="gathering-metrics">${metrics}</dl>` : ''}
    ${recap}
  </article>`;
});

await Promise.all(awaitThumbnailChecks);
const cities = new Set(events.map(event => event.city)).size;
const impact = `<dl class="impact-metrics">
  ${allReaderCountsKnown ? metric('Reader participations', readers) : ''}
  ${metric('Cities reached', cities)}
</dl>`;
const html = page
  .replace('<!-- impact-summary -->', () => impact)
  .replace('<!-- past-gatherings -->', () => `<div class="gatherings">${gatherings.join('\n')}</div>`);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('assets/', root), new URL('assets/', output), { recursive: true });
await writeFile(new URL('index.html', output), html);
console.log('Built Revision Revival in _site/');
