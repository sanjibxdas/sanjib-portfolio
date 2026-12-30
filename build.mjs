import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const original = 'https://sanjibdas.vercel.app/';
const isOriginalProject = process.env.VERCEL_PROJECT_PRODUCTION_URL === new URL(original).hostname ||
  process.env.VERCEL_URL?.startsWith('sanjibdas-');
// Keep each domain self-canonical until the original deployment is verified.
const canonical = isOriginalProject ? original : 'https://sanjib.devs.surf/';
const render = file => readFileSync(file,'utf8').replaceAll(original, canonical);
const source = render('index.html');
mkdirSync('dist', {recursive:true});
for (const entry of ['art','font','img','js','previews','videos','portfolio.css','pages.css',
                      'mark.svg']) {
  cpSync(entry, 'dist/' + entry, {recursive:true});
}
for (const file of ['index.html','robots.txt','sitemap.xml','llms.txt']) {
  writeFileSync('dist/' + file,render(file));
}
cpSync('dist/llms.txt','dist/ai.txt');
for (const image of ['favicon.png','apple-touch-icon.png','sanjib-logo.png']) {
  cpSync('legacy/' + image,'dist/' + image);
}
// Preserve Google's existing ownership proofs only on the original Vercel project.
if (isOriginalProject) {
  for (const file of ['google99355ea649a9e279.html','googleeeea9529b606a9ad.html']) {
    cpSync('legacy/' + file,'dist/' + file);
  }
}

function extract(start,end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end,from+start.length);
  if (from < 0 || to < 0) throw Error('Missing page section ' + start);
  return source.slice(from,to);
}
const footer = extract('<footer>','<dialog id="viewer"').replace('#top','/#top').replace('Back to top','Home');
const [person, home, service, site] = JSON.parse(extract('<script type="application/ld+json">','</script>').split('>').slice(1).join('>'))['@graph'];
const intro = extract('<section class="area split" id="about"', '<section class="area" id="pricing"');
const pricing = extract('<section class="area" id="pricing"', '\n</div>\n<section id="contact">')
  .replace('href="#contact"','href="/#contact"');
const reels = [...source.matchAll(/<button class="piece" data-url="([^"]+)"[^>]*>\s*<span class="photo"><img src="([^"]+)"[^>]+>.*?<span class="caption">([^<]+)<\/span>\s*<span class="hook">([^<]+)<\/span>/gs)];
if (!reels.length || reels.length !== source.match(/class="piece"/g).length) throw Error('Incomplete reel list');
const gallery = reels.map(([,url,cover,title,hook]) => `
  <article>
    <video controls playsinline preload="none" poster="/${cover}" aria-label="${title}" src="${url}"></video>
    <h2>${title}</h2><p>${hook}</p>
  </article>`).join('');

function page(slug, title, heading, description, content, type) {
  const url = canonical + slug;
  const data = {'@context':'https://schema.org','@graph':[person,site,service,{
    '@type':type,'@id':url+'#webpage',name:title,description,url,isPartOf:home.isPartOf,
    mainEntity:{'@id':slug==='sanjib-das'?person['@id']:service['@id']}
  }]};
  writeFileSync('dist/'+slug+'.html',`<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:type" content="website">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${home.primaryImageOfPage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/mark.svg">
<link rel="stylesheet" href="/portfolio.css">
<link rel="stylesheet" href="/pages.css">
<script type="application/ld+json">${JSON.stringify(data)}</script>
</head>
<body>
<header><a href="/" aria-label="Sanjib Das home"><img src="/mark.svg" width="48" height="36" alt=""></a>
<nav aria-label="Main"><a href="/sanjib-das">About</a><a href="/works">Reels</a><a href="/pricing">Pricing</a></nav></header>
<main class="wrap"><h1>${heading}</h1>
${content}
<div class="actions"><a class="btn primary" href="/#contact">Get two free ad ideas</a></div></main>
${footer}
</body></html>`);
}
page('sanjib-das','Sanjib Das | Graphic Designer &amp; AI Ads Creator in Kolkata','Sanjib Das',
  'Meet Sanjib Das, a Kolkata-based AI UGC creator. See how he writes hooks, directs AI presenters and edits short product demos.',intro,'ProfilePage');
page('works','Sanjib Das Works | AI UGC Ads and Video Reels','AI UGC reels',
  'Watch AI UGC ads by Sanjib Das, including FACELOVE, Christmas side-eye and Car talk.',
  '<div class="reels">'+gallery+'</div>', 'CollectionPage');
page('pricing','Sanjib Das Pricing | AI UGC Video Packages in India','AI UGC packages',
  'Compare AI UGC video pricing from ₹699. See delivery times, revisions, captions and ad usage rights for every package.',pricing,'WebPage');
