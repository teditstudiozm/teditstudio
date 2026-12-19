// Package the standalone Teditstudio site into _site and check every local reference.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const out = path.join(root, '_site');
const siteUrl = process.env.SITE_URL || 'https://teditstudiozm.github.io/teditstudio/';
if (!/^https:\/\/[^/]+\/(?:[^/]+\/)*$/.test(siteUrl)) throw new Error('SITE_URL must end with /');

const rootFiles = [
  'index.html', 'work.html', 'enquire.html', 'why-teditstudio.html',
  'studio.css', 'studio-motion.css', 'studio-theme.css', 'studio-theme.js', 'studio-hero.css',
  'studio-rounded.css', 'studio-home.css', 'studio-home.js', 'studio-services.css',
  'studio-contact.css', 'studio-contact.js', 'studio-send-button.css',
  'studio-cursor.css', 'studio-cursor.js', 'studio-clouds.js', 'studio-navigation.js',
  'studio-ui.css', 'studio-ui.js', 'studio-story.css', 'studio-story-stack.css', 'studio-story-stack.js',
  'studio-carousel.css', 'studio-carousel.js', 'studio-enquiry.css', 'enquiry.js',
  'staggered-grid-reveal.css', 'staggered-grid-reveal.js',
  'smooth-scroll.css', 'smooth-scroll.js', 'section-navigation.js',
  'vendor/lenis/lenis-1.3.27.min.js',
  'vendor/h5-device-mockups/dist/device-mockups-lite.css',
  'vendor/h5-device-mockups/LICENSE.txt',
  'vendor/h5-device-mockups/device-mockups/MacBookPro14M6/landscape_silver.svg',
  'vendor/h5-device-mockups/device-mockups/MacBookPro14M6/landscape_mask.svg',
  'vendor/h5-device-mockups/device-mockups/iPhone17Pro/portrait_silver.svg',
  'vendor/h5-device-mockups/device-mockups/iPhone17Pro/portrait_mask.svg'
];
const files = [...rootFiles];
const allowed = /\.(html|css|js|svg|png|jpe?g|webp|woff2?|ttf|otf|mp3|mp4|webm|ico)$|(?:OFL|LICENSE)\.txt$/i;
function collect(folder) {
  for (const entry of fs.readdirSync(path.join(root, folder), {withFileTypes: true})) {
    const relative = `${folder}/${entry.name}`;
    if (entry.isDirectory()) collect(relative);
    else if (allowed.test(entry.name)) files.push(relative);
  }
}
for (const folder of ['assets', 'projects']) collect(folder);
for (const file of files) {
  if (!fs.existsSync(path.join(root, file))) throw new Error(`Missing source file: ${file}`);
}

fs.rmSync(out, {recursive: true, force: true});
for (const file of files) {
  const destination = path.join(out, file);
  fs.mkdirSync(path.dirname(destination), {recursive: true});
  fs.copyFileSync(path.join(root, file), destination);
}

// Public pages: remove preview noindex and add canonical URLs.
for (const page of ['index.html', 'work.html', 'enquire.html']) {
  const filename = path.join(out, page);
  let html = fs.readFileSync(filename, 'utf8');
  const canonical = `<link rel="canonical" href="${siteUrl}${page === 'index.html' ? '' : page}">`;
  html = html.replace('<meta name="robots" content="noindex">', canonical);
  if (page === 'index.html') {
    html = html.replace(/<script>if\(location\.hash\.startsWith\('#figmacapture='\)\)[\s\S]*?<\/script>/, '');
  }
  if (/figmacapture|name="robots" content="noindex"/.test(html)) throw new Error(`${page} still has preview settings`);
  fs.writeFileSync(filename, html);
}
{
  const filename = path.join(out, 'why-teditstudio.html');
  const html = fs.readFileSync(filename, 'utf8').replace('<link rel="canonical" href="index.html#why">', `<link rel="canonical" href="${siteUrl}#why">`);
  fs.writeFileSync(filename, html);
}
// Concept pages keep noindex so they do not read as real businesses in search.
function markConcepts(folder) {
  for (const entry of fs.readdirSync(folder, {withFileTypes: true})) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) { markConcepts(full); continue; }
    if (!entry.name.endsWith('.html')) continue;
    let page = fs.readFileSync(full, 'utf8');
    if (!page.includes('name="robots"')) {
      page = page.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
      fs.writeFileSync(full, page);
    }
  }
}
markConcepts(path.join(out, 'projects'));

fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`);
fs.writeFileSync(path.join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ['', 'work.html', 'enquire.html'].map(page => `  <url><loc>${siteUrl}${page}</loc></url>`).join('\n') +
  `\n</urlset>\n`);

require('./validate-output.cjs').validateOutput(out);
console.log(`Packaged ${files.length} files into _site. All local HTML/CSS references resolve.`);
