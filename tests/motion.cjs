const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('path'),url=require('url');
(async()=>{
 const b=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update']});
 try{
  const p=await b.newPage({offline:true,reducedMotion:'no-preference',viewport:{width:1060,height:720}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))});
  p.setDefaultTimeout(50000);
  await p.goto(url.pathToFileURL(path.resolve(process.env.LONG_GAME||'reference/long.html')).href);
  await p.locator('#actions button').click();
  const camera=()=>p.evaluate(()=>harbor.yaw),light=()=>p.locator('#bearing').textContent();
  const pixels=async()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>{const cv=document.querySelector('canvas'),g=cv.getContext('webgl2');const a=new Uint8Array(64*64*4);g.readPixels(Math.floor(cv.width*.45),Math.floor(cv.height*.63),64,64,g.RGBA,g.UNSIGNED_BYTE,a);ok(a.reduce((x,y)=>x+y,0))})));
  async function framePixels(){
    for(let i=0;i<10;i++){let total=await pixels();if(total>0)return total}
    throw Error('No rendered frame captured');
  }
  const before=await framePixels();await p.locator('#right').click();await p.waitForFunction(()=>harbor.yaw>.92);
  await p.locator('#home').click();await p.waitForFunction(()=>Math.abs(harbor.yaw-.5)<.0002);
  assert(Math.abs(await camera()-.5)<.001);assert.notEqual(before,await framePixels());
  await p.locator('#run').click();await p.waitForFunction(()=>document.getElementById('clock').innerText!=='21:02');
  await p.locator('[data-site="2"]').click();assert.equal(await p.locator('#run').getAttribute('aria-pressed'),'false');await p.locator('#actions button:last-child').click();
  const t=await p.locator('#time').inputValue();assert.equal(await light(),String((30+30*Number(t))%360).padStart(3,'0')+'°');
  await p.setViewportSize({width:390,height:844});
  await p.locator('#moon').click();assert.equal(await p.locator('#ghost').isVisible(),true);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);console.log('PASS active WebGL animation, camera return, evidence pauses playback, bearing, mobile moon and no rendering errors');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
