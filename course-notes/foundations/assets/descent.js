;(() => {
  const lab = document.getElementById('ride-steps');
  if(!lab) return;
  const get = name => lab.querySelector('[data-slot="'+name+'"]');
  const all = [0,1,2];
  const y = [2,3,7];
  const presets = Array.from(lab.querySelectorAll('button[data-batch]'));
  const start = Array.from(lab.querySelectorAll('button[data-start]'));
  const num = (v, d=3) => (Math.abs(v)<0.5*10**(-d)?0:v).toFixed(d).replace('-','−');
  const pair = (a,c) => '('+num(a)+', '+num(c)+')';
  const eq = (b,w) => num(b)+' '+(w<0?'−':'+')+' '+num(Math.abs(w))+'x';
  const mean = v => v.reduce((s,n)=>s+n,0)/v.length;
  function experiment(b,w,chosen,eta) {
    const now=all.map(x=>b+w*x);
    const err=now.map((v,x)=>v-y[x]);
    const db=mean(chosen.map(x=>2*err[x]));
    const dw=mean(chosen.map(x=>2*x*err[x]));
    const nb=b-eta*db,nw=w-eta*dw;
    const then=all.map(x=>nb+nw*x);
    const before=mean(err.map(e=>e*e));
    const after=mean(then.map((v,x)=>(v-y[x])**2));
    return {db,dw,nb,nw,now,then,before,after};
  }
  let b=2,w=1,chosen=all,move=0,next;
  const put=(id,value)=>{get(id).textContent=value};
  function lineChart(oldLine,newLine){
    const hi=Math.max(...oldLine,...newLine,8),lo=Math.min(...oldLine,...newLine,0);
    const step=Math.max(1,Math.ceil((hi-lo)/5));
    const min=Math.floor(lo/step)*step, max=Math.ceil(hi/step)*step;
    const X=i=>64+138*i, Y=v=>198-175*(v-min)/(max-min);
    const grid=[];
    for(let v=min;v<=max;v+=step)grid.push('<path d="M43 '+Y(v)+'H364" stroke="#cedbf1"/><text x="32" y="'+(Y(v)+5)+'" text-anchor="end">'+v+'</text>');
    const line=(data,ink,dash)=>'<line x1="64" y1="'+Y(data[0])+'" x2="340" y2="'+Y(data[2])+'" stroke="'+ink+'" stroke-width="3.2" stroke-dasharray="'+dash+'"/>';
    const dots=all.map(x=>'<circle cx="'+X(x)+'" cy="'+Y(y[x])+'" r="6" fill="'+(chosen.includes(x)?'#11294e':'#fff')+'" stroke="#11294e" stroke-width="2"/><text x="'+X(x)+'" y="226" text-anchor="middle">'+x+'회</text>').join('');
    get('chart').innerHTML=grid.join('')+line(oldLine,'#ae561e','7 5')+line(newLine,'#245dcc','none')+dots;
    get('chart').setAttribute('aria-label','실제 시간 2, 3, 7분. 현재 예측 '+oldLine.map(v=>num(v)).join(', ')+'분. 다음 예측 '+newLine.map(v=>num(v)).join(', ')+'분.');
  }
  function render(){
    const eta=Number(get('rate').value);
    const {db,dw,nb,nw,now,then,before,after}=next=experiment(b,w,chosen,eta);
    put('rate-out',eta.toFixed(2));
    put('count',move+'번 이동');
    put('grad',pair(db,dw));
    put('this',eq(b,w));put('next',eq(nb,nw));
    put('start-mse',num(before));put('end-mse',num(after));
    const keys=chosen.join('');
    presets.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.batch===keys)));
    start.forEach(t=>t.setAttribute('aria-pressed',String(!move&&((t.dataset.start==='best')===(b===1.5)))));
    const mode=chosen.length===1?'SGD':chosen.length===3?'GD':'미니배치';
    const note=after>before+1e-9?'전체 오차가 커졌어. 고른 날과 나머지 날의 변화를 비교해 봐.':
       after<before-1e-9?'전체 오차가 줄었어. 세 날이 각각 얼마나 달라졌는지 확인해 봐.':
       Math.abs(db)+Math.abs(dw)<1e-9?(chosen.length===3?'두 기울기가 모두 0이어서 지금 선이 그대로야.':'고른 날의 기울기는 0이야. 다른 날도 확인해 봐.'):'평균제곱오차가 같아도 직선은 움직일 수 있어.';
    put('what',mode+' · '+chosen.length+'개 기록으로 기울기를 계산했어. '+note);
    put('calc-b','b′ = '+num(b)+' − '+eta.toFixed(2)+' × ('+num(db)+') = '+num(nb));
    put('calc-w','w′ = '+num(w)+' − '+eta.toFixed(2)+' × ('+num(dw)+') = '+num(nw));
    get('values').innerHTML=all.map(x=>'<tr class="'+(chosen.includes(x)?'used':'')+'"><th scope="row">'+(x+1)+'일차</th><td>'+y[x]+'</td><td>'+num(now[x])+'</td><td>'+num(then[x])+'</td><td>'+num((then[x]-y[x])**2)+'</td></tr>').join('');
    lineChart(now,then);
    get('keep').disabled=Math.max(Math.abs(nb),Math.abs(nw))>100;
    if(get('keep').disabled)put('what','예측이 너무 커졌어. 학습률을 줄이거나 출발점을 다시 골라 보자.');
    get('undo').disabled=move===0;
  }
  const stack=[];
  start.forEach(el=>el.addEventListener('click',()=>{
    [b,w]=el.dataset.start==='best'?[1.5,2.5]:[2,1];
    move=0;stack.length=0;render();
  }));
  presets.forEach(el=>el.addEventListener('click',()=>{chosen=el.dataset.batch.split('').map(Number);render()}));
  get('rate').addEventListener('input',render);
  get('random').addEventListener('click',()=>{chosen=[Math.floor(3*Math.random())];render()});
  get('keep').addEventListener('click',()=>{
    stack.push([b,w]);b=next.nb;w=next.nw;move++;render();
  });
  get('undo').addEventListener('click',()=>{if(stack.length){[b,w]=stack.pop();move--;render()}});
  get('reset').addEventListener('click',()=>{
    b=2;w=1;move=0;stack.length=0;chosen=all;get('rate').value='0.1';render();
  });
  render();
  lab.hidden=false;
})();
