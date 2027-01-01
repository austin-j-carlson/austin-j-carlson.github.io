'use strict';
(()=>{
const id = name => document.getElementById(name);
function row(values){
  return '<tr><th scope="row">'+values[0]+'</th>'+values.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>';
}
// These four predictions correspond to the four cases shown in the MATLAB export.
// The set of cases is fixed. Each measurement can only remove possibilities.
{
 const form=id('measure'),clock=id('minute'),clear=id('empty-flask');
 const status=id('reading'),body=id('log-body'),log=id('log-wrap');

 const seen=new Set();
 let possible;
 function predict(s,t){
   if(t===0)return [0,0,0,0];
   const slow=Math.exp(-.02*t),fast=Math.exp(-.10*t);
   if(s==='C'){
     const product=100*(1-(.10*slow-.02*fast)/.08);
     return [100*(1-slow),product,product,product];
   }
   return [0,.10,.02,.05].map(f=>100*f*(slow-fast)/.08);
 }
 function empty(){
   seen.clear();possible=[0,1,2,3];
   body.innerHTML='';log.hidden=true;clear.disabled=true;
   for(const s of ['C','B'])id('reading-'+s).innerHTML='';
   status.textContent='No samples yet. All four cases are possible.';
 }
 function report(s,t,value,repeat){
   let v='At '+t+' min, '+s+' = '+value.toFixed(2)+'%. ';
   if(repeat)v+='That sample is already in the table. ';
   if(t===0)v+='All four cases start with pure A. ';
   if(possible.length===1){
     v+=t>0&&s==='C'?'The B reading still picks out the reversible case.':'Only the reversible case fits all your samples.';
   }else if(possible.length===3){
     v+='The direct route is out. The three cases through B still agree.';
   }else v+='All four are still possible.';
   status.textContent=v;
 }
 form.onsubmit=e=>{
   e.preventDefault();if(!clock.reportValidity())return;
   const t=Number(clock.value),s=e.submitter?.value==='B'?'B':'C';
   if(clock.value===''||!Number.isInteger(t)||t<0||t>120)return;
   const values=predict(s,t),value=values[3],key=s+t;
   if(seen.has(key)){report(s,t,value,true);return}
   seen.add(key);
   possible=possible.filter(j=>Math.abs(value-values[j])<1e-9);
   // Source plot dimensions, in MATLAB's coordinates before scaling to the page.
   const x=(s==='C'?78:535)+355*t/120, y=349-299*value/100;
   const desc=s+' at '+t+' min, '+value.toFixed(2)+'%';
   id('reading-'+s).insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="4.7" stroke="white" stroke-width=".9" fill="black"><title>'+desc+'</title></circle>');
   const tr=row([s+' · '+t+' min',value.toFixed(2),...values.map(x=>x.toFixed(2))]);
   body.insertAdjacentHTML('afterbegin',tr);
   clear.disabled=false;log.hidden=false;log.scrollTop=0;
   report(s,t,value,false);
 };
 clear.onclick=()=>{clock.value=20;empty()};
 empty();
}
})();
