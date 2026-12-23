(() => {
 const room=document.querySelector('.orig');
 if(!room)return;
 const btn=room.querySelector('#open-answers');
 const answers=[...room.querySelectorAll('details.answer')];
 const nav=[...room.querySelectorAll('.hwbar a')];
 const rows=[...room.querySelectorAll('.given')];
 const label=()=>{
  const all=answers.every(e=>e.open);
  const ko=document.documentElement.lang==='ko';
  btn.setAttribute('aria-pressed',String(all));
  btn.textContent=ko?(all?'해설 모두 닫기':'해설 모두 열기'):(all?'Collapse explanations':'Expand explanations');
 };
 btn.hidden=false;
 btn.addEventListener('click',()=>{
  const open=!answers.every(e=>e.open);
  answers.forEach(e=>{e.open=open});
  label();
 });
 answers.forEach(e=>e.addEventListener('toggle',label));
 window.addEventListener('languagechange',label);
 const position=()=>{
  const anchor=decodeURIComponent(location.hash.slice(1));
  const el=document.getElementById(anchor);
  if(!el)return;
  const task=el.closest('.task');
  nav.forEach(a=>{
   if(a.hash==='#'+(task?.id||el.id))a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
  if(!room.contains(el))return;
  const parent=el.closest('details');
  if(parent)parent.open=true;
  const row=el.matches('.task,.pair')?el:null;
  if(row)row.querySelector('details.answer').open=true;
 };
 window.addEventListener('hashchange',position);
 const resize=()=>rows.forEach(el=>el.classList.toggle('short',el.offsetHeight+140<window.innerHeight));
 if('ResizeObserver' in window){
  const observer=new ResizeObserver(resize);
  rows.forEach(e=>observer.observe(e));
 }
 window.addEventListener('resize',resize);
 room.querySelectorAll('pre,table,.math-block,math[display=block]').forEach(e=>{
  if(!e.closest('.eq-source'))e.setAttribute('tabindex','0');
 });
 position();resize();label();
})();
