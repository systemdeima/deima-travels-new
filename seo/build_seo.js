/* Deima Travels · readable pages for search engines and AI assistants.
   The main site builds its content with JavaScript; Google can run that, but ChatGPT, Claude and Perplexity
   crawlers read only the HTML a server sends. This script turns the site's own data (packages.js, explore.js,
   visa.js, the MICE section) into plain HTML pages, one per tour, destination and service, with titles,
   descriptions, structured data (JSON-LD), breadcrumbs and links back into the trip planner.
   Usage: node seo/build_seo.js OUT_DIR BASE      e.g. node seo/build_seo.js . /       (live)
                                                       node seo/build_seo.js ../out/next /deima-travels-new/next/ (preview)
   Facts come only from the site's data. No prices are invented; "Price on request" stays as it is. */
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || SRC);
const BASE = (process.argv[3] || '/').replace(/\/?$/, '/');
const SITE = 'https://deima.travel/';
const LIVE = BASE === '/';
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------- read the site's data without running the page ---------- */
function literal(file, start) {
  const s = fs.readFileSync(path.join(SRC, file), 'utf8');
  const i = s.indexOf(start); if (i < 0) throw new Error(start + ' not found in ' + file);
  let j = i + start.length - 1, depth = 0, q = null;
  for (; j < s.length; j++) {
    const c = s[j];
    if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '[' || c === '{') depth++;
    else if (c === ']' || c === '}') { depth--; if (!depth) break; }
  }
  const text = s.slice(i + start.length - 1, j + 1);
  const scope = new Proxy({}, { has: () => true, get: (t, k) => k === Symbol.unscopables ? undefined : (k in globalThis ? globalThis[k] : '') });
  return Function('scope', 'with(scope){return (' + text + ')}')(scope);
}
const P = literal('packages.js', 'const P=[').filter(p => !p.until || Date.now() <= Date.parse(p.until + 'T23:59:59+05:30'));
const C = literal('explore.js', 'const C=[');
const LKS = literal('explore.js', 'const LKS=[');
const DOCS = literal('visa.js', 'const DOCS={');

/* ---------- helpers ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const u = p => BASE + p;                 // link inside this build
const abs = p => SITE + p;               // the address search engines should keep
const img = p => p ? (/^https?:/.test(p) ? p : abs(p.replace(/^\.?\//, ''))) : abs('assets/og/home.jpg');
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const isAbroad = p => (p.zone || 'world') !== 'island';
const sentence = s => { s = String(s || '').trim(); return s && !/[.!?]$/.test(s) ? s + '.' : s; };
const PAGES = [];
const { CHECKED, V: VR, SCHENGEN } = require('./visa_data.js');
VR.schengen = SCHENGEN;
const visa = c => { const v = VR[c.id]; return v ? (v.schengen ? SCHENGEN : v) : null; };
const VNOTE = `<aside class="vnote" role="note"><b>Please note:</b> visa status may change suddenly, without notice. Please check with the relevant embassy, consulate or official visa office for the most accurate and up-to-date information before you apply or travel. This page is a general guide, last checked on ${CHECKED}.</aside>`;
const vslug = c => 'visa/' + (c.id === 'schengen' ? 'schengen' : slug(c.name)) + '/';

const ORG = { '@type': 'TravelAgency', '@id': SITE + '#agency', name: 'Deima Travels', url: SITE, logo: abs('assets/deima-logo-color.png'),
  image: abs('assets/og/home.jpg'), email: 'travels@deimagroup.com', telephone: '+94 11 236 6966',
  description: 'Colombo travel agency: flights, visas and holidays abroad for Sri Lankans, tours across Sri Lanka for visitors, and MICE and corporate events.',
  address: { '@type': 'PostalAddress', streetAddress: 'No 483, Galle Road', addressLocality: 'Colombo 03', addressRegion: 'Western Province', addressCountry: 'LK' }, areaServed: ['LK', 'Worldwide'],
  parentOrganization: { '@type': 'Organization', name: 'Deima Group', url: 'https://deimagroup.com/' },
  sameAs: ['https://www.facebook.com/DeimaTravels'],
  subOrganization: { '@id': SITE + '#embilipitiya' } };
const BRANCH = { '@type': 'TravelAgency', '@id': SITE + '#embilipitiya', name: 'Deima Travels Embilipitiya', url: SITE + 'embilipitiya/', image: abs('assets/og/home.jpg'), email: 'travels@deimagroup.com',
  address: { '@type': 'PostalAddress', streetAddress: 'No 62, 2nd Floor, Sampath Bank Building, Main Street', addressLocality: 'Embilipitiya', addressRegion: 'Sabaragamuwa Province', addressCountry: 'LK' },
  parentOrganization: { '@id': SITE + '#agency' } };
const MAPS = q => 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(q).replace(/%20/g, '+');

const NAV = [['abroad/', 'Journeys'], ['visa/', 'Visas'], ['sri-lanka/', 'Sri Lanka'], ['mice/', 'MICE'], ['contact/', 'Contact'], ['https://business.deima.travel/', 'Business']];

const clamp = d => d.length <= 158 ? d : d.slice(0, d.lastIndexOf(' ', 154)).replace(/[,;:·—–-]+$/, '') + '…';
function page({ file, title, desc, h1, h1Html, kicker, lead, body, crumbs, ld = [], image, plan }) {
  desc = clamp(desc);
  const url = abs(file.replace(/index\.html$/, ''));
  const bc = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Deima Travels', item: SITE }]
    .concat(crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 2, name: c[1], item: abs(c[0]) }))) };
  const graph = { '@context': 'https://schema.org', '@graph': [ORG, bc].concat(ld) };
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="only light">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${LIVE ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="Deima Travels">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${esc(img(image))}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${u('assets/favicon.png?v=2')}">
<link rel="stylesheet" href="${u('assets/fonts/fonts.css?v=6545')}">
<link rel="stylesheet" href="${u('seo/page.css?v=9')}">
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header class="sh"><div class="pill">
<a class="brand" href="${u('')}" aria-label="Deima Travels home"><img src="${u('assets/deima-logo-white.png?v=1')}" alt="Deima Travels" width="150" height="48"></a>
<nav aria-label="Main">${NAV.map(n => /^https?:/.test(n[0]) ? `<a class="biz" href="${n[0]}">${n[1]}</a>` : `<a href="${u(n[0])}"${file.startsWith(n[0]) && n[0] ? ' aria-current="page"' : ''}>${n[1]}</a>`).join('')}</nav>
<a class="btn acc sm" href="${u(plan || '')}">Plan my trip</a></div></header>
<main>
<section class="hero"${image ? ` style="--img:url('${esc(/^https?:/.test(image) ? image : u(image))}')"` : ''}><div class="w">
<nav class="bc" aria-label="Breadcrumb"><a href="${u('')}">Deima Travels</a>${crumbs.map((c, i) => i === crumbs.length - 1 ? `<span>${esc(c[1])}</span>` : `<a href="${u(c[0])}">${esc(c[1])}</a>`).join('')}</nav>
${kicker ? `<p class="kick">${esc(kicker)}</p>` : ''}<h1>${h1Html || esc(h1)}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}
<p class="cta"><a class="btn acc" href="${u(plan || '')}">Get a free quote</a> <a class="btn glassB" href="mailto:travels@deimagroup.com">E-mail a planner</a></p></div></section>
<div class="w body">${body}</div>
</main>
<footer class="sf"><div class="w">
<div><img class="flogo" src="${u('assets/deima-logo-white.png?v=1')}" alt="Deima Travels" width="150" height="48"><p>Flights, visas, holidays abroad and Sri Lanka tours, planned by one team in Colombo. A Deima Group company.</p><p><a href="mailto:travels@deimagroup.com">travels@deimagroup.com</a></p></div>
<div><b>Holidays abroad</b>${C.filter(c => c.id !== 'lk').map(c => `<a href="${u('destinations/' + slug(c.name) + '/')}">${esc(c.name)}</a>`).join('')}</div>
<div><b>Sri Lanka</b><a href="${u('sri-lanka/')}">Sri Lanka tours</a>${P.filter(p => !isAbroad(p)).map(p => `<a href="${u('tours/' + p.id + '/')}">${esc(p.title)}</a>`).join('')}</div>
<div><b>Services</b><a href="${u('visa/')}">Visa guides</a><a href="${u('visa-free-countries-for-sri-lankans/')}">Visa-free countries</a><a href="${u('where-to-go/')}">Where to go, by month</a><a href="${u('faq/')}">FAQ</a><a href="https://business.deima.travel/">Business (travel agencies)</a><a href="${u('mice/')}">MICE & corporate events</a><a href="${u('about/')}">About us</a><a href="${u('contact/')}">Contact</a><a href="https://business.deima.travel/">For travel agencies</a></div>
</div><p class="w fine">© ${new Date().getFullYear()} Deima Travels · Deima Group · Colombo, Sri Lanka</p></footer>
</body>
</html>
`;
  const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  PAGES.push(file.replace(/index\.html$/, ''));
}

/* ---------- tour pages ---------- */
function tourCard(p) {
  return `<a class="card" href="${u('tours/' + p.id + '/')}"><span class="pic"${p.img || p.photo ? ` style="background-image:url('${esc(/^https?:/.test(p.img || p.photo) ? (p.img || p.photo) : u(p.img || p.photo))}')"` : ''}></span>
<span class="ct"><b>${esc(p.title)}</b><span>${esc(p.where)}</span><span class="m">${esc(p.len)}${p.dates ? ' · ' + esc(p.dates) : ''}</span></span></a>`;
}
function country(p) { const w = String(p.where || ''); const c = C.find(c => c.id !== 'lk' && (w.includes(c.name) || (c.name === 'United Arab Emirates' && /Dubai|UAE/.test(w)))); return c || null; }

P.forEach(p => {
  const abroad = isAbroad(p), c = country(p);
  const days = (p.days || []).map(d => `<li><h3>${esc(d.d)}${d.when ? ' · ' + esc(d.when) : ''}: ${esc(d.t)}</h3>${(d.s || []).length ? '<ul>' + d.s.map(s => `<li><b>${esc(s[0])}</b>${s[3] ? ' — ' + esc(s[3]) : ''}</li>`).join('') + '</ul>' : ''}</li>`).join('');
  const facts = [['Length', p.len], ['Dates', p.dates], ['Where', p.where], ['Price', p.price], ['Included', (p.incl || []).join(', ')], ['Airline', p.airNote]].filter(f => f[1]);
  const desc = `${p.title}: ${p.len}, ${p.where}. ${(p.tags || []).join(', ')}. ${abroad ? 'From Colombo with Deima Travels' : 'A Sri Lanka tour by Deima Travels'} — ${p.price === 'Price on request' || !p.price ? 'ask for a free quote' : 'from ' + p.price}.`;
  const faq = [[`How long is the ${p.title}?`, `${p.len}${p.dates ? ', ' + p.dates : ''}.`],
    [`What is included?`, (p.incl || []).length ? list(p.incl) + '.' + (p.pnote ? ' ' + sentence(p.pnote) : '') : 'Your planner confirms what is included in the quote.'],
    [`How do I book it?`, 'Send a quote request on deima.travel or e-mail travels@deimagroup.com. A planner in Colombo replies with the exact price and dates, usually the same working day.']];
  const ld = [{ '@type': 'TouristTrip', name: p.title, description: desc, touristType: abroad ? 'Travellers from Sri Lanka' : 'Visitors to Sri Lanka', provider: { '@id': SITE + '#agency' },
    image: img(p.img || p.photo), itinerary: { '@type': 'ItemList', itemListElement: (p.days || []).map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: `${d.d}: ${d.t}`, description: (d.s || []).map(s => s[0]).join(', ') })) } },
    { '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }];
  const crumbs = abroad ? [['abroad/', 'Holidays abroad']].concat(c ? [['destinations/' + slug(c.name) + '/', c.name]] : []) : [['sri-lanka/', 'Sri Lanka tours']];
  page({ file: `tours/${p.id}/index.html`, title: (t => t.length <= 62 ? t : `${p.title} | Deima Travels`)(`${p.title} · ${p.len} | Deima Travels`), desc: desc.slice(0, 300), h1: p.title, kicker: `${abroad ? 'Holiday from Colombo' : 'Sri Lanka tour'} · ${p.len}`,
    lead: esc(`${p.where}. ${(p.tags || []).join(' · ')}`), image: p.img || p.photo, plan: '#trip=' + p.id, crumbs: crumbs.concat([['tours/' + p.id + '/', p.title]]), ld,
    body: `<dl class="facts">${facts.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>
${p.note ? `<p>${esc(p.note)}</p>` : ''}
${days ? `<h2>Day by day</h2><ol class="days">${days}</ol>` : ''}
<h2>Questions</h2>${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
<p class="cta"><a class="btn" href="${u('#trip=' + p.id)}">See the map and ask for a quote</a></p>
${c ? `<p>More about travelling to <a href="${u('destinations/' + slug(c.name) + '/')}">${esc(c.name)} from Sri Lanka</a>.</p>` : ''}` });
});

/* ---------- destination pages (holidays abroad from Sri Lanka) ---------- */
C.filter(c => c.id !== 'lk').forEach(c => {
  const s = slug(c.name), tours = P.filter(p => isAbroad(p) && country(p) === c);
  const months = (c.best || []).map(m => MON[m - 1]);
  const faq = [[`When is the best time to visit ${c.name} from Sri Lanka?`, `${c.bn}. Good months: ${list(months)}.`],
    [`How long is the flight from Colombo to ${c.name}?`, `${c.fly.replace(/^≈ ?/, 'About ')} from Colombo.`],
    [`What currency is used in ${c.name}?`, c.cur + '.'],
    [`Can Deima Travels arrange the visa, flights and hotels?`, `Yes. One planner in Colombo arranges flights, the visa paperwork, hotels and transfers for ${c.name}, and checks the current visa rules for your passport before you apply.`]];
  const desc = `${c.name} tour packages from Sri Lanka: best time to go (${c.bn}), flight time from Colombo, top places and visa help. Flights and hotels arranged by Deima Travels.`;
  page({ file: `destinations/${s}/index.html`, title: `${c.name} tour packages from Sri Lanka | Deima Travels`, desc: desc.slice(0, 300),
    h1: `${c.name} holidays from Sri Lanka`, h1Html: `<em>${esc(c.name)}</em> holidays from Sri Lanka`, kicker: c.area, lead: esc(c.tag), plan: '#world', crumbs: [['abroad/', 'Holidays abroad'], ['destinations/' + s + '/', c.name]],
    image: tours[0] && (tours[0].img || tours[0].photo),
    ld: [{ '@type': 'TouristDestination', name: c.name, description: c.tag, touristType: (c.ideal || []).join(', '),
      includesAttraction: c.p.map(x => ({ '@type': 'TouristAttraction', name: x[1], description: x[2] })) },
      { '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }],
    body: `<dl class="facts"><div><dt>Best time</dt><dd>${esc(c.bn)}</dd></div><div><dt>Flight from Colombo</dt><dd>${esc(c.fly)}</dd></div><div><dt>Currency</dt><dd>${esc(c.cur)}</dd></div><div><dt>Great for</dt><dd>${esc((c.ideal || []).join(', '))}</dd></div></dl>
<h2>Best places to visit in ${esc(c.name)}, and why</h2>
<div class="places">${c.p.map(x => `<article><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p><p class="tip"><b>Tip:</b> ${esc(x[3])}</p></article>`).join('')}</div>
${tours.length ? `<h2>${esc(c.name)} packages from Colombo</h2><div class="cards">${tours.map(tourCard).join('')}</div>` : ''}
<h2>Visa for ${esc(c.name)}</h2>${visa(c) ? `<p><b>Sri Lankan passport: ${esc(visa(c).short)}.</b> ${esc(visa(c).how)} <i>Checked ${CHECKED}.</i></p><p><a href="${u(vslug(c))}">${esc(c.name)} visa guide for Sri Lankans</a></p>` : `<p>Visa rules change often. Tell us your passport and the purpose of the trip and a Deima Travels consultant checks the current rules and the documents you need. See <a href="${u('visa/')}">visa help</a>.</p>`}
<h2>Questions</h2>${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
<p class="cta"><a class="btn" href="${u('#world')}">Plan ${esc(c.name)} with a planner</a></p>` });
});

/* ---------- section pages ---------- */
const lk = C.find(c => c.id === 'lk');
page({ file: 'abroad/index.html', title: 'Tour packages from Sri Lanka · holidays abroad | Deima Travels',
  desc: `Holidays abroad from Colombo: ${list(C.filter(c => c.id !== 'lk').map(c => c.name))}. Flights, visas, hotels and ready-made packages, arranged by one team in Colombo.`.slice(0, 300),
  h1: 'Holidays abroad from Sri Lanka', h1Html: 'Holidays <em>abroad</em> from Sri Lanka', kicker: 'Going abroad', lead: 'Flights, visas and holidays abroad, arranged by one team in Colombo. Tell us the basics and we ask only what we need.', plan: '#world', crumbs: [['abroad/', 'Holidays abroad']], image: 'assets/og/abroad.jpg',
  ld: [{ '@type': 'ItemList', name: 'Destinations from Sri Lanka', itemListElement: C.filter(c => c.id !== 'lk').map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs('destinations/' + slug(c.name) + '/'), name: c.name })) }],
  body: `<h2>Packages from Colombo</h2><div class="cards">${P.filter(isAbroad).map(tourCard).join('')}</div>
<h2>Where we send travellers</h2><div class="places">${C.filter(c => c.id !== 'lk').map(c => `<article><h3><a href="${u('destinations/' + slug(c.name) + '/')}">${esc(c.name)}</a></h3><p>${esc(c.tag)}</p><p class="tip">Best time: ${esc(c.bn)} · ${esc(c.fly)} from Colombo</p></article>`).join('')}</div>
<h2>What we arrange</h2><ul><li>Air tickets on any airline, one-way, return and multi-city, with date changes handled</li><li>Visa paperwork, checked against the current rules for your passport</li><li>Hotels, transfers, tours and travel insurance</li><li>Group and family trips, honeymoons, pilgrimages and student travel</li></ul>` });

page({ file: 'sri-lanka/index.html', title: 'Sri Lanka tour packages with a private driver | Deima Travels',
  desc: `Sri Lanka tours planned in Colombo: ${lk.tag} Private driver-guide, hotels and a day-by-day route — ${P.filter(p => !isAbroad(p)).map(p => p.title).join(', ')}.`.slice(0, 300),
  h1: 'Sri Lanka tours', h1Html: '<em>Sri Lanka</em> tours', kicker: 'Discover Sri Lanka', lead: esc(lk.tag), plan: '#island', crumbs: [['sri-lanka/', 'Sri Lanka tours']], image: 'assets/og/srilanka.jpg',
  ld: [{ '@type': 'TouristDestination', name: 'Sri Lanka', description: lk.tag, includesAttraction: lk.p.map(x => ({ '@type': 'TouristAttraction', name: x[1], description: x[2] })) }],
  body: `<h2>Tours</h2><div class="cards">${P.filter(p => !isAbroad(p)).map(tourCard).join('')}</div>
<h2>Best places in Sri Lanka</h2><div class="places">${lk.p.map(x => `<article><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p><p class="tip"><b>Tip:</b> ${esc(x[3])}</p></article>`).join('')}${LKS.map(x => `<article><h3>${esc(x.name)}</h3><p>${esc(x.tag)}</p><p class="tip">Best time: ${esc(x.bn)}</p></article>`).join('')}</div>
<h2>When to visit</h2><p>${esc(lk.bn)}. The island has two monsoons, so there is always a dry coast somewhere.</p>
<h2>How it works</h2><ol><li>Choose your days and interests, or one of the tours above.</li><li>A planner in Colombo draws the route and sends a quote.</li><li>A licensed driver-guide meets you at the airport and stays with you all the way.</li></ol>` });

const PURP = Object.keys(DOCS);
page({ file: 'visa/index.html', title: 'Visa guides for Sri Lankans (2026) | Deima Travels',
  desc: 'Do Sri Lankans need a visa? What to prepare for a holiday, business, family, study or work visa, the mistakes that delay visas, and how a Deima Travels consultant checks the current rules for you.',
  h1: 'Visa guides for Sri Lankan passport holders', h1Html: '<em>Visa guides</em> for Sri Lankan passport holders', kicker: 'Visas', lead: 'Pick where you are going and why. See what to prepare, then let our consultants handle the forms. Visa rules change often, so we always check the current rules for your passport and trip.', plan: '#world', crumbs: [['visa/', 'Visas']],
  ld: [{ '@type': 'Service', name: 'Visa application help', provider: { '@id': SITE + '#agency' }, areaServed: 'LK', serviceType: 'Visa consultancy' },
    { '@type': 'FAQPage', mainEntity: [['Do Sri Lankans need a visa to travel abroad?', 'It depends on the country and the purpose of the trip. Many destinations need a visa or an electronic travel authorisation before you fly. A Deima Travels consultant checks the current rules for your passport and replies with the visa type, time and fees.'],
      ['What are the most common mistakes that delay a visa?', 'A passport that expires within six months of travel, forgetting a transit visa on a layover, bank statements older than the embassy accepts, and photos in the wrong size or background.']].map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }],
  body: `${VNOTE}<h2>Pick your <em>destination</em></h2><p>Checked ${CHECKED}. Tap a country for how to apply, how long you can stay and what to prepare.</p>
<div class="vcards">${C.filter(c => visa(c)).concat([{ id: 'schengen', name: 'Schengen (Europe)' }]).map(c => `<a class="vcard" href="${u(vslug(c))}"><b>${esc(c.name)}</b><span>${esc(visa(c).short)}</span><small>${esc(visa(c).stay)}</small></a>`).join('')}</div>
<h2>What to prepare, by purpose of travel</h2><div class="places">${PURP.map(k => `<article><h3>${esc(k)}</h3><ul>${DOCS[k].map(d => `<li>${esc(d)}</li>`).join('')}</ul></article>`).join('')}</div>
<p>This is a general list. Each embassy has its own rules; your consultant confirms the visa type, processing time and fees before you apply.</p>
<h2>Mistakes that delay visas</h2><ul><li>Passport expiring within six months of travel</li><li>Forgetting a transit visa on a layover</li><li>Bank statements older than the embassy accepts</li><li>Photos in the wrong size or background</li></ul>
<h2>At a glance: visas for Sri Lankan passport holders</h2><p>Checked ${CHECKED}. Rules change, so we confirm again before you apply.</p>
<div class="tbl"><table><thead><tr><th>Destination</th><th>What you need</th><th>Stay</th></tr></thead><tbody>${C.filter(c => visa(c)).concat([{ id: 'schengen', name: 'Schengen (Europe)' }]).map(c => `<tr><td><a href="${u(vslug(c))}">${esc(c.name)}</a></td><td>${esc(visa(c).short)}</td><td>${esc(visa(c).stay)}</td></tr>`).join('')}</tbody></table></div>` });

/* ---------- one visa guide per destination ---------- */
const SCH = { id: 'schengen', name: 'Schengen (Europe)', fly: '≈ 13h with one stop', tag: 'France, Italy, Switzerland and the rest of the Schengen area on one visa.' };
const VC = C.filter(c => visa(c)).concat([SCH]);
VC.forEach(c => {
  const v = visa(c), s = slug(c.name), tours = P.filter(p => isAbroad(p) && country(p) === c);
  const faq = [[`Do Sri Lankans need a visa for ${c.name}?`, `${v.short}. ${v.how}`],
    [`How long can Sri Lankans stay in ${c.name}?`, `${v.stay}.`],
    [`What documents do I need for a ${c.name} visa from Sri Lanka?`, 'A passport valid for at least six months with blank pages, recent photos, flight and hotel bookings, bank statements and a letter from your employer or school. Each embassy has its own checklist; your consultant gives you the exact one.'],
    [`Can Deima Travels apply for my ${c.name} visa?`, `Yes. A Deima Travels consultant in Colombo checks the current rules for your passport, prepares the forms and books the flights and hotels for ${c.name}.`]];
  page({ file: `${vslug(c)}index.html`, title: `${c.name} visa for Sri Lankans (2026) | Deima Travels`,
    desc: `${c.name} visa for Sri Lankan passport holders: ${v.short.toLowerCase()}. How to apply, how long you can stay and what to prepare. Checked ${CHECKED}.`.slice(0, 300),
    h1: `${c.name} visa for Sri Lankans`, h1Html: `<em>${esc(c.name)}</em> visa for Sri Lankans`, kicker: 'Visa guide · checked ' + CHECKED, lead: `<b>${esc(v.short)}.</b> ${esc(v.stay)}.`, plan: '#world',
    crumbs: [['visa/', 'Visas'], [vslug(c), c.name]], image: tours[0] && (tours[0].img || tours[0].photo),
    ld: [{ '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }],
    body: `<dl class="facts"><div><dt>Sri Lankan passport</dt><dd>${esc(v.short)}</dd></div><div><dt>Stay</dt><dd>${esc(v.stay)}</dd></div><div><dt>Flight from Colombo</dt><dd>${esc(c.fly)}</dd></div><div><dt>Checked</dt><dd>${CHECKED}</dd></div></dl>
${VNOTE}<h2>How it works</h2><p>${esc(v.how)}</p>
<p>Official source: <a href="${esc(v.src[1])}" rel="noopener">${esc(v.src[0])}</a></p>
<h2>What to prepare, by purpose of travel</h2><div class="places">${PURP.map(k => `<article><h3>${esc(k)}</h3><ul>${DOCS[k].map(d => `<li>${esc(d)}</li>`).join('')}</ul></article>`).join('')}</div>
<h2>Questions</h2>${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
${tours.length ? `<h2>${esc(c.name)} packages from Colombo</h2><div class="cards">${tours.map(tourCard).join('')}</div>` : ''}
<p>${c.id === 'schengen' ? ['fr', 'it', 'ch'].map(id => C.find(x => x.id === id)).map(x => `<a href="${u('destinations/' + slug(x.name) + '/')}">${esc(x.name)} holidays</a>`).join(' · ') : `Plan the trip: <a href="${u('destinations/' + s + '/')}">${esc(c.name)} holidays from Sri Lanka</a>`} · <a href="${u('visa/')}">all visa guides</a></p>
<p class="fine">Visa status may change suddenly. Please check the relevant visa office or embassy for accurate information. This page is general information, not legal advice; a Deima Travels consultant also checks the current rules for your passport before you apply.</p>
<p class="cta"><a class="btn" href="mailto:travels@deimagroup.com?subject=${encodeURIComponent(c.name + ' visa')}">Ask us about a ${esc(c.name)} visa</a></p>` });
});

/* MICE: the same facts as the MICE section of the home page */
(function () {
  const types = [['Meetings', 'Board meetings, AGMs, leadership offsites and strategy workshops.', '15–80 executives · 3–4 nights', '5-star boardrooms, fast Wi-Fi, hybrid AV, VIP transfers, executive dining'],
    ['Incentives', 'Reward trips for top sales people, dealers and channel partners.', '30–300+ qualifiers · 4–6 nights', 'Luxury resorts, themed galas, cultural shows, safaris, scenic trains, branded gifts'],
    ['Conferences', 'Industry summits, medical and academic congresses, conventions.', '100–1,000+ delegates · 3–5 nights', 'Plenary halls, breakout rooms, stage and LED, multi-hotel room blocks, spouse tours'],
    ['Exhibitions', 'Trade fairs, buyer–seller expos and product launches.', '200–2,000+ visitors', 'Convention centres (BMICH, SLECC), booth logistics, hotel allotments, shuttle loops']];
  const why = [['Easy to reach', 'Direct and one-stop flights from Korea, India, China, Southeast Asia, Europe and the Middle East, 4–8 hours from major Asian hubs, with online ETA visas.'],
    ['Luxury that adds up', 'Five-star hotels, beach resorts and modern convention centres at group rates well below Singapore, Dubai or Bangkok.'],
    ['Everything close by', 'Finish a morning session in Colombo and reach tea country, UNESCO sites, safaris or beaches in 2–4 hours.'],
    ['Green events', 'Solar-powered venues, tree planting, turtle conservation and community CSR trips that fit your ESG goals.']];
  const regions = [['Colombo', 'Large conferences (500–2,000+), trade exhibitions, corporate AGMs', 'World-class ballrooms, oceanfront luxury, modern AV, close to the airport'],
    ['Bentota & south coast', 'Incentive groups (50–300), product launches, beach galas', 'Private beachfront galas, water sports, Madu River safaris, Galle Fort'],
    ['Kandy & hill country', 'Executive retreats, leadership summits, scenic incentive tours', 'Chartered highland train rides, tea-plucking challenges, Kandyan cultural shows'],
    ['Sigiriya & Cultural Triangle', 'High-value incentive extensions, eco-retreats, heritage gala nights', 'Torch-lit gala dinners facing Sigiriya Lion Rock, elephant safaris']];
  const exp = [['Themed gala nights', 'Royal Kandyan nights with drummers and fire dancers, Dutch Fort dinners in Galle, white-theme sunset beach galas with a live band and fireworks.'],
    ['Team building', 'White-water rafting in Kitulgala, tea-plucking and blending contests in Nuwara Eliya, city race hunts in Colombo or Galle, beach Olympics.'],
    ['CSR & sustainability', 'Turtle hatchery releases, mangrove planting, school stationery donations and ethical elephant sanctuary visits.'],
    ['Golf, wellness & spouses', 'Golf at Royal Colombo or Victoria (Kandy), Ayurveda spa retreats, gem, batik and food tours for partners.']];
  const steps = [['Your brief', 'Send dates, group size, hotel level and goals with the proposal form.'], ['Proposal in 24–48 h', 'Venues, hotels, coaches, gala ideas, timings and per-delegate prices.'],
    ['Site inspection', 'For larger groups, your decision-makers visit Colombo for 2–3 days with us.'], ['Contract & deposit', 'Service agreement, room blocks and allotments locked, staged payments.'],
    ['Pre-arrival', 'Welcome banners, coach branding, fast-track help, welcome kits, dietary lists, run sheets.'], ['On the ground', 'Tour directors, AV rehearsals, galas, excursions, 24/7 support, then final settlement.']];
  const faq = [['How fast do we get a MICE proposal?', 'Within 24–48 hours of receiving your dates, group size, hotel level and goals.'],
    ['Which languages do your guides speak?', 'Licensed guides and coordinators work in English, Korean, Chinese, Japanese and European languages.'],
    ['Where can large conferences be held in Sri Lanka?', 'Colombo has the convention centres (BMICH, SLECC) and the hotel ballrooms for 500–2,000+ delegates; incentive groups often add Bentota, Kandy or Sigiriya.']];
  const art = a => `<article><h3>${esc(a[0])}</h3>${a.slice(1).map(x => `<p>${esc(x)}</p>`).join('')}</article>`;
  page({ file: 'mice/index.html', title: 'MICE & corporate events in Sri Lanka | Deima Travels',
    desc: 'Meetings, incentives, conferences and exhibitions in Sri Lanka, run end to end by the Deima Travels MICE desk in Colombo: venues, hotels, coaches, gala nights and 24/7 ground support. Proposal in 24–48 hours.',
    h1: 'MICE & corporate events in Sri Lanka', h1Html: '<em>MICE</em> &amp; corporate events in Sri Lanka', kicker: 'Meetings · Incentives · Conferences · Exhibitions', lead: 'Bring the whole team to Sri Lanka. Venues, hotels, coaches, galas and 24/7 ground support, run end to end by our Colombo MICE desk.', plan: '#mice', crumbs: [['mice/', 'MICE & events']], image: 'assets/og/mice.jpg',
    ld: [{ '@type': 'Service', name: 'MICE and corporate event management in Sri Lanka', provider: { '@id': SITE + '#agency' }, areaServed: 'LK', serviceType: 'Event management' },
      { '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }],
    body: `<h2>Four kinds of event</h2><div class="places">${types.map(t => `<article><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><p class="tip"><b>${esc(t[2])}</b></p><p class="tip">We arrange: ${esc(t[3])}</p></article>`).join('')}</div>
<h2>Why Sri Lanka: business in the morning, tea hills by lunch</h2><div class="places">${why.map(art).join('')}</div>
<h2>Where your event could happen</h2><div class="places">${regions.map(r => `<article><h3>${esc(r[0])}</h3><p><b>Best for:</b> ${esc(r[1])}</p><p class="tip"><b>Highlight:</b> ${esc(r[2])}</p></article>`).join('')}</div>
<h2>Signature experiences</h2><div class="places">${exp.map(art).join('')}</div>
<h2>From your brief to the last transfer</h2><ol>${steps.map(s => `<li><b>${esc(s[0])}</b> — ${esc(s[1])}</li>`).join('')}</ol>
<h2>Questions</h2>${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
<p class="cta"><a class="btn" href="${u('#mice')}">Request a proposal</a></p>` });
})();


/* ---------- where to go, month by month ---------- */
(() => {
  const D = C.filter(c => c.id !== 'lk');
  const dl = c => `<a href="${u('destinations/' + slug(c.name) + '/')}">${esc(c.name)}</a>`;
  const faq = MON.map((m, i) => [`Where can I travel from Sri Lanka in ${m}?`, `Good destinations from Colombo in ${m}: ${list(D.filter(c => (c.best || []).includes(i + 1)).map(c => c.name))}.`]);
  page({ file: 'where-to-go/index.html', title: 'Where to travel from Sri Lanka, month by month | Deima Travels',
    desc: 'The best places to travel from Sri Lanka in every month of the year: dry seasons, flight times from Colombo and visa type for Sri Lankan passports, in one table.',
    h1: 'Where to travel from Sri Lanka, month by month', h1Html: 'Where to travel from Sri Lanka, <em>month by month</em>', kicker: 'Travel calendar',
    lead: 'Pick the month you can get away. These destinations are in their best season then, with flight time from Colombo and the visa you will need.', plan: '#world', crumbs: [['abroad/', 'Holidays abroad'], ['where-to-go/', 'Where to go']],
    ld: [{ '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }],
    body: `<h2>Best destinations by <em>month</em></h2><div class="places">${MON.map((m, i) => `<article id="${m.toLowerCase()}"><h3>${m}</h3><p>${D.filter(c => (c.best || []).includes(i + 1)).map(dl).join(' · ') || 'Ask us for ideas.'}</p></article>`).join('')}</div>
<h2>Season, flight time and visa at a glance</h2><div class="tbl"><table><thead><tr><th>Destination</th><th>Best time</th><th>Flight from Colombo</th><th>Sri Lankan passport</th></tr></thead><tbody>${D.map(c => `<tr><td>${dl(c)}</td><td>${esc(c.bn)}</td><td>${esc(c.fly)}</td><td>${visa(c) ? `<a href="${u(vslug(c))}">${esc(visa(c).short)}</a>` : 'Ask us'}</td></tr>`).join('')}</tbody></table></div>
${VNOTE}
<h2>Questions</h2>${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
<p class="cta"><a class="btn" href="${u('#world')}">Plan a trip with us</a></p>` });
})();

/* ---------- visa-free and easy-visa destinations for Sri Lankans ---------- */
(() => {
  const VC2 = C.filter(c => visa(c) && !['fr', 'it', 'ch'].includes(c.id)).concat([{ id: 'schengen', name: 'Schengen (Europe)' }]);
  const grp = [['No visa needed', c => /^No visa/.test(visa(c).short)], ['Visa on arrival', c => /visa on arrival/i.test(visa(c).short)], ['Apply online (e-Visa)', c => /e-?Visa|eVISA/.test(visa(c).short) && !/^Visa needed/.test(visa(c).short)], ['Visa needed before you travel', c => /^Visa needed|^Schengen visa/.test(visa(c).short)]];
  const row = c => `<a class="vcard" href="${u(vslug(c))}"><b>${esc(c.name)}</b><span>${esc(visa(c).short)}</span><small>${esc(visa(c).stay)}</small></a>`;
  const easy = VC2.filter(c => grp[0][1](c) || grp[1][1](c)).map(c => c.name);
  const faq = [['Which countries can Sri Lankans visit without a visa?', `Among the destinations we sell, ${list(easy)} let Sri Lankan passport holders in without applying for a visa in advance (no visa, or a visa on arrival). This is not a complete list of every country.`],
    ['Which countries give Sri Lankans an online e-Visa?', `${list(VC2.filter(c => grp[2][1](c)).map(c => c.name))} let Sri Lankans apply online before travel.`],
    ['Is Thailand visa-free for Sri Lankans?', visa(C.find(c => c.id === 'th')).how]];
  page({ file: 'visa-free-countries-for-sri-lankans/index.html', title: 'Visa-free countries for Sri Lankans (2026) | Deima Travels',
    desc: `Where Sri Lankan passport holders can travel with no visa, a visa on arrival or an online e-Visa, and where a visa is needed first. Checked ${CHECKED}.`,
    h1: 'Visa-free and easy-visa countries for Sri Lankans', h1Html: '<em>Visa-free</em> and easy-visa countries for Sri Lankans', kicker: 'Visa guide · checked ' + CHECKED,
    lead: 'Grouped from easiest to hardest for a Sri Lankan passport, for the destinations Deima Travels sells.', plan: '#world', crumbs: [['visa/', 'Visas'], ['visa-free-countries-for-sri-lankans/', 'Visa-free countries']],
    ld: [{ '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }],
    body: `${VNOTE}${grp.map(g => { const l = VC2.filter(g[1]); return l.length ? `<h2>${g[0]}</h2><div class="vcards">${l.map(row).join('')}</div>` : ''; }).join('')}
<p class="fine">This page covers the destinations Deima Travels sells, not every country in the world. Ask us about any other country.</p>
<h2>Questions</h2>${faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
<p class="cta"><a class="btn" href="${u('visa/')}">All visa guides</a></p>` });
})();

/* ---------- company FAQ (what people and AI assistants ask about us) ---------- */
const CFAQ = [
  ['What is Deima Travels?', 'Deima Travels is a travel agency in Colombo, Sri Lanka, and part of the Deima Group. It books flights on any airline, prepares visa applications, sells holiday packages abroad, plans Sri Lanka tours with a private driver-guide, and runs MICE and corporate events in Sri Lanka.'],
  ['Where are the Deima Travels offices?', 'The head office is at No 483, Galle Road, Colombo 03. The branch is at No 62, 2nd Floor, Sampath Bank Building, Main Street, Embilipitiya. Both offices are shared with the Deima Group and Deima Consultancy.'],
  ['How do I contact Deima Travels?', 'E-mail travels@deimagroup.com or call +94 11 236 6966 or +94 71 332 1321. Travel agencies can write to inboundtravel@deimagroup.com.'],
  ['Does Deima Travels sell tour packages from Sri Lanka?', `Yes. Ready-made and tailor-made holidays from Colombo to ${list(C.filter(c => c.id !== 'lk').map(c => c.name))}, with flights, visa help and hotels arranged by one planner.`],
  ['Can Deima Travels help with my visa?', 'Yes. A consultant checks the current rules for your passport and trip, gives you the document checklist and prepares the forms. Visa rules can change suddenly, so the relevant embassy or visa office always has the final word.'],
  ['How much do the packages cost?', 'Prices are given on request, because they depend on dates, flights and hotels. Ask for a free quote on the website or by e-mail.'],
  ['Does Deima Travels arrange Sri Lanka tours for visitors?', 'Yes. Private Sri Lanka tours with a driver-guide, hotels and a day-by-day route, from the Cultural Triangle to the hill country and the south coast.'],
  ['Does Deima Travels organise corporate events?', 'Yes. The Deima Travels MICE desk runs meetings, incentive trips, conferences and exhibitions in Sri Lanka, with venues, hotels, coaches, gala nights and ground support.'],
  ['Does Deima Travels work with overseas travel agencies?', 'Yes. Travel agencies and tour operators can see Deima Travels’ Sri Lanka ground-handling rates and packages at business.deima.travel, with a partner code or a 24-hour pass.'],
];
page({ file: 'faq/index.html', title: 'Deima Travels FAQ · questions about our travel agency',
  desc: 'Answers about Deima Travels in Colombo: what we do, where the office is, how to contact us, visa help, tour packages from Sri Lanka, Sri Lanka tours and MICE.',
  h1: 'Deima Travels: frequently asked questions', h1Html: 'Deima Travels: <em>frequently asked</em> questions', kicker: 'FAQ', lead: 'Quick answers about who we are and what we do.', crumbs: [['faq/', 'FAQ']],
  ld: [{ '@type': 'FAQPage', mainEntity: CFAQ.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }],
  body: `${CFAQ.map(q => `<details open><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
<p class="cta"><a class="btn" href="${u('contact/')}">Contact us</a></p>` });

page({ file: 'about/index.html', title: 'About Deima Travels · travel agency in Colombo',
  desc: 'Deima Travels is a travel agency in Colombo, Sri Lanka, and part of the Deima Group: flights, visas and holidays abroad for Sri Lankans, Sri Lanka tours for visitors, and MICE and corporate events.',
  h1: 'About Deima Travels', kicker: 'Colombo, Sri Lanka', lead: 'One team in Colombo, from the first quote to the flight home.', crumbs: [['about/', 'About']],
  body: `<p>Deima Travels plans trips in both directions: Sri Lankans travelling abroad, and visitors coming to Sri Lanka. We book flights on any airline, prepare visa paperwork, arrange hotels, transfers and tours, and run meetings, incentives, conferences and exhibitions for groups.</p>
<p>Deima Travels is part of the <a href="https://deimagroup.com/" rel="noopener">Deima Group</a>, with Deima Consultancy (foreign employment, licensed by the SLBFE) and Westbrook Campus (language classes). The group has its head office in Colombo and a branch in Embilipitiya.</p>
<h2>What we do</h2><ul><li><a href="${u('abroad/')}">Holidays abroad from Sri Lanka</a></li><li><a href="${u('sri-lanka/')}">Sri Lanka tours with a private driver-guide</a></li><li><a href="${u('visa/')}">Visa guides</a></li><li><a href="${u('mice/')}">MICE and corporate events</a></li><li><a href="https://business.deima.travel/">Ground handling for overseas travel agencies</a></li></ul>
<h2>Where we travel</h2><p>${C.filter(c => c.id !== 'lk').map(c => `<a href="${u('destinations/' + slug(c.name) + '/')}">${esc(c.name)}</a>`).join(' · ')}</p>
<h2>Useful guides</h2><ul><li><a href="${u('where-to-go/')}">Where to travel from Sri Lanka, month by month</a></li><li><a href="${u('visa-free-countries-for-sri-lankans/')}">Visa-free and easy-visa countries for Sri Lankans</a></li><li><a href="${u('faq/')}">Frequently asked questions</a></li></ul>
<h2>Visit us</h2><p><b>Head office, Colombo:</b> No 483, Galle Road, Colombo 03 · <a href="${MAPS('No 483 Galle Road Colombo 03 Sri Lanka')}" rel="noopener">Google Maps</a></p><p><b>Branch, Embilipitiya:</b> No 62, 2nd Floor, Sampath Bank Building, Main Street, Embilipitiya · <a href="${MAPS('Sampath Bank Building Main Street Embilipitiya')}" rel="noopener">Google Maps</a> · <a href="${u('embilipitiya/')}">Embilipitiya office page</a></p><p>Follow us on <a href="https://www.facebook.com/DeimaTravels" rel="noopener">Facebook</a>.</p>
<h2>Questions</h2>${CFAQ.slice(0, 5).map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}` });


page({ file: 'embilipitiya/index.html', title: 'Travel agency in Embilipitiya · Deima Travels',
  desc: 'Deima Travels in Embilipitiya: air tickets, visa help and tour packages from Sri Lanka, at No 62, Sampath Bank Building, Main Street, Embilipitiya.',
  h1: 'Deima Travels in Embilipitiya', h1Html: 'Deima Travels in <em>Embilipitiya</em>', kicker: 'Branch office', lead: 'Air tickets, visas and holidays abroad, arranged close to home, with the same team as our Colombo head office.',
  crumbs: [['contact/', 'Contact'], ['embilipitiya/', 'Embilipitiya']], ld: [BRANCH],
  body: `<dl class="facts"><div><dt>Address</dt><dd>No 62, 2nd Floor, Sampath Bank Building, Main Street, Embilipitiya</dd></div><div><dt>E-mail</dt><dd><a href="mailto:travels@deimagroup.com">travels@deimagroup.com</a></dd></div><div><dt>Head office</dt><dd>No 483, Galle Road, Colombo 03</dd></div></dl>
<p><a href="${MAPS('Sampath Bank Building Main Street Embilipitiya')}" rel="noopener">Open the Embilipitiya office in Google Maps</a></p>
<h2>What you can do at the Embilipitiya office</h2><ul><li><a href="${u('abroad/')}">Tour packages from Sri Lanka</a> to ${list(C.filter(c => c.id !== 'lk').slice(0, 6).map(c => c.name))} and more</li><li>Air tickets on any airline</li><li><a href="${u('visa/')}">Visa applications</a> and document checks for Sri Lankan passport holders</li><li><a href="${u('sri-lanka/')}">Sri Lanka tours</a> for visiting friends and family</li></ul>
<p>The office is shared with Deima Consultancy, the Deima Group’s licensed foreign employment agency.</p>
<h2>Questions</h2>${[['Is there a travel agency in Embilipitiya?', 'Yes. Deima Travels has a branch at No 62, 2nd Floor, Sampath Bank Building, Main Street, Embilipitiya.'], ['Can I get visa help in Embilipitiya?', 'Yes. Bring your passport and documents to the Embilipitiya office; a consultant checks the current rules and prepares the forms. Visa rules can change suddenly, so the embassy or visa office always has the final word.']].map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
<p class="cta"><a class="btn" href="${u('')}">Get a free quote</a></p>` });

page({ file: 'contact/index.html', title: 'Contact Deima Travels · Colombo, Sri Lanka',
  desc: 'Contact Deima Travels in Colombo for flights, visas, holidays abroad, Sri Lanka tours and MICE. Free quotes, back the same working day.',
  h1: 'Contact Deima Travels', kicker: 'Colombo, Sri Lanka', lead: 'Tell us your dream and we’ll shape the trip around it. Free quotes, back the same working day.', crumbs: [['contact/', 'Contact']],
  ld: [{ '@type': 'ContactPage', name: 'Contact Deima Travels', about: { '@id': SITE + '#agency' } }, BRANCH],
  body: `<dl class="facts"><div><dt>E-mail</dt><dd><a href="mailto:travels@deimagroup.com">travels@deimagroup.com</a></dd></div><div><dt>Head office</dt><dd>No 483, Galle Road, Colombo 03</dd></div><div><dt>Branch</dt><dd>No 62, 2nd Floor, Sampath Bank Building, Main Street, Embilipitiya</dd></div><div><dt>Phone</dt><dd><a href="tel:+94112366966">+94 11 236 6966</a> · <a href="tel:+94713321321">+94 71 332 1321</a></dd></div><div><dt>Travel agencies</dt><dd><a href="mailto:inboundtravel@deimagroup.com">inboundtravel@deimagroup.com</a></dd></div></dl>
<h2>Find our offices</h2><p><b>Colombo:</b> Galle Road, Colombo 03 · <a href="${MAPS('No 483 Galle Road Colombo 03 Sri Lanka')}" rel="noopener">Google Maps</a></p><p><b>Embilipitiya:</b> Sampath Bank Building, Main Street · <a href="${MAPS('Sampath Bank Building Main Street Embilipitiya')}" rel="noopener">Google Maps</a> · <a href="${u('embilipitiya/')}">more about this office</a></p><p>Follow Deima Travels on <a href="https://www.facebook.com/DeimaTravels" rel="noopener">Facebook</a>.</p>
<h2>What we can help with</h2><ul><li><a href="${u('abroad/')}">Tour packages from Sri Lanka</a> and flights on any airline</li><li><a href="${u('visa/')}">Visa applications</a> for Sri Lankan passport holders</li><li><a href="${u('sri-lanka/')}">Sri Lanka tours</a> with a private driver-guide</li><li><a href="${u('mice/')}">MICE and corporate events</a> in Sri Lanka</li><li><a href="https://business.deima.travel/">Partner rates for travel agencies</a></li></ul>
<h2>Questions</h2>${CFAQ.slice(1, 3).concat(CFAQ.slice(5, 6)).map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}
<p class="cta"><a class="btn" href="${u('')}">Send a quote request</a></p>` });

/* ---------- sitemap and robots ---------- */
if (LIVE) {
  const urls = [''].concat(PAGES);
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(p => `  <url><loc>${abs(p)}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `# Deima Travels · search engines and AI assistants are welcome\nUser-agent: *\nAllow: /\nDisallow: /next/\n\n# AI search and assistants (named so it is clear they are allowed)\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: GPTBot\nUser-agent: ClaudeBot\nUser-agent: Claude-SearchBot\nUser-agent: Claude-User\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: Google-Extended\nUser-agent: Applebot-Extended\nUser-agent: bingbot\nAllow: /\nDisallow: /next/\n\nSitemap: ${SITE}sitemap.xml\n`);
}
if (LIVE) {
  const line = p => `- [${p[1]}](${abs(p[0])})${p[2] ? ': ' + p[2] : ''}`;
  fs.writeFileSync(path.join(OUT, 'llms.txt'), `# Deima Travels

> Deima Travels is a travel agency with a head office at No 483, Galle Road, Colombo 03, Sri Lanka, and a branch at No 62, 2nd Floor, Sampath Bank Building, Main Street, Embilipitiya. It is part of the Deima Group (https://deimagroup.com/). It books flights on any airline, prepares visa applications for Sri Lankan passport holders, sells holiday packages abroad, runs private Sri Lanka tours with a driver-guide, and organises MICE and corporate events in Sri Lanka. Contact: travels@deimagroup.com, +94 11 236 6966.

Prices for packages are given on request; quotes come back the same working day. Visa information below was checked on ${CHECKED}; rules change, and Deima Travels confirms them before every application.

## Main pages
${[['', 'Home', 'trip planner, packages and quote requests'], ['abroad/', 'Holidays abroad from Sri Lanka'], ['sri-lanka/', 'Sri Lanka tours'], ['visa/', 'Visa help for Sri Lankans', 'documents by purpose and an at-a-glance table'], ['mice/', 'MICE and corporate events in Sri Lanka'], ['about/', 'About Deima Travels'], ['contact/', 'Contact'], ['faq/', 'Frequently asked questions'], ['embilipitiya/', 'Embilipitiya branch'], ['where-to-go/', 'Where to travel from Sri Lanka, month by month'], ['visa-free-countries-for-sri-lankans/', 'Visa-free and easy-visa countries for Sri Lankans']].map(line).join('\n')}

## Visa guides for Sri Lankan passport holders
${VC.map(c => line([vslug(c), c.name + ' visa', visa(c).short])).join('\n')}

## Destinations (holidays from Sri Lanka)
${C.filter(c => c.id !== 'lk').map(c => line(['destinations/' + slug(c.name) + '/', c.name, c.tag])).join('\n')}

## Tours and packages
${P.map(p => line(['tours/' + p.id + '/', p.title, p.len + ', ' + p.where])).join('\n')}

## For travel agencies (B2B)
- [Deima Travels Partners](https://business.deima.travel/): Sri Lanka ground handling for overseas travel agencies; rates open with a partner code or a 24-hour pass.
`);
}
{ const MAP = { 'Schengen (Europe)': 'schengen', 'UAE (Dubai)': 'ae' }; const out = {};
  VC.forEach(c => { const v = visa(c); out[c.id === 'ae' ? 'UAE (Dubai)' : c.name] = { s: v.short, st: v.stay, u: vslug(c) }; });
  fs.writeFileSync(path.join(OUT, 'visa-guides.js'), `/* built by seo/build_seo.js from seo/visa_data.js */\nwindow.DeimaVisaGuides=${JSON.stringify({ checked: CHECKED, g: out })};\n`); }
console.log(PAGES.length + ' pages → ' + OUT + ' (base ' + BASE + ')');
