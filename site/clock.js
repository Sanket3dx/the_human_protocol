'use strict';
const $ = id => document.getElementById(id);
const choices = [...document.querySelectorAll('input[name=scenario]')];
const units = ['days', 'hours', 'minutes', 'seconds'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let target, pausedAt, posterUrl;
function parts(now) {
  const left = Math.max(0, Math.ceil((target - now) / 1000));
  return [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60]
    .map(value => String(value).padStart(2, '0'));
}
function tick() {
  const now = pausedAt || Date.now();
  parts(now).forEach((value,i) => {
    const node = $(units[i]);
    if (value !== node.textContent) node.textContent = value;
  });
  $('sweep').style.transform = reduced.matches ? 'none' : 'rotate(' + Math.floor(Math.min(target, now)/1000)%60*6 + 'deg)';
  $('status').textContent = now >= target ? 'Scenario ended' : pausedAt ? 'Scenario paused' : 'Scenario clock';
}
// Fetch alternate illustrations only when requested. Leave the last scene in
// place until its replacement has decoded, even on a slow mobile connection.
const art = document.querySelector('.art');
const sceneImages = new Map([['2030', $('eclipse')]]);
const sceneDescriptions = {
  2028: 'A lone human faces a fleet of machines descending through a red storm.',
  2040: 'The machine breaks apart above a lone human as light returns to the valley.'
};
async function showScene(year) {
  if (!sceneImages.has(year)) {
    const image = new Image();
    image.alt = sceneDescriptions[year];
    image.className = 'inactive';
    image.setAttribute('aria-hidden','true');
    image.src = 'monolith-' + year + '.webp';
    art.insertBefore(image, art.querySelector('.dial'));
    sceneImages.set(year, image);
  }
  let next = sceneImages.get(year);
  try {
    await next.decode();
  } catch {
    if (year === '2030') throw new Error('Artwork unavailable');
    if (sceneImages.get(year) === next) {
      next.remove();
      sceneImages.delete(year);
    }
    next = $('eclipse');
    await next.decode();
  }
  if ($('year').textContent === year) {
    art.dataset.scene = next === $('eclipse') ? '2030' : year;
    for (const image of sceneImages.values()) {
      image.classList.toggle('inactive', image !== next);
      image.setAttribute('aria-hidden', String(image !== next));
    }
  }
  return next;
}
let currentScene;
function selectScenario(choice, update) {
  choice.checked = true;
  $('year').textContent = choice.value;
  currentScene = showScene(choice.value).catch(() => null);
  target = Date.UTC(Number(choice.value),0,1);
  if (update) {
    const url = new URL(location.href);
    url.searchParams.set('scenario', choice.value);
    history.replaceState(null, '', url);
  }
  tick();
}
const initial = new URLSearchParams(location.search).get('scenario');
selectScenario(choices.find(c => c.value === initial) || choices[1], false);
choices.forEach(c => c.onchange = () => selectScenario(c,true));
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
  if (anchor && Math.abs(document.querySelector(anchor.hash).offsetTop - document.querySelector(best.hash).offsetTop)<5) best = anchor;
  links.forEach(a => a === best ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('hashchange',highlight);
highlight();

function scenarioLink() {
  const url = new URL(location.pathname,location.origin);
  url.searchParams.set('scenario',$('year').textContent);
  return url.href;
}
async function makePoster() {
  $('link').hidden = $('preview').hidden = $('save').hidden = $('native').hidden = true;
  $('message').textContent = 'Preparing poster…';
  const year = $('year').textContent;
  const date = new Date(pausedAt || Date.now());
  const time = parts(date);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  const [image] = await Promise.all([currentScene, document.fonts.load('100px Display')]);
  if (!image) throw new Error('Artwork unavailable');
  ctx.fillStyle = '#070707';
  ctx.fillRect(0,0,1080,1920);
  ctx.drawImage(image,0,70,1080,1080);
  ctx.textAlign = 'center';
  function line(text,y,size,red=false,face='Display') {
    ctx.fillStyle = red ? '#ff4135' : '#f5f2eb';
    ctx.font = size + 'px ' + face;
    ctx.fillText(text,540,y,964);
  }
  line('THE HUMAN PROTOCOL',87,52);
  const scenario = choices.find(choice => choice.value === year).nextElementSibling.textContent;
  line('AI DOOMSDAY CLOCK    /    '+scenario.toUpperCase()+' SCENARIO',1165,36,true,'monospace');
  line('WHAT IF WE LOSE CONTROL',1305,114);
  line('OF AI BY '+year+'?',1420,114);
  line(time[0]+' DAYS  '+time.slice(1).join(':'),1595,150,true);
  line('Simulation captured '+date.toISOString().slice(0,10)+' UTC',1660,32,false,'monospace');
  line('What happens when AI builds its successor?',1752,38,false,'Arial');
  line('Automated AI research risk · Low to uncertain · Anthropic, 10 Dec 2026',1802,30,false,'Arial');
  line(location.host+location.pathname,1880,29,true,'monospace');
  const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
  if (!blob) throw Error('Export unavailable');
  const name = 'human-protocol-'+year+'-'+date.toISOString().slice(0,10)+'.png';
  if (posterUrl) URL.revokeObjectURL(posterUrl);
  posterUrl = URL.createObjectURL(blob);
  $('preview').src = $('save').href = posterUrl;
  $('preview').alt = scenario+' scenario for '+year+'. '+image.alt;
  $('save').download = name;
  $('preview').hidden = $('save').hidden = false;
  $('message').textContent = '';
  if (navigator.share) {
    const file = new File([blob],name,{type:blob.type});
    const payload = navigator.canShare?.({files:[file]}) ? {files:[file]} : {title:'AI Doomsday Clock',text:'What if we lose control of AI by '+year+'?',url:scenarioLink()};
    $('native').hidden = false;
    $('native').onclick = async () => {
      try { await navigator.share(payload); }
      catch (e) { if(e.name !== 'AbortError') $('message').textContent = 'Use Save poster or Copy link instead.'; }
    };
  }
}
$('copy').onclick = async () => {
  const url = scenarioLink();
  try {
    await navigator.clipboard.writeText(url);
    $('message').textContent = 'Scenario link copied';
  } catch {
    $('link').value = url;
    $('link').hidden = false;
    $('link').select();
    $('message').textContent = 'Copy this scenario link';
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
