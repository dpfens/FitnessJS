// Adds the files that TypeDoc does not generate to its output. Run after `typedoc`.
import { cpSync, copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

copyFileSync('scripts/retire-service-worker.js', 'docs/sw.js');
cpSync('site/app', 'docs/profile', { recursive: true });
cpSync('site/tools', 'docs/tools', { recursive: true });
copyFileSync('dist/bundle/index.umd.min.js', 'docs/profile/fitnessjs.umd.min.js');

// TypeDoc rejects relative links to pages it did not generate, so the home page
// uses the published address. Make it relative, so that local previews work.
const BASE = JSON.parse(readFileSync('typedoc.json', 'utf8')).hostedBaseUrl;
let home = readFileSync('docs/index.html', 'utf8');
for (const folder of ['profile/', 'tools/']) {
  const published = `href="${BASE}${folder}`;
  if (!home.includes(published)) throw new Error(`The home page no longer links to ${folder}`);
  home = home.replaceAll(published, `href="${folder}`);
}
writeFileSync('docs/index.html', home);

// Search and link previews: a unique title and description for every page that
// should be found, and `noindex` for the rest.

// Index listings, modules that only hold one item, and one-line functions whose
// table is on the module page.
const HIDDEN = [
  /^modules\.html$/,
  /^hierarchy\.html$/,
  /^modules\/(composition\.hydration|models|sport|sport\.running\.adjustment)\.html$/,
  /^functions\/anthropometry\.height_from_/,
];

const TOPICS = {
  anthropometry: 'body proportions',
  'cardiovascular.cardiac': 'heart rate formulas',
  'cardiovascular.energy': 'energy expenditure',
  'cardiovascular.energy.bmr': 'basal metabolic rate (BMR)',
  'cardiovascular.energy.rmr': 'resting metabolic rate (RMR)',
  'cardiovascular.energy.tee': 'total daily energy expenditure',
  'cardiovascular.energy.terrain': 'load carriage energy cost',
  'cardiovascular.residualVolume': 'residual lung volume',
  'cardiovascular.vo2': 'VO2max estimation',
  cardiovascular: 'heart, energy and lungs',
  'composition.density': 'skinfolds and body density',
  'composition.fat': 'body fat percentage',
  'composition.hydration': 'daily water needs',
  'composition.ideal': 'ideal body weight',
  'composition.indices': 'BMI and body shape',
  'composition.mass': 'fat-free mass (BIA)',
  'composition.stature': 'height estimation',
  'composition.surfaceArea': 'body surface area',
  composition: 'body composition',
  'conversion.swain': 'heart rate and VO2max',
  conversion: 'unit conversion',
  enums: 'shared options',
  met: 'METs and activities',
  mets: 'METs and activities',
  'models.aerobic': 'race time prediction',
  models: 'performance models',
  'sport.running.adjustment': 'running in heat',
  'sport.running.grading': 'running age grading',
  'sport.running.jackDaniels': 'VDOT training paces',
  'sport.running.pace': 'running pace',
  'sport.running': 'running calculators',
  sport: 'sport calculations',
  strength: 'one-rep max and strength',
  utilities: 'date helpers',
};

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const decode = (text) => text.replace(/&(amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity]);
const encode = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The opening paragraph of a page's own comment, cut to a snippet's length. */
function summary(page, name) {
  const paragraph = /<div class="tsd-comment tsd-typography"><p>([\s\S]*?)<\/p>/.exec(page)?.[1];
  if (!paragraph) throw new Error(`${name} has no summary to describe it with`);
  const text = decode(paragraph.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
  return text.length <= 160 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, '')}…`;
}

function describe(name, page) {
  if (name === 'index.html') {
    return {
      title: 'FitnessJS: exercise physiology equations for JavaScript',
      description: 'JavaScript and TypeScript formulas for one-rep max, heart rate, body composition, energy expenditure, VO2max and running, with sources and limitations.',
    };
  }
  const [kind, file] = name.split('/');
  const qualified = file.replace(/\.html$/, '');
  const parts = qualified.split('.');
  // A module is its own topic; anything else belongs to the closest module.
  const isModule = kind === 'modules';
  let end = isModule ? parts.length : parts.length - 1;
  while (end > 0 && !TOPICS[parts.slice(0, end).join('.')]) end -= 1;
  const topic = TOPICS[parts.slice(0, end).join('.')] ?? TOPICS[qualified];
  if (!topic) throw new Error(`No topic for ${name}; add one to TOPICS`);
  const own = parts.slice(end).join('.') || parts.at(-1);
  const title = isModule
    ? `${topic[0].toUpperCase()}${topic.slice(1)}: ${qualified} | FitnessJS`
    : `${own}: ${topic} | FitnessJS`;
  return { title, description: summary(page, name) };
}

function headTags({ title, description }, url) {
  return [
    `<link rel="canonical" href="${url}"/>`,
    `<meta property="og:type" content="website"/>`,
    `<meta property="og:site_name" content="FitnessJS"/>`,
    `<meta property="og:title" content="${encode(title)}"/>`,
    `<meta property="og:description" content="${encode(description)}"/>`,
    `<meta property="og:url" content="${url}"/>`,
    `<meta name="twitter:card" content="summary"/>`,
  ].join('');
}

/** The tool pages are written by hand, with their own titles and descriptions. */
function ownDescription(page, name) {
  const title = /<title>([^<]+)<\/title>/.exec(page)?.[1];
  const description = /<meta name="description" content="([^"]+)"/.exec(page)?.[1];
  if (!title || !description) throw new Error(`${name} needs a title and a description`);
  return { title, description };
}

const DISCLAIMER =
  '<p class="fjs-disclaimer">Estimates from published equations, not medical advice. Check with a qualified professional before acting on them.</p>';

const indexed = [];
const seen = new Map();

for (const name of readdirSync('docs', { recursive: true }).map((n) => n.replaceAll('\\', '/'))) {
  if (!name.endsWith('.html')) continue;
  const file = join('docs', name);
  let page = readFileSync(file, 'utf8');
  const isTool = /^(profile|tools)\//.test(name);
  if (!isTool) {
    if (!page.includes('<footer>')) throw new Error(`No footer in ${name}`);
    page = page.replace('<footer>', `<footer>${DISCLAIMER}`);
  }

  if (HIDDEN.some((pattern) => pattern.test(name))) {
    writeFileSync(file, page.replace('</head>', '<meta name="robots" content="noindex"/></head>'));
    continue;
  }

  const about = isTool ? ownDescription(page, name) : describe(name, page);
  for (const value of Object.values(about)) {
    if (seen.has(value)) throw new Error(`${name} and ${seen.get(value)} share "${value}"`);
    seen.set(value, name);
  }
  const url = BASE + name.replace(/(^|\/)index\.html$/, '$1');
  const title = `<title>${encode(about.title)}</title>`;
  const description = `<meta name="description" content="${encode(about.description)}"/>`;
  page = page
    .replace(/<title>[\s\S]*?<\/title>/, () => title)
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', () => `${description}${headTags(about, url)}</head>`);
  writeFileSync(file, page);
  indexed.push(url);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  'docs/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed.sort().map((url) => `  <url><loc>${url}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`,
);

// Google Tag Manager, on every page. Local previews are left out of the numbers.
const GTM_ID = 'GTM-NCXJXW';
const gtmScript = `<script>if(!['localhost','127.0.0.1','[::1]',''].includes(location.hostname))(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');</script>`;
const gtmNoScript = `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;

for (const name of readdirSync('docs', { recursive: true })) {
  if (!name.endsWith('.html')) continue;
  const file = join('docs', name);
  const page = readFileSync(file, 'utf8');
  const tagged = page
    .replace(/<head>/, (head) => head + gtmScript)
    .replace(/<body[^>]*>/, (body) => body + gtmNoScript);
  if (!tagged.includes(gtmScript) || !tagged.includes(gtmNoScript)) {
    throw new Error(`Could not add Google Tag Manager to ${file}`);
  }
  writeFileSync(file, tagged);
}
