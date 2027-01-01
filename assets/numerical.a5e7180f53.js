'use strict';
(()=>{
const id = name => document.getElementById(name);
const label = (x,d=2) => x.toFixed(d).replace('-','−');
function row(values){
  return '<tr><th scope="row">'+values[0]+'</th>'+values.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>';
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
// The plotted Euler example stays on the page while we refine the grid.
{
 let z=[150,120];
 for(let i=0;i<1000;i++)z=next(z,.1,'RK4');
 const ref=z[0], table=id('iterations');
 let n,old;
 function append(){
   const h=100/n;
   let values=[150,120];
   for(let j=0;j<n;j++)values=next(values,h,'Euler');
   const err=Math.abs(values[0]-ref),ratio=old?(old/err).toFixed(3):'';
   const val=label(values[0],4);
   table.insertAdjacentHTML('beforeend',row([n,Number(h.toPrecision(5)),val,err.toFixed(4),ratio]));
   id('err-read').textContent=n+' steps, '+val+' plants, error '+err.toFixed(4)+(ratio?', ratio '+ratio:'');
   id('start-over').disabled=n<=2;
   id('double-steps').disabled=n>=4096;
   old=err;
 }
 function reset(){
   n=1;old=null;table.innerHTML='';append();n=2;append();
 }
 id('double-steps').onclick=()=>{if(n<4096){n*=2;append()}};
 id('start-over').onclick=reset;
 reset();
}
})();
