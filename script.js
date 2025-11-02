// Improved interactive script with mobile optimizations
const accent = '#8B5CF6';
const canvas = document.getElementById('shardsCanvas');
const ctx = canvas.getContext('2d');
let W = canvas.width = innerWidth;
let H = canvas.height = innerHeight;
const logoText = "ДАНА СЕВЕР";

function isMobile(){
  return /Mobi|Android|iPhone|iPad|iPod/.test(navigator.userAgent) || window.innerWidth < 700;
}

let shardCount = isMobile() ? 140 : 420; // reduce for mobile
let shards = [];

function resize(){
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
  generateTargets();
}
addEventListener('resize', resize);

// offscreen measure
const measureCanvas = document.createElement('canvas');
const mctx = measureCanvas.getContext('2d');

function generateTargets(){
  const size = Math.min(W*0.18, 220);
  measureCanvas.width = Math.floor(W);
  measureCanvas.height = Math.floor(H*0.6);
  mctx.clearRect(0,0,measureCanvas.width,measureCanvas.height);
  mctx.fillStyle = 'white';
  const fontSize = Math.floor(size);
  mctx.font = `${fontSize}px serif`;
  mctx.textAlign = 'center';
  mctx.textBaseline = 'middle';
  const x = measureCanvas.width/2;
  const y = measureCanvas.height/2;
  mctx.fillText(logoText, x, y);

  const img = mctx.getImageData(0,0,measureCanvas.width,measureCanvas.height).data;
  const positions = [];
  for(let py=0; py<measureCanvas.height; py+=6){
    for(let px=0; px<measureCanvas.width; px+=6){
      const idx = (py*measureCanvas.width + px)*4;
      if(img[idx+3] > 128){
        positions.push({x:px, y:py + (H*0.06)});
      }
    }
  }
  shards = [];
  for(let i=0;i<shardCount;i++){
    const target = positions[i % positions.length] || {x:W/2, y:H/2};
    shards.push({
      x: Math.random()*W,
      y: Math.random()*H,
      z: (Math.random()-0.5)*200,
      angle: Math.random()*Math.PI*2,
      w: 3 + Math.random()*16,
      h: 3 + Math.random()*8,
      tx: target.x,
      ty: target.y,
      tz: 0,
      color: `rgba(139,92,246,${0.06 + Math.random()*0.7})`
    });
  }
}

let assembling = true;
let assembleStart = performance.now();
function animate(now){
  ctx.clearRect(0,0,W,H);
  // subtle background gradient
  const g = ctx.createLinearGradient(0,0,W,H);
  g.addColorStop(0,'rgba(139,92,246,0.02)');
  g.addColorStop(1,'rgba(110,50,240,0.02)');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  const t = (now - assembleStart)/1000;
  let assembleProgress = Math.min(1, t/2.2);
  for(let i=0;i<shards.length;i++){
    const s = shards[i];
    if(assembling){
      s.x += (s.tx - s.x) * (0.06 + i/shards.length*0.02);
      s.y += (s.ty - s.y) * (0.06 + i/shards.length*0.02);
      s.z += (s.tz - s.z) * 0.06;
      s.angle += 0.02;
      const alpha = 0.12 + assembleProgress*0.88;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.w/2, -s.h/2, s.w, s.h);
      ctx.restore();
    } else {
      // float slower on mobile
      const speedFactor = isMobile() ? 0.4 : 1;
      s.x += Math.sin((now/1000)+i)*0.12*speedFactor;
      s.y += Math.sin((now/1200)+i)*0.09*speedFactor;
      s.angle += 0.004*speedFactor;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.w/2, -s.h/2, s.w, s.h);
      ctx.restore();
    }
  }
  if(assembling && assembleProgress >= 1){
    setTimeout(()=>{assembling = false}, isMobile() ? 350 : 700);
  }
  requestAnimationFrame(animate);
}

generateTargets();
requestAnimationFrame(animate);

// DOM abstracts: create fewer on mobile
const abstracts = document.getElementById('floating-abstracts');
const absCount = isMobile() ? 4 : 8;
for(let i=0;i<absCount;i++){
  const el = document.createElement('div');
  el.className = 'abs floaty';
  el.style.width = (60 + Math.random()*120) + 'px';
  el.style.height = (40 + Math.random()*100) + 'px';
  el.style.left = (6 + Math.random()*84) + '%';
  el.style.top = (6 + Math.random()*84) + '%';
  el.style.transform = `translateZ(${Math.random()*-400}px) rotateY(${Math.random()*30}deg) rotateX(${Math.random()*30}deg)`;
  abstracts.appendChild(el);
}

// parallax on mouse move / touch
document.addEventListener('mousemove', e=>{
  const cx = innerWidth/2;
  const cy = innerHeight/2;
  const dx = (e.clientX - cx)/cx;
  const dy = (e.clientY - cy)/cy;
  const hero = document.querySelector('.hero');
  hero.style.transform = `perspective(900px) rotateY(${dx*4}deg) rotateX(${dy*-3}deg)`;
  document.querySelectorAll('.abstracts .abs').forEach((el, idx)=>{
    const depth = (idx%5)/5 + 0.08;
    const tx = dx * 18 * depth;
    const ty = dy * 12 * depth;
    el.style.transform = `translate3d(${tx}px, ${ty}px, ${-50 - depth*400}px) rotateY(${dx*8*depth}deg) rotateX(${dy*6*depth}deg)`;
  });
});

// touch handling
document.addEventListener('touchmove', (ev)=>{
  const t = ev.touches[0];
  if(t) document.dispatchEvent(new MouseEvent('mousemove', {clientX:t.clientX, clientY:t.clientY}));
}, {passive:true});

// scroll flip effect (lighter)
let lastScroll = 0;
document.addEventListener('scroll', ()=>{
  const s = window.scrollY;
  const delta = s - lastScroll;
  lastScroll = s;
  document.querySelectorAll('.card').forEach((card, idx)=>{
    const rot = Math.min(18, (s/50 + idx*2) % 360);
    card.style.transform = `rotateX(${rot}deg)`;
    if(Math.abs(delta) > 30){
      card.style.transition = 'transform 0.5s cubic-bezier(.2,.9,.3,1)';
    } else {
      card.style.transition = 'transform 0.12s linear';
    }
  });
});

// subscribe form (fake)
document.getElementById('subscribeForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const email = document.getElementById('email').value;
  alert('Спасибо! ' + email + ' — вы подписаны (демо).');
});

// keyboard shortcut to flip
document.addEventListener('keydown',(e)=>{
  if(e.key === 'f'){
    document.querySelectorAll('.card').forEach((card, i)=>{
      card.style.transform = 'rotateY(180deg)';
      setTimeout(()=>{card.style.transform='rotateY(0)';},700 + i*40);
    });
  }
});
