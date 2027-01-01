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
// Reproduce the smoothed, normalized daily means from FIG1_overlap_thesis.m.
const [floralCurve,beeCurve]=[[0.933745862,0.934226106,0.934701229,0.935169345,0.935628407,0.936076201,0.936510331,0.936928213,0.937327062,0.937703883,0.93805546,0.938378351,0.938668873,0.938923097,0.939136842,0.939305669,0.939424878,0.939489508,0.939494343,0.939433918,0.939302534,0.939094281,0.938803063,0.938422645,0.937946702,0.937368887,0.936682917,0.935882684,0.934962381,0.933916672,0.932740881,0.931431232,0.929985129,0.928401489,0.926681129,0.924827221,0.922845813,0.920746414,0.918542661,0.916253046,0.913901694,0.911519183,0.909143351,0.906820064,0.904603838,0.902558251,0.900755985,0.89927836,0.898214179,0.897657692,0.897705518,0.898452402,0.899985803,0.902379442,0.905686155,0.909930593,0.915102548,0.921151741,0.927984963,0.935466235,0.9434203,0.951639335,0.959892245,0.967935567,0.975524801,0.982425037,0.988419985,0.993318902,0.996961278,0.999219512,1.0,0.999243146,0.996922798,0.993045464,0.9876495,0.980804321,0.972609461,0.963193265,0.952710863,0.941341145,0.929282481,0.916747116,0.90395432,0.891122618,0.878461574,0.866163754,0.854397518,0.843301244,0.832979421,0.823500866,0.814899083,0.807174568,0.800298742,0.794219075,0.788864977,0.784154041,0.779998303,0.776310239,0.773008299,0.770021816,0.767295167,0.764791063,0.76249288,0.76040594,0.758557699,0.756996842,0.75579136,0.755025752,0.754797551,0.755213429,0.75638511,0.758425291,0.76144368,0.765543157,0.77081595,0.77733964,0.785172769,0.794349835,0.804875579,0.81671863,0.829804846,0.844010961,0.859159492,0.875016069,0.89129044,0.90764229,0.923692482,0.939039667,0.9532812,0.966036428,0.976969711,0.98581039,0.992367251,0.996535936,0.998298902,0.997718644,0.99492578,0.990104009,0.983473979,0.97527778,0.965765272,0.955182934,0.943765447,0.931729893,0.919272235,0.906565638,0.893760204,0.880983699,0.868342932,0.855925528,0.843801876,0.832027128,0.820643141,0.8096803,0.799159206,0.789092196,0.7794847,0.770336444,0.761642502,0.753394205,0.745579935,0.738185801,0.731196215,0.724594381,0.718362711,0.71248316,0.706937516,0.70170763,0.696775602,0.692123931,0.687735628,0.683594305,0.679684242,0.675990423,0.672498569,0.669195152,0.666067391,0.663103251,0.660291426,0.657621321,0.655083025,0.652667287,0.650365486,0.648169597,0.646072166,0.644066271,0.642145499,0.640303905,0.638535993,0.636836677,0.635201259,0.633625403,0.632105104,0.630636671,0.629216698,0.627842048,0.62650983,0.62521738,0.623962244,0.622742166,0.621555065],[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1e-09,1e-09,1e-09,2e-09,3e-09,4e-09,6e-09,9e-09,1.4e-08,2e-08,2.9e-08,4.2e-08,6.1e-08,8.9e-08,1.29e-07,1.86e-07,2.69e-07,3.88e-07,5.59e-07,8.02e-07,1.149e-06,1.642e-06,2.34e-06,3.324e-06,4.708e-06,6.645e-06,9.343e-06,1.3081e-05,1.8233e-05,2.5289e-05,3.4894e-05,4.7878e-05,6.5307e-05,8.8533e-05,0.000119255,0.000159588,0.000212144,0.00028013,0.000367454,0.000478861,0.000620077,0.000797991,0.001020856,0.001298512,0.001642642,0.002067041,0.002587895,0.003224072,0.003997392,0.004932885,0.00605901,0.007407825,0.009015111,0.010920458,0.01316731,0.015803038,0.018879054,0.022451066,0.026579505,0.031330217,0.036775441,0.042995083,0.050078244,0.058124905,0.067247585,0.077572787,0.089241936,0.102411528,0.117252178,0.133946245,0.15268377,0.173656488,0.197049792,0.22303264,0.251745598,0.283287418,0.317700812,0.354958335,0.394949502,0.437470385,0.482216908,0.528782844,0.576663155,0.625262742,0.673910129,0.721874993,0.768388118,0.812662165,0.853911792,0.891372039,0.924314473,0.952061179,0.97399728,0.989583059,0.998366882,1.0,0.994253756,0.981038983,0.960426289,0.932664837,0.898196243,0.857659644,0.811884231,0.761866589,0.708732259,0.653683551,0.597938244,0.542665829,0.488928604,0.437634196,0.389504021,0.345059437,0.304624658,0.268343332,0.236204547,0.208073808,0.183725028,0.162870569,0.145187393,0.130338405,0.117988825,0.107817909,0.099526698,0.092842515,0.087520981,0.083346222,0.080129834,0.077709065,0.075944547,0.074717846,0.073928987,0.073494077,0.073343102,0.073417918,0.073670465,0.074061195,0.074557711,0.075133595,0.075767401,0.07644181,0.077142915,0.077859616,0.078583122,0.079306531,0.080024484,0.080732876,0.081428623,0.082109461,0.082773791,0.083420541,0.084049065,0.084659051,0.085250449,0.085823414,0.086378255,0.086915403,0.087435373,0.087938742,0.088426129,0.088898178,0.089355547,0.089798895,0.090228877,0.090646134,0.091051296,0.091444968,0.091827736,0.092200163,0.092562786,0.092916117,0.093260641,0.09359682,0.093925091,0.094245863,0.094559525,0.09486644,0.095166952,0.095461381,0.095750026,0.09603317,0.096311074,0.096583984,0.096852129,0.09711572,0.097374956,0.097630021,0.097881086,0.09812831,0.098371841,0.098611814,0.098848357]];

const beesDaily=beeCurve.slice(14,215);
const overlapProducts=beesDaily.map((a,i)=>a*floralCurve[i]);

if(id('mc-study')){
 const daily=overlapProducts,mu=mean(daily),n=10000;
 const blue='#004f9e',rust='#bf3608';
 function seedPlot(rain){
   const el=id(rain?'seed-rain':'seed-independent');
   const {x,y,paint}=axesPlot(el,205,[-1,21],[0,55],[0,5,10,15,20],[0,10,20,30,40,50],'Number of seedlings','Probability (%)');
   let marks='',prob=1/1048576;
   for(let k=0;k<=20;k++){
     const value=100*(rain?((k===0||k===20) ? .5 : 0):prob);
     if(value>0){
       marks+='<rect x="'+short(x(k-.36))+'" y="'+short(y(value))+'" width="'+short(x(.72)-x(0))+'" height="'+(y(0)-y(value))+'" fill="#24679f"><title>'+k+' seedlings, '+Number(value.toPrecision(4))+'%</title></rect>';
     }
     prob*=(20-k)/(k+1);
   }
   paint(marks,rain?'Half the time none sprout, half the time all twenty sprout. The mean is ten, which never happens.':'With independent seeds the highest probability, about 18 percent, occurs at ten seedlings. The mean is ten.');
 }
// The bars, mean lines and legends are from the MATLAB figure. Only the
// selected survey, its dates and the corresponding blue marker change.
 const initial=[[22, 57, 74, 80, 89, 92, 97, 150, 155, 165], [6, 23, 46, 73, 89, 107, 132, 144, 161, 183]];
 const paired=['free','even'].map((name,k)=>({name,dates:initial[k]}));
 const estimate=dates=>mean(dates.map(i=>daily[i]));
 function season(){
   const el=id('season-ink'),small=el.clientWidth<430;
   const {x,y,paint}=axesPlot(el,small?210:228,[95,305],[-.08,1],small?[100,150,200,250,300]:[100,125,150,175,200,225,250,275,300],[0,.25,.5,.75,1],'Day of year','Daily score',52,16,11);
   let marks=line(x(100),y(.5),x(300),y(.5),'#555',1.3,'5 3');
   marks+=trace(daily.map((v,i)=>[x(100+i),y(v)]),'#111',1.7);
   for(const {name,dates} of paired){
     for(const i of dates){
       const a=x(100+i),b=y(daily[i]);
       const title='<title>'+(name==='free'?'Independent':'By interval')+', day '+(100+i)+', score '+label(daily[i],3)+'</title>';
       if(name==='free'){
         marks+='<circle class="visit-free" cx="'+short(a)+'" cy="'+short(b)+'" r="4.5" fill="white" stroke="'+blue+'" stroke-width="1.7">'+title+'</circle>';
       }else{
         marks+='<path class="visit-even" d="M'+short(a-5)+' '+short(b)+'h10m-5 -5v10" stroke="'+rust+'" stroke-width="2">'+title+'</path>';
       }
     }
   }
   paint(marks,'Overlap on days 100 through 300. The daily score exceeds 0.5 on days 208 through 231. Circles mark independent draws and plus signs mark one draw per interval. The dates are listed below each histogram.');
 }
 function compare(){
   const results=[];
   for(const [k,{name,dates}] of paired.entries()){
     const m=estimate(dates), v=label(m,3);
     const dx=355/.51*(m-estimate(initial[k]));
     const x=78+355/.51*m;
     // For a high estimate keep the moving marker below the upper right legend.
     const lift=x>257?48:0;
     const node=id('tick-'+name);
     node.setAttribute('visibility',m>.51?'hidden':'visible');
     node.setAttribute('transform','translate('+dx+' '+lift+')');
     node.firstElementChild.setAttribute('transform','translate(0 '+(-lift)+')');
     node.firstElementChild.setAttribute('d','M'+[115.279,621.844][k]+' 349V'+(61.96+lift));
     id('mean-'+name).textContent='One survey '+v;
     id('dates-'+name).innerHTML=(m>.51?'<strong>Mean '+v+' lies beyond the right edge of the plot.</strong> ':'')+'Days '+dates.map(i=>daily[i]>.5?'<strong>'+(100+i)+'</strong>':100+i).join(', ')+'.';
     const title=(k?'One per interval':'Independent draws')+', mean '+v+(m>.51?' (off scale)':'');
     id('hist-'+name).setAttribute('aria-label',title+'. The dashed line at 0.141 is the full season average.');
     results.push(title);
   }
   id('sample-summary').textContent=results.join('. ');
 }
 function redraw(){season();compare()}
 id('resample-dates').onclick=()=>{
   paired.forEach((pair,k)=>{
     pair.dates=Array.from({length:10},(_,j)=>Math.floor(201*(k?(j+Math.random())/10:Math.random()))).sort((a,b)=>a-b);
   });
   redraw();id('original-dates').disabled=false;
 };
 id('original-dates').onclick=()=>{
   paired.forEach((pair,k)=>{pair.dates=initial[k]});
   redraw();id('original-dates').disabled=true;
 };
 responsive(id('mc-study'),()=>{seedPlot(false);seedPlot(true);redraw()});
}
})();
