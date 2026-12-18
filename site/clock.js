'use strict';
const $ = id => document.getElementById(id);
const units = ['days', 'hours', 'minutes', 'seconds'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const {start, end, interval, target} = project(benchmark);
const month = new Date(target).toLocaleDateString('en-US', {month:'long',year:'numeric',timeZone:'UTC'});
$('month').textContent = month;
$('rate').textContent = Math.round(interval / 86400000) + ' days';
const clockLink = new URL(location.pathname, location.origin).href;
// Old shared links should resolve to the same clock without losing deep links.
const incoming = new URL(location.href);
if (incoming.searchParams.has('scenario')) {
  incoming.searchParams.delete('scenario');
  history.replaceState(null, '', incoming);
}

function plotTrend() {
  const scale = Math.log2(benchmark.limitMinutes / benchmark.fromMinutes);
  const point = (date, minutes) => [
    4 + 172 * (date - start) / (target - start),
    5 + 47 * Math.log2(benchmark.limitMinutes / minutes) / scale
  ];
  const last = point(end, benchmark.toMinutes);
  $('history-line').setAttribute('d', 'M4,52 L' + last);
  $('forecast-line').setAttribute('d', 'M' + last + ' L176,5');
  for (const [date, minutes] of benchmark.observations) {
    const [x,y] = point(Date.parse(date), minutes);
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    dot.setAttribute('r', 1.8);
    $('observations').append(dot);
  }
}
plotTrend();
let pausedAt, posterUrl;
function tick() {
  const now = pausedAt || Date.now();
  countdown(target, now).forEach((value,i) => {
    const node = $(units[i]);
    if (value !== node.textContent) node.textContent = value;
  });
  $('sweep').style.transform = reduced.matches ? 'none' : 'rotate(' + Math.floor(Math.min(target, now)/1000)%60*6 + 'deg)';
  $('expired').hidden = now < target;
}
tick();
setInterval(tick, 1000);
$('pause').onclick = () => {
  pausedAt = pausedAt ? 0 : Date.now();
  document.body.classList.toggle('paused',Boolean(pausedAt));
  $('pause').setAttribute('aria-label', pausedAt ? 'Resume clock and motion' : 'Pause clock and motion');
  $('pause').querySelector('path').setAttribute('d',pausedAt ? 'M7 5l11 7-11 7Z' : 'M8 5v14m8-14v14');
  tick();
};
const dust = document.querySelector('.embers');
for (let i=0; i<58; i++) {
  const spark = document.createElement('i');
  spark.style.cssText = 'left:'+Math.random()*100+'%;top:'+(40+Math.random()*55)+'%;animation-delay:-'+Math.random()*10+'s';
  dust.append(spark);
}
const links = [...document.querySelectorAll('nav a')];
function highlight() {
  let best = links[0];
  for (const link of links) {
    if (document.querySelector(link.hash).getBoundingClientRect().top <= 130) best = link;
  }
  const anchor = links.find(link => link.hash === location.hash);
  if (['#safety','#breakthroughs','#riemann'].includes(location.hash) && best.hash === '#signals' && document.querySelector('#timeline').getBoundingClientRect().bottom > 130) best = links.find(link => link.hash === '#timeline');
  const theories = $('theories').getBoundingClientRect();
  if (theories.top < innerHeight && (location.hash === '#theories' || innerHeight + scrollY >= document.documentElement.scrollHeight - 2)) {
    best = links.find(link => link.hash === '#theories');
  }
  if (anchor && Math.abs(document.querySelector(anchor.hash).offsetTop - document.querySelector(best.hash).offsetTop)<5) best = anchor;
  links.forEach(a => a === best ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('hashchange',highlight);
highlight();

async function makePoster() {
  $('link').hidden = $('preview').hidden = $('save').hidden = $('native').hidden = true;
  $('message').textContent = 'Preparing poster…';
  const image = $('eclipse');
  const date = new Date(pausedAt || Date.now());
  const time = countdown(target, date.getTime());
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  await Promise.all([image.decode(), document.fonts.load('100px Display')]);
  ctx.fillStyle = '#070707';
  ctx.fillRect(0,0,1080,1920);
  ctx.drawImage(image,0,70,1080,1080);
  const patrol = $('patrol');
  if (patrol) ctx.drawImage(patrol,0,70+1080*.47,1080,1080*.39);
  ctx.textAlign = 'center';
  function line(text,y,size,red=false,face='Display') {
    ctx.fillStyle = red ? '#ff4135' : '#f5f2eb';
    ctx.font = size + 'px ' + face;
    ctx.fillText(text,540,y,964);
  }
  line('THE HUMAN PROTOCOL',87,52);
  line('AI DOOMSDAY CLOCK',1165,42,true,'monospace');
  line('HOW MUCH TIME',1305,114);
  line('DO WE HAVE LEFT?',1420,114);
  line(time[0]+' DAYS  '+time.slice(1).join(':'),1595,150,true);
  line('Projected benchmark · '+month,1660,36,false,'monospace');
  line('50% success on 200-hour software tasks',1730,42,false,'Arial');
  line(date >= target ? 'Projection passed · Awaiting benchmark results' : 'METR trend · Snapshot '+date.toISOString().slice(0,10)+' UTC',1802,33,false,'Arial');
  line(location.host+location.pathname,1880,29,true,'monospace');
  const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
  if (!blob) throw Error('Export unavailable');
  const name = 'human-protocol-'+date.toISOString().slice(0,10)+'.png';
  if (posterUrl) URL.revokeObjectURL(posterUrl);
  posterUrl = URL.createObjectURL(blob);
  $('preview').src = $('save').href = posterUrl;
  $('preview').alt = 'AI Doomsday Clock. How much time do we have left? Projected 200-hour software benchmark in '+month+'. '+image.alt;
  $('save').download = name;
  $('preview').hidden = $('save').hidden = false;
  $('message').textContent = '';
  if (navigator.share) {
    const file = new File([blob],name,{type:blob.type});
    const payload = navigator.canShare?.({files:[file]}) ? {files:[file]} : {title:'AI Doomsday Clock',text:'How much time do we have left? Track the projected 200-hour software benchmark.',url:clockLink};
    $('native').hidden = false;
    $('native').onclick = async () => {
      try { await navigator.share(payload); }
      catch (e) { if(e.name !== 'AbortError') $('message').textContent = 'Use Save poster or Copy link instead.'; }
    };
  }
}
$('copy').onclick = async () => {
  const url = clockLink;
  try {
    await navigator.clipboard.writeText(url);
    $('message').textContent = 'Clock link copied';
  } catch {
    $('link').value = url;
    $('link').hidden = false;
    $('link').select();
    $('message').textContent = 'Copy this clock link';
  }
};
document.querySelectorAll('[data-open]').forEach(button => button.onclick = () => {
  const id = button.dataset.open;
  $(id).showModal();
  if (id === 'poster') makePoster().catch(() => {
    $('message').textContent = 'Poster unavailable. You can still copy the link.';
  });
});
document.documentElement.classList.add('ready');

// The full timeline stays readable when scripts are disabled.
const releases = [...$('milestones').children];
const regionFilters = [...document.querySelectorAll('input[name=region]')];
const moreEvents = $('more-events');
const initialRows = 4;
let oldestFirst = false;
function renderEvents(expanded) {
  const region = regionFilters.find(field => field.checked).value;
  const safety = region === 'safety';
  const progress = region === 'breakthroughs';
  const topic = safety || progress;
  $('safety-note').hidden = !safety;
  $('launch-note').hidden = topic;
  $('progress-note').hidden = !progress;
  $('chronology').textContent = oldestFirst ? 'Newest first' : 'Start in 1997';
  const ordered = progress && oldestFirst ? [...releases].reverse() : releases;
  if ($('milestones').firstElementChild !== ordered[0]) $('milestones').append(...ordered);
  let count = 0;
  for (const event of releases) {
    const matches = progress ? event.hasAttribute('data-breakthrough')
      : safety ? event.hasAttribute('data-safety')
      : region === 'all' || event.dataset.region === region;
    if (matches) count++;
    event.hidden = !matches || (!topic && !expanded && count > initialRows);
  }
  moreEvents.hidden = topic || count <= initialRows;
  moreEvents.setAttribute('aria-expanded', String(expanded));
  moreEvents.textContent = expanded ? 'Show fewer milestones' : 'Show '+(count-initialRows)+' earlier milestones';
  $('milestones').dispatchEvent(new Event('milestoneschange'));
}
$('chronology').onclick = () => {
  oldestFirst = !oldestFirst;
  renderEvents(false);
};
regionFilters.forEach(field => field.onchange = () => {
  history.replaceState(null, '', ['safety','breakthroughs'].includes(field.value) ? '#'+field.value : '#timeline');
  renderEvents(false);
  highlight();
});
function openTopic() {
  if (!['#safety','#breakthroughs','#riemann'].includes(location.hash)) return;
  const filter = location.hash === '#safety' ? 'safety' : 'breakthroughs';
  regionFilters.find(field => field.value === filter).checked = true;
  renderEvents(false);
  $(location.hash === '#riemann' ? 'riemann' : 'breakthroughs').scrollIntoView({block:'start',behavior:'instant'});
}
window.addEventListener('hashchange', openTopic);
moreEvents.onclick = () => {
  const expand = moreEvents.getAttribute('aria-expanded') !== 'true';
  renderEvents(expand);
  if (!expand) {
    document.querySelector('.filters').scrollIntoView({block:'start'});
  } else {
    // Move keyboard focus to the first newly revealed model.
    releases.filter(el => !el.hidden)[initialRows].querySelector('a').focus({preventScroll:true});
  }
};
renderEvents(false);
openTopic();
