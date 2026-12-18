import {Euler} from 'three/src/math/Euler.js';
import {Matrix4} from 'three/src/math/Matrix4.js';
import {Vector3} from 'three/src/math/Vector3.js';

// Three.js handles rigid transforms and perspective. Draw the few visible
// armor panels directly to transparent canvases so WebGL isn't required.
const point = new Vector3();
const view = new Matrix4().makePerspective(-1, 1, 1, -1, 1, 3000);
function joint(parent, x, y, z, yaw = 0, pitch = 0, roll = 0) {
  const local = new Matrix4().makeRotationFromEuler(new Euler(pitch, yaw, roll, 'YXZ'));
  local.setPosition(x,y,z);
  return parent ? local.premultiply(parent) : local;
}
function rig(ctx, cx, cy, scale, distance) {
  function project(m, x, y, z) {
    point.set(x,y,z).applyMatrix4(m);
    point.z -= distance;
    point.applyMatrix4(view);
    return [cx + scale * distance * point.x, cy + scale * distance * point.y];
  }
  function path(m, vertices, color, stroke, width = 1) {
    ctx.beginPath();
    for (let i = 0; i < vertices.length; i++) {
      const [x,y] = project(m, ...vertices[i]);
      if (i === 0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    if (color) {
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = width * scale;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function glow(m,x,y,z,r) {
    const [a,b] = project(m,x,y,z);
    const haze = ctx.createRadialGradient(a,b,0,a,b,r*scale);
    haze.addColorStop(0,'#fff1cf');
    haze.addColorStop(.1,'#ff6552');
    haze.addColorStop(.31,'#ff0c00ad');
    haze.addColorStop(1,'#ff100000');
    ctx.fillStyle = haze;
    ctx.fillRect(a-r*scale,b-r*scale,2*r*scale,2*r*scale);
  }
  return {project, path, glow};
}

function drone(ctx, time, x, y, size, side, phase, aim) {
  const t = time + phase;
  x += Math.sin(t*.52)*33 + aim.x*52;
  y += Math.sin(t*1.34)*10 + Math.cos(t*.6)*8 + aim.y*32;
  const {path,project,glow} = rig(ctx,x,y,size,370);
  const body = joint(null,0,0,0,side*.34+.15*Math.sin(t*.65),.1*Math.sin(t),.083*Math.cos(t*.93));
  const lens = joint(body,0,12,18,.42*Math.sin(t*.8),-.28);
  const [a,b] = project(lens,0,0,9);
  const end = x + (side * 82 + Math.sin(t*.8)*90)*size + aim.x*110;
  const light = ctx.createLinearGradient(a,b,a,b+175*size);
  light.addColorStop(0,'#ffd1a799');
  light.addColorStop(.4,'#ff907051');
  light.addColorStop(1,'#ff664400');
  ctx.beginPath();
  ctx.moveTo(a,b);
  ctx.lineTo(end-33*size,b+175*size);
  ctx.lineTo(end+33*size,b+175*size);
  ctx.fillStyle = light;
  ctx.fill();

  for (const s of [-1,1]) {
    const wing = joint(body,s*17,-2,0,0,0,s*(.055*Math.sin(t*1.5)-.11));
    path(wing,[[0,0,4],[s*60,-6,-15],[s*77,-23,-24],[s*68,1,-8],[s*24,10,6],[0,8,8]],'#090609','#541311');
    path(wing,[[s*16,4,7],[s*28,-12,2],[s*50,-15,-4],[s*56,6,7],[s*45,13,14],[s*27,12,14]],'#100c10','#99241d');
    path(wing,[[s*18,3,8],[s*28,-12,2],[s*48,-15,-4],[s*41,-8,7]],'#57312e');
    path(wing,[[s*28,11,14],[s*43,11,14]],null,'#ff3a21',2);
    glow(wing,s*36,12,14,8);
  }
  path(body,[[-29,-8,2],[-12,-16,1],[12,-16,1],[29,-8,2],[16,10,12],[7,17,19],[-7,17,19],[-16,10,12]],'#090609','#8c241d');
  path(body,[[-28,-8,2],[-12,-16,1],[12,-16,1],[28,-8,2],[12,-6,18],[-12,-6,18]],'#362527');
  path(body,[[-15,-2,20],[0,0,24],[15,-2,20]],null,'#ff3924',2);
  glow(lens,0,0,9,14);
  glow(body,0,0,24,10);
}

function patrol(ctx,t,aim) {
  drone(ctx,t,712,205,.51,-1,2,aim);
  drone(ctx,t,795,99,.94,-1,6,aim);
  drone(ctx,t,219,143,1.06,1,0,aim);
}

function machine(ctx,t,aim) {
  // Circular sight behind the head, with stationary framing marks.
  ctx.save();
  ctx.translate(400,176);
  ctx.strokeStyle = '#fa352d66';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0,0,158,0,Math.PI*2);
  ctx.stroke();
  ctx.rotate(t*.061);
  ctx.lineWidth = 9;
  ctx.setLineDash([1.4,6.5]);
  ctx.beginPath();
  ctx.arc(0,0,166,0,Math.PI*2);
  ctx.stroke();
  ctx.restore();
  for (const s of [-1,1]) {
    ctx.strokeStyle = '#ae4439';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(400+s*327,39);
    ctx.lineTo(400+s*361,39);
    ctx.lineTo(400+s*361,71);
    ctx.moveTo(400+s*340,169);
    ctx.lineTo(400+s*278,169);
    ctx.stroke();
  }

  const {path,glow} = rig(ctx,400,147,1,720);
  const yaw = aim.x*.43 + Math.sin(t*.68)*.33*(1-aim.weight);
  const nod = -aim.y*.19 + Math.cos(t*.96)*.06;
  const base = joint(null,0,0,0,yaw*.18);
  const neck = joint(base,0,91,-8,yaw*.24);
  const head = joint(neck,0,-85,5,yaw*.58,nod,-.03*Math.sin(t*.47));
  const sides = yaw < 0 ? [-1,1] : [1,-1];
  // Reflect the left and right armor pieces in local space, before projection.
  function panel(m,s,verts,color,edge,width) {
    path(m,verts.map(([x,y,z])=>[s*x,y,z]),color,edge,width);
  }
  const metal = ctx.createLinearGradient(264,60,536,200);
  metal.addColorStop(0,'#ed3821');
  metal.addColorStop(.14,'#351818');
  metal.addColorStop(.48,'#191a1e');
  metal.addColorStop(.8,'#302224');
  metal.addColorStop(1,'#c32a22');

  path(neck,[[-52,-30,0],[52,-30,0],[65,108,0],[-65,108,0]],'#08070a');
  for (let i=0;i<7;i++) {
    const y=12+10*i;
    path(neck,[[-38,y,10],[0,y+7,37],[38,y,10]],null,'#3a2727',4);
  }
  for (const s of sides) {
    const shoulder = joint(base,0,0,0,0,0,.008*s*Math.sin(t));
    panel(shoulder,s,[[36,177,12],[122,119,-19],[177,130,-36],[225,163,2],[275,232,10],[10,232,23]],'#10090d','#6c1917',2);
    panel(shoulder,s,[[75,175,41],[174,138,4],[219,161,6],[117,186,52]],metal,'#b02e26');
    panel(shoulder,s,[[0,218,68],[0,170,74],[80,119,41],[148,147,20],[92,185,72],[41,226,81]],'#161317','#5e2927',2);
    panel(shoulder,s,[[4,165,74],[74,125,46],[116,133,31],[83,144,67],[23,175,83]],metal,'#b9352a');
    panel(shoulder,s,[[70,163,75],[99,149,65]],null,'#fa3421',3);
    panel(neck,s,[[43,-7,4],[64,19,23],[72,48,46],[35,72,53]],null,'#0a080a',16);
    panel(neck,s,[[43,-7,4],[64,19,23],[72,48,46],[35,72,53]],null,'#a9231e',2);
  }

  // Rear shell, antennae and ear assemblies pivot together.
  for (const s of sides) {
    panel(head,s,[[96,-2,-25],[118,-99,-42],[117,-12,-9],[103,42,2]],'#140b0f','#b52a1c',2);
    panel(head,s,[[85,-43,-8],[112,-28,-7],[111,31,-6],[92,57,1],[73,15,9]],'#100c0e','#b03526',2);
    for (let i=0;i<4;i++) {
      const y = -12+i*8;
      panel(head,s,[[97,y,1],[109,y-4,-3]],null,'#6e312c',3);
    }
  }
  path(head,[[-94,-31,-3],[-78,-82,-12],[-43,-110,-16],[43,-110,-16],[78,-82,-12],[94,-31,-3],[88,42,7],[44,98,32],[0,109,40],[-44,98,32],[-88,42,7]],'#09080a','#d43721',2);
  for (const s of sides) {
    panel(head,s,[[0,-109,-15],[47,-102,-9],[78,-80,-6],[91,-41,2],[67,-26,57],[0,-15,81]],metal,'#74271e');
    panel(head,s,[[41,-104,-12],[76,-81,-6],[88,-45,6],[69,-41,38],[51,-79,34]],'#46201c','#982b1b');
    panel(head,s,[[91,-41,4],[101,-5,8],[87,45,12],[61,76,38],[63,21,60],[78,-25,38]],metal,'#9e281f');
    panel(head,s,[[82,10,28],[56,36,67],[37,78,58],[49,90,39],[81,52,24]],'#251719','#8b2721');
    panel(head,s,[[15,26,79],[58,19,69],[36,57,76],[28,83,63],[12,98,57]],metal,'#462627',1.4);
    panel(head,s,[[51,30,72],[35,50,79],[30,67,72]],null,'#ae261e',2);
    panel(head,s,[[5,-8,87],[61,-22,66],[77,-25,42],[58,7,72],[18,18,84]],'#040305','#772820',1.5);
    panel(head,s,[[8,2,89],[56,-9,73],[68,-13,62],[54,-3,74],[15,7,89]],'#ff2717','#ff160a',2);
    panel(head,s,[[14,4,90],[53,-5,76]],null,'#ffe6cb',2.5);
    glow(head,s*(34+12*Math.sin(t*1.8)),0,85,38);
  }
  path(head,[[-39,-100,9],[0,-108,15],[39,-100,9],[28,-47,73],[0,-20,86],[-28,-47,73]],'#211b1f','#553134');
  path(head,[[0,-100,21],[0,-35,87]],null,'#0a080a',3);
  path(head,[[-12,18,85],[0,9,93],[12,18,85],[22,78,75],[0,95,67],[-22,78,75]],'#110f13','#482423');
  for (let i=0;i<5;i++) {
    const y=37+i*8;
    path(head,[[-11,y,88-i*3],[0,y+4,92-i*3],[11,y,88-i*3]],null,'#462020',3);
  }
  path(head,[[-16,89,65],[0,95,69],[16,89,65],[12,101,49],[-12,101,49]],'#2c1b19','#80281e');
}

// Project nested rectangular frames along the selected event's depth axis.
function tunnel(ctx,t,aim) {
  const {path,glow} = rig(ctx,400+aim.x*70,73+aim.y*20,1,380);
  const count = aim.count || 1;
  const cursor = aim.value / Math.max(1,count-1);
  const track = joint(null,0,0,0,(.5-cursor)*.13+aim.x*.05,.025*aim.y,.045*Math.sin(t*.42));
  const corners = [[-590,-140,0],[590,-140,0],[590,140,0],[-590,140,0],[-590,-140,0]];
  for (let i=-6;i<=6;i++) {
    for (const s of [-1,1]) {
      path(track,[[i*95,140*s,0],[i*95,140*s,-2950]],null,'#862c2b',1.3);
    }
  }
  for(let i=14;i>=0;i--) {
    const phase = (t*.52+cursor*4)%1;
    const depth = 190*(i+1-phase);
    const frame = joint(track,0,0,-depth);
    path(frame,corners,null,i%4===1?'#fd3b29':'#7e221e',2);
    if (i%4===1) glow(frame,590,140,0,12);
  }
  const width = 690 / Math.max(1,count-1);
  const front = joint(null,0,0,0);
  for(let i=0;i<count;i++) {
    const x = 55+i*width - 400 - aim.x*70;
    const selected = i === aim.value;
    const height = selected ? 37 : 9;
    path(front,[[x,-height,0],[x,height,0]],null,selected?'#fff4c9':'#ff6659',selected ? 5 : 2);
    if(selected) glow(front,x,0,0,35);
  }
}

// A fictional radio tuning display. Interference fades into a steady wave.
function wave(ctx,t,aim) {
  const {path,glow} = rig(ctx,400,73,1,600);
  const strength = aim.strength || 0;
  const root = joint(null,0,0,0,aim.x*.14,.21+aim.y*.16);
  for(let row=9;row>=0;row--) {
    const line = [];
    for(let i=0;i<=128;i++) {
      const x = (i-64)*7;
      const tone = Math.sin(x*.029+t*3.4+row*.17);
      const noise = Math.sin(i*1.93+t*5+row*.28)*Math.cos(i*aim.value*.003-t*2.8);
      const y = (tone*(.24+strength*.76) + noise*(1-strength)) * 47 * Math.exp(-x*x/96000);
      line.push([x,y,-row*18]);
    }
    path(root,line,null,row ? 'rgba(255,51,39,'+(.61-row*.05)+')' : strength===1?'#fff3d7':'#ff5748',row ? 1.4:3);
    if (!row) glow(root,...line[Math.floor(64+50*Math.sin(t*.85))],18);
  }
}

function iris(ctx,t,aim) {
  const {path,glow} = rig(ctx,360,125,1,520);
  const eye = joint(null,0,0,0,.25*Math.sin(t*.91)+aim.x*.4,aim.y*.3);
  const size = 20+aim.value*8+Math.sin(t*1.7)*2;
  for (let i=0;i<32;i++) {
    const blade = joint(eye,0,0,0,0,0,i*Math.PI/16 + t*.14);
    path(blade,[[size,0,15],[97,-24,0],[111,-8,-12],[size,10,15]],i%4?'#300908':'#8f1f17','#fa392e',1.1);
  }
  for(let i=0;i<5;i++) {
    const ring=joint(eye,0,0,0,Math.sin(t*.58+i)*.44,.12*Math.cos(t+i),.27*Math.sin(i+t*.35));
    const r=134+i*18;
    const orbit=[];
    for(let a=0;a<=80;a++) orbit.push([r*Math.cos(a*Math.PI/40),72*Math.sin(a*Math.PI/40),0]);
    path(ring,orbit,null,i<aim.value?'#fc392d':'#69221c',1.6);
    if(i<aim.value)glow(ring,...orbit[Math.floor((t*.17+i*.21)%1*80)],12);
  }
  glow(eye,0,0,30,size*1.3);
  path(eye,[[0,-size*.57,38],[6,0,38],[0,size*.57,38],[-6,0,38]],'#fff6d6');
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function animate(canvas, draw) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = canvas.width, height = canvas.height;
  const aim = {x:0, y:0, weight:0, value:0};
  let time = 0, frame = 0, last = 0, visible = false;
  let x = 0, y = 0, pointerTime = -10;
  const surface = draw === patrol ? document.getElementById('clock') : canvas;
  {
    const follow = event => {
      const box = surface.getBoundingClientRect();
      if (!box.width || !box.height) return;
      x = 2*(event.clientX-box.left)/box.width - 1;
      y = 2*(event.clientY-box.top)/box.height - 1;
      pointerTime = time;
    };
    surface.addEventListener('pointermove',follow,{passive:true});
    surface.addEventListener('pointerdown',follow,{passive:true});
    surface.addEventListener('pointerleave',event=>{ if(event.pointerType==='mouse') pointerTime = -10; });
  }
  function paint() {
    ctx.clearRect(0,0,width,height);
    draw(ctx,time,aim);
  }
  canvas.addEventListener('adjust',event=>{
    Object.assign(aim,event.detail);
    paint();
  });
  function update(now) {
    frame = requestAnimationFrame(update);
    if (now - last < 39) return;
    time += Math.min(now-last,100)/1000;
    last = now;
    const tracking = time-pointerTime < 2 ? 1 : 0;
    aim.x += (x*tracking-aim.x)*.14;
    aim.y += (y*tracking-aim.y)*.14;
    aim.weight += (tracking-aim.weight)*.14;
    paint();
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    paint();
    if (reduced.matches || document.body.classList.contains('paused')) return;
    last = performance.now();
    frame = requestAnimationFrame(update);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  new MutationObserver(sync).observe(document.body, {attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  paint();
}
animate(document.getElementById('patrol'),patrol);
animate(document.getElementById('machine'),machine);
animate(document.getElementById('wave'),wave);
animate(document.getElementById('tunnel'),tunnel);
animate(document.getElementById('iris'),iris);
