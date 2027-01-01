'use strict';
(()=>{
const id = name => document.getElementById(name);
if(id('dye-table')){
  const target=id('dye-pair');
  const buttons=Array.from(document.querySelectorAll('input[name="miss"]'));
  function choose(button){
    const item=id('case-'+button.value);
    if(!item.hasAttribute('src'))item.src=item.dataset.src;
    for(const img of target.querySelectorAll('img[data-case]'))img.hidden=img!==item;
    for(const b of buttons)b.closest('tr').classList.toggle('chosen',b.checked);
    id('outcome').textContent=button.dataset.note;
  }
  for(const b of buttons){
    b.onchange=()=>choose(b);
    b.closest('tr').onclick=e=>{if(e.target.closest('input,label'))return;b.checked=true;choose(b)};
  }
  id('squint').onchange=e=>target.classList.toggle('squint',e.currentTarget.checked);
  choose(buttons.find(b=>b.checked));
}
})();
