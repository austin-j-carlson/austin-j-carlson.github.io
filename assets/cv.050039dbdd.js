(()=>{
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s));
if($('cv-zoom'))$('cv-zoom').onclick=()=>{
 const a=$('cv-zoom'), on=a.getAttribute('aria-pressed')!=='true';
 $('cv-stack').classList.toggle('zoomed',on);
 a.textContent=on?'Fit to width':'Zoom in';
 a.setAttribute('aria-pressed',String(on));
 if(!on)$('cv-stack').scrollLeft=0;
};

 function readText(){if(location.hash==='#cv-text')$('cv-text').open=true}
 readText();
 window.addEventListener('hashchange',readText);
})();
