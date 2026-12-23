(()=>{
function garden(root,ko=true){
 const T=(k,e)=>ko?k:e;
 const names='ABCDEF',modes=[T('바로 종합','Direct'),T('혼자 수정','Private'),T('전체 공유','All peers'),T('세 마을','Villages')];
 let m=Number(root.dataset.mode??3),a=Number(root.dataset.seat??0);
 const pts=[[80,40],[178,40],[228,126],[178,212],[80,212],[30,126]];
 root.innerHTML='<div class="ag-modes" role="group" aria-label="'+T('공유 방식','Sharing rule')+'">'+modes.map((n,i)=>'<button type="button" data-m="'+i+'">'+n+'</button>').join('')+'</div><div class="ag-body"><div class="ag-map"><svg aria-hidden="true" viewBox="0 0 258 252"></svg>'+pts.map(([x,y],i)=>'<button type="button" data-a="'+i+'" aria-label="'+T('에이전트 ','Agent ')+names[i]+'" style="left:'+x/258*100+'%;top:'+y/252*100+'%">'+names[i]+'</button>').join('')+'</div><div class="ag-read" aria-live="polite"></div></div><div class="ag-help">'+T('A~F를 누르면 선택한 사람이 받는 글이 보여. 선은 동료가 보낸 초안이야.','Choose A–F to trace incoming peer drafts. Each line is one draft sent to the selected reader.')+'</div>';
 function draw(){
  root.dataset.mode=m;root.dataset.seat=a;
  const people=[0,1,2,3,4,5];
  const peers=people.filter(j=>j!==a&&(m===2||(m===3&&((a^1)===j||j%2===a%2))));
  const [x,y]=pts[a];
  let path='';
  if(m===3)for(let i of [0,2,4])path+='<line x1="'+pts[i][0]+'" y1="'+pts[i][1]+'" x2="'+pts[i+1][0]+'" y2="'+pts[i+1][1]+'" stroke="'+['#d4e5ff','#ccebe5','#ffe4cb'][i/2]+'" stroke-width="56" stroke-linecap="round"/>';
  if(m===0){
    for(let [u,v] of pts)path+='<line x1="'+u+'" y1="'+v+'" x2="129" y2="126" stroke="#6e8cc2" stroke-width="2"/>';
    path+='<circle cx="129" cy="126" r="27" fill="#14386e"/><text fill="white" font-size="13" x="129" y="131" text-anchor="middle">'+T('진행자','Chair')+'</text>';
  }
  if(m===1)for(let [u,v] of pts)path+='<circle cx="'+u+'" cy="'+v+'" r="26" stroke="#81a6cf" fill="none" stroke-width="2" stroke-dasharray="5 3"/>';
  for(let j of peers){
    const [u,v]=pts[j],angle=Math.atan2(y-v,x-u)*180/Math.PI,len=Math.hypot(x-u,y-v);
    path+='<g transform="translate('+u+' '+v+') rotate('+angle+')"><path stroke="#295eae" stroke-width="2.4" d="M 18 0 H '+(len-23)+'"/><path fill="#295eae" d="M '+(len-21)+' 0 l -10 -5 v 10 z"/></g>';
  }
  root.querySelector('svg').innerHTML=path;
  for(let b of root.querySelectorAll('[data-m]'))b.setAttribute('aria-pressed',String(+b.dataset.m===m));
  for(let b of root.querySelectorAll('[data-a]')){
    b.setAttribute('aria-pressed',String(+b.dataset.a===a));b.classList.toggle('sending',peers.includes(+b.dataset.a));
  }
  const from=peers.map(i=>names[i]).join(' · ');
  const line=m===0?T(names[a]+' → 진행자',names[a]+' → Chair'):m===1?T(names[a]+' 혼자 수정',names[a]+' revises alone'):from+' → '+names[a];
  const desc=[T('진행자가 여섯 초안을 바로 합쳐.','The chair combines all six drafts.'),T('각자 자기 글만 보고 고쳐.','Each writer revises privately.'),T('내 초안과 다섯 동료의 글을 읽어.','Read your draft and all five peers.'),T('내 글과 같은 마을 한 명, 다른 마을에서 한 명씩 읽어.','Read your draft, your partner and one writer from each other village.')][m];
  const metric=(label,calc)=>'<div><small>'+label+'</small><strong>'+calc+'</strong></div>';
  root.querySelector('.ag-read').innerHTML='<b>'+line+'</b><p>'+desc+'</p>'+metric(T('팀 전체 동료 전달','Team peer deliveries'),'6 × '+peers.length+' = '+(6*peers.length))+metric(T('생성 호출 · 채점 제외','Generation calls · no judging'),m?'6 + 6 + 1 = 13':'6 + 1 = 7');
 }
 root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{m=+b.dataset.m;draw()});
 root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{a=+b.dataset.a;draw()});
 draw();
}

 const map=document.querySelector('.ag-widget');
 if(!map)return;
 const refresh=()=>garden(map,document.documentElement.lang==='ko');
 refresh();
 window.addEventListener('languagechange',refresh);
})();