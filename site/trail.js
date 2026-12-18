'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const pieces = [...document.querySelectorAll('[data-piece]')];
  const story = [
    ['Who', 'Clock', 'The tower has an eye. Look along the red seam above the last human.', 'clock'],
    ['wrote', 'Threats', 'Open the threat that counts faces. Look below its source.', 'surveillance'],
    ['the', 'Timeline', 'Among the breakthroughs, rewind to the year a machine beat a chess champion.', 'rewind'],
    ['first', 'Signals', 'The chess match is still on the air. Tune to the last two digits of the year.', 'receiver'],
    ['question?', 'Theories', 'Look the unseen CEO in the eyes.', 'theories']
  ];
  const key = 'human-protocol.unseen-ceo.v1';
  const found = new Set();
  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(saved)) return;
      found.clear();
      for (const id of saved) {
        if (Number.isInteger(id) && story[id]) found.add(id);
      }
    } catch { /* Private browsing can disable storage. */ }
  }
  restore();
  const dialog = byId('transmission');
  const tracker = byId('fragments');
  const frequency = byId('frequency');
  const dial = byId('event-dial');
  const milestones = byId('milestones');
  let events;

  for (const panel of document.querySelectorAll('.grid details')) {
    const reset = () => { panel.style.transform = ''; };
    panel.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reduced.matches || document.body.classList.contains('paused')) return;
      const box = panel.getBoundingClientRect();
      const x = (event.clientX-box.left)/box.width, y = (event.clientY-box.top)/box.height;
      panel.style.setProperty('--px', x*100+'%');
      panel.style.setProperty('--py', y*100+'%');
      panel.style.transform = 'perspective(800px) rotateX('+(0.5-y)*6+'deg) rotateY('+(x-.5)*8+'deg)';
    });
    panel.addEventListener('pointerleave',reset);
    reduced.addEventListener('change',reset);
    byId('pause').addEventListener('click',reset);
  }

  function tune() {
    const value = frequency.valueAsNumber;
    const distance = Math.abs(97 - value);
    const status = distance === 0 ? 'Signal locked' : distance < 4 ? 'Almost clear' :
      distance < 16 ? 'Voice detected' : distance < 36 ? 'Faint voice' : 'Static';
    byId('channel').value = 'CH ' + String(value).padStart(2,'0');
    byId('reception').textContent = status;
    byId('down').disabled = value === Number(frequency.min);
    byId('up').disabled = value === Number(frequency.max);
    frequency.setAttribute('aria-valuetext', 'Channel ' + value + ', ' + status);
    pieces[3].hidden = distance !== 0;
    byId('receiver').classList.toggle('locked',distance === 0);
    byId('wave').dispatchEvent(new CustomEvent('adjust',{detail:{value, strength:Math.exp(-distance/12)}}));
  }
  frequency.addEventListener('input',tune);
  byId('down').onclick = () => { frequency.stepDown(); tune(); };
  byId('up').onclick = () => { frequency.stepUp(); tune(); };

  function selectEvent() {
    const index = dial.valueAsNumber;
    const entry = events[index];
    const date = entry.querySelector('time');
    const title = entry.querySelector('a').textContent;
    byId('event-date').value = date.textContent.split(' · ')[0];
    dial.setAttribute('aria-valuetext', byId('event-date').value + ', ' + title);
    byId('jump').textContent = title + ' ↓';
    pieces[2].hidden = date.dateTime !== '1997-05';
    byId('tunnel').dispatchEvent(new CustomEvent('adjust',{detail:{value:index, count:events.length}}));
  }
  function refreshEvents() {
    events = [...milestones.children].filter(entry=>!entry.hidden);
    dial.max = events.length - 1;
    dial.value = 0;
    selectEvent();
  }
  milestones.addEventListener('milestoneschange',refreshEvents);
  dial.addEventListener('input',selectEvent);
  byId('jump').onclick = () => {
    const entry = events[dial.valueAsNumber];
    entry.querySelector('a').focus({preventScroll:true});
    entry.scrollIntoView({block:'center'});
  };
  // The graphics bundle registers its listeners after the page controls.
  document.addEventListener('DOMContentLoaded',()=>{ refreshEvents(); tune(); });

  function progress() {
    const complete = found.size === story.length;
    const status = found.size + '/' + story.length;
    tracker.textContent = (complete ? 'Transmission unlocked' : 'Hidden fragments') + ' · ' + status;
    byId('count').textContent = 'Fragments recovered · ' + status;
    byId('transmission-title').textContent = complete ? 'Signal decoded' : 'Hidden transmission';
    byId('pieces').replaceChildren();
    story.forEach(([word],id) => {
      pieces[id].classList.toggle('found',found.has(id));
      const slot = document.createElement('span');
      slot.textContent = found.has(id) ? word : '•••';
      if (found.has(id)) slot.className = 'read';
      else slot.setAttribute('aria-label','Missing word');
      byId('pieces').append(slot);
    });
    byId('reveal').hidden = !complete;
    byId('trail-hint').hidden = complete;
    if (!complete) {
      const next = story.findIndex((_,id)=>!found.has(id));
      byId('hint').textContent = story[next][2];
      byId('seek').textContent = 'Go to ' + story[next][1] + ' →';
      byId('seek').onclick = () => {
        dialog.close();
        if (next === 2 && !byId('breakthroughs').querySelector('input').checked) {
          const filter = byId('breakthroughs').querySelector('input');
          filter.checked = true;
          filter.dispatchEvent(new Event('change'));
        }
        if (next === 4) byId('theories').querySelector('details').open = true;
        const destination = byId(story[next][3]);
        const control = [pieces[0],byId('surveillance').querySelector('summary'),dial,frequency,pieces[4]][next];
        control.focus({preventScroll:true});
        destination.scrollIntoView({block:'center'});
      };
    }
    byId('iris').dispatchEvent(new CustomEvent('adjust',{detail:{value:found.size}}));
  }
  let memoryOnly = false;
  function save() {
    try { localStorage.setItem(key,JSON.stringify([...found])); } catch { memoryOnly = true; }
  }
  window.addEventListener('storage',event=>{
    if (!memoryOnly && event.key === key) {
      restore();
      progress();
    }
  });
  function openTrail() {
    progress();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  pieces.forEach(button => {
    button.setAttribute('aria-haspopup','dialog');
    button.onclick = () => {
      if (!memoryOnly) restore();
      found.add(Number(button.dataset.piece));
      save();
      openTrail();
    };
  });
  byId('replay').onclick = () => {
    found.clear();
    save();
    progress();
    byId('seek').focus();
  };
  tracker.onclick = openTrail;
  progress();
})();
