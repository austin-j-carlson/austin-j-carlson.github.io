(()=>{
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s));
const order=$('pubsort'),records=$('records');
if(order){
 const rows=$$('.record'),normal=Array.from(records.children);
 function groupRecords(){
  const val=order.value;
  if(val==='type')records.replaceChildren(...normal);
  else{
   const sorted=rows.slice().sort((a,b)=>val==='date'?+b.dataset.year-(+a.dataset.year):a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent));
   records.replaceChildren(...sorted);
  }
  records.classList.toggle('flat',val!=='type');
 }
 order.onchange=groupRecords;
 // Sorting temporarily removes headings. Restore them before the native anchor jump.
 const sections=new Set(['articles','submitted','thesis','preprints','data']);
 function restore(hash) {
   if(order.value==='type'||!sections.has(hash.slice(1)))return false;
   order.value='type';
   groupRecords();
   return true;
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');
   if(a && a.origin===location.origin && a.pathname===location.pathname &&
      !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey)restore(a.hash);
 });
 window.addEventListener('hashchange',()=>{if(restore(location.hash))$(location.hash.slice(1)).scrollIntoView()});
 window.addEventListener('pageshow',e=>{if(!e.persisted)groupRecords()});
 for(const btn of $$('.copy-doi'))btn.onclick=async()=>{
  const doi=btn.dataset.copy;
  try{await navigator.clipboard.writeText(doi);btn.textContent='Copied';setTimeout(()=>btn.textContent='Copy DOI',1500)}
  catch{const input=document.createElement('input');input.readOnly=true;input.value=doi;input.setAttribute('aria-label','DOI to copy');input.className='selectdoi';btn.replaceWith(input);input.focus();input.select()}
 };
}

})();
