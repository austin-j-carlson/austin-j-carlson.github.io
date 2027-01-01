'use strict';
(()=>{
const $=id=>document.getElementById(id);
const $$=sel=>Array.from(document.querySelectorAll(sel));
const d=$('viewer');
if(d){
function openFigure(img,caption){
 const f=$('fullImage');
 f.src=img.dataset.full || img.src;f.alt=img.alt;
 $('fullCaption').textContent=caption;
 const panels=img.getAttribute('data-panels');
 if(panels)d.setAttribute('data-panels',panels);
 else d.removeAttribute('data-panels');
 const magnified=!!panels&&window.matchMedia('(max-width: 640px)').matches;
 if(magnified)d.setAttribute('data-zoom','');
 else d.removeAttribute('data-zoom');
 $('zoomImage').textContent=magnified?'Zoom out':'Zoom in';
 $('zoomImage').setAttribute('aria-pressed',String(magnified));
 d.showModal();f.parentElement.scrollTo(0,0)
}
$$('.science > button').forEach(b=>b.onclick=()=>{
 const caption=b.nextElementSibling.cloneNode(true);
 if(caption.querySelector('.poster-link'))caption.querySelector('.poster-link').remove();
 if(caption.querySelector('.credit'))caption.querySelector('.credit').prepend(' ');
 openFigure(b.querySelector('img'),caption.textContent.trim())
});
const photo=$('full-film');
if(photo)photo.onclick=()=>openFigure($('film-source'),'Figure 5 from Carlson et al., Sensors and Actuators A: Physical 412, 118585 (2026). Panel (a) shows the films during heating. Panel (b) is a schematic of the color response. © 2026 Elsevier B.V.');
$$('.poster-link').forEach(b=>b.onclick=()=>openFigure($('poster-source'),'Phenological Overlap as a Driver of Plant-Pollinator Persistence. Austin J. Carlson, UT Arlington Honors College. Research mentored by Dr. Hristo Kojouharov.'));
$('zoomImage').onclick=$('fullImage').onclick=()=>{
 const zoom=d.toggleAttribute('data-zoom');
 $('zoomImage').textContent=zoom?'Zoom out':'Zoom in';
 $('zoomImage').setAttribute('aria-pressed',String(zoom));
 $('fullImage').parentElement.scrollTo(0,0)
};
$('closeImage').onclick=()=>d.close();
d.addEventListener('click',e=>{if(e.target===d)d.close()});

}
// Only update the directory on an actual change of pointer type.
{
 const tree=$('tree');
 let touch=false;
 function input(e){
  const next=e.pointerType==='touch';
  if(next===touch)return;
  touch=next;tree.classList.toggle('touch-input',touch);
 }
 tree.addEventListener('pointerover',input,{passive:true});
 tree.addEventListener('pointerdown',input,{passive:true});
}
const searchIndex=[["/cv/","Curriculum vitae","CV","Austin J. Carlson download PDF resume qualifications experiences degree Curriculum vitae Austin_J_Carlson_CV.pdf "],["/","Home","Site","Austin J. Carlson Mansfield first-generation UT Arlington mathematics post-baccalaureate research collaborator measurements Fourier car draw contact email Hi y’all, I’m Austin! "],["/research/","Research","Research"," Research projects Research projects "],["/publications/","Publications","Site"," Publications & data Publications & data Papers"],["/math/fluid-dynamics/","Fluid dynamics","Interactive math","Unstirring a drop of dye fluid dynamics dye reversing mixing advection tracers rings rotation stir unstir error Unstirring a drop of dye "],["/research/sensor-films/","Sensor films","Research","heating lightness logistic regression temperature polymer spray sensor coatings kinetics sensor film uv dose thermochromism Tuning the color change in a spray-on sensor current work modeling video Tuning the color change in a spray-on sensor "],["/research/plant-pollinator-overlap/","Plants & pollinators","Research","spring research thesis pollination bee squash plants coexistence field overlap bifurcation bees flowers When can plants and pollinators coexist? When can plants and pollinators coexist? "],["/research/phage-therapy/","Phage therapy","Research","bacteria infection virus bifurcation equilibria Routh Hurwitz SIMPL bacteriophage model resistance population dynamics rebound optical density diagrams Why did the bacteria come back? Why did the bacteria come back? "],["/research/immunotherapy/","Immunotherapy","Research","When would you count the cells again? immunotherapy tumor immune cells T cells CD8 esophageal cancer biopsy surgery exhaustion model Rubio synthetic example measurements effector fraction MATLAB exhaustion third fit When would you count the cells again? synthetic_counts.m synthetic_counts.csv "],["/research/fluorescent-probes/","Fluorescent probes","Research","barium potassium K ion fluorescence IPG-1 IPG-2 IPG-4 barium binding chemistry Foss spectroscopy fluorescence spectra structure functional theory HOMO A potassium probe that lights up for barium A potassium probe that lights up for barium "],["/students/","For students","For students","guides writing notes advice For students For students "],["/students/first-research-poster/","Presenting your first poster","For students","poster presentation Discover rehearsal imposter TD-DFT density functional theory IPG-2 chemistry question flowering peak assumptions symposium research poster Presenting your first poster Presenting your first poster "],["/students/getting-into-research/","Getting into research","For students","research experience first position lab squeaky wheel email club handoff president chemistry newcomer undergraduate Getting into research Getting into research "],["/math/","Interactive mathematics","Interactive math","mathematics stochastics numerical analysis dynamical systems experiments Interactive mathematics fluids math interests simulations interactive math Interactive mathematics math"],["/math/numerical-analysis/","Numerical analysis","Interactive math","negative plants global local error step discretization Euler RK4 NSFD runge kutta numerical analysis stability time stepping simulation numerical methods 100 days approximation Taking a 100-day step two ways around a square Euler approximation error propagation discretization Two ways around a square try smaller steps"],["/math/dynamical-systems/","Dynamical systems","Interactive math","saddle nodes coexistence phase portrait phase plane separatrix extinction basins bees differential equations models nullclines ODE phase plot A phase portrait for plants and pollinators five plants ten eleven pollinators phase plane growth arrows nullclines bounding box invariant rectangle trapping region The difference one pollinator makes plot a starting point"],["/math/stochastics/","Stochastics","Interactive math","What does an average leave out? probability distribution expected value variance surveys Monte Carlo stratified sampling visits flowering rainstorm seeds probability distributions random variable What does an average leave out? ten visits rainstorm day survey"],["/research/plant-pollinator-overlap/#flower-timing","How I estimated the overlap","Plants & pollinators","seasonal curves smoothing Gaussian bandwidth flowering squash bee activity "],["/contact/","Contact","Site","email address write message AJC4834 UTA Contact Contact "],["/publications/#articles","Journal articles","Publications"," "],["/publications/#thesis","Honors thesis","Publications"," "],["/publications/#preprints","Preprints","Publications"," "],["/publications/#data","Replication data","Publications","dataset data "],["https://doi.org/10.5061/dryad.zs7h44j7m","Plants & pollinators · data","Dryad","flowering squash bees seasonal field records Guezen Forrest thesis data field data Dryad Guezen Forrest pollinator flowering 10.5061/dryad.zs7h44j7m"],["/publications/#record-0","Quantification of polymerization and backbone disruption in polydiacetylene-based spray-on sensors","Article","Quantification of polymerization and backbone disruption in polydiacetylene-based spray-on sensors A. J. Carlson , A. D. Nelson, F. Tasnim, P. Shiveshwarkar, H. V. Kojouharov and J. Jaworski. Sensors and Actuators A: Physical 412, 118585 (2026). 10.1016/j.sna.2026.118585 Data Code About the project Sensor films Film sensors "],["/publications/#record-1","Barium ion sensing with IPG K+ molecular probes","Article","Barium ion sensing with IPG K + molecular probes R. L. Miller, N. Byrnes, C. G. Cameron, A. J. Carlson et al. Analyst 150, 5558-5567 (2025). 10.1039/D5AN00577A About the project Fluorescent probes Barium sensing "],["/publications/#record-2","A SIMPL Model of Phage-Bacteria Interactions Accounting for Mutation and Competition","Article","A SIMPL Model of Phage-Bacteria Interactions Accounting for Mutation and Competition C. Peterson, D. Gandhi, A. Carlson , A. Lubkemann, E. Richardson, J. Serralta, M. S. Allen, S. Roy, C. M. Kribs and H. V. Kojouharov. Bulletin of Mathematical Biology 87, 96 (2025). 10.1007/s11538-025-01478-2 Data About the project Phage therapy Phage therapy "],["/publications/#record-3","Phenological Overlap in Obligate Plant-Pollinator Mutualism","Thesis","Phenological Overlap in Obligate Plant-Pollinator Mutualism Austin J. Carlson . Advised by Hristo V. Kojouharov. Honors College, University of Texas at Arlington (2026). MavMatrix Code About the project Plants & pollinators Pollinator dynamics thesis data field data Dryad Guezen Forrest pollinator flowering "],["/publications/#record-4","A Selective and Sensitive Hg2+ Aminonaphthalimide-aza-crown-ether Cellular Chemosensor","Preprint","A Selective and Sensitive Hg 2+ Aminonaphthalimide- aza- crown- ether Cellular Chemosensor R. L. Miller, A. A. Denisenko, P. Thapa, T. T. Vuong, A. J. Carlson, N. K. Pandey, W. Chen, B. J. P. Jones and F. W. Foss Jr. ChemRxiv , version 3 (2024). 10.26434/chemrxiv-2023-lt9l0-v3 Fluorescent probes Mercury sensing "],["/publications/#record-5","NMR Analyses of 1,3-Bridged Calix[4]arene Conformations","Preprint","Experimental and Computational NMR Strategies to Identify Constrained Conformers of Modified Calix[4]arenes R. P. Madigan, B. B. Fulton, W. E. Gerro, P. F. Nino, B. Vilaysane, N. R. Dominguez, A. J. Carlson , B. J. P. Jones, C. J. Lovely and F. W. Foss Jr. ChemRxiv , version 2 (2024). 10.26434/chemrxiv-2023-g4jsc-v2 Fluorescent probes Calixarene conformers "],["/publications/#record-6","Replication Data for the paper “Quantification of Polymerization and Backbone Disruption in Polydiacetylene-based Spray-on Sensors”","Dataset","Replication Data for the paper “Quantification of Polymerization and Backbone Disruption in Polydiacetylene-based Spray-on Sensors” Harvard Dataverse (2026). 10.7910/DVN/H1OBYB Related article Sensor films Sensor data "],["/publications/#record-7","Replication Data for the paper “A SIMPL Model of Phage-Bacteria Interaction Accounting for Mutation and Competition”","Dataset","Replication Data for the paper “A SIMPL Model of Phage-Bacteria Interaction Accounting for Mutation and Competition” Harvard Dataverse (2024). 10.7910/DVN/9IRTRK Related article Phage therapy Phage data "],["https://github.com/austin-j-carlson/PDA-Sensors-Repo","Sensor films · code","GitHub","polymer polydiacetylene pda uv light logistic fit parameter estimation differential equations midpoint lightness thermochromic chemistry coating lab MATLAB"],["https://github.com/austin-j-carlson/phenological-overlap-capstone","Plants & pollinators · code","GitHub","ecology thesis honors squash bees flowers biology bifurcations bifurcation differential equations equilibria seasonal coexistence mutualism MATLAB"],["https://github.com/austin-j-carlson/MATH5300-NSFD/blob/main/run_tumor.m","Immunotherapy · code","GitHub","oncology tumor esophageal cancer T cells immunology nsfd solver rk4 euler numerical analysis MATLAB"],["https://github.com/austin-j-carlson/MATH5300-NSFD","Negative plants · code","GitHub","numerical plant pollinator euler ode RK4 runge kutta nsfd differential equations negative solver approximation steps error MATLAB"],["https://scholar.google.com/citations?user=4Q0IIZcAAAAJ","Google Scholar","Profile",""],["https://github.com/austin-j-carlson","GitHub","Profile",""],["https://orcid.org/0009-0008-2356-1333","ORCID","Profile",""],["https://www.linkedin.com/in/austin-j-carlson/","LinkedIn","Profile","contact"],["/math/numerical-analysis/#solver-cancer","T-cell solver comparison","Numerical analysis","solver comparison helper t cells scientific computing numerical analysis time step nsfd nonstandard finite difference signals solver "],["/math/chemical-kinetics/","Chemical kinetics","Interactive math","Can you tell whether the reaction runs backward? chemistry reversible reaction mechanism rate kinetics first order rate constants identifiability inverse problem structural identifiability Can B turn back into A sample flask chemical kinetics Can B turn back into A? "],["/publications/#record-8","Understanding Variability in Tumor Control Through Mathematical Modeling of CD8+ T-Cell Dynamics in Esophageal Cancer","Submitted manuscript","E. Rubio, D. Gandhi, A. Carlson, E. Gallo, D. Wang, M. B. Wachsmann, H. V. Kojouharov and S. Roy. Mathematical Biosciences December 2026 CD8 immunotherapy tumor oncology esophageal cancer "],["/research/sensor-films/#film-patterns","Why do some patches turn red first?","Sensor films","current work PDE partial differential equations heating pause film plate spatial modeling threshold temperature "],["/publications/#submitted","Submitted manuscript","Publications","submitted paper under review immunotherapy esophageal cancer "]];

const q=$('query'),pop=$('searchpop'),suggest=$('matches');
const ordinary=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[-–—_./,:;?!'’()\[\]]+/g,' ').trim().replace(/\s+/g,' ');
let entries;
const buildIndex=()=>searchIndex.map(([url,label,cat,keys])=>({url,label,cat,title:ordinary(label),keywords:ordinary([cat,keys].join(' '))}));
let active=-1;
function closeSearch(){
 if(pop.hidden&&active===-1)return;pop.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant');active=-1;
}
function moveTo(i){
 const li=suggest.children;if(!li.length)return;
 li[active]?.setAttribute('aria-selected','false');
 active=(i+li.length)%li.length;
 li[active].setAttribute('aria-selected','true');
 q.setAttribute('aria-activedescendant',li[active].id);
 li[active].scrollIntoView({block:'nearest'});
}
function find(){
 const term=ordinary(q.value.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i,''));
 if(!term){closeSearch();return}
 const words=term.split(' ');
 const rank=item=>words.reduce((acc,w)=>{
  if(acc<0)return -1;
  if(item.title===w)return acc+100;
  if(item.title.startsWith(w))return acc+32;
  if(item.title.includes(w))return acc+18;
  if(item.keywords.includes(w))return acc+6;
  return -1;
 },0);
 const matches=(entries??=buildIndex()).map(a=>[rank(a),a]).filter(([s])=>s>=0).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 active=-1;q.removeAttribute('aria-activedescendant');
 $('howmany').textContent=matches.length?matches.length===1?'1 match':matches.length+' matches':'No matches. Try “bee”, “CV” or “Euler”.';
 suggest.replaceChildren();
 for(const [i,x] of matches.entries()){
  const a=document.createElement('a'),label=document.createElement('span'),type=document.createElement('small');
  a.id='hit-'+i;a.href=x.url;if(x.url.startsWith('/') && a.pathname!==location.pathname)a.dataset.page='';a.setAttribute('role','option');a.setAttribute('aria-selected','false');a.tabIndex=-1;

  label.textContent=x.label;type.textContent=x.cat;a.append(label,type);
  a.addEventListener('click',()=>{q.value='';closeSearch();q.blur()});
  suggest.append(a);
 }
 suggest.scrollTop=0;pop.hidden=false;q.setAttribute('aria-expanded','true');
}
q.addEventListener('input',find);q.addEventListener('focus',find);
q.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();q.value='';closeSearch();q.blur();return}
 if(e.key==='Tab'){closeSearch();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();if(pop.hidden)find();
  if(pop.hidden)return;
  moveTo(active<0?(e.key==='ArrowDown'?0:-1):active+(e.key==='ArrowDown'?1:-1));
 }
});
$('seek').addEventListener('submit',e=>{
 e.preventDefault();
 if(pop.hidden)find();
 if(!pop.hidden&&suggest.children.length)suggest.children[Math.max(0,active)].click();else q.focus();
});
document.addEventListener('pointerdown',e=>{if(!$('seek').contains(e.target))closeSearch()});
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!d?.open&&!e.target.closest('input,textarea,select,[contenteditable]')){
  e.preventDefault();q.focus();q.select();
 }
});
const treeButtons=$$('.tree-branch button');
function fold(btn,expand){
 $(btn.getAttribute('aria-controls')).hidden=!expand;
 btn.setAttribute('aria-expanded',String(expand));
 $('fold-all').textContent=treeButtons.every(a=>a.getAttribute('aria-expanded')==='false')?'Expand':'Collapse';
}
treeButtons.forEach(btn=>btn.onclick=()=>fold(btn,btn.getAttribute('aria-expanded')==='false'));
$('fold-all').onclick=()=>{const value=$('fold-all').textContent==='Expand';treeButtons.forEach(btn=>fold(btn,value))};

// A skip link should move focus as well as the viewport.
document.querySelector('.skip').addEventListener('click',()=>{ $('content').focus({preventScroll:true}) });
})();
// At narrow widths the same directory opens on demand, with its current branches intact.
(()=>{
 'use strict';
 const get=id=>document.getElementById(id),tree=get('tree'),mast=get('mast'),main=get('content');
 const openKey=get('index-key'),closeKey=get('index-close'),veil=get('veil');
 const small=matchMedia('(max-width:930px)');
 const expanded=()=>document.body.classList.contains('index-open');
 function shut(focus=true){
  if(!expanded())return;
  document.body.classList.remove('index-open');
  tree.removeAttribute('role');tree.removeAttribute('aria-modal');
  mast.inert=false;main.inert=false;veil.hidden=true;
  openKey.setAttribute('aria-expanded','false');
  if(focus&&small.matches)openKey.focus({preventScroll:true})
 }
 function show(){
   if(!small.matches)return;
   openKey.setAttribute('aria-expanded','true');
   veil.hidden=false;
   tree.setAttribute('role','dialog');tree.setAttribute('aria-modal','true');
   document.body.classList.add('index-open');
   mast.inert=true;main.inert=true;
   closeKey.focus({preventScroll:true})
 }
 openKey.onclick=show;closeKey.onclick=()=>shut();veil.onclick=()=>shut();
 tree.addEventListener('click',e=>{if(e.target.closest('a'))shut(true)});
 document.addEventListener('keydown',e=>{
   if(!expanded())return;
   if(e.key==='Escape'){e.preventDefault();shut();return}
   if(e.key==='/'){shut(false);return}
   if(e.key!=='Tab')return;
   const items=Array.from(tree.querySelectorAll('a[href],button')).filter(el=>el.getClientRects().length);
   const first=items[0],last=items[items.length-1];
   if(e.shiftKey&&first===document.activeElement){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&last===document.activeElement){e.preventDefault();first.focus()}
 },true);
 small.addEventListener?.('change',()=>shut(false));
 window.addEventListener('pageshow',()=>shut(false));
})();
