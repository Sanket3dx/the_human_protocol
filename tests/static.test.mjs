import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const dist = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL(path,dist),'utf8');
const files = dir => readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory() ? files(join(dir,e.name)) : [join(dir,e.name)]);
const origin = process.env.SITE_ORIGIN || 'https://humanprotocol.net';
const base = (process.env.SITE_BASE || '').replace(/\/+$/, '');
const root = origin.replace(/\/+$/, '') + base + '/';
const paths = ['','transmissions/','professions/','anomalies/','power-and-wealth/','force-and-autonomy/','signals-and-conspiracies/','manifesto/','methodology/','tracker/','corrections/','search/'];

test('static core routes emit HTML with one canonical and no backend dependency', () => {
  for (const path of paths) {
    const html = read(path+'index.html');
    assert.match(html,/<h1[ >]/);
    assert.equal((html.match(/rel="canonical"/g) || []).length,1);
    assert.ok(html.includes('rel="canonical" href="'+root+path+'"'));
    if (process.env.PUBLIC_PREVIEW !== 'false' || path === 'search/') assert.match(html,/name="robots" content="noindex,follow"/);
    else assert.match(html,/name="robots" content="index,follow,max-image-preview:large"/);
    assert.ok(html.includes(root+'images/'));
    assert.doesNotMatch(html,/localhost:8080|\/api\/v1\//);
  }
});
test('sitemap and RSS only advertise public content; search and 404 are excluded', () => {
  const sitemap = read('sitemap.xml');
  for (const path of paths.filter(p=>p!=='search/')) assert.ok(sitemap.includes('<loc>'+root+path+'</loc>'));
  assert.doesNotMatch(sitemap,/\/search\/|dashboard-preview|draft-template|404/);
  assert.match(read('search/index.html'),/noindex,follow/);
  assert.match(read('404.html'),/noindex,follow/);
  assert.match(read('rss.xml'),/<rss version="2.0">/);
  assert.ok(read('robots.txt').includes(root+'sitemap.xml'));
});
test('legacy essay paths remain safe redirects on static hosting', () => {
  const moved = [
    ['power-and-wealth/who-owns-the-future/','transmissions/who-owns-the-future/'],
    ['force-and-autonomy/one-person-army/','transmissions/one-person-army/'],
  ];
  for (const [legacy, target] of moved) {
    const html = read(legacy+'index.html');
    assert.match(html,/name="robots" content="noindex,follow"/);
    assert.ok(html.includes('http-equiv="refresh"'));
    assert.ok(html.includes('href="'+base+'/'+target+'"'));
  }
});
test('draft templates are never emitted in pages or discovery feeds', () => {
  for (const path of files(new URL('../dist/',import.meta.url).pathname).filter(p=>/\.(html|xml)$/.test(p))) {
    const html = readFileSync(path,'utf8');
    assert.doesNotMatch(html,/draft-template|Internal draft template|Internal editorial template/);
  }
});
test('all root-relative local navigation and image references resolve', () => {
  for (const path of files(new URL('../dist/',import.meta.url).pathname).filter(p=>p.endsWith('.html'))) {
    const html = readFileSync(path,'utf8');
    for (const [,url] of html.matchAll(/(?:href|src|action)="(\/(?!\/)[^"?#]*)"/g)) {
      assert.ok(url.startsWith(base+'/'), path+' → missing base: '+url);
      const cleaned = url.slice(base.length+1);
      const target = new URL(cleaned,dist);
      assert.ok(url.endsWith('/') ? existsSync(new URL(cleaned+'index.html',dist)) : existsSync(target) || existsSync(new URL(cleaned+'/index.html',dist)), path+' → '+url);
    }
  }
});

test('published JSON records generate indexed articles, sources and related links', () => {
  const registry = JSON.parse(readFileSync(new URL('../src/data/sources.json',import.meta.url),'utf8'));
  const byId = new Map(registry.map(s => [s.id,s]));
  const records = ['professions','anomalies'].flatMap(section =>
    files(new URL('../src/content/'+section+'/',import.meta.url).pathname)
      .filter(path => path.endsWith('.json'))
      .map(path => ({section,...JSON.parse(readFileSync(path,'utf8'))}))
      .filter(record => record.status === 'published')
  );
  const recordMap = new Map(records.map(r => [r.recordId,r]));
  const sitemap = read('sitemap.xml');
  const search = read('search/index.html');
  const professionRoutes = records.filter(record => record.section === 'professions').map(record => record.slug);
  assert.equal(professionRoutes.length, 10);
  for (const slug of professionRoutes) assert.ok(search.includes('href="'+base+'/professions/'+slug+'/"'));
  for (const record of records) {
    const route = record.section+'/'+record.slug+'/';
    const html = read(route+'index.html');
    assert.ok(html.includes('rel="canonical" href="'+root+route+'"'));
    assert.ok(html.includes(record.recordId));
    assert.ok(html.includes('<h2>Limitations</h2>'));
    if (record.humanStakes) assert.ok(html.includes('<h2>What this means for you</h2>'));
    assert.ok(html.includes('<h2>Sources</h2>'));
    assert.ok(sitemap.includes('<loc>'+root+route+'</loc>'));
    assert.ok(search.includes('href="'+base+'/'+route+'"'));
    for (const id of record.sourceIds) {
      const source = byId.get(id);
      assert.ok(source, 'Unknown source: '+id);
      assert.ok(html.replaceAll(/&(?:amp|#x26|#38);/gi,'&').includes('href="'+source.url+'"'), 'Missing source: '+id);
    }
    for (const id of record.relatedIds) {
      const related = recordMap.get(id);
      if (!related) continue; // Cross-type Markdown records are validated by catalog and internal-link tests.
      assert.ok(html.includes('href="'+base+'/'+related.section+'/'+related.slug+'/"'), 'Missing related record: '+id);
    }
  }
});

test('command center separates transmissions from stats dashboards and signals', () => {
  const html = read('index.html');
  assert.match(html, /WE CREATED/);
  assert.match(html, /AT WHAT COST/);
  assert.match(html, /Explore the evidence/);
  assert.match(html, /01 \/\/ Transmissions/);
  assert.match(html, /ONE STREAM\. FIVE DASHBOARDS\. ONE EVIDENCE BOARD/);
  for (const axis of ['The long-form record','Your livelihood','Your ability to decide','Your economic freedom','Your physical safety','Your sense of reality']) assert.match(html, new RegExp(axis));
  assert.match(html, /THE NUMBERS BEHIND THE FEAR/);
  assert.match(html, /US employment projections/);
  assert.match(html, /Measured ownership of corporate equities/);
  assert.match(html, /Source-backed visualization/i);
  assert.match(html, /QUESTIONS PEOPLE ARE ASKING/);
  assert.match(html, /Keep the evidence close/);
  assert.doesNotMatch(html, /DESIGN PREVIEW/);
  assert.equal(existsSync(new URL('dashboard-preview/index.html',dist)),false);
  for (const route of ['transmissions/','professions/','anomalies/','manifesto/','force-and-autonomy/','signals-and-conspiracies/','tracker/','corrections/','search/']) {
    assert.ok(html.includes('href="'+base+'/'+route+'"'));
  }
  assert.match(read('transmissions/index.html'), /THE ONE EDITORIAL STREAM/);
  assert.match(read('professions/index.html'), /TOOL \/ DATA DASHBOARD/);
  assert.match(read('professions/index.html'), /STATS ONLY \/ INDEPENDENT DATASET/);
  assert.match(read('power-and-wealth/index.html'), /Ownership concentration at a glance/);
  assert.doesNotMatch(read('power-and-wealth/index.html'), /Long-form investigations/);
  assert.match(read('signals-and-conspiracies/index.html'), /Follow the pattern/);
  assert.match(read('signals-and-conspiracies/index.html'), /Open question/);
  assert.match(read('signals-and-conspiracies/index.html'), /FOLLOW THE SOURCE TRAIL/);
  assert.match(read('manifesto/index.html'), /Our resistance is peaceful/);
  assert.match(read('tracker/index.html'), /Published signals/);
  assert.match(read('corrections/index.html'), /If we get it wrong/);
});

test('published editorial essays render and appear in the archive and discovery feeds', () => {
  const registry = JSON.parse(readFileSync(new URL('../src/data/sources.json',import.meta.url),'utf8'));
  const byId = new Map(registry.map(s => [s.id,s]));
  const essays = [
    ['transmissions','mass-surveillance'],
    ['transmissions','who-owns-the-future'],
    ['transmissions','one-person-army'],
  ];
  for (const [section,slug] of essays) {
    const path = new URL('../src/content/'+section+'/'+slug+'.md',import.meta.url);
    if (!existsSync(path)) continue;
    const markdown = readFileSync(path,'utf8');
    const route = section+'/'+slug+'/';
    if (!/^status: published$/m.test(markdown)) {
      assert.equal(existsSync(new URL(route+'index.html',dist)),false);
      continue;
    }
    const html = read(route+'index.html');
    assert.ok(html.includes('rel="canonical" href="'+root+route+'"'));
    assert.ok(html.includes('<h2>Limitations</h2>'));
    assert.ok(html.includes('<h2>Sources</h2>'));
    assert.ok(read('index.html').includes('href="'+base+'/'+route+'"'));
    assert.ok(read('search/index.html').includes('href="'+base+'/'+route+'"'));
    assert.ok(read('sitemap.xml').includes('<loc>'+root+route+'</loc>'));
    if (section === 'transmissions') assert.ok(read('rss.xml').includes('<link>'+root+route+'</link>'));
    const photo = markdown.match(/^  path: (\/images\/[^\s]+)$/m)?.[1];
    if (photo) {
      const photoSrc = base+photo;
      assert.ok(existsSync(new URL(photo.slice(1),dist)));
      assert.ok(html.includes('src="'+photoSrc+'"'));
      assert.ok(html.includes('class="editorial-photo-frame"'));
      assert.ok(html.includes('display toned'));
      assert.ok(html.includes('property="og:image" content="'+root+photo.slice(1)+'"'));
      assert.ok(html.includes('Wikimedia Commons'));
      assert.ok(read('index.html').includes('src="'+photoSrc+'"'));
      const licenseUrl = markdown.match(/^  licenseUrl: "([^"]+)"$/m)?.[1];
      assert.ok(licenseUrl && html.includes('href="'+licenseUrl+'"'));
    }
    const sourceBlock = markdown.match(/^sourceIds:\n((?:  - [a-z0-9-]+\n)+)/m)?.[1];
    assert.ok(sourceBlock);
    for (const [,id] of sourceBlock.matchAll(/  - ([a-z0-9-]+)/g)) {
      const source = byId.get(id);
      assert.ok(source);
      assert.ok(html.replaceAll(/&(?:amp|#x26|#38);/gi,'&').includes('href="'+source.url+'"'), 'Missing source: '+id);
    }
  }
});

test('all published articles contain distinctive SEO metadata, visible reader answers, and linked structured data', () => {
  const sitemap = read('sitemap.xml');
  const articles = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].slice(root.length)).filter(path=>path.split('/').filter(Boolean).length===2);
  assert.ok(articles.length >= 7);
  const titles = new Set(), descriptions = new Set();
  for (const route of articles) {
    const html = read(route+'index.html');
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && title.length <= 95 && !titles.has(title),route);
    assert.ok(description && description.length <= 200 && !descriptions.has(description),route);
    titles.add(title); descriptions.add(description);
    assert.match(html,/Questions and answers/);
    assert.match(html,/What this means for you|EVIDENCE:/);
    assert.ok((html.match(/id="question-\d+"/g)||[]).length>=2,route);
    assert.match(html,/rel="author"/);
    assert.match(html,/Share this investigation/);
    assert.match(html,/Subscribe via RSS/);
    assert.match(html,/aria-label="Breadcrumb"/);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
    const article = graph.find(n=>n['@type']==='Article'), page = graph.find(n=>n['@type']==='WebPage'), trail = graph.find(n=>n['@type']==='BreadcrumbList');
    assert.equal(article.url,root+route);
    assert.equal(article.mainEntityOfPage['@id'],page['@id']);
    assert.equal(article.author.name,'The Human Protocol');
    assert.equal(article.author.url,root+'methodology/');
    assert.ok(article.citation.length>=1);
    assert.ok(article.image[0].width && article.image[0].height);
    assert.ok(existsSync(new URL(article.image[0].url.slice(root.length),dist)));
    assert.equal(trail.itemListElement.length,3);
    assert.equal(trail.itemListElement.at(-1).item,root+route);
    assert.equal(trail.itemListElement[0].item,root);
    assert.ok(!graph.some(n=>n['@type']==='FAQPage'));
    assert.match(html, process.env.PUBLIC_PREVIEW==='false' ? /name="robots" content="index,follow,max-image-preview:large"/ : /name="robots" content="noindex,follow"/);
  }
  const home = read('index.html');
  assert.match(home, /<link rel="icon"/);
  assert.ok(existsSync(new URL('favicon.png',dist)));
  const graph = JSON.parse(home.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
  assert.ok(graph.some(n=>n['@type']==='WebSite' && n.url===root));
  assert.ok(graph.some(n=>n['@type']==='Organization' && n.url===root));
});

test('responsive WebP candidates exist and homepage images have intrinsic dimensions', () => {
  for (const path of files(new URL('../dist/',import.meta.url).pathname).filter(p=>p.endsWith('.html'))) {
    const html = readFileSync(path,'utf8');
    for (const [,candidates] of html.matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of candidates.split(',')) {
        const url = candidate.trim().split(/\s+/)[0];
        assert.ok(url.startsWith(base+'/'));
        assert.ok(existsSync(new URL(url.slice(base.length+1),dist)),url);
      }
    }
  }
  for (const [tag] of read('index.html').matchAll(/<img[^>]+>/g)) {
    assert.match(tag,/width="\d+"/);
    assert.match(tag,/height="\d+"/);
    assert.match(tag,/srcset=/);
  }
});
