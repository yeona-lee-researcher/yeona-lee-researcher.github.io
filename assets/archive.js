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
  if (!sigma) return;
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
  sigma.addEventListener('input', drawTrip);
  window.addEventListener('languagechange', drawTrip);
  drawTrip();
})();

;(() => {
  const toc=document.querySelector('.course-index');
  if (!toc) return;
  const topics=[...toc.querySelectorAll('a[href^="#"]')];
  const pages=topics.map(a=>document.getElementById(a.hash.slice(1)));
  const nav=document.createElement('nav');
  nav.className='reading-nav';
  pages.at(-1).after(nav);
  let selected=0;
  function updateNav(){
    const ko=document.documentElement.lang==='ko';
    nav.setAttribute('aria-label',ko?'노트 이동':'Note navigation');
    nav.replaceChildren();
    const add=(href,cls,label)=>{
      const a=document.createElement('a');
      a.href=href;
      a.className=cls;
      a.textContent=label;
      nav.append(a);
    };
    const prev=topics[selected-1],next=topics[selected+1];
    if (prev) add(prev.hash,'prev-note','← '+prev.textContent);
    add('#contents','back-index',ko?'목차':'Index');
    if (next) add(next.hash,'next-note',next.textContent+' →');
  }
  function selectNote(scroll) {
    const index=topics.findIndex(a=>a.hash===location.hash);
    if(index<0 && location.hash && nav.childElementCount) return;
    selected=Math.max(index,0);
    pages.forEach((page,i)=>{
      page.hidden=i!==selected;
      if(i===selected) topics[i].setAttribute('aria-current','location');
      else topics[i].removeAttribute('aria-current');
    });
    updateNav();
    if(index>=0 && scroll) {
      const active=pages[index];
      active.tabIndex=-1;
      active.focus({preventScroll:true});
      active.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  selectNote(true);
  window.addEventListener('hashchange',()=>selectNote(true));
  window.addEventListener('languagechange',updateNav);
})();
