'use strict';
// This suite exercises normal UI controls only; no test backdoor in the game.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const os=require('node:os');
const local=name=>pathToFileURL(path.resolve(__dirname,'..',name,'index.html')).href;
(async()=>{
  const browser=await chromium.launch({
    ...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),
    headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update']
  });
  const errors=[],outbound=[];
  console.log('Environment:',os.platform(),os.arch(),os.release(),'Node',process.version,'Playwright',require('playwright/package.json').version,'Chromium',browser.version());
  try{
    const page=await browser.newPage({viewport:{width:1300,height:800},reducedMotion:'reduce',offline:true});
    page.setDefaultTimeout(45000);
    const el=s=>page.locator(s), click=s=>el(s).click(), val=async(s,v)=>el(s).selectOption(String(v));
    const txt=async s=>(await el(s).innerText()).trim();
    const shot=async file=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,file+'.png')})};
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    page.on('request',r=>{if(/^https?:/.test(r.url()))outbound.push(r.url())});
    await page.goto(local('starter'));
    await click('[data-site="1"]');assert.match(await txt('#msg'),/2 \/ 5/);
    await click('#home');console.log('PASS starter loads and emits a site event');
    await page.goto(local('reference'));await el('#pins .pin').first().waitFor();
    assert.equal(await el('#fallback').isVisible(),false);
    assert.equal(await el('.pin').count(),5);
    assert.equal(await el('.card').count(),4);
    const positions=()=>el('.pin').evaluateAll(nodes=>nodes.map(n=>Math.round(n.getBoundingClientRect().x)));
    const before=await positions();
    await shot('预览');
    const c=await el('canvas').boundingBox();
    await page.mouse.move(c.x+c.width*.22,c.y+c.height*.74);
    await page.mouse.down();await page.mouse.move(c.x+c.width*.48,c.y+c.height*.74,{steps:3});await page.mouse.up();
    await page.waitForFunction(x=>Math.abs(document.querySelector('[data-site="1"]').getBoundingClientRect().x-x)>3,before[1]);
    await click('#home');
    await page.waitForFunction(x=>Math.abs(document.querySelector('[data-site="1"]').getBoundingClientRect().x-x)<2,before[1]);
    await click('#time');await el('#time').press('Home');await click('#prev');assert.equal(await txt('#clock'),'21:00');
    await el('#time').press('End');await click('#next');assert.equal(await txt('#bearing'),'000°');
    await el('#time').press('Home');await click('#next');await click('#next');assert.equal(await txt('#bearing'),'090°');
    console.log('PASS WebGL2, drag, view reset, slider limits and bearing');
    await click('#primary');await click('#primary');assert.match(await txt('#feedback'),/物证未齐/);
    for(const i of [4,2,1,0,0,3]){
      await click('[data-site="'+i+'"]');await click('#actions button:last-child');
    }
    assert.equal(await txt('#count'),'5/5');await click('[data-tab="evidence"]');
    assert.equal(await el('#notes details').count(),5);await shot('物证');
    await click('#primary');await val('#accused','B');
    const add=async(k,m,why)=>{await val('#gate',k);await val('#at',m);await val('#why',why);await click('#add')};
    await add('E',14,'closed');await val('#accused','C');
    assert.equal(await el('.chip').count(),0);await val('#accused','B');
    console.log('PASS change suspect clears old evidence');
    await add('E',14,'closed');await add('W',12,'dark');
    for(const [s,k,m] of [['A','W',20],['C','S',17],['D','E',2]]){await val('#g'+s,k);await val('#t'+s,m)}
    await click('#primary');assert.match(await txt('#feedback'),/尚未闭合/);
    await add('E',17,'closed');await click('#primary');assert.match(await txt('#feedback'),/尚未闭合/);
    await add('E',17,'dark');assert.equal(await el('.chip').count(),3);
    await click('.chip:last-child');assert.equal(await el('.chip').count(),2);await add('E',17,'dark');
    await click('[data-tab="witness"]');await click('#primary');assert.equal(await el('.chip').count(),3);
    await click('#primary');assert.match(await txt('#detail h2'),/白桦号/);await shot('结案');
    console.log('PASS collect once, reject missing/wrong evidence, replace/remove, preserve tab draft and solve');
    await click('#actions button:first-child');await click('#reset');await click('#actions button:first-child');
    assert.equal(await txt('#count'),'5/5');await click('#reset');await click('#actions button:last-child');
    assert.equal(await txt('#count'),'0/5');assert.equal(await txt('#clock'),'21:02');
    await click('#primary');assert.equal(await el('#accused').inputValue(),'');assert.equal(await el('.chip').count(),0);
    await click('[data-tab="witness"]');console.log('PASS cancel reset and confirm reset');
    for(const width of [390,320]){
      await page.setViewportSize({width,height:844});
      await page.waitForFunction(()=>document.querySelector('canvas').width===document.querySelector('canvas').clientWidth);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(width===390)await shot('手机');
      for(let i=0;i<5;i++){await click('[data-site="'+i+'"]');await click('#actions button:last-child')}
      await click('#primary');await val('#accused','C');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await click('#reset');await click('#actions button:last-child');
    }
    console.log('PASS 390px and 320px widths, all markers accessible');
    assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
    console.log('PASS no script errors, no external HTTP requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
