// Adds the files that TypeDoc does not generate to its output. Run after `typedoc`.
import { cpSync, copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

copyFileSync('scripts/retire-service-worker.js', 'docs/sw.js');
cpSync('site/app', 'docs/profile', { recursive: true });
copyFileSync('dist/bundle/index.umd.min.js', 'docs/profile/fitnessjs.umd.min.js');

// TypeDoc rejects relative links to pages it did not generate, so the home page
// uses the published address. Make it relative, so that local previews work.
const published = 'href="https://dpfens.github.io/FitnessJS/profile/';
const home = readFileSync('docs/index.html', 'utf8');
if (!home.includes(published)) throw new Error('The home page no longer links to the race profile');
writeFileSync('docs/index.html', home.replaceAll(published, 'href="profile/'));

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
