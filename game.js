'use strict';
(()=>{
const $=s=>document.querySelector(s), lab=$('#lab');
const topics={formula:'공식 짝 맞추기',unit:'단위 환산'};
const tool='공기업 전기직 마스터';
const cards=[
 ['저항 양단의 전압','V = IR','옴의 법칙','6 Ω에 2 A를 흘리면 2 × 6 = 12 V입니다.'],
 ['직류 부하의 전력','P = VI','직류','24 V 전원에서 3 A를 쓰는 모터의 입력은 72 W입니다.'],
 ['평형 3상 유효전력','P = √3 VI cosφ','교류','선간전압 380 V, 선전류 10 A, 역률 0.8이면 약 5.27 kW입니다.'],
 ['역률','cosφ = P / S','정현파','유효전력 P가 8 kW, 피상전력 S가 10 kVA이면 역률은 0.8입니다.'],
 ['소비 전력량','E = Pt','일정한 전력','2 kW 히터를 3시간 가동하면 6 kWh를 소비합니다.'],
 ['유도 리액턴스','X_L = 2πfL','코일','60 Hz에서 0.1 H 코일은 약 37.7 Ω입니다.'],
 ['용량 리액턴스','X_C = 1 / (2πfC)','축전기','60 Hz에서 100 μF은 약 26.53 Ω입니다.'],
 ['동기 속도','Nₛ = 120f / p','회전기','주파수 f가 60 Hz, 극수 p가 4이면 1,800 rpm입니다.'],
 ['직렬 RL 회로의 시정수','τ = L / R','과도현상','L이 2 H, R이 4 Ω이면 시정수는 0.5초입니다.'],
 ['직렬 RC 회로의 시정수','τ = RC','과도현상','10 kΩ과 100 μF의 곱은 1초입니다.'],
 ['변압기 퍼센트 임피던스','%Z = 100 Vₛ / Vₙ','단락 시험','정격전류가 흐를 때 임피던스 전압이 22 V, 같은 쪽 정격전압이 440 V이면 5%입니다.'],
 ['전동기 효율(%)','η = 100 P출력 / P입력','에너지 변환','입력 5 kW에서 축 출력이 4.5 kW이면 효율은 90%입니다.']
];
const units=[['kW','W',1000],['A','mA',1000],['kΩ','Ω',1000],['MΩ','kΩ',1000],['kV','V',1000],['mH','H',.001],['μF','F',.000001],['ms','s',.001],['kWh','Wh',1000],['h','min',60],['min','s',60],['kVA','VA',1000]];
const fmt=x=>x!==0&&Math.abs(x)<1e-10?Number(x.toPrecision(7)).toString():Number(x.toPrecision(11)).toLocaleString('ko-KR',{maximumFractionDigits:12});
function shuffle(items){
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
let current='',round;
function equation(s){return s.replace(/X_([LC])/g,'X<sub>$1</sub>').replace(/P(출력|입력)/g,'P<sub>$1</sub>')}
function learn(){
 lab.innerHTML=`<div class="line"><h2>설비에서 만나는 전기 공식</h2><span class="tag">공식 12개</span></div>
 <div class="tiles">${cards.map(([name,f,k,ex])=>`<article class="tile"><h3>${name}<span>${k}</span></h3><b>${equation(f)}</b><p>${ex}</p></article>`).join('')}</div>
 <button class="primary" data-go="formula">공식 짝 맞추기 시작 →</button>
 <details open><summary>단위 환산표</summary><div class="measures">${units.map(([a,b,x])=>`<div>1 ${a} = <b>${fmt(x)} ${b}</b></div>`).join('')}</div>
 <div class="actions"><button data-go="unit">단위 환산 시작 →</button><button data-go="calc">계산기 열기</button></div></details>`;
}
function formulaQ([name,f,k,ex]){
 const others=shuffle(cards.filter(c=>c[1]!==f)).slice(0,3).map(c=>c[1]);
 return {q:name+'에 맞는 공식은?',answer:f,opts:shuffle([f,...others]),ex};
}
function unitQ([from,to,scale]){
 let x=pick([2.4,3.5,6,12,24,45,75,120,220,380]);
 if(Math.random()<.5){[from,to]=[to,from];x*=scale;scale=1/scale}
 const value=n=>fmt(n)+' '+to, ans=x*scale;
 const opts=shuffle([ans,ans*10,ans/10,x].map(value));
 return {q:fmt(x)+' '+from+' = ? '+to,answer:value(ans),opts,ex:'1 '+from+'은 '+(scale>=1?fmt(scale)+' '+to:'1/'+fmt(1/scale)+' '+to)+'입니다. '+fmt(x)+(scale>=1?' × '+fmt(scale):' ÷ '+fmt(1/scale))+' = '+value(ans)};
}
function start(){
 const formula=current==='formula';
 window.FX?.reset();
 round={i:0,correct:0,streak:0,best:0,wrong:[],t:Date.now(),list:shuffle(formula?cards:units).slice(0,8).map(formula?formulaQ:unitQ)};
 ask();
}
function ask(){
 const r=round, item=r.list[r.i];
 r.lock=false;
 lab.innerHTML=`<section class="panel">
 <div class="line"><h2>${topics[current]}</h2><span class="tag" id="status"></span></div>
 <div class="meter"><i style="width:${r.i/8*100}%"></i></div>
 <div class="line"><b>문제 ${r.i+1} / 8</b><small>한 번만 고를 수 있어요</small></div>
 <h3 class="qtext">${item.q}</h3>
 <div class="pairs">${item.opts.map((v,i)=>`<button class="choice" data-pick="${i}">${equation(v)}</button>`).join('')}</div>
 <div id="feed" aria-live="polite"></div></section>`;
 status();
}
function status(){$('#status').textContent='정답 '+round.correct+'개 · '+round.streak+'연속'}
function choose(el){
 const r=round;
 if(r.lock||r.done)return;
 r.lock=true;
 const item=r.list[r.i],got=item.opts[+el.dataset.pick],ok=got===item.answer;
 lab.querySelectorAll('.choice').forEach((b,i)=>{
  b.disabled=true;
  if(item.opts[i]===item.answer)b.classList.add('correct');
 });
 el.classList.add('picked');
 if(ok){r.correct++;r.streak++;r.best=Math.max(r.best,r.streak)}
 else{r.streak=0;el.classList.add('wrong');r.wrong.push({...item,n:r.i+1,got})}
 status();
 $('.meter i').style.width=(r.i+1)/8*100+'%';
 $('#feed').innerHTML=`<div class="explain"><strong>${ok?'정답입니다':'다시 살펴보세요'} · ${equation(item.answer)}</strong>${item.ex}</div><div class="actions"><button class="primary next" id="next">${r.i===7?'결과 보기':'다음 문제 →'}</button></div>`;
 $('#next').onclick=()=>{if(!r.lock||r.done)return;if(++r.i===8)finish();else ask();lab.focus({preventScroll:true})};
 if(innerWidth<=640)$('#next').scrollIntoView({block:'nearest'});
 if(ok)window.FX?.ok(el);else window.FX?.no(el);
}
function finish(){
 const r=round;if(r.done)return;r.done=true;
 const score=Math.round(r.correct*100/8),mode=tool+' — '+topics[current];
 const result={mode,score,correct:r.correct,total:8,wrong:r.wrong.map(w=>w.n+'번 '+w.q+' '+w.got+' → '+w.answer),durationSec:Math.round((Date.now()-r.t)/1000)};
 lab.innerHTML=`<section class="panel"><h2>${topics[current]} 결과</h2>
 <div class="score">${score}점</div><p>8문제 중 ${r.correct}개 정답 · 최고 ${r.best}연속 · ${result.durationSec}초</p>
 <div id="award"></div><div id="review">${r.wrong.map(w=>`<div class="review"><h3>${w.n}. ${w.q}</h3><p>내 답 · ${equation(w.got)}</p><b>정답 · ${equation(w.answer)}</b><p>${w.ex}</p></div>`).join('')||'<p>모두 맞혔습니다!</p>'}</div>
 <div class="actions"><button class="primary" id="again">다시 도전</button><button data-go="learn">공식 복습</button><button data-go="calc">계산기</button></div></section>`;
 $('#again').onclick=start;
 if(window.Rank){$('#award').innerHTML=Rank.resultBox(Rank.award(score,{mode}));$('#tier').innerHTML=Rank.badge()}
 window.ResultCollector?.attach($('#review'),()=>result,{mode,extra:[topics[current]],id:'rcBtn'});
 window.FX?.banner({icon:'⚡',title:topics[current]+' 완료',sub:r.correct+' / 8 정답 · 최고 '+r.best+'연속',stars:FX.starsFor(r.wrong.length),btn:'결과 확인'});
}

const calcTypes=[
 {name:'역률',note:'정현파 교류에서 같은 운전점의 유효전력과 피상전력을 넣으세요.',labels:['유효전력 P (kW)','피상전력 S (kVA)'],sample:[8,10],eq:'cosφ = P / S',
 solve:([p,s])=>s===0||p>s?'피상전력은 0보다 크고 유효전력 이상이어야 합니다.':[fmt(p/s*100)+' %',fmt(p)+' ÷ '+fmt(s)+' = '+fmt(p/s),'무효전력의 크기 ≈ '+fmt(Math.sqrt((s-p)*(s+p)))+' kvar']},
 {name:'전압강하',note:'평형 3상 3선식, 지상 부하의 선간전압 강하 근삿값입니다. R과 X는 한 상의 전체 선로 값입니다.',labels:['선전류 I (A)','한 상의 저항 R (Ω)','한 상의 리액턴스 X (Ω)','역률 cosφ (0~1)'],sample:[20,.3,.1,.8],eq:'ΔV ≈ √3 I (R cosφ + X sinφ)',
 solve:([i,r,x,c])=>{
  if(c>1)return '역률은 0부터 1 사이의 소수로 입력하세요.';
  const s=Math.sqrt(1-c*c),v=Math.sqrt(3)*i*(r*c+x*s);
  return ['≈ '+Number(v.toPrecision(6))+' V','sinφ = √(1 − '+fmt(c)+'²) ≈ '+fmt(s),'√3 × '+fmt(i)+' × ('+fmt(r)+' × '+fmt(c)+' + '+fmt(x)+' × '+fmt(s)+')'];
 }},
 {name:'%임피던스',note:'변압기 단락 시험에서 정격전류가 흐를 때 측정한 전압과 같은 권선 쪽의 정격전압을 넣으세요.',labels:['임피던스 전압 Vₛ (V)','정격전압 Vₙ (V)'],sample:[22,440],eq:'%Z = 100 Vₛ / Vₙ',
 solve:([v,n])=>n===0?'정격전압은 0보다 커야 합니다.':[fmt(100*v/n)+' %','100 × '+fmt(v)+' ÷ '+fmt(n),'단위법 임피던스 = '+fmt(v/n)+' pu']}
];
function calculator(idx=0){
 const t=calcTypes[idx];
 lab.innerHTML=`<section class="panel"><h2>전기 계산기</h2><div class="sub">${calcTypes.map((a,i)=>`<button aria-pressed="${i===idx}" data-calc="${i}">${a.name}</button>`).join('')}</div>
 <p>${t.note}</p><div class="calc"><div>
 <div class="inputs">${t.labels.map((l,i)=>`<label>${l}<input type="number" inputmode="decimal" min="0" step="any" value="${t.sample[i]}"></label>`).join('')}</div>
 <button id="resetSample">예제 값 복원</button></div>
 <div class="reading" role="status" aria-live="polite"></div></div>
 <small>학습용 계산입니다. 값을 바꾸면 결과가 바로 달라집니다.</small></section>`;
 const inputs=[...lab.querySelectorAll('input')],out=$('.reading');
 function update(){
  const v=inputs.map(el=>el.valueAsNumber);
  const a=v.some(n=>!Number.isFinite(n)||n<0||n>1e9||(n>0&&n<1e-9))?'각 칸에 0 또는 0.000000001~1,000,000,000 사이의 수를 입력하세요.':t.solve(v);
  out.classList.toggle('err',typeof a==='string');
  if(typeof a==='string')out.textContent=a;
  else out.innerHTML=`${t.name}<b>${a[0]}</b><p>${t.eq}</p><p>${a[1]}</p><p>${a[2]}</p>`;
 }
 inputs.forEach(el=>el.oninput=update);
 $('#resetSample').onclick=()=>{inputs.forEach((el,i)=>el.value=t.sample[i]);update()};
 update();
}
function go(page){
 if(page===current&&round&&!round.done)return;
 if(round&&!round.done&&!confirm('지금까지 푼 문제를 닫고 이동할까요?'))return;
 current=page;round=null;
 document.querySelectorAll('.tab').forEach(b=>{b.classList.toggle('on',b.dataset.go===page);b.setAttribute('aria-pressed',b.dataset.go===page)});
 if(page==='learn')learn();else if(page==='calc')calculator();else start();
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-go')){go(b.dataset.go);lab.focus({preventScroll:true});document.querySelector('nav').scrollIntoView({block:'start'})}
 else if(b.hasAttribute('data-calc'))calculator(+b.dataset.calc);
 else if(b.hasAttribute('data-pick'))choose(b);
});
window.BACKBAR_ATHOME=()=>current==='learn';
window.BACKBAR_HOME=()=>go('learn');
$('#home').href='index.html'+location.search;
if(window.Rank)$('#tier').innerHTML=Rank.badge();
go('learn');
})();
