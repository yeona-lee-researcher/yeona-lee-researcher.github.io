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
    motion.addEventListener?.('change',finish);
    window.addEventListener('pagehide',finish);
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
  function showVideo(index) {
    tabs.forEach((tab,i)=>{
      const selected=i===index;
      tab.tabIndex=selected ? 0 : -1;
      tab.setAttribute('aria-selected',String(selected));
      panels[i].hidden=!selected;
      const player=panels[i].querySelector('.player');
      const frame=player.querySelector('iframe');
      // Unmount the old player so it can't keep playing under a different title.
      if(!selected) frame?.remove();
      else if(!frame) player.append(player.querySelector('template').content.cloneNode(true));
    });
  }
  function choose(index){
    showVideo(index);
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
      const i=panels.indexOf(target);
      if(i!==-1 || !picker.querySelector('[aria-selected=true]'))showVideo(Math.max(i,0));
      if(i!==-1){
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
