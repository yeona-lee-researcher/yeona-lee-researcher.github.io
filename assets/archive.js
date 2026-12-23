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
  setLanguage(readLanguage());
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
    if(current.matches('.unit, .topic')){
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
