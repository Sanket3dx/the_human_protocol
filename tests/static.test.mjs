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
