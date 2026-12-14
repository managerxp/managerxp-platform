/*
 * Build-time prerender. Runs after `vite build` (browser) and
 * `vite build --ssr` (server), and writes every public page in the sitemap to
 * dist/<path>/index.html with its text, its own title, description and
 * canonical, and JSON-LD. Search and AI crawlers that never run JavaScript get
 * the real page; browsers load the app on top of it (main.jsx hydrates).
 * nginx serves these with the usual `try_files $uri $uri/ /index.html`.
 */
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssr = path.join(root, 'dist-ssr');
const ORIGIN = 'https://managerxp.com';

// A first-visit browser session: nobody signed in, no stored choices.
const mem = new Map();
globalThis.localStorage = globalThis.sessionStorage = {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
  key: () => null,
  length: 0,
};

const { render, faqs } = await import(pathToFileURL(path.join(ssr, 'entry-server.js')).href);
const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const organization = {
  '@type': 'Organization',
  '@id': `${ORIGIN}/#organization`,
  name: 'ManagerXP',
  alternateName: ['Manager XP', 'ManagerXP Private Limited'],
  legalName: 'ManagerXP Private Limited',
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/logo.png`,
  description: 'ManagerXP is an Indian software company that designs and builds AI-powered products and custom systems for operations that run in real time. Makers of CafeXP, RaceXP, FlowXP and HealthXP.',
  email: 'hello@managerxp.com',
  telephone: '+91-96795-49136',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '8-2-644/1/205 F205, Hiline Complex, Road No. 12, Banjara Hills',
    addressLocality: 'Hyderabad',
    addressRegion: 'Telangana',
    postalCode: '500034',
    addressCountry: 'IN',
  },
  sameAs: ['https://linkedin.com/company/managerxp', 'https://www.instagram.com/manager.xp'],
  owns: [{ '@id': `${ORIGIN}/products/cafexp#software` }, { '@type': 'SoftwareApplication', name: 'FlowXP', url: 'https://flowxp.in' }, { '@type': 'SoftwareApplication', name: 'HealthXP', applicationCategory: 'BusinessApplication', url: 'https://health.managerxp.com/' }],
};
const website = {
  '@type': 'WebSite',
  '@id': `${ORIGIN}/#website`,
  name: 'ManagerXP',
  alternateName: 'Manager XP',
  url: `${ORIGIN}/`,
  publisher: { '@id': `${ORIGIN}/#organization` },
};
const cafexp = {
  '@type': 'SoftwareApplication',
  '@id': `${ORIGIN}/products/cafexp#software`,
  name: 'CafeXP',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Windows, Web',
  description: 'Management software for gaming and internet cafés: PC sessions, billing against the live clock, station control, food and drink stock, staff and multi-branch control.',
  url: `${ORIGIN}/products/cafexp`,
  publisher: { '@id': `${ORIGIN}/#organization` },
};

const schemaFor = (p) => {
  const graph = [organization, website];
  if (p === '/products/cafexp') {
    graph.push(cafexp, {
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\u003c');
};

const page = (html, head, p, extraHead = '') => {
  const { title, description } = head;
  const url = ORIGIN + p;
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace('</head>', `${extraHead}  <script type="application/ld+json">${schemaFor(p)}</script>\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
};

for (const p of paths) {
  const { html, head } = await render(p);
  if (!head) throw new Error(`${p} rendered no <Seo>; every public page needs one`);
  const file = p === '/' ? path.join(dist, 'index.html') : path.join(dist, p, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, page(html, head, p));
  console.log(`prerendered ${p}`);
}

// For nginx `error_page 404 /404.html;` if it is ever configured.
const nf = await render('/__not-found__');
await writeFile(path.join(dist, '404.html'), page(nf.html, nf.head, '/404', '  <meta name="robots" content="noindex" />\n'));
await rm(ssr, { recursive: true, force: true });
