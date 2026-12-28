'use strict';
window.nightWatch=(()=>{
 const key='harbor.fullcase.v11',originalGuide=$('help').onclick;
 const one=(q)=>document.querySelector(q),tabs=[...document.querySelectorAll('[data-tab]')];
 const fresh=()=>({chapter:0,started:false,ending:'',drafts:chapters.map(()=>({seen:[],answers:{},strips:[],possible:[],path:[4],hint:0,memo:''}))});
 let state=fresh(),storage=true;
 try{const o=JSON.parse(localStorage.getItem(key));if(o?.drafts?.length===6&&chapters[o.chapter])state=o}catch{storage=false}
 let n=state.chapter,d=state.drafts[n],mode='story',current=chapters[n];
 const two=v=>String(v).padStart(2,'0'),chapterName=()=> '第'+'一二三四五六'[n]+'章　'+current.title;
 const byId=(id,fn)=>$(id).onclick=fn;
 const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 document.body.classList.add('long');
 $('pages').insertAdjacentHTML('beforeend','<section id="chapter" class="page" hidden></section>');
 one('aside').insertAdjacentHTML('afterbegin','<div class="binding"></div>');
 $('map').insertAdjacentHTML('beforeend','<div id="logbar"><button id="journal">卷宗</button><button id="jot">笔记</button><button id="hint">线索</button></div><div id="slip" hidden><div><strong>随身笔记</strong><button id="shut" aria-label="收起笔记">×</button></div><textarea id="pencil" placeholder="在这里记下时间、箱号或你的猜想……" maxlength="2500"></textarea><small id="stored"></small></div>');
 one('#dialog').setAttribute('aria-label','调查卷宗');
 function save(){
  if(!n){d.seen=[...found];d.base=proof;d.clock=now();d.won=solved;d.tries=attempts;
   if($('at'))d.rehearsal=[$('gate').value,$('at').value,$('why').value];
  }
  state.eggs=Array.from(extras);state.taps=sealTaps;
  try{localStorage.setItem(key,JSON.stringify(state));storage=true}catch{storage=false}
  $('stored').textContent=storage?'已在本机留存':'浏览器禁止存档，请勿刷新';
 }
 function modal(title,html,buttons){
  dialog(chapterName(),title,[],buttons);
  one('#detail h2').id='caption';$('detail').insertAdjacentHTML('beforeend',html);
 }
 const story=()=>[current.lead,...current.lines].map(s=>'<p>'+s+'</p>').join('');
 const aim=()=>'<div class="aim">'+current.goal+'</div>';
 function intro(){
  modal(n?current.time:'第七个人',story()+aim()+(n?'':'<p class="faint">六章连案　·　可随时合卷。进度保存在当前浏览器。</p>')+(storage?'':'<p>此浏览器未开放存档，关闭页面后进度会丢失。</p>'),[[n?'调查现场':'拆开卷宗',()=>{state.started=true;save();if(n>0&&matchMedia('(max-width:900px)').matches)window.scrollTo(0,0)}]]);
 }
 function journal(){
  let pages=chapters.map((c,i)=>'<details class="past" '+(i===n?'open':'')+'><summary>'+('一二三四五六'[i])+'　'+(i<=n?c.title:'尚未启封')+'</summary>'+(i<n||state.ending?'<p>'+c.record+'</p><p>'+c.end+'</p>':i===n?story()+aim():'')+(i<=n&&state.drafts[i].memo?'<p class="pencil">'+safe(state.drafts[i].memo)+'</p>':'')+'</details>').join('');
  const options=[['合上卷宗']];if(state.ending)options.push(['重读尾声',epilogue]);
  modal('雾港案卷',pages+'<p class="faint">港口拾遗　'+extras.size+' / 3　·　'+(storage?'本机存档':'临时进度')+'</p>',options);
 }
 function hint(){
  const page=d.hint;
  modal('老许的旁注',aim()+(page?current.hint.slice(0,page).map((s,i)=>'<p>其'+('一二三'[i])+'　'+s+'</p>').join(''):'<p>每章夹了三条旁注。越往后，提示越具体。</p>'),page>=3?[['回到案头']]:[['自己再想想'],[page?'再读一条':'拆第一封',()=>{d.hint++;save();hint()}]]);
 }
 const taskButton=()=>{if(!n)return; $('primary').textContent=state.ending?'重读尾声':mode==='task'?(n===5?'呈交案卷　→':n===3?'交片洗印　→':'复核记录　→'):['','填写磅单','拼回电报','登船引航','核对行踪','准备听证'][n]+'　→'};
 function recolor(){
   const colors=['#092637','#16313a','#122d48','#081a2c','#0c1e29','#7e4932'];
   one('#map').style.setProperty('--tint',colors[n]);
   one('.question h2').textContent=n?current.title:'夜航疑云';
   one('.question p').textContent=current.question;
   one('.binder small').textContent='卷七　·　'+'一二三四五六'[n]+' / 六';
   one('.binder h2').textContent=n?['','东栈货簿','西闸报房','引航日志','小库案卷','听证笔录'][n]:'夜航调查簿';
   one('header small').textContent='第七个人　·　'+current.time;
   $('help').lastChild.textContent='须知';
   $('pencil').value=d.memo;
   $('slip').hidden=true;
 }
 function scene(){
  $('count').textContent=d.seen.length+'/5';
  harbor.buttons.forEach((b,i)=>{
    b.classList.toggle('found',d.seen.includes(i));b.setAttribute('aria-pressed',String(d.seen.includes(i)));
    b.setAttribute('aria-label',(n===3&&mode==='task'?'驶向':'调查')+wharfs[i]);
    b.title=b.getAttribute('aria-label');
  });
 }
 function witness(){
   return '<div class="entrydate">'+chapterName()+'　·　'+current.time+'</div>'+story()+aim()+'<button class="begin" id="list">翻阅本章物证　→</button>';
 }
 function clues(){
  return '<div id="caseClues">'+current.clues.map(([title,text],i)=>d.seen.includes(i)?'<details class="note" open><summary>'+num(i)+'　'+wharfs[i]+' · '+title+'</summary><p>'+text+'</p></details>':'<button class="note locked" data-visit="'+i+'">'+num(i)+'　'+wharfs[i]+'　 /　'+title+'　↗</button>').join('')+'</div>';
 }
 function select(id,label,items){
   return '<select data-answer="'+id+'" aria-label="'+label+'"><option value="">'+label+'</option>'+items.map(x=>'<option '+(String(x)===d.answers[id]?'selected':'')+'>'+x+'</option>').join('')+'</select>'
 }
 function field(id,label,len=3){
  return '<label>'+label+'<input data-answer="'+id+'" aria-label="'+label+'" inputmode="numeric" autocomplete="off" maxlength="'+len+'" value="'+safe(d.answers[id])+'"></label>';
 }
 const selectRow=(id,label,items)=>'<label class="choice">'+label+select(id,label,items)+'</label>';
 const cargo=()=>'<div class="ledger">'+[12,17.8,23,34].map((w,i)=>'<section><strong>21:'+(34+4*i)+'　毛重 '+w+' 公斤</strong><div class="triplet">'+select('ship'+i,'船名',R.ships.map(s=>s.name))+select('case'+i,'箱号',[17,24,36,51])+select('cargo'+i,'货物',['纱布','药棉','铜件','灯油'])+'</div></section>').join('')+'</div><div class="pair">'+field('box','铁筒在哪一箱',2)+field('extra','超重多少克')+'</div>';
 function telegraph(){
   const strip=(i,ordering)=>{
    const [station,m,red,word]=dispatches[i];
    return '<button class="strip" data-strip="'+i+'"><b>'+word+'</b>　'+station+'　21:'+m+' <em>'+red+'</em>'+(ordering?' ×':' ＋')+'</button>';
   };
   return '<h3>发报纸　·　右格填港时分钟</h3>'+dispatches.map((item,i)=>'<div class="wire">'+(d.strips.includes(i)?'<span>已排第 '+(d.strips.indexOf(i)+1)+' 张　'+item[0]+' 21:'+item[1]+'</span>':strip(i,false))+field('stamp'+i,'分',2)+'</div>').join('')+
    '<h3>电文　·　按港时由早到晚</h3><div class="ribbon">'+(d.strips.map(i=>strip(i,true)).join('')||'点上方报纸放入，点这里的纸条取回。')+'</div>'+field('locker','三位寄存柜号');
 }
 function sail(){
   const v=voyageState(d.path),p=v.place;
   const routes=channels.filter(e=>e[0]===p||e[1]===p).map(e=>{
    const dst=e[0]+e[1]-p,info=leg(p,dst,v.t);
    return '<button data-sail="'+dst+'" '+(info.error?'disabled':'')+'>'+wharfs[dst]+'　'+(info.error?'封至 22:'+e[4]:'＋'+e[2]+' 分')+'</button>';
   }).join('');
   return '<h3>22:'+two(v.t)+'　泊于'+wharfs[p]+'</h3><div class="stamps">'+stepName.map((a,i)=>'<span class="'+(i<v.items?'held':'')+'">'+a+'</span>').join('')+'</div>'+
     '<div class="legs">'+routes+'</div><div class="backtrack"><button id="undo">撤回一段</button><button id="backPort">从头排航</button></div><p class="trail">22:00　引航船　启程<br>'+v.log.map(a=>'22:'+two(a.t)+'　'+wharfs[a.place]+(a.stamp?'　• 收到'+a.stamp:'')).join('<br>')+'</p>';
 }
 function lock(){
   return '<div class="pair">'+field('start','开门分钟',2)+field('end','关门分钟',2)+'</div><p>能在库内待满全程的人，请在姓名前打钩。</p>'+people.map((s,i)=>'<div class="alibi"><label><input type="checkbox" data-person="'+i+'" '+(d.possible.includes(i)?'checked':'')+'>'+s+'</label>'+field('arrive'+i,'最早到',2)+field('leave'+i,'最晚走',2)+'</div>').join('')+selectRow('key','开箱人',people);
 }
 function hearing(){
  return '<h3>甲　·　拨款与领款</h3><div class="pair">'+field('all','拨款人数',2)+field('missing','漏发户数',2)+field('annual','每年差额')+field('total','十年差额',5)+'</div><h3>乙　·　责任人</h3>'+field('year','第几年换经办人',2)+selectRow('who','十次支款人',people.concat('陆衡'))+selectRow('taken','取走复洗件',people.concat('陆衡'))+'<h3>丙　·　逐项出证</h3><p>点左侧卷宗可复查前五章的结论。</p>'+issues.map((issue,i)=>selectRow('support'+i,issue,testimony)).join('');
 }
 function work(){
   return '<div class="summaryline"><button id="consult">摊开物证</button>　'+d.seen.length+' / 5　　<button id="readGoal">本章目标</button></div>'+[null,cargo,telegraph,sail,lock,hearing][n]();
 }
 function report(s){
   $('feedback').textContent=s;
   if(s&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('feedback').animate([{opacity:.3},{opacity:1}],{duration:330});
 }
 function paint(next,keep=false){
  const old=$('pages').scrollTop;
  mode=next;report('');scene();
  tabs.forEach((b,i)=>{const chosen=['story','files','task'][i]===mode;b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',chosen)});
  $('chapter').innerHTML=mode==='story'?witness():mode==='files'?clues():work();
  $('pages').scrollTop=keep?old:0;
  harbor.sail?.(n===3&&mode==='task'?d.path:[]);
  document.body.classList.toggle('aboard',n===3&&mode==='task');
  if(n===3)voyageCaption();
  taskButton();save();
 }
 function voyageCaption(){
  const v=voyageState(d.path);
  $('shiptime').textContent='22:'+two(v.t)+'　'+wharfs[v.place]+'　·　'+(v.done?'已到灯塔':v.items===3?'带封签回灯塔':'下一步取'+stepName[v.items]);
 }
 function move(dest){
  const route=d.path.concat(dest),v=voyageState(route);
  if(v.error){report(v.error);$('shiptime').textContent=v.error;return}
  d.path=route;paint('task',true);
  if(v.done)report('已抵达，请交片洗印。');
  else if(v.place===3&&v.t<5)report('票房未开，须晚些再来。');
  else if(v.place===2&&v.items===1&&v.t<12)report('还没到开柜的时间。');
 }
 function investigate(i){
  if(!n)return false;
  if(n===3&&mode==='task'){move(i);return true}
  if(!d.seen.includes(i))d.seen.push(i);
  scene();save();harbor.pulse?.(i);
  if(mode==='files')paint('files',true);
  const [title,text]=current.clues[i];
  modal(wharfs[i]+' · '+title,'<p>'+text+'</p><div class="entrydate">本章已取证 '+d.seen.length+' / 5</div>',[[d.seen.length===5?'动手推演':'查看物证',()=>paint(d.seen.length===5?'task':'files')],['返回港口']]);
  return true
 }
 function advance(){
  state.chapter=++n;state.started=false;d=state.drafts[n];current=chapters[n];stage();intro();
 }
 function finish(){
  save();
  const pair=n===5?['封缄寄出',choice]:['翻至下一章',advance];
  modal('卷内批注','<p>'+current.record+'</p><p>'+current.end+'</p>',[['留在本章'],pair]);
 }
 function choice(){
  modal('晨船还有十分钟开航','<p>母亲等在报馆门前。另一头，林芥已经把原片装进邮袋。你愿意先把这六个名字交给谁？</p><p class="faint">这封信决定尾声。卷宗会保留全部推理。</p>',[['先送报馆',()=>end('press')],['先交家属',()=>end('family')]]);
 }
 function end(which){state.ending=which;taskButton();save();epilogue()}
 function epilogue(){
  const press=state.ending==='press';
  modal(press?'号外 · 第七个人':'家书 · 六把椅子','<p>'+current.end+'</p><p>'+(press?'排字工翻遍铅字盘才找到父亲名字里的“砚”字。号外送到码头时，卸货的人一声不响地让出一条路。母亲先去买了六份报纸，然后问我：“给你爹留的那份呢？”':'母亲从邻居家借来五把椅子。六户人家围着一张方桌，逐个确认照片上的脸。有人说父亲没这么高，后排的孩子笑了。“他站在一只饭盒上。”')+'</p><p>三个月后，听证处寄来了补发名册。长宁号的旧铜钟从海里捞上来，挂在了新渡口。渡船每回开航，先敲十二下。</p><p class="faint">六章终　·　拾遗 '+extras.size+'/3　·　旁注 '+state.drafts.reduce((v,x)=>v+x.hint,0)+' 条</p>',[['翻阅卷宗',journal],['合卷']]);
 }
 function stage(){
  pause();trace(-1);recolor();harbor.home();
  if(n===0){
    found=[...d.seen];solved=!!d.won;attempts=d.tries||0;proof=d.base||{id:'',exclusions:[],others:{}};
    display(d.clock??2);updateNotes();proofView();openTab('witness');
    for(const [s,r] of Object.entries(proof.others)){
      if($('g'+s)){$('g'+s).value=r.key;$('t'+s).value=r.m??''}
    }
    if(d.rehearsal&&$('at'))['gate','at','why'].forEach((id,i)=>$(id).value=d.rehearsal[i]);
    if(solved){$('proof').querySelectorAll('button,select').forEach(x=>x.disabled=true);$('primary').textContent='继续查案　→'}
    return;
  }
  display(2);document.body.classList.add('later');
  $('witness').hidden=$('evidence').hidden=$('proof').hidden=true;
  $('chapter').hidden=false;tabs[0].textContent='案情';tabs[2].textContent=['','磅单','电文','航表','行踪','听证'][n];
  tabs.forEach((b,i)=>b.onclick=()=>paint(['story','files','task'][i]));
  $('primary').onclick=()=>{
    if(state.ending)return epilogue();
    if(mode!=='task'){paint('task');if(matchMedia('(max-width:900px)').matches)one('aside').scrollIntoView({block:'start'});return}
    const error=reviewChapter(n,d);if(error){report(error);return}finish();
  };
  paint(state.ending?'task':'story');
 }
 $('chapter').addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.answer)d.answers[el.dataset.answer]=el.value;
  if(el.dataset.person!==undefined){
    const i=+el.dataset.person;d.possible=d.possible.filter(x=>x!==i);if(el.checked)d.possible.push(i);
  }
  report('');save();
 });
 $('chapter').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='list')return paint('files');
  if(b.id==='consult')return modal('案头物证',clues(),[['合上']]);
  if(b.id==='readGoal')return modal(current.title,aim(),[['继续']]);
  if(b.dataset.visit!==undefined)return investigate(+b.dataset.visit);
  if(b.dataset.sail!==undefined)return move(+b.dataset.sail);
  if(b.dataset.strip!==undefined){
    const i=+b.dataset.strip;
    if(d.strips.includes(i))d.strips=d.strips.filter(x=>x!==i);else d.strips.push(i);
    paint('task',true);return;
  }
  if(b.id==='undo'||b.id==='backPort'){if(b.id==='undo'&&d.path.length>1)d.path.pop();if(b.id==='backPort')d.path=[4];paint('task',true)}
 });
 $('detail').addEventListener('click',e=>{const b=e.target.closest('[data-visit]');if(b){$('dialog').close();investigate(+b.dataset.visit)}});
 byId('journal',journal);byId('hint',hint);
 byId('jot',()=>{$('slip').hidden=!$('slip').hidden;if(!$('slip').hidden){save();$('pencil').focus()}});
 byId('shut',()=>$('slip').hidden=true);
 $('pencil').oninput=()=>{d.memo=$('pencil').value;save()};
 $('pencil').onkeydown=e=>e.stopPropagation();
 byId('help',()=>{if(!n)originalGuide();else modal('值班须知',aim()+'<p>先点港口五处编号，或从物证页调查。推演时可随时查阅物证、卷宗和笔记。只有在引航页，点编号才会开船。港时由航程决定，可以随时重排。</p><p>夜里若想歇手，看看月亮，摸摸怀表。听说在印章上连敲三下会吵醒谁。</p>',[['知道了']])});
 byId('reset',()=>dialog('重查全案','舍弃六章的存档？',['包括已完成章节、随身笔记和拾遗。这一步不能撤回。'],[['取消'],['确认重开',()=>{
   state=fresh();n=0;d=state.drafts[0];reset();save();location.reload()
 }]]));
 $('map').insertAdjacentHTML('beforeend','<div id="shiptime"></div>');
 extras=new Set(state.eggs||[]);sealTaps=state.taps||0;
 stage();
 document.addEventListener('click',()=>save());document.addEventListener('change',()=>save());window.addEventListener('pagehide',save);
 if(!state.started)intro();else if(state.ending)epilogue();
 return {investigate,complete:finish};
})();

