(()=>{
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s));
const modes=$$('[data-mode]');
function chooseMode(id){
 for(const btn of modes){
  const on=btn.dataset.mode===id;
  btn.setAttribute('aria-pressed',String(on));$(btn.dataset.mode+'-index').hidden=!on;
 }
}
modes.forEach(btn=>btn.onclick=()=>chooseMode(btn.dataset.mode));

})();
// Native :hover paints the directory. Only the five corresponding subjects need pairing.
(()=>{
 'use strict';
 const subjects=document.getElementById('subject-index');
 if(!subjects)return;
 const links=new Map();
 for(const link of document.querySelectorAll('#tree-research a'))links.set(link.getAttribute('href'),link);
 let active=null,owner=null;
 function clear(){
  if(!active)return;
  active[0].classList.remove('is-hot');active[1].classList.remove('is-hot');
  owner=active=null;
 }
 for(const leaf of document.querySelectorAll('#subject-index a.leaf')){
  const link=links.get(leaf.getAttribute('href'));
  if(!link)continue;
  const pair=[leaf,link];
  for(const item of pair){
   function show(){
    if(subjects.hidden||document.body.dataset.current!=='home')return;
    if(active!==pair){
     clear();active=pair;
     leaf.classList.add('is-hot');link.classList.add('is-hot');
    }
    owner=item;
   }
   function leave(){if(owner===item)clear()}
   item.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')clear();else show()});
   item.addEventListener('pointerleave',leave);
   item.addEventListener('pointercancel',leave);
   item.addEventListener('focus',()=>{if(item.matches(':focus-visible'))show()});
   item.addEventListener('blur',leave);
   item.addEventListener('click',clear);
  }
 }
 document.addEventListener('pointerdown',e=>{if(active&&e.pointerType==='touch')clear()},{passive:true});
 document.addEventListener('visibilitychange',clear);
 window.addEventListener('blur',clear);
 window.addEventListener('pagehide',clear);
 for(const control of document.querySelectorAll('[data-mode],#fold-all,[aria-controls="tree-research"],#index-close,#veil'))control.addEventListener('click',clear);
})();
// One stroke, z = x + iy. Both coordinates can double back, unlike a single radius r(angle).
(() => {
  'use strict';

  // Sample the straight lines and cubic curves of the small inline drawing.
  function outline(d) {
    const tokens = d.trim().split(/\s+/);
    const points = [];
    let j = 0;
    while (j < tokens.length) {
      const command = tokens[j++];
      const x = Number(command.slice(1)), y = Number(tokens[j++]);
      if (command[0] !== 'C') {
        points.push([x,y]);
        continue;
      }
      const [ax,ay] = points.at(-1);
      const cx = +tokens[j++], cy = +tokens[j++], dx = +tokens[j++], dy = +tokens[j++];
      for (let i=1; i<=18; i++) {
        const t = i/18, u = 1-t;
        points.push([u**3*ax + 3*u*u*t*x + 3*u*t*t*cx + t**3*dx,
                     u**3*ay + 3*u*u*t*y + 3*u*t*t*cy + t**3*dy]);
      }
    }
    return points;
  }

  // Even spacing along the stroke makes drawing speed irrelevant.
  function resample(path, N) {
    const length = [0];
    for (let i=1; i<path.length; i++) {
      const [x,y] = path[i], [a,b] = path[i-1];
      length.push(length[i-1] + Math.hypot(x-a,y-b));
    }
    let j=1;
    return Array.from({length:N}, (_,i) => {
      const s = length.at(-1)*i/N;
      while (s>length[j]) j++;
      const t = (s-length[j-1])/(length[j]-length[j-1] || 1);
      const [x,y]=path[j-1], [a,b]=path[j];
      return [x+t*(a-x), y+t*(b-y)];
    });
  }

  // Split z = x + iy into its even and odd samples until one sample remains.
  // Each combination adds a rotated copy of the odd half to the even half.
  function fft(x, y, direction) {
    const N=x.length;
    const cos = Float64Array.from(x,(_,i)=>Math.cos(2*Math.PI*i/N));
    const sin = Float64Array.from(x,(_,i)=>direction*Math.sin(2*Math.PI*i/N));
    const a = new Float64Array(N), b = new Float64Array(N);
    function split(start, stride, offset, size) {
      if(size===1) { a[offset]=x[start]; b[offset]=y[start]; return; }
      const half=size/2;
      split(start,        2*stride, offset,      half);
      split(start+stride, 2*stride, offset+half, half);
      for(let j=0;j<half;j++) {
        const u=offset+j, v=u+half, h=j*stride;
        const re=a[v]*cos[h]-b[v]*sin[h];
        const im=a[v]*sin[h]+b[v]*cos[h];
        a[v]=a[u]-re; b[v]=b[u]-im;
        a[u]+=re; b[u]+=im;
      }
    }
    split(0,1,0,N);
    return [a,b];
  }

  // A complex contour generally has different coefficients at +k and -k.
  // Keep the original smoothing fixed while revealing the pairs, in order.
  function spectrum(path,N=1024,limit=320) {
    const first=path[0], last=path.at(-1);
    const open=Math.hypot(first[0]-last[0],first[1]-last[1])>5;
    const loop=open ? path.concat(path.slice(0,-1).reverse()) : path.concat([first]);
    const samples=resample(loop,N);
    const [re,im]=fft(samples.map(p=>p[0]),samples.map(p=>p[1]),-1);
    const K=limit-1; // the cosine window reaches zero at limit
    const magnitude = new Float64Array(K+1);
    for(let j=0;j<N;j++){
      const k=Math.min(j,N-j);
      const s=Math.min(1,Math.max(0,2*k/limit-1));
      const w=(1+Math.cos(Math.PI*s))/(2*N);
      re[j]*=w; im[j]*=w;
      if(k<=K)magnitude[k]=Math.hypot(magnitude[k],re[j],im[j]);
    }
    return {N,K,open,re,im,magnitude};
  }

  // The spatial basis repeats every N samples. Cache a single circle.
  function synthesizer({N,K,open,re,im}) {
    const n=open ? N/2+1 : N;
    const cos=Float64Array.from({length:N},(_,j)=>Math.cos(2*Math.PI*j/N));
    const sin=Float64Array.from({length:N},(_,j)=>Math.sin(2*Math.PI*j/N));
    const sx=new Float64Array(n).fill(re[0]), sy=new Float64Array(n).fill(im[0]);
    const x=new Float64Array(n), y=new Float64Array(n);
    let complete=0;
    // c[k] exp(i k t) + c[-k] exp(-i k t), split into real and imaginary parts.
    function add(k,weight,dx,dy) {
      const a=(re[k]+re[N-k])*weight, b=(im[N-k]-im[k])*weight;
      const c=(im[k]+im[N-k])*weight, d=(re[k]-re[N-k])*weight;
      for(let j=0;j<n;j++) {
        const q=(j*k)&(N-1);
        dx[j]+=a*cos[q]+b*sin[q];
        dy[j]+=c*cos[q]+d*sin[q];
      }
    }
    // The slider lands on exact partial sums. During playback only the incoming
    // pair is faded in. The saved sum always holds an integer number of pairs.
    return function evaluate(cutoff) {
      cutoff=Math.max(0,Math.min(K,cutoff));
      const floor=Math.floor(cutoff);
      if(complete-floor>floor) {sx.fill(re[0]);sy.fill(im[0]);complete=0;}
      while(complete<floor) add(++complete,1,sx,sy);
      while(complete>floor) add(complete--,-1,sx,sy);
      x.set(sx);y.set(sy);
      if(cutoff>floor)add(floor+1,cutoff-floor,x,y);
      return {x,y,open};
    };
  }

  // Give each low frequency its own bar. Farther right, group adjoining
  // frequencies and display the strongest paired amplitude in each bin.
  function bands(model) {
    const out=[];
    for(let lo=1;lo<=model.K;){
      const width=lo<=20 ? 1 : lo<=40 ? 2 : lo<=64 ? 4 : lo<=96 ? 8 : lo<=160 ? 16 : 32;
      const hi=Math.min(model.K,lo+width-1);
      let peak=0;
      for(let k=lo;k<=hi;k++)peak=Math.max(peak,model.magnitude[k]);
      out.push({lo,hi,peak});
      lo=hi+1;
    }
    return out;
  }

  // Schedule by visible changes to the silhouette, rather than time per bin.
  function stage(t,K) {
    const stops=K<100 ? [[0,1],[.23,5],[.48,14],[.72,29],[.91,56],[1,K]]
      : [[0,1],[.17,4],[.34,11],[.54,23],[.69,36],[.81,60],[.93,100],[1,K]];
    for(let i=1;i<stops.length;i++) {
      const [b,end]=stops[i], [a,start]=stops[i-1];
      if(t<=b)return start+(end-start)*(t-a)/(b-a);
    }
    return K;
  }
  function ink(ctx,points) {
    const {x,y,open}=points;
    ctx.clearRect(0,0,420,160);
    ctx.strokeStyle='#103f33';ctx.lineWidth=2.75;
    ctx.lineJoin=ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x[0],y[0]);
    for(let i=1;i<x.length;i++)ctx.lineTo(x[i],y[i]);
    if(!open)ctx.closePath();
    ctx.stroke();
  }
  function bars(ctx,groups,cutoff) {
    // The spectrum is at most 50 columns. Log height keeps fine details visible.
    const W=ctx.canvas.width,H=ctx.canvas.height, pitch=W/groups.length;
    const max=Math.max(.000001,...groups.map(g=>g.peak));
    ctx.clearRect(0,0,W,H);
    for(let i=0;i<groups.length;i++) {
      const {lo,hi,peak}=groups[i];
      const a=Math.round((i+.14)*pitch),b=Math.round((i+.86)*pitch);
      const height=Math.max(2,Math.round((H-5)*Math.log1p(1200*peak/max)/Math.log1p(1200)));
      ctx.fillStyle=hi<cutoff?'#326555':lo<=cutoff?'#b77908':'#c8d1c6';
      ctx.fillRect(a,H-height,b-a,height);
    }
    const k=groups.findIndex(g=>g.hi>=cutoff);
    const span=groups[k];
    const pos=k+(cutoff-span.lo+.5)/(span.hi-span.lo+1);
    ctx.fillStyle='#b77908';
    ctx.fillRect(Math.min(W-4,Math.max(0,Math.round(pos*pitch)-2)),0,4,H);
  }
  if(typeof module!=='undefined' && module.exports) {
    module.exports={outline,resample,fft,spectrum,synthesizer,bands,stage,ink,bars};return;
  }
  const el=id=>document.getElementById(id);
  const box=el('ribbon'),pad=el('curve-pad'),strip=el('freq-spectrum');
  if(!box||!pad||!strip)return;
  const ctx=pad.getContext('2d'),meter=strip.getContext('2d');
  if(!ctx||!meter)return;
  ctx.setTransform(pad.width/420,0,0,pad.height/160,0,0);
  const replay=el('curve-replay'),reset=el('curve-reset');
  const scale=el('freq-scale'),readout=el('freq-count');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const car=spectrum(outline(box.querySelector('#curve-car path').getAttribute('d')));
  let current,solve,groups,drag=null,frame=0,cut=1,started=false,visible=!('IntersectionObserver' in window);
  let shown=0,playhead=0;
  function load(model){
    current=model;solve=synthesizer(model);groups=bands(model);shown=0;
    scale.setAttribute('aria-valuemax',model.K);
    reset.hidden=model===car;
    pad.setAttribute('aria-label',(model===car?'Fastback':'Your drawing')+' reconstructed from Fourier modes. Drag here to sketch.');
  }
  function paint(k) {
    cut=Math.max(1,Math.min(current.K,k));
    ink(ctx,solve(cut));
    const n=Math.ceil(cut);
    if(n!==shown){
      bars(meter,groups,n);shown=n;
      readout.textContent=String(n);
      scale.setAttribute('aria-valuenow',n);
      scale.setAttribute('aria-valuetext','Fourier modes from minus '+n+' to plus '+n);
    }
  }
  function label(s){replay.textContent=s;replay.setAttribute('aria-label',s+' Fourier reconstruction');}
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
  }
  function settle(){
    stop();playhead=1;paint(current.K);label('Replay');
  }
  function seek(k){
    stop();paint(Math.round(k));
    // Invert the time schedule so Play continues at the chosen frequency.
    let lo=0,hi=1;
    for(let j=0;j<24;j++){
      const t=(lo+hi)/2;
      if(stage(t,current.K)<shown)lo=t;else hi=t;
    }
    playhead=shown===current.K ? 1 : lo;
    label(playhead<1?'Play':'Replay');
  }
  function play(resume=false){
    stop();started=true;
    if(!resume) {playhead=0;paint(1);}
    label('Pause');
    let start;
    const duration=current===car?4900:3850;
    function advance(now){
      if(start===undefined)start=now-playhead*duration;
      playhead=Math.min(1,(now-start)/duration);
      if(playhead>=1){settle();return;}
      paint(stage(playhead,current.K));
      frame=requestAnimationFrame(advance);
    }
    frame=requestAnimationFrame(advance);
  }
  replay.onclick=()=>{
    if(frame)seek(Math.ceil(cut));
    else play(playhead<1);
  };
  function replace(model){
    stop();load(model);started=true;
    if(reduced.matches)settle();else play();
  }
  reset.onclick=()=>{replace(car);replay.focus({preventScroll:true});};
  let scrub=null;
  function pick(e) {
    const {left,width}=scrub.bounds;
    const t=Math.max(0,Math.min(.999999,(e.clientX-left)/width))*groups.length;
    const i=Math.floor(t),g=groups[i];
    seek(g.lo+Math.floor((t-i)*(g.hi-g.lo+1)));
  }
  scale.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    scale.setPointerCapture(e.pointerId);
    scrub={id:e.pointerId,bounds:scale.getBoundingClientRect()};
    pick(e);
  };
  scale.onpointermove=e=>{if(scrub?.id===e.pointerId)pick(e);};
  scale.onpointerup=scale.onpointercancel=scale.onlostpointercapture=e=>{if(scrub?.id===e.pointerId)scrub=null;};
  scale.onkeydown=e=>{
    const keys={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10};
    if(e.key==='Home')seek(1);
    else if(e.key==='End')seek(current.K);
    else if(Object.hasOwn(keys,e.key))seek(shown+keys[e.key]);
    else return;
    e.preventDefault();
  };
  function point(e,b){
    const x=420*(e.clientX-b.left)/b.width,y=160*(e.clientY-b.top)/b.height;
    return [Math.min(416,Math.max(4,x)),Math.min(156,Math.max(4,y))];
  }
  pad.onpointerdown=e=>{
    if(drag||scrub||e.button!==0||!e.isPrimary)return;
    stop();pad.setPointerCapture(e.pointerId);
    const bounds=pad.getBoundingClientRect();
    drag={id:e.pointerId,bounds,path:[point(e,bounds)]};
  };
  pad.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const next=point(e,drag.bounds),prev=drag.path.at(-1);
    if(drag.path.length===1 && Math.hypot((next[0]-prev[0])*drag.bounds.width/420,(next[1]-prev[1])*drag.bounds.height/160)<4)return;
    if(Math.hypot(next[0]-prev[0],next[1]-prev[1])<.65)return;
    if(drag.path.length===1)ctx.clearRect(0,0,420,160);
    ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...next);
    ctx.lineWidth=2.75;ctx.strokeStyle='#103f33';ctx.stroke();
    drag.path.push(next);
  };
  pad.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    pad.onpointermove(e);
    const path=drag.path;drag=null;
    if(path.length>1)replace(spectrum(path,512,96));else if(reduced.matches)seek(shown);else play();
  };
  pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId){drag=null;seek(shown);}
  };
  function sync(){
    if(document.hidden||!visible||document.body.dataset.current!=='home'){
      if(frame||drag){drag=null;settle();}
      scrub=null;
    } else if(!started){
      started=true;
      if(reduced.matches)settle();else play();
    }
  }
  load(car);
  if(reduced.matches)settle();else{paint(1);label('Replay');}
  reduced.addEventListener('change',settle);
  document.addEventListener('visibilitychange',sync);
  if(!visible)new IntersectionObserver(list=>{
    visible=list[0].isIntersecting;sync();
  }).observe(box);
  box.classList.add('curve-ready');
  sync();
})();
