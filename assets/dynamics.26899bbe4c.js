'use strict';
(()=>{
const id = name => document.getElementById(name);
const ink = '#113e33', leaf = '#30745a', gold = '#a16000', grid = '#ccd6cd', gray = '#53685f';
const mean = a => a.reduce((s,x)=>s+x,0)/a.length;
const label = (x,d=2) => x.toFixed(d).replace('-','−');
const span = (from,to,n) => Array.from({length:n+1},(_,j)=>from+(to-from)*j/n);
const short = x => Math.round(10*x)/10;

// Draw at the actual column width to keep the axis type at reading size.
function line(x,y,u,v,color=ink,w=1,dash='') {
  return '<path fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+(dash||'none')+'" d="M'+short(x)+' '+short(y)+'L'+short(u)+' '+short(v)+'"/>';
}
function text(x,y,value,anchor='start',color=ink) {
  return '<text fill="'+color+'" x="'+short(x)+'" y="'+short(y)+'" text-anchor="'+anchor+'">'+value+'</text>';
}
function dot(x,y,r,fill,stroke='none'){
  return '<circle cx="'+short(x)+'" cy="'+short(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.3"/>';
}
function trace(points,color,width=2,dash=''){
  return '<path fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+(dash||'none')+'" stroke-linejoin="round" d="M'+points.map(([x,y])=>short(x)+' '+short(y)).join('L')+'"/>';
}
function row(values){
  return '<tr><th scope="row">'+values[0]+'</th>'+values.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>';
}
// Use the same data coordinates for marks, curves, and pointer input.
function axesPlot(node,h,xs,ys,ticksX,ticksY,xTitle,yTitle,left=46,right=19,top=16,foot=44){
 const w=Math.max(220,node.clientWidth||500), x0=left, x1=w-right,y0=h-foot,y1=top;
 const x=t=>x0+(t-xs[0])*(x1-x0)/(xs[1]-xs[0]);
 const y=t=>y0-(t-ys[0])*(y0-y1)/(ys[1]-ys[0]);
 const k='#191919', tick=t=>String(Math.round(1e6*t)/1e6).replace('-','−');
 let frame='<path fill="none" stroke="'+k+'" stroke-width="1" d="M'+x0+' '+y0+'H'+x1+'V'+y1+'H'+x0+'Z"/>';
 for(const t of ticksX){
   frame+=line(x(t),y0,x(t),y0-5,k,1)+line(x(t),y1,x(t),y1+5,k,1)+text(x(t),y0+16,tick(t),'middle',k);
 }
 for(const t of ticksY){
   frame+=line(x0,y(t),x0+5,y(t),k,1)+line(x1,y(t),x1-5,y(t),k,1)+text(x0-6,y(t)+4,tick(t),'end',k);
 }
 if(xTitle)frame+=text((x0+x1)/2,h-5,xTitle,'middle',k);
 if(yTitle)frame+='<g transform="translate(13 '+(y0+y1)/2+') rotate(-90)">'+text(0,0,yTitle,'middle',k)+'</g>';
 return {x,y,x0,x1,y0,y1,w,h,paint(parts,description){
   node.setAttribute('viewBox','0 0 '+w+' '+h);
   node.setAttribute('aria-label',description);
   node.innerHTML=frame+parts;
 }};
}

// Recompute only the active plot when the content column changes width.
function responsive(article,paint){
  let last=0;
  const update=()=>{
    const width=article.clientWidth;
    if(width && width!==last){last=width;paint()}
  };
  if(window.ResizeObserver)new ResizeObserver(() => requestAnimationFrame(update)).observe(article);
  else window.addEventListener('resize',update);

  update();
}

// Dimensional plant and pollinator equations, in days.
function rates([p,a],w) {
  const gainP=(.02+.05*w*a/(12+a))*p, lossP=.02*p/200+.0216;
  const gainA=(.016+.048*w*p/(12+p))*a, lossA=.016*a/150+.01696;
  return [gainP,lossP,gainA,lossA];
}
function slope(pair,w){
  const [F,G,J,K]=rates(pair,w);
  return [F-G*pair[0],J-K*pair[1]];
}
const plus=(pair,v,h)=>[pair[0]+v[0]*h,pair[1]+v[1]*h];
function next(pair,h,method,w=.141){
  if(method==='Euler')return plus(pair,slope(pair,w),h);
  if(method==='NSFD'){
    const [F,G,J,K]=rates(pair,w),phi=-Math.expm1(-.0416*h)/.0416;
    return [(pair[0]+phi*F)/(1+phi*G),(pair[1]+phi*J)/(1+phi*K)];
  }
  const a=slope(pair,w), b=slope(plus(pair,a,h/2),w);
  const c=slope(plus(pair,b,h/2),w), d=slope(plus(pair,c,h),w);
  return [0,1].map(i=>pair[i]+h*(a[i]+2*b[i]+2*c[i]+d[i])/6);
}

// The small figures have their own annotations. Their axes are in data units.
const carbon='#222b2a', red='#a14318', bluePen='#174f96', ochre='#87590b';
function paper(node,h,xs,ys,ticksX,ticksY,xTitle,yTitle,left=42,right=19,top=32,foot=44) {
  const w=Math.max(224,node.clientWidth||500);
  const x=v=>left+(v-xs[0])*(w-left-right)/(xs[1]-xs[0]);
  const y=v=>h-foot-(v-ys[0])*(h-top-foot)/(ys[1]-ys[0]);
  const x0=left,x1=w-right,y0=h-foot,y1=top;
  let strokes=line(x0,y1,x0,y0,carbon)+line(x0,y0,x1,y0,carbon);
  for(const a of ticksX)strokes+=line(x(a),y0,x(a),y0+4,carbon)+text(x(a),y0+17,a,'middle',carbon);
  for(const a of ticksY)strokes+=line(x0-4,y(a),x0,y(a),carbon)+text(x0-7,y(a)+4,a,'end',carbon);
  strokes+=text(x0-4,15,yTitle,'start',carbon)+text((x0+x1)/2,h-3,xTitle,'middle',carbon);
  return {x,y,x0,x1,y0,y1,w,h,paint(parts,description){
    node.setAttribute('viewBox','0 0 '+w+' '+h);
    node.setAttribute('aria-label',description);
    node.innerHTML=strokes+parts;
  }};
}
function triangle(x,y,color){
 return '<path d="M'+short(x-5)+' '+short(y-9)+'h10l-5 9Z" fill="'+color+'"/>';
}

// Small signed arrows show one derivative at a time. A full phase arrow uses both.
const plum='#783478', ocean='#115d98', pathInk='#b44c12';
function dart(a,b,u,v,c='#2c3837',width=1.35,tip=6,gap=0){
 const dx=u-a,dy=v-b,L=Math.hypot(dx,dy);
 if(!(L>gap+.01))return '';
 const ex=dx/L,ey=dy/L,X=u-gap*ex,Y=v-gap*ey,h=Math.min(tip,.54*(L-gap));
 const px=X-ex*h,py=Y-ey*h;
 return line(a,b,X-.65*h*ex,Y-.65*h*ey,c,width)+
 '<path d="M'+short(X)+' '+short(Y)+'L'+short(px+.48*h*ey)+' '+short(py-.48*h*ex)+'L'+short(px-.48*h*ey)+' '+short(py+.48*h*ex)+'Z" fill="'+c+'"/>';
}
function backed(x,y,t,anchor='middle',c=carbon){
 return text(x,y,t,anchor,c).replace('<text ','<text stroke="white" stroke-width="3.75" stroke-linejoin="round" paint-order="stroke" ');
}
function ruleCurve(g,plant,xs,ys){
 const w=.110;
 const f=plant?p=>12*(p/200+.08)/(2.5*w-.08-p/200):p=>150*(3*w*p/(12+p)-.06);
 const dots=span(xs[0],xs[1],480).map(p=>[p,f(p)]).filter(q=>q[1]>=ys[0]&&q[1]<=ys[1]);
 return trace(dots.map(([p,a])=>[g.x(p),g.y(a)]),plant?ocean:plum,2,plant?'':'7 4');
}

// At overlap .110 the positive nullclines solve P=F(A) and A=G(P).
const F=a=>55*a/(12+a)-16, G=p=>49.5*p/(12+p)-9;
const boxColor='#326a50';
function inBounds(g){
  const x=g.x(10), y=g.y(26);
  return '<rect x="'+short(x)+'" y="'+short(y)+'" width="'+short(g.x(24)-x)+'" height="'+short(g.y(12)-y)+'" fill="#e9f4e8" stroke="'+boxColor+'" stroke-width="1.8"/>';
}
function boxPicture(){
 const el=id('box-map'), small=el.clientWidth<342;
 const h=Math.max(297,Math.min(441,Math.round(el.clientWidth*.98)));
 const g=paper(el,h,[8,26],[10,28],small?[10,12,20,24]:[8,10,12,14,20,22,24,26],small?[12,18,22,26]:[10,12,14,18,20,22,24,26,28],'Plants','Pollinators',44,15,27,44);
 const {x,y,w}=g;
 let d=inBounds(g);
 // Extend tick marks to the four edges.
 for(const b of [12,26])d+=line(x(8),y(b),x(10),y(b),boxColor,1,'2 3');
 for(const p of [10,24])d+=line(x(p),y(10),x(p),y(12),boxColor,1,'2 3');
 d+=trace(span(10,28,160).map(a=>[x(F(a)),y(a)]),ocean,2.25);
 d+=trace(span(8,26,160).map(p=>[x(p),y(G(p))]),plum,2.25,'7 4');
 // Normal components only, each tail is on the edge whose sign it checks.
 for(const a of [13,22.5])d+=dart(x(10),y(a),x(10)+Math.min(26,(x(12)-x(10))*.88),y(a),ocean,2,8);
 for(const a of [15,20])d+=dart(x(24),y(a),x(24)-Math.min(30,(x(24)-x(21.6))*.9),y(a),ocean,2,8);
 for(const p of [15,20]){
   d+=dart(x(p),y(12),x(p),y(12)-26,plum,2,8);
   d+=dart(x(p),y(26),x(p),y(26)+26,plum,2,8);
 }
 // Read horizontally at A=18 and vertically at P=12.
 d+=line(x(8),y(18),x(12),y(18),carbon,1.1,'2 3');
 d+=line(x(12),y(10),x(12),y(18),carbon,1.1,'2 3');
 d+=line(x(12),y(18),x(F(18)),y(18),ocean,1.65,'3 3');
 d+=line(x(12),y(18),x(12),y(G(12)),plum,1.65,'3 3');
 d+=line(x(17),y(18),x(17),g.y0+4,ocean,1.2,'2 3');
 d+=line(g.x0-4,y(15.75),x(12),y(15.75),plum,1.2,'2 3');
 // Use the actual velocity, rescaling both components by the same amount.
 const [dp,da]=slope([12,18],.110), scale=190;
 d+=dart(x(12),y(18),x(12+scale*dp),y(18+scale*da),pathInk,2.35,8);
 d+=dot(x(F(18)),y(18),3.75,'#fff',ocean)+dot(x(12),y(G(12)),3.75,'#fff',plum);
 d+=dot(x(12),y(18),4.45,'#ffdb62',carbon);
 d+=backed(x(12),y(18)-11,'(12, 18)','middle');
 d+=backed(x(17),g.y0+17,'17','middle',ocean);
 d+=backed(g.x0-7,y(15.75)+4,'15.75','end',plum);
 g.paint(d,'Seasonal overlap 0.110. A green box spans 10 to 24 plants and 12 to 26 pollinators. Blue arrows point right on the left edge and left on the right edge. Purple arrows point up at the bottom and down at the top. Starting at (12,18), the plant balance is at 17 plants and the pollinator balance at 15.75 pollinators. The point initially moves down and right.');
}

function pathSample(a){
 const pts=[[5,a]],j=a===10?0:1;
 let turn;
 for(let n=0;n<8000;n++){
   const q=pts[pts.length-1],r=next(q,1,'RK4',.11);
   if(r[0]<4.5||r[0]>8.15||r[1]<6.55||r[1]>11.5)break;
   if(!turn&&slope(q,.11)[j]*slope(r,.11)[j]<=0)turn=r;
   pts.push(r);
 }
 return {pts,turn};
}
function setupReading(){if(id('ds-close')){
 const fromTen=pathSample(10), fromEleven=pathSample(11);
 function viewTurns(){
  const el=id('ds-close'),small=el.clientWidth<395, xs=[4.5,8.15],ys=[6.55,11.5];
  const g=paper(el,small?351:364,xs,ys,[5,6,7,8],[7,8,9,10,11],'Plants','Pollinators',30,16,25,44);
  const {x,y}=g,xy=([p,a])=>[x(p),y(a)];
  let d=ruleCurve(g,true,xs,ys)+ruleCurve(g,false,xs,ys);
  for(const {pts,turn} of [fromTen,fromEleven]){
    const a=pts[0][1],isTen=a===10;
    const screen=pts.filter((q,i)=>i%8===0||i===pts.length-1).map(xy);
    d+=trace(screen,'#fff',4)+trace(screen,pathInk,2.2);
    d+=dot(...screen[0],4,'#ffda66',carbon);
    d+=backed(x(5)-7,y(a)+4,a+'','end',carbon);
    for(const target of [isTen?9.17:9.94,isTen?7.18:9.38]){
     let j=screen.findIndex(([u,v],i)=>i>2&&(isTen||target>9.5?v>=y(target):u>x(6.9)&&v<y(target)));
     if(j<0)j=screen.length-2;
     const [u,v]=screen[j], [u0,v0]=screen[j-2],l=Math.hypot(u-u0,v-v0)||1;
     const dx=(u-u0)/l,dy=(v-v0)/l;
     d+=dart(u-11*dx,v-11*dy,u+6*dx,v+6*dy,pathInk,2.1,9);
    }
    const [aX,aY]=xy(turn);
    d+=dot(aX,aY,4.25,'#fff',pathInk);
    if(isTen){
      const left=x(4.56),yy=y(8.57);
      d+=dart(left+37,yy+5,aX,aY,carbon,1.2,6,6);
      d+=backed(left,yy-14,'Plants','start')+backed(left,yy,'peak','start');
    }else{
      const right=x(8.08),yy=y(7.45);
      d+=dart(right-37,yy-14,aX,aY,carbon,1.2,6,7);
      d+=backed(right,yy,'Pollinators','end')+backed(right,yy+15,'recover','end');
    }
  }
  g.paint(d,'Overlap 0.110. Starting at five plants and ten pollinators, plants peak at 5.86 on the blue curve and then decline. Starting with eleven pollinators, pollinators hit a minimum of 8.47 on the purple curve, then recover.');
 }
 responsive(id('ds-study'),()=>{boxPicture();viewTurns()});
}

}
setupReading();
// At a positive equilibrium, in scaled variables
// p=P/200 and a=A/150, solve a = 3w p/(.06+p) - .06.
// Substituting into the p-nullcline leaves a quadratic in p.
function equilibria(w){
  const B=2.5*w-.08, A=3*w-.06;
  const c2=.08+A, c1=.08*.14-B*A-.0036, c0=.08*.08*.06+B*.0036;
  const D=c1*c1-4*c2*c0;
  if(D<0)return [];
  return [-1,1].map(sign=>{
    const p=(-c1+sign*Math.sqrt(D))/(2*c2);
    return [200*p,150*(3*w*p/(.06+p)-.06)];
  }).filter(([p,a])=>p>0&&a>0);
}
// Use the negative eigenvalue at the saddle. Both branches diverge
// from it in reverse time and trace the boundary of the two basins.
function branches([p,a],w){
  const u=-.02*p/200, v=p*.05*w*12/(12+a)**2;
  const r=a*.048*w*12/(12+p)**2, s=-.016*a/150;
  const lambda=.5*(u+s-Math.sqrt((u-s)**2+4*v*r));
  const m=(lambda-u)/v;
  return [-1,1].map(side=>{
    let start=[p+side*.0001,a+side*.0001*m];
    const pts=[[p,a]];
    for(let i=0;i<2000;i++){
      const end=next(start,-6,'RK4',w);
      if(Math.max(...end)>=50){
        const j=+(end[1]>=50);
        const t=(50-start[j])/(end[j]-start[j]);
        pts.push(start.map((x,k)=>x+t*(end[k]-x)));
        break;
      }
      if(Math.hypot(end[0]-pts[pts.length-1][0],end[1]-pts[pts.length-1][1])>.15)pts.push(end);
      start=end;
    }
    return pts;
  });
}
// The plotted curves and the two reference runs come from the MATLAB PDFs.
// Put the trial in the same coordinates as MATLAB's axes.
{
 const axes=id('phase'),p=id('ds-p'),a=id('ds-a'),w=.110;
 const X=v=>83+476*v/30, Y=v=>532-476*v/30;
 const pixel=([u,v])=>[X(u),Y(v)];
 const inside=([u,v])=>Math.min(u,v)>=0&&Math.max(u,v)<=30;
 const show=z=>z===0?'0':z<.005?'<0.005':z.toFixed(2);
 function trial(u,v){
   if(!inside([u,v]))return;
   const pts=[[u,v]],marks=[];
   let z=pts[0];
   for(let j=1;j<=5000;++j){
     z=next(z,5,'RK4',w);
     if(j%10===0)pts.push(z);
     if(j%200===0)marks.push(z);
   }
   const x=X(u),y=Y(v);
   let ink=trace(pts.map(pixel),'#161616',1.95,'7 3');
   for(const q of marks)ink+=dot(...pixel(q),2.8,'white','#171717');
   ink+='<path d="M'+x+' '+(y-5)+'l5 5 -5 5 -5 -5Z" fill="#121212"/>';
   id('trial').innerHTML=ink;
   id('pair-out').textContent='Black path from ('+u+', '+v+'). On day 25,000 the model gives ('+show(z[0])+', '+show(z[1])+'), plants first.';
   id('clear-run').disabled=false;
 }
 id('try-pair').onsubmit=e=>{e.preventDefault();if(p.reportValidity()&&a.reportValidity())trial(+p.value,+a.value)};
 axes.onclick=e=>{
   const r=axes.getBoundingClientRect();
   const u=30*((e.clientX-r.left)*560/r.width+22-83)/476;
   const v=30*(532-18-(e.clientY-r.top)*619/r.height)/476;
   if(!inside([u,v]))return;
   p.value=Math.round(u*100)/100;a.value=Math.round(v*100)/100;
   trial(+p.value,+a.value);
 };
 id('clear-run').onclick=()=>{
   id('trial').innerHTML='';id('pair-out').textContent='';id('clear-run').disabled=true;
 };
 id('show-basin').onchange=e=>{
   let d='';
   if(e.target.checked){
     for(const curve of branches(equilibria(w)[0],w)){
       const pts=curve.filter(inside);
       const q=curve[pts.length],z=pts[pts.length-1];
       if(q){const j=q[0]>30?0:1; const t=(30-z[j])/(q[j]-z[j]);pts.push(z.map((v,i)=>v+t*(q[i]-v)))}
       d+=trace(pts.map(pixel),'#111',2,'2.5 4');
     }
   }
   id('divider').innerHTML=d;
 };
}
})();
