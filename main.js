const $ = s => document.querySelector(s);
const theme = $('#theme');
function themeLabel() {
  const dark = document.documentElement.dataset.theme === 'dark';
  theme.querySelector('use').setAttribute('href', dark?'#sun':'#moon');
  theme.title = 'Switch to ' + (dark?'light':'dark') + ' mode';
  theme.setAttribute('aria-label',theme.title);
}
themeLabel();
theme.onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark'?'light':'dark';
  try {localStorage.setItem('yl-theme',root.dataset.theme)}catch{}
  themeLabel();
};
const expand=$('#expand');
expand.onclick = () => {
  const older=$('#older');
  older.hidden=!older.hidden;
  expand.firstChild.nodeValue=older.hidden?'Show more ':'Show less ';
  expand.setAttribute('aria-expanded',String(!older.hidden));
};
const filters = document.querySelectorAll('[data-filter]');
function filterPapers(all) {
  $('#papers').classList.toggle('all',all);
  for (const btn of filters) btn.setAttribute('aria-pressed',String((btn.dataset.filter==='all')===all));
}
for(const btn of filters) btn.onclick=()=>filterPapers(btn.dataset.filter==='all');
const dialog=$('#bib');
const pre=dialog.querySelector('pre');
const notice=$('#notice');
document.querySelectorAll('[data-bib]').forEach(btn=>btn.onclick=()=>{
  pre.textContent=$('#bib-'+btn.dataset.bib).content.textContent;
  notice.textContent='';
  dialog.showModal();
});
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog && !e.target.closest('.dialoghead')){
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
}};
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(pre.textContent); notice.textContent='Copied';}
  catch{
    const range=document.createRange();range.selectNodeContents(pre);
    const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
    notice.textContent='Text selected. Use Ctrl+C or ⌘C.';
  }
};
const sections=[...document.querySelectorAll('main > section')];
const nav=[...document.querySelectorAll('nav a')];
function updateActive(){
  const bottom=window.innerHeight+scrollY>=document.documentElement.scrollHeight-3;
  const active=bottom?sections.at(-1):sections.filter(s=>s.getBoundingClientRect().top<=125).at(-1)||sections[0];
  for(const a of nav){
    if(a.hash==='#'+active.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',updateActive,{passive:true});
window.addEventListener('resize',updateActive);
window.addEventListener('load',updateActive);
updateActive();
const viewer = $('#figure-view');
const canvas = $('.figure-canvas');
const big = $('#large-figure');
const zoom = $('#enlarge');
function setZoom(on){
  canvas.classList.toggle('zoomed',on);
  zoom.textContent = on ? 'Fit to window' : 'Zoom in';
  zoom.setAttribute('aria-pressed',String(on));
  canvas.scrollTo(0,0);
}
document.querySelectorAll('.diagram').forEach(link=>link.onclick=e=>{
  if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
  e.preventDefault();
  const img=link.querySelector('img');
  big.src=img.src;
  big.alt=img.alt;
  $('#figure-name').textContent=link.dataset.name;
  $('#paper-page').href=link.href;
  viewer.showModal();
  setZoom(false);
});
zoom.onclick=()=>setZoom(!canvas.classList.contains('zoomed'));
big.onclick=e=>{
  const box=big.getBoundingClientRect();
  const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
  zoom.click();
  if(canvas.classList.contains('zoomed')) canvas.scrollTo(x*big.width-canvas.clientWidth/2,y*big.height-canvas.clientHeight/2);
};
$('#dismiss').onclick=()=>viewer.close();
viewer.onclick=e=>{
  if(e.target!==viewer)return;
  const r=viewer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
};
