'use strict';
const {chromium}=require('playwright'),a=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path');
const {testimony}=require('../reference/casebook.js');
(async()=>{
 const b=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update']});
 try{
 const p=await b.newPage({offline:true,viewport:{width:1300,height:800},reducedMotion:'reduce'});
 p.setDefaultTimeout(45000);
 const err=[];p.on('pageerror',e=>{err.push(e.message);console.log('ERROR',e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,360))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))err.push(r.url())});
 const file=path.resolve(process.env.LONG_GAME||'reference/long.html');
 const q=s=>p.locator(s),txt=s=>q(s).textContent(),click=s=>q(s).click(),sel=(s,x)=>q(s).selectOption(String(x)),last=()=>click('#actions button:last-child'),first=()=>click('#actions button:first-child');
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})};
 const ans=k=>'[data-answer="'+k+'"]',fill=(k,x)=>q(ans(k)).fill(String(x));
 async function at(i){await click('[data-site="'+i+'"]');await last()}
 async function gather(){
  await click('[data-tab="evidence"]');
  for(const i of [2,0,4,3,1]){await click('[data-visit="'+i+'"]');await last()}
  a.equal(await txt('#count'),'5/5');await click('[data-tab="proof"]');
 }
 async function advance(){
  await click('#primary');
  if(!await q('#dialog').isVisible())throw Error('blocked '+await txt('#feedback'));
  await last();await last();
 }
 await p.goto(pathToFileURL(file).href);await q('#dialog[open]').waitFor();
 await shot('开卷');await last();await shot('港湾');
 await click('#moon');a.match(await txt('#rare'),/渡轮/);
 await q('#time').press('Home');await click('#watch');a.match(await txt('#rare'),/祈安/);
 for(let i=0;i<3;i++)await click('#seal');
 a.match(await txt('#rare'),/3\/3/);
 await click('#run');await p.waitForFunction(()=>document.getElementById('clock').textContent!=='21:00');await click('#run');
 a.equal(await q('#run').getAttribute('aria-pressed'),'false');
 await click('.card:nth-child(2) button');a.equal(await q('.traced').count(),2);
 await click('#hint');await last();await first();
 await click('#jot');await q('#pencil').fill('核对封闸');await click('#shut');
 console.log('PASS three secrets, playback, routes and hint');
 for(let i=0;i<5;i++)await at(i);
 await click('#primary');await sel('#accused','B');
 for(const [g,m,r] of [['E',14,'closed'],['E',17,'dark'],['W',12,'dark']]){
  await sel('#gate',g);await sel('#at',m);await sel('#why',r);await click('#add')
 }
 for(const [id,g,m] of [['A','W',20],['C','S',17],['D','E',2]]){await sel('#g'+id,g);await sel('#t'+id,m)}
 await p.reload();await click('#primary');a.equal(await q('.chip').count(),3);a.equal(await q('#pencil').inputValue(),'核对封闸');await advance();console.log('PASS I and save recovery');
 await gather();await click('#primary');a.ok(await txt('#feedback'));
 for(let i=0;i<4;i++){
  await sel(ans('case'+i),[24,51,17,36][i]);await sel(ans('ship'+i),['银鲱号','白桦号','浮鲸号','雁尾号'][i]);
  await sel(ans('cargo'+i),['药棉','纱布','灯油','铜件'][i])
 }
 await fill('box',51);await fill('extra',800);await shot('磅单');await advance();console.log('PASS II');
 await gather();for(const i of [4,2,5,0,3,1])await click('[data-strip="'+i+'"]');
 for(let i=0;i<6;i++)await fill('stamp'+i,[53,55,51,54,50,52][i]);await fill('locker',526);await advance();console.log('PASS III');
 await gather();
 await click('[data-sail="3"]');a.match(await txt('#feedback'),/未开/);await click('#undo');
 for(const i of [0,2,3,2,1])await click('[data-sail="'+i+'"]');
 await shot('引航');await click('[data-sail="4"]');await click('[data-sail="0"]');a.match(await txt('#shiptime'),/22:24/);
 await advance();console.log('PASS IV route and undo');
 await gather();
 for(let i=0;i<4;i++){await fill('arrive'+i,[44,42,41,43][i]);await fill('leave'+i,[47,44,46,45][i])}
 await fill('start',43);await fill('end',45);await click('[data-person="2"]');await click('[data-person="3"]');await sel(ans('key'),'沈砚');await advance();console.log('PASS V');
 await gather();for(const [k,v] of Object.entries({all:12,missing:6,annual:108,total:1080,year:6}))await fill(k,v);
 await sel(ans('who'),'陆衡');await sel(ans('taken'),'沈砚');
 for(let i=0;i<7;i++)await sel(ans('support'+i),testimony[[6,3,4,0,5,1,2][i]]);
 await p.setViewportSize({width:320,height:760});await click('#consult');await last();
 a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const family=process.env.ENDING==='family',ending=family?/家书/:/号外/;await click('#primary');await last();await (family?last():first());a.match(await txt('#detail h2'),ending);await last();
 await click('#reset');await first();await click('#primary');a.match(await txt('#detail h2'),ending);
 await last();await click('#reset');await last();await q('#dialog[open]').waitFor();a.equal(await txt('#detail h2'),'第七个人');
 a.deepEqual(err,[]);console.log('PASS VI, ending',family?'family':'press','320px, reset, offline, no runtime errors');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
