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
const paths = ['','transmissions/','professions/','anomalies/','power-and-wealth/','manifesto/','methodology/','search/'];

test('static core routes emit HTML with one canonical and no backend dependency', () => {
  for (const path of paths) {
    const html = read(path+'index.html');
    assert.match(html,/<h1[ >]/);
    assert.equal((html.match(/rel="canonical"/g) || []).length,1);
    assert.ok(html.includes('rel="canonical" href="'+root+path+'"'));
    if (process.env.PUBLIC_PREVIEW === 'true') assert.match(html,/name="robots" content="noindex,follow"/);
    assert.ok(html.includes(root+'images/'));
    assert.doesNotMatch(html,/localhost:8080|\/api\/v1\//);
  }
});
test('sitemap and RSS only advertise public content; search and 404 are excluded', () => {
  const sitemap = read('sitemap.xml');
  for (const path of paths.filter(p=>p!=='search/')) assert.ok(sitemap.includes('<loc>'+root+path+'</loc>'));
  assert.doesNotMatch(sitemap,/\/search\/|draft-template|404/);
  assert.match(read('search/index.html'),/noindex,follow/);
  assert.match(read('404.html'),/noindex,follow/);
  assert.match(read('rss.xml'),/<rss version="2.0">/);
  assert.ok(read('robots.txt').includes(root+'sitemap.xml'));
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
  for (const record of records) {
    const route = record.section+'/'+record.slug+'/';
    const html = read(route+'index.html');
    assert.ok(html.includes('rel="canonical" href="'+root+route+'"'));
    assert.ok(html.includes(record.recordId));
    assert.ok(html.includes('<h2>Limitations</h2>'));
    if (record.humanStakes) assert.ok(html.includes('<h2>What is at stake</h2>'));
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

test('resistance homepage directs readers to available evidence and the manifesto', () => {
  const html = read('index.html');
  assert.match(html, /What if they no longer need us/);
  assert.match(html, /What do we stand to lose/);
  for (const route of ['professions/','anomalies/','manifesto/','search/']) {
    assert.ok(html.includes('href="'+base+'/'+route+'"'));
  }
  assert.match(read('manifesto/index.html'), /Our resistance is peaceful/);
});

test('published editorial essays render and appear in the archive and discovery feeds', () => {
  const registry = JSON.parse(readFileSync(new URL('../src/data/sources.json',import.meta.url),'utf8'));
  const byId = new Map(registry.map(s => [s.id,s]));
  const essays = [
    ['transmissions','mass-surveillance'],
    ['power-and-wealth','who-owns-the-future'],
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
