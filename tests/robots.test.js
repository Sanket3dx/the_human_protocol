'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {runInNewContext} = require('node:vm');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');

test('only visible scenes animate and all honor motion settings', () => {
  const visibility = new Map(), callbacks = new Set(), frames = new Map();
  let paused = false, serial = 0, paints = 0;
  const reduced = {matches:false, addEventListener:(_,fn)=>callbacks.add(fn)};
  const sync = () => callbacks.forEach(fn=>fn());
  const ctx = new Proxy({
    clearRect() { paints++; },
    createLinearGradient() { return {addColorStop(){}}; },
    createRadialGradient() { return {addColorStop(){}}; }
  }, {get:(obj,key)=>obj[key] || (()=>{})});
  const document = {
    hidden:false, addEventListener:(_,fn)=>callbacks.add(fn),
    body:{classList:{contains:()=>paused}},
    getElementById:id=>({id, getContext:()=>ctx, addEventListener(){}})
  };
  runInNewContext(readFileSync(join(__dirname,'../site/robots.js'),'utf8'), {
    document, matchMedia:()=>reduced, performance:{now:()=>0},
    requestAnimationFrame(fn) { frames.set(++serial,fn); return serial; },
    cancelAnimationFrame(id) { frames.delete(id); },
    IntersectionObserver:class {
      constructor(fn) { this.observe=el=>visibility.set(el.id,visible=>fn([{isIntersecting:visible}])); }
    },
    MutationObserver:class { constructor(fn) { this.observe=()=>callbacks.add(fn); } }
  });
  assert.equal(paints,5);
  assert.equal(frames.size,0);
  visibility.get('patrol')(true);
  const [id,update] = frames.entries().next().value;
  frames.delete(id);
  update(50);
  assert.equal(paints,7);
  visibility.get('machine')(true);
  for (const scene of ['wave','tunnel','iris']) visibility.get(scene)(true);
  assert.equal(frames.size,5);
  paused=true; sync();
  assert.equal(frames.size,0);
  paused=false; reduced.matches=true; sync();
  assert.equal(frames.size,0);
  reduced.matches=false; sync();
  assert.equal(frames.size,5);
  visibility.get('patrol')(false);
  assert.equal(frames.size,4);
  document.hidden=true; sync();
  assert.equal(frames.size,0);
});
