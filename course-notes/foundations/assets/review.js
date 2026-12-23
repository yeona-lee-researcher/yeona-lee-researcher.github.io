(()=>{
 const q=s=>document.querySelector(s), qa=(s,o=document)=>[...o.querySelectorAll(s)];
 const kr=()=>document.documentElement.lang==='ko';
 const search=q('#room-find');
 if(search){
  const fold=t=>t.normalize('NFC').toLowerCase().replace(/[\s·._–—-]/g,'');
  const books=qa('.book-row').map(el=>({el,details:el.querySelector('details'),items:qa('li',el).map(item=>[item,fold([item.dataset.terms,el.id,el.querySelector('h2 [data-ko]').dataset.ko,el.querySelector('h2').textContent,item.querySelector('[data-ko]').dataset.ko,item.textContent,decodeURIComponent(item.querySelector('a').hash)].join(' '))])}));
  // Capture both languages even if loaded with the Korean preference.
  let filtering=false;
  const filter=()=>{
   const terms=search.value.trim().split(/\s+/).map(fold).filter(Boolean);
   let count=0;
   for(const b of books){
    const before=count;
    for(const [item,label] of b.items){
     item.hidden=!terms.every(term=>label.includes(term));
     if(!item.hidden) count++;
    }
    b.el.hidden=before===count;
    if(terms.length){if(!filtering)b.was=b.details.open;b.details.open=!b.el.hidden}
    else if(filtering)b.details.open=b.was;
   }
   filtering=!!terms.length;
   q('#room-total').textContent=String(count);
  };
  search.addEventListener('input',filter);filter();
 }
})();
