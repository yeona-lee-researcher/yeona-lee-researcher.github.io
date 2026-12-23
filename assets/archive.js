(() => {
  const signature = document.querySelector('.signature');
  if (signature) {
    const ink = signature.querySelector('image');
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const finish = () => {
      ink.removeAttribute('mask');
      signature.classList.remove('writing');
    };
    const replay = () => {
      if (!motion.matches || signature.classList.contains('writing')) return;
      ink.setAttribute('mask','url(#ink-trail)');
      signature.classList.add('writing');
    };
    signature.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') replay()});
    signature.addEventListener('focus',()=>{if(signature.matches(':focus-visible')) replay()});
    signature.addEventListener('animationend',e=>{
      if(e.animationName==='write-ink' && e.target.matches('.pen-path:last-child')) finish();
    });
    const socials = document.querySelector('.socials');
    const root = document.documentElement;
    const clearIntro = () => {
      root.classList.remove('ink-pending');
      socials?.classList.remove('greeting');
    };
    const reset = () => { clearIntro(); finish() };
    motion.addEventListener?.('change',reset);
    window.addEventListener('pagehide',reset);
    if (root.classList.contains('ink-pending')) {
      const showIntro = () => {
        if (!root.classList.contains('ink-pending')) return;
        if (document.hidden) {
          document.addEventListener('visibilitychange', showIntro, {once:true});
          return;
        }
        try { sessionStorage.setItem('elina-ink-seen','1') } catch {}
        root.classList.remove('ink-pending');
        replay();
        if (socials) {
          socials.querySelectorAll('a').forEach((link,i) => {
            link.style.setProperty('--delay',(160 + i*205) + 'ms');
            link.addEventListener('pointerenter', () => link.classList.add('visited'),{once:true});
          });
          socials.classList.add('greeting');
          setTimeout(clearIntro,1700);
        }
      };
      // Start with the first stroke even on a cold image cache.
      const pen = new Image();
      pen.onload = showIntro;
      pen.onerror = clearIntro;
      pen.src = ink.getAttribute('href');
    }
  }
  const key = 'elina-lee-language';
  const button = document.getElementById('lang');
  const labels = document.querySelectorAll('[data-ko]');
  // Index the English source before restoring the reader's preferred language.
  document.querySelectorAll('.topic').forEach(t=>{
    t.dataset.english=t.closest('.unit').querySelector('h2').textContent+' '+t.textContent;
  });
  const original = new Map([...labels].map(node => [node,node.textContent]));
  const alternatives = document.querySelectorAll('[data-ko-label]');
  const defaults = new Map([...alternatives].map(node=>[node,node.getAttribute('aria-label')]));
  function setLanguage(lang) {
    const ko = lang === 'ko';
    document.documentElement.lang = lang;
    for (const node of labels) node.textContent = ko ? node.dataset.ko : original.get(node);
    for (const node of alternatives) {
      const label = ko ? node.dataset.koLabel : defaults.get(node);
      node.setAttribute('aria-label',label);
      if(node.hasAttribute('title')) node.title=label;
    }
    button.textContent = ko ? 'English' : '한국어';
    button.lang = ko ? 'en' : 'ko';
    window.dispatchEvent(new Event('languagechange'));
  }
  function readLanguage(){
    try {return localStorage.getItem(key)==='ko'?'ko':'en'} catch {return 'en'}
  }
  const requested = new URLSearchParams(location.search).get('lang');
  if(['ko','en'].includes(requested)){
    try { localStorage.setItem(key,requested) } catch {}
    setLanguage(requested);
    const u=new URL(location.href);
    u.searchParams.delete('lang');
    history.replaceState(null,'',u.href);
  }else setLanguage(readLanguage());
  button.hidden = false;
  button.addEventListener('click', () => {
    const lang = document.documentElement.lang === 'ko' ? 'en' : 'ko';
    setLanguage(lang);
    try {localStorage.setItem(key,lang)} catch {}
  });
  window.addEventListener('pageshow', e=>{if(e.persisted) setLanguage(readLanguage())});
  const portrait = document.querySelector('.portrait');
  if (portrait) {
    const pics = [...portrait.querySelectorAll('img')];
    const controls = portrait.querySelectorAll('button');
    let selected = 0;
    function select(step) {
      selected=(selected+step+pics.length)%pics.length;
      pics.forEach((el,i)=>el.setAttribute('aria-hidden',String(i!==selected)));
    }
    function ready() {
      if(pics.every(img=>img.naturalWidth)) controls.forEach(el=>el.hidden=false);
    }
    pics.forEach(img=>img.addEventListener('load',ready,{once:true}));
    ready();
    controls.forEach(btn=>btn.addEventListener('click',()=>select(Number(btn.dataset.step))));
    portrait.addEventListener('keydown',e=>{
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault(); select(e.key==='ArrowLeft'?-1:1);
      }
    });
  }
  const picker = document.querySelector('.demo-picker');
  const tabs = picker ? [...picker.querySelectorAll('a')] : [];
  const panels = tabs.map(tab=>document.getElementById(tab.hash.slice(1)));
  function showProject(index) {
    tabs.forEach((tab,i)=>{
      const selected=i===index;
      tab.tabIndex=selected ? 0 : -1;
      tab.setAttribute('aria-selected',String(selected));
      panels[i].hidden=!selected;
      const player=panels[i].querySelector('.player');
      if (!player) return;
      const frame=player.querySelector('iframe');
      // Unmount the old player so it can't keep playing under a different title.
      if(!selected) frame?.remove();
      else if(!frame) player.append(player.querySelector('template').content.cloneNode(true));
    });
  }
  function choose(index){
    showProject(index);
    history.replaceState(null,'',tabs[index].hash);
  }
  if(picker){
    picker.setAttribute('role','tablist');
    tabs.forEach((tab,i)=>{
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-controls',panels[i].id);
      panels[i].setAttribute('role','tabpanel');
      panels[i].setAttribute('aria-labelledby',tab.id);
      tab.addEventListener('click',e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
        e.preventDefault();
        choose(i);
      });
      tab.addEventListener('keydown',e=>{
        const n=tabs.length;
        const dest={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1,' ':i}[e.key];
        if(dest==null)return;
        e.preventDefault();
        tabs[dest].focus();
        choose(dest);
      });
    });
  }
  function followLink(){
    const hash=location.hash.slice(1);
    const legacy=/^(?:tab|panel)-(alpha|devbridge|festory)$/.exec(hash);
    const id=legacy ? (legacy[1]==='alpha'?'alpha-helix':legacy[1]) : hash;
    const target=document.getElementById(id);
    if(location.pathname==='/projects/' && ['work','teaching','dram-optimization','data-platform','causal-ml','robust-rl'].includes(id)){
      location.replace('/work/#'+id);
      return;
    }
    if(picker){
      const i=panels.indexOf(target?.closest(".demo-panel"));
      if(i!==-1 || !picker.querySelector('[aria-selected=true]'))showProject(Math.max(i,0));
      if(i!==-1 && panels[i]===target){
        const start=document.querySelector('.hero') ? document.getElementById('projects') : document.body;
        requestAnimationFrame(()=>start.scrollIntoView({block:'start',behavior:'instant'}));
      }
    }
    if(target?.tagName==='DETAILS'){
      target.open=true;
      requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
    }
  }
  followLink();
  window.addEventListener('hashchange',followLink);
})();
;(() => {
  let audio;
  const frequencies = {above:740,center:494,below:330};
  async function playTone(button, pitch) {
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') await audio.resume();
      const start=audio.currentTime;
      for (const delay of [0,.27,.46,.59]) {
        const osc=audio.createOscillator();
        const gain=audio.createGain();
        osc.frequency.value=frequencies[pitch];
        const t=start+delay;
        gain.gain.setValueAtTime(0,t);
        gain.gain.linearRampToValueAtTime(.06,t+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.10);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t+.11);
      }
    } catch {
      button.hidden=true;
    }
  }
  for (const demo of document.querySelectorAll('.hci-example')) {
    const picks=[...demo.querySelectorAll('[data-signal]')];
    const play=demo.querySelector('.play-tone');
    for(const pick of picks) pick.addEventListener('click',()=>{
      picks.forEach(p=>p.setAttribute('aria-pressed',String(p===pick)));
      demo.querySelectorAll('[data-display]').forEach(item=>
        item.toggleAttribute('hidden',item.dataset.display!==pick.dataset.signal));
    });
    if (play) {
      play.hidden=!(window.AudioContext||window.webkitAudioContext);
      play.addEventListener('click',()=>playTone(play,picks.find(p=>p.matches('[aria-pressed=true]')).dataset.signal));
    }
  }
})();

;(() => {
  const byId = id => document.getElementById(id);
  const sigma = byId('trip-sigma');

  const mins = n => n + (document.documentElement.lang.startsWith('ko') ? '분' : ' min');
  function drawTrip() {
    const s = Number(sigma.value);
    let tail = 0;
    // Integrate the standard normal beyond the 35-minute deadline.
    for (let x = 5 / s + 0.0005; x < 9; x += 0.001) {
      tail += Math.exp(-0.5 * x * x) * 0.001 / Math.sqrt(2 * Math.PI);
    }
    byId('trip-prob').textContent = (tail * 100).toFixed(2) + '%';
    byId('trip-sd').textContent = mins(s);
    sigma.setAttribute('aria-valuetext', mins(s));
    const points = Array.from({length: 601}, (_, i) => {
      const x = 16 + i * 2 / 3;
      const y = 141 - (255 / s) * Math.exp(-0.5 * ((i / 10 - 30) / s) ** 2);
      return x.toFixed(2) + ',' + y.toFixed(2);
    });
    byId('trip-density').setAttribute('d', 'M' + points.join('L'));
    byId('trip-area').setAttribute('d', 'M249.33 141 L' + points.slice(350).join('L') + 'L416 141Z');
  }
  function choices(group, render) {
    if (!byId(group)) return;
    const buttons = Array.from(byId(group).querySelectorAll('button[data-case]'));
    function refresh() {
      render(buttons.find(btn => btn.getAttribute('aria-pressed') === 'true').dataset.case);
    }
    buttons.forEach(btn => btn.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(btn === item)));
      refresh();
    }));
    window.addEventListener('languagechange', refresh);
    refresh();
  }
  choices('judge-choices', mode => {
    const draft = mode === 'b' ? 'bd' : 'ad';
    const revision = mode === 'a' ? 'ar' : 'br';
    for (const key of ['ad','ar','bd','br']) {
      byId('score-' + key).classList.toggle('lesson-pick', key === draft || key === revision);
    }
    const before = Number(byId('score-' + draft).textContent);
    const after = Number(byId('score-' + revision).textContent);
    byId('judge-change').textContent = '+' + (after - before);
    byId('judge-eq').textContent = after + ' − ' + before;
  });
  choices('gesture-choices', mode => {
    const [detected, errors] = mode === 'walking' ? [18, 5] : [19, 1];
    byId('gesture-count').textContent = detected + ' / 20';
    byId('gesture-rate').textContent = (100 * detected / 20) + '%';
    byId('gesture-errors').textContent = errors + ' / ' + mins(10);
    byId('gesture-frequency').textContent = (errors / 10).toFixed(1);
  });
  if (!sigma) return;
  sigma.addEventListener('input', drawTrip);
  window.addEventListener('languagechange', drawTrip);
  drawTrip();
})();

;(() => {
  const ko=()=>document.documentElement.lang==='ko';
  for(const row of document.querySelectorAll('.course-row')) {
    const slides=[...row.querySelectorAll('.course-example')];
    const arrows=row.querySelector('.turn-page');
    const dots=[...arrows.querySelectorAll('a')];
    let index=0;
    arrows.hidden=false;
    function select(i,update=false) {
      index=(i+slides.length)%slides.length;
      slides.forEach((slide,n)=>{
        slide.hidden=n!==index;
        if(n===index) dots[n].setAttribute('aria-current','true');
        else dots[n].removeAttribute('aria-current');
      });
      if(update) history.replaceState(null,'','#'+(row.id==='lab' && index===0?'lab':slides[index].dataset.topic));
    }
    function sync(){
      const hash=location.hash.slice(1);
      const n=slides.findIndex(el=>el.dataset.topic===hash);
      if(n>=0 || hash===row.id) {
        select(Math.max(n,0));
        requestAnimationFrame(()=>row.scrollIntoView({block:'start',behavior:'instant'}));
      }
    }
    arrows.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>select(index+Number(b.dataset.shift),true)));
    dots.forEach((a,n)=>a.addEventListener('click',e=>{e.preventDefault();select(n,true)}));
    arrows.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1),true);
        if(e.target.tagName==='A') dots[index].focus();
      }
    });
    let start=null;
    row.addEventListener('touchstart',e=>{
      start=!e.target.closest('a,button,input,textarea') && e.touches.length===1?e.touches[0]:null
    },{passive:true});
    row.addEventListener('touchend',e=>{
      if(!start) return;
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>54 && Math.abs(dx)>2*Math.abs(dy))select(index+(dx<0?1:-1),true);
    },{passive:true});
    select(0);sync();
    window.addEventListener('hashchange',sync);
  }
  const book=document.querySelector('.notebook');
  if(!book) return;
  const $=selector=>book.querySelector(selector);
  const topics=[...book.querySelectorAll('.topic')];
  const units=[...book.querySelectorAll('.unit')];
  const boxes=[...book.querySelectorAll('details.solution')];
  const query=$('input[type=search]'),expand=$('.toggle-all'),download=$('.export');
  const clean=s=>s.toLowerCase().normalize('NFC').replace(/[\s·_–—-]+/g,'');
  const key=id=>'elina-notebook-v1/'+book.dataset.book+'/'+id;
  const index=topics.map(t=>{
    const unit=t.closest('.unit');
    const kr=[...t.querySelectorAll('[data-ko]')].map(el=>el.dataset.ko);
    return clean([t.id,unit.id,unit.querySelector('h2 span').dataset.ko,t.dataset.english,...kr].join(' '));
  });
  const count=$('.book-count');
  function refresh(){
    query.placeholder=ko()?'이론·문제·메모 검색':'Search all notes';
    book.querySelectorAll('.recap').forEach(el=>el.hidden=!!query.value.trim());
    const terms=query.value.trim().split(/\s+/).map(clean).filter(Boolean);
    let matches=0;
    topics.forEach((t,i)=>{
      const text=index[i]+' '+clean(t.querySelector('textarea').value);
      t.hidden=!terms.every(word=>text.includes(word));
      if(!t.hidden)matches++;
    });
    units.forEach(unit=>unit.hidden=!unit.querySelector('.topic:not([hidden])'));
    count.textContent=ko()?matches+' / '+topics.length+'개 주제':matches+' of '+topics.length+' topics';
    $('.no-results').hidden=matches!==0;
    expand.textContent=expand.getAttribute('aria-pressed')==='true'?(ko()?'풀이 모두 닫기':'Hide all solutions'):(ko()?'풀이 모두 열기':'Show all solutions');
    download.hidden=!topics.some(t=>t.querySelector('textarea').value.trim());
  }
  query.addEventListener('input',()=>{
    refresh();
    if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);
    if(window.scrollY>book.querySelector('.book-grid').offsetTop)book.querySelector('.book-grid').scrollIntoView({behavior:'instant'});
  });
  expand.addEventListener('click',()=>{
    const open=expand.getAttribute('aria-pressed')!=='true';
    boxes.forEach(el=>el.open=open);
    expand.setAttribute('aria-pressed',String(open));
    refresh();
  });
  for(const topic of topics) {
    const box=topic.querySelector('.memo-box'),toggle=topic.querySelector('.memo-toggle'),field=box.querySelector('textarea'),status=box.querySelector('small');
    try{field.value=localStorage.getItem(key(topic.id))||''}catch{}
    const tag=()=>toggle.classList.toggle('has-note',!!field.value.trim());
    tag();
    toggle.addEventListener('click',()=>{
      box.hidden=!box.hidden;
      toggle.setAttribute('aria-expanded',String(!box.hidden));
      if(!box.hidden)field.focus();
    });
    field.addEventListener('input',()=>{
      try{
        if(field.value.trim())localStorage.setItem(key(topic.id),field.value);
        else localStorage.removeItem(key(topic.id));
        status.textContent=ko()?'이 브라우저에 저장됨':'Saved in this browser';
      }catch{status.textContent=ko()?'저장할 수 없습니다. 메모를 내려받으세요.':'Storage unavailable. Download notes to keep them.'}
      tag();
      download.hidden=!topics.some(t=>t.querySelector('textarea').value.trim());
    });
  }
  download.addEventListener('click',()=>{
    const text=topics.filter(t=>t.querySelector('textarea').value.trim()).map(t=>
      t.querySelector('h3').textContent+'\n'+t.querySelector('textarea').value+'\n').join('\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=book.dataset.book+'-my-notes.txt';
    a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  window.addEventListener('languagechange',()=>{refresh();book.querySelectorAll('.memo-box small').forEach(t=>t.textContent='')});
  function jump(){
    const current=document.getElementById(location.hash.slice(1));
    if(!current) return;
    if(current.matches('.unit, .topic, .ride-fit')){
      query.value='';refresh();
      requestAnimationFrame(()=>current.scrollIntoView({behavior:'instant',block:'start'}));
    }
  }
  book.querySelectorAll('.chapters nav a').forEach(a=>a.addEventListener('click',()=>{query.value='';refresh()}));
  refresh();jump();
  window.addEventListener('hashchange',jump);
})();
;(() => {
  const sigma=document.getElementById('loss-sigma');
  if (!sigma) return;
  const render=()=>{
    const s=Number(sigma.value);
    document.getElementById('loss-read').textContent=s.toFixed(1);
    document.getElementById('loss-value').textContent=(Math.log(s)+8/(s*s)).toFixed(2);
  };
  sigma.addEventListener('input',render);
  render();
})();

;(() => {
 const page=document.querySelector('.reading-page');
 const kr=()=>document.documentElement.lang==='ko';
 if(page){
   const all=page.querySelector('#open-work');
   if(all){
     const label=()=>{all.textContent=all.getAttribute('aria-pressed')==='true'?(kr()?'풀이 모두 닫기':'Collapse all'):(kr()?'풀이 모두 열기':'Expand all')};
     all.addEventListener('click',()=>{
       const val=all.getAttribute('aria-pressed')!=='true';
       page.querySelectorAll('details').forEach(t=>t.open=val);
       all.setAttribute('aria-pressed',String(val));label();
     });
     window.addEventListener('languagechange',label);
   }
   const parts=[...page.querySelectorAll('.read-prose h2')];
   const toc=[...page.querySelectorAll('.chapters nav a')];
   let current=-1,pending=false;
   function update(){
      const active=parts.filter(h=>h.getBoundingClientRect().top<window.innerHeight*0.32).length-1;
      const index=Math.max(0,active);
      pending=false;
      if(current===index)return;
      toc[current]?.removeAttribute('aria-current');
      toc[index]?.setAttribute('aria-current','location');
      current=index;
   }
   function scrollEvent(){if(!pending){pending=true;requestAnimationFrame(update)}}
   window.addEventListener('scroll',scrollEvent,{passive:true});update();
   return;
 }
 const book=document.querySelector('[data-book="foundations"]');
 if(!book)return;
 const input=book.querySelector('input[type=search]');
 const results=document.createElement('div');
 results.className='long-match';
 results.hidden=true;
 book.querySelector('.lessons').prepend(results);
 const clean=s=>s.toLowerCase().normalize('NFC').replace(/[\s·_–—-]+/g,'');
 let promise,limit=6;
 async function search(){
   const q=input.value.trim();
   results.hidden=true;
   if(!q)return;
   promise=promise || fetch('/course-notes/foundations/chapters.json?v=20261223-flow3').then(r=>r.json());
   let items;
   try {items=await promise}catch{promise=null;return}
   if(q!==input.value.trim())return;
   const terms=q.split(/\s+/).map(clean);
   const matches=items.filter(item=>terms.every(word=>clean(item.join(' ')).includes(word)));
   results.replaceChildren();
   if(!matches.length)return;
   const heading=document.createElement('p');
   heading.textContent=kr()?'한국어 상세 해설 '+matches.length+'건':'Korean walkthroughs · '+matches.length;
   results.append(heading);
   matches.slice(0,limit).forEach(([slug,id,title,topic])=>{
     const a=document.createElement('a');a.href='/course-notes/foundations/'+slug+'/#'+id;
     a.lang='ko';a.textContent=title+' · '+topic;results.append(a);
   });
   if(matches.length>limit){
     const more=document.createElement('button');
     more.textContent=kr()?'해설 더 보기':'More walkthroughs';
     more.addEventListener('click',()=>{limit+=12;search()});
     results.append(more);
   }
   results.hidden=false;
   book.querySelector('.no-results').hidden=true;
 }
 input.addEventListener('input',()=>{limit=6;search()});
 window.addEventListener('languagechange',search);
 window.addEventListener('hashchange',search);
 book.querySelectorAll('.chapters nav a').forEach(a=>a.addEventListener('click',()=>{results.hidden=true}));
})();
;(() => {
 for (const box of document.querySelectorAll('[data-done]')){
    const slot='reviewed-v1/'+location.pathname+box.dataset.done;
    const item=document.querySelector('.steps a[href="#'+box.dataset.done+'"]')?.previousElementSibling;
    const sync=()=>item?.classList.toggle('done',box.checked);
    try{
      box.checked=localStorage.getItem(slot)==='1';
      box.parentElement.hidden=false;
      box.addEventListener('change',()=>{
        try{localStorage.setItem(slot,box.checked?'1':'0');sync()}
        catch{box.checked=false;box.parentElement.hidden=true;sync()}
      });
      sync();
    }catch{}
 }
})();


;(() => {
  const root = document.getElementById('ride-fit');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const wInput = $('#fit-w'), bInput = $('#fit-b');
  const samples = [...root.querySelectorAll('.fit-observation')];
  const rows = [...root.querySelectorAll('tbody tr')];
  const targets = [2, 3, 7];
  const rate = 0.1;
  const yPixel = value => 248 - 18 * value;
  const fmt = (value, n = 2) =>
    (Math.abs(value) < 0.5 * 10 ** -n ? 0 : value).toFixed(n).replace('-', '−');
  const at = (w, b) => {
    const values = targets.map((y, x) => {
      const predicted = w * x + b, r = y - predicted;
      return {x, predicted, r, square:r*r};
    });
    const sum = fn => values.reduce((total, point) => total + fn(point), 0);
    const sse = sum(t => t.square);
    return {w, b, values, sse, mse:sse/values.length,
      dw:-2 * sum(t => t.x * t.r) / values.length,
      db:-2 * sum(t => t.r) / values.length};
  };
  let state = at(1, 2), previous = null, mode = 'start';
  function render(announce = false) {
    const ko = document.documentElement.lang.startsWith('ko');
    const {w, b, values, sse, mse, dw, db} = state;
    // Sliders display hundredths. Keep the original state for the next step.
    wInput.value = w.toFixed(2);
    bInput.value = b.toFixed(2);
    $('#fit-w-value').textContent = fmt(w);
    $('#fit-b-value').textContent = fmt(b);
    wInput.setAttribute('aria-valuetext', fmt(w) + (ko ? '분씩 증가' : ' minutes per extra stop'));
    bInput.setAttribute('aria-valuetext', fmt(b) + (ko ? '분' : ' minutes'));
    $('.fit-equation').textContent = 'ŷ = ' + fmt(w) + 'x + ' + fmt(b);
    $('.fit-mse').textContent = fmt(mse, 3);
    $('.fit-sum').textContent = fmt(sse, 3) + ' ÷ 3 = ' + fmt(mse, 3);
    $('.fit-line').setAttribute('d', 'M70 ' + yPixel(b) + 'L360 ' + yPixel(2*w+b));
    values.forEach(({predicted, r, square}, i) => {
      const sample = samples[i], py = yPixel(predicted);
      sample.querySelector('.fit-error').setAttribute('y2', String(py));
      sample.querySelector('.fit-estimate').setAttribute('cy', String(py));
      const cells = rows[i].querySelectorAll('td');
      cells[1].textContent = fmt(predicted);
      cells[2].textContent = fmt(r);
      cells[3].textContent = fmt(square);
    });
    const predictions = values.map(v => fmt(v.predicted)).join(', ');
    $('#fit-plot-description').textContent = ko
      ? '실제 시간은 2분, 3분, 7분입니다. 예측 시간은 각각 ' + predictions + '분입니다.'
      : 'Observed times are 2, 3 and 7 minutes. Predicted times in minutes are ' + predictions + '.';
    const update = $('.fit-update'), math = $('.fit-math');
    if (mode === 'step') {
      const change = 'MSE ' + fmt(previous.mse, 3) + ' → ' + fmt(mse, 3);
      update.textContent = change + (ko
        ? ' · 이전 직선의 두 기울기에 각각 0.1을 곱해 해당 계수에서 뺐습니다.'
        : ' · Subtract 0.1 times each gradient from its previous coefficient.');
      math.textContent = 'w ≈ ' + fmt(previous.w,3) + ' − 0.1 × (' + fmt(previous.dw,3) + ') ≈ ' + fmt(w,3)
        + '\nb ≈ ' + fmt(previous.b,3) + ' − 0.1 × (' + fmt(previous.db,3) + ') ≈ ' + fmt(b,3);
    } else if (mode === 'best') {
      update.textContent = ko
        ? '정차 횟수의 평균은 1, 시간의 평균은 4입니다. 평균에서 뺀 두 값의 곱을 더하면 5이고 정차 횟수의 편차 제곱합은 2입니다. 최적 직선에서는 두 기울기가 모두 0입니다.'
        : 'The means are 1 stop and 4 minutes. The centered cross-products sum to 5 and the squared stop deviations sum to 2. Both loss gradients vanish at this line.';
      math.textContent = 'w = 5 ÷ 2 = 2.5     b = 4 − 2.5 × 1 = 1.5';
    } else {
      update.textContent = ko
        ? '경사하강법은 현재 직선에서 구한 두 기울기로 계수를 동시에 갱신합니다. 학습률은 0.1입니다.'
        : 'Gradient descent updates both coefficients from the same line. The learning rate is 0.1.';
      math.textContent = '∂MSE/∂w = ' + fmt(dw,3) + '   ·   ∂MSE/∂b = ' + fmt(db,3);
    }
    if (announce) {
      $('.fit-status').textContent = (ko ? '기울기 ' : 'Slope ') + fmt(w,3)
        + (ko ? ', 절편 ' : ', intercept ') + fmt(b,3)
        + (ko ? ', 평균제곱오차 ' : ', mean squared error ') + fmt(mse,3);
    }
  }
  for (const input of [wInput, bInput]) {
    input.disabled = false;
    input.addEventListener('input', () => {
      state = input === wInput ? at(Number(input.value), state.b) : at(state.w, Number(input.value));
      mode = 'manual';
      render();
    });
    input.addEventListener('change', () => render(true));
  }
  for (const button of root.querySelectorAll('button[data-action]')) {
    button.disabled = false;
    button.addEventListener('click', () => {
      mode = button.dataset.action;
      previous = state;
      if (mode === 'step') state = at(previous.w - rate*previous.dw, previous.b - rate*previous.db);
      if (mode === 'best') state = at(2.5, 1.5);
      if (mode === 'reset') state = at(1, 2);
      render(true);
    });
  }
  window.addEventListener('languagechange', () => render());
  render();
})();
