'use strict';
const $=id=>document.getElementById(id), R=CaseRules;
const names={E:'东闸',S:'南闸',W:'西闸'};
const notes=[
 ['灯塔 · 镜组标定','21:00 灯光正对 030°，之后每分钟顺时针转 30°。正北为 000°，只在整分钟读数恰好等于闸线方位时，才算被照亮。'],
 ['东闸 · 航道图','东闸 090°，南闸 180°，西闸 270°。过闸至靠泊的基础航时分别为东 7、南 9、西 9 分钟。每艘船只能走笔录右上角列出的两条线路之一。'],
 ['南堤 · 潮位表','重载船航时加 2 分钟。若在 21:16 之前过闸，逆潮再加 3 分钟，21:16 起不加。两项可叠加。船舶全程不停航，不能等待。'],
 ['西闸 · 封航电报','闸楼钟比港口标准时慢 1 分钟。按闸楼钟，东闸 21:12–15、南闸 21:04–08、西闸 21:15–19 封闭。起始分钟封闭，结束分钟立即恢复。只检查过闸瞬间。'],
 ['引航船 · 靠泊簿','码头钟比港口标准时快 2 分钟。按码头钟，雁尾号 21:31 轻载，白桦号 21:26 轻载，浮鲸号 21:30 重载，银鲱号 21:16 重载。']
];
const brief='四艘船都已安全靠泊，通行路线、载重和靠泊记录可信。唯一可疑的是船员关于过闸时正好被照亮的说法。';
let harbor,found,proof,tab,solved,attempts;
const routeList=s=>[...s.routes].map(k=>names[k]).join(' / ');
const num=i=>String(i+1).padStart(2,'0');
const opt=(v,s)=>'<option value="'+v+'">'+s+'</option>';
const gateOptions=s=>[...s.routes].map(k=>opt(k,names[k])).join('');
const times=()=>opt('','过闸时刻')+Array.from({length:36},(_,m)=>opt(m,R.time(m))).join('');
const now=()=>Number($('time').value);
let ticker=null,chosen=-1;
function pause(){
  clearInterval(ticker);ticker=null;
  $('run').setAttribute('aria-pressed','false');
  $('run').title='播放灯光回放';$('run').setAttribute('aria-label',$('run').title);
}
$('run').onclick=()=>{
  if(ticker!==null){pause();return}
  if(now()===35)display(0);
  $('run').title='暂停回放';$('run').setAttribute('aria-label',$('run').title);
  $('run').setAttribute('aria-pressed','true');
  ticker=setInterval(()=>{display(now()+1,true);if(now()===35)pause()},1120);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function display(m,auto=false){
  if(!auto)pause();
  $('time').value=m;
  $('clock').textContent=R.time(now());
  timepiece.style.setProperty("--min",now()*6+"deg");timepiece.style.setProperty("--hour",270+now()*.5+"deg");
  $('time').style.setProperty('--at',100*now()/35+'%');
  const deg=R.angle(now());
  $('bearing').textContent=String(deg).padStart(3,'0')+'°';
  harbor.setAngle(deg,auto);
}
function trace(i){
  chosen=i;
  const routes=i<0?'':R.ships[i].routes;
  document.querySelectorAll('.card button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  harbor.buttons.forEach((b,j)=>b.classList.toggle('traced',!!routes&&!!j&&j<4&&routes.includes(' ESW'[j])));
  harbor.trace?.(routes);
  $('traceLabel').textContent=i<0?'点选船名，核对闸口':R.ships[i].name+'　·　'+routeList(R.ships[i]);
}
function dialog(label,title,body,buttons){
  pause();
  $('dialog').classList.toggle('closed',solved&&title.includes('白桦'));
  $('detail').innerHTML='<small>'+label+'</small><h2>'+title+'</h2>'+body.map(p=>'<p>'+p+'</p>').join('');
  $('actions').replaceChildren();
  buttons.forEach(([text,fn],i)=>{
    const b=document.createElement('button');b.textContent=text;
    if(i===buttons.length-1)b.className='gold';
    b.onclick=()=>{$('dialog').close();if(fn)fn()};$('actions').appendChild(b);
  });
  if(!$('dialog').open)$('dialog').showModal();
  $('dialog').scrollTop=0;
}
function openTab(name){
  if(name!==tab&&chosen>=0)trace(-1);
  if(name==='proof')pause();
  tab=name;
  for(const b of document.querySelectorAll('[data-tab]')){
    const active=b.dataset.tab===name;
    b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active);
    $(b.dataset.tab).hidden=!active;
  }
  $('pages').scrollTop=0;
  $('feedback').textContent='';
  $('primary').textContent=name==='proof'?(solved?'回顾推理':'提交推理　→'):'核对证据　→';
}
function updateNotes(){
  $('count').textContent=found.length+'/5';
  $('notes').replaceChildren();
  notes.forEach(([title,text],i)=>{
    const known=found.includes(i),b=harbor.buttons[i];
    b.classList.toggle('found',known);b.setAttribute('aria-pressed',known);
    const note=document.createElement(known?'details':'button');
    note.className='note'+(known?'':' locked');
    if(known){note.open=true;note.innerHTML='<summary>'+num(i)+'　'+title+'</summary><p>'+text+'</p>'}
    else {note.textContent=num(i)+'　'+title.split(' · ')[0]+'　 /　前往调查 ↗';note.onclick=()=>inspect(i)}
    $('notes').appendChild(note);
  });
}
function inspect(i){
  if(window.nightWatch?.investigate(i))return;
  if(!found.includes(i))found.push(i);
  harbor.pulse?.(i);
  updateNotes();$('feedback').textContent='';
  dialog('物证 '+num(i)+'　 /　已归档 '+found.length+' / 5',notes[i][0],[notes[i][1]],[['翻阅物证',()=>openTab('evidence')],['返回港口']]);
}
function proofView(){
  const who=R.ships.find(s=>s.id===proof.id);
  $('proof').innerHTML='<div class="folio"><small>过闸记录复核</small><span>全部使用港口标准时</span></div>'+
  '<label class="proofline">矛盾证词<select id="accused">'+opt('','请选择船只')+R.ships.map(s=>opt(s.id,s.name)).join('')+'</select></label>'+
  '<p class="copy">先由靠泊时间反推每条路线的全部过闸分钟。对可疑船逐条排除，为其余每船各给一条可行路线。</p>';
  $('accused').value=proof.id;
  $('accused').onchange=e=>{
    proof.id=e.target.value;proof.exclusions=[];proof.others={};$('feedback').textContent='';proofView();
  };
  if(!who)return;
  $('proof').insertAdjacentHTML('beforeend','<div class="formbox"><h3>01　排除 '+who.name+' 的全部可能</h3>'+
    '<div class="proofline"><select id="gate" aria-label="排除路线">'+gateOptions(who)+'</select><select id="at" aria-label="排除时刻">'+times()+'</select></div>'+
    '<div class="proofline"><select id="why" aria-label="排除原因">'+opt('dark','灯光未对准')+opt('closed','闸口封闭')+'</select><button class="add" id="add">＋ 添加证据</button></div><div id="chips"></div></div>'+
    '<div class="formbox" id="valid"><h3>02　还原另三艘船的过闸记录</h3></div>');
  function chips(){
    $('chips').replaceChildren();
    proof.exclusions.forEach(({key,m,why},i)=>{
      const b=document.createElement('button');b.className='chip';
      b.textContent=names[key]+' '+R.time(m)+' · '+(why==='dark'?'未照亮':'封闭')+'　×';
      b.onclick=()=>{proof.exclusions.splice(i,1);chips();$('feedback').textContent=''};$('chips').appendChild(b);
    });
  }
  chips();
  $('add').onclick=()=>{
    if(!$('at').value){$('feedback').textContent='选择一个港口标准时刻。';return}
    const key=$('gate').value,m=+$('at').value,why=$('why').value;
    proof.exclusions=proof.exclusions.filter(x=>x.key!==key||x.m!==m);
    proof.exclusions.push({key,m,why});chips();$('feedback').textContent='';
  };
  $('at').onchange=e=>{if(e.target.value)display(+e.target.value)};
  for(const s of R.ships.filter(s=>s!==who)){
    const row=document.createElement('div');row.className='proofline';
    row.innerHTML='<span>'+s.name+'</span><select id="g'+s.id+'" aria-label="'+s.name+'路线">'+opt('','路线')+gateOptions(s)+'</select>'+
      '<select id="t'+s.id+'" aria-label="'+s.name+'时间">'+times()+'</select>';
    $('valid').appendChild(row);
    const g=$('g'+s.id),t=$('t'+s.id);
    const change=()=>{proof.others[s.id]={key:g.value,m:t.value===''?null:+t.value};if(t.value)display(+t.value);$('feedback').textContent=''};
    g.onchange=change;t.onchange=change;
  }
}
function conclusion(){
  if(window.nightWatch)return window.nightWatch.complete();
  dialog('雾港港务局　·　结案记录','白桦号的证词不成立',[
    '码头钟 21:26 对应港时 21:24。白桦号若走东闸，可在 21:14 或 21:17 过线。前者灯光对准但封航，后者已开闸但灯光转到了南方。若走西闸，只能在 21:12 过线，此时灯光指向 030°。',
    '其余三船都能被照亮。雁尾在西闸 21:20，浮鲸在南闸 21:17，银鲱在东闸 21:02。雁尾恰好赶上西闸重开。',
    '物证 5 / 5　　提交 '+attempts+' 次'
  ],[['查看卷宗'],['再玩一次',reset]]);
}
function submit(){
  if(tab!=='proof'){openTab('proof');return}
  if(solved){conclusion();return}
  const result=R.grade(proof,found);
  if(result==='missing'){$('feedback').textContent='物证未齐。请先调查全部五处标记。';return}
  if(result==='incomplete'){$('feedback').textContent='请选择矛盾证词，并补齐其余船的过闸记录。';return}
  attempts++;
  if(result!=='solved'){$('feedback').textContent='证据链尚未闭合。检查两座钟的偏差、潮汐分段和封航边界，别漏掉同一路线的第二种过闸时间。';return}
  solved=true;
  $('proof').querySelectorAll('select,button').forEach(b=>b.disabled=true);
  $('primary').textContent='回顾推理';$('feedback').textContent='已结案 · 全部证据通过核验';conclusion();
}
function reset(){
  clearRare();extras.clear();sealTaps=0;found=[];attempts=0;solved=false;proof={id:'',exclusions:[],others:{}};
  trace(-1);harbor.home();display(2);updateNotes();proofView();openTab('witness');
}
document.querySelector('#witness .folio span').id='traceLabel';
$('cards').innerHTML=R.ships.map((s,i)=>'<article class="card"><button type="button" aria-pressed="false" aria-label="在海图上查看'+s.name+'允许的闸口"><span class="plate">'+vessel(i)+'</span><span class="row"><strong>'+s.name+'</strong><small>'+s.role+'</small><span class="route">'+routeList(s)+'</span></span><span class="quote">“'+s.quote+'”</span></button></article>').join('');
document.querySelectorAll('.card button').forEach((b,i)=>b.onclick=()=>{
  trace(chosen===i?-1:i);
  if(chosen!==-1&&matchMedia('(max-width:900px)').matches)$('stage').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
$('help').onclick=()=>dialog('第七卷　·　专家级','一份不可能的证词',[brief,
  '拖动海面旋转港口，点五处编号取证。点船名可在图上标出获准的两处闸口，再点一次收起。按三角键逐分回放灯光，按左右箭头微调。所有船都在港时 21:00–21:35 的整分钟过闸。',
  '在推理页为可疑船的每一个可能时刻添加一条排除依据，包括同一航线在不同潮段的可能解。点证据条可删除。切换标签会保留草稿，换船会清空推演。'],[['明白了']]);
$('reset').onclick=()=>dialog('重新调查','清空本次调查？',['物证和推演记录会一并清空。'],[['取消'],['确认重开',reset]]);
$('time').onpointerdown=pause;
$('time').oninput=e=>display(+e.target.value);$('prev').onclick=()=>display(now()-1);$('next').onclick=()=>display(now()+1);
$('home').onclick=()=>harbor.home();$('left').onclick=()=>harbor.rotate(-Math.PI/6);$('right').onclick=()=>harbor.rotate(Math.PI/6);
$('out').onclick=()=>harbor.scale(-.1);$('in').onclick=()=>harbor.scale(.1);
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>openTab(b.dataset.tab));$('primary').onclick=submit;
document.addEventListener('keydown',e=>{
  if($('dialog').open||['INPUT','SELECT'].includes(e.target.tagName))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();display(now()+(e.key==='ArrowRight'?1:-1))}
});
if(document.querySelector('canvas').getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})){
  harbor=buildHarbor(document.querySelector('canvas'),$('pins'),inspect);
}else{
  $('fallback').hidden=false;document.querySelector('.mapcontrols').hidden=true;
  const buttons=notes.map(([name],i)=>{
    const b=document.createElement('button');b.className='pin';b.dataset.site=i;b.textContent=num(i)+' '+name.split(' · ')[0];b.style.cssText='left:'+([50,82,50,18,50][i])+'%;top:'+([25,65,85,65,70][i])+'%';
    b.onclick=()=>inspect(i);$('pins').appendChild(b);return b;
  });
  harbor={buttons,home(){},setAngle(){}};
}
reset();
