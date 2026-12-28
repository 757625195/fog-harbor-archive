/* Ink silhouettes in the far field; the actual playable model lives in WebGL. */
(()=>{
 const root=document.getElementById('vista');
 let seed=793;
 const r=()=> (seed=seed*16807%2147483647)/2147483647;
 const stars=Array.from({length:144},(_,i)=>'<circle cx="'+r()*1200+'" cy="'+r()*206+'" r="'+(.35+r()*1.22)+'" opacity="'+(.13+r()*.76)+'" />');
 let shore='';
 for(let layer=0;layer<3;layer++){
  const col=['#497393','#2a516c','#112f48'][layer];
  let path='M-10 286 ',extra='';
  for(let x=-10;x<1220;x+=5){
   const edge=Math.pow(Math.abs((x-663)/690),2);
   const h=200+layer*25-(42+edge*96)*(1+.36*Math.cos(x*.016+layer*6.8)+.21*Math.sin(x*.035+layer)+.08*r())*(1.13-layer*.27)+r()*4;
   path+='L'+x+' '+h;
   if(layer===2){
    const tree=6+r()*24;
    if(r()<.58)extra+='<path d="M'+x+' '+(h+5)+'l4 -'+tree+' 5 '+tree+'Z"/>';
    else if(r()>.35){
     const y=h-r()*14+2;
     extra+='<path d="M'+x+' '+y+'l8 -6 8 6v19h-16z"/>';
     for(let k=0;k<3;k++)if(r()<.64)extra+='<rect x="'+(x+2+k*4)+'" y="'+(y+4)+'" width="2.4" height="3" fill="#ffd291"/>';
    }
   }
  }
  shore+='<g fill="'+col+'">'+extra+'<path d="'+path+'L1220 286Z"/></g>';
 }
 let lights='';
 for(let i=0;i<136;i++){
  const x=r()*1200,y=252+r()*12;
  lights+='<path stroke="'+(i%6?'#ffd99b':'#bcf6ff')+'" opacity="'+(.35+r()*.65)+'" stroke-width="'+(1+r()*2)+'" d="M'+x+' '+y+'h'+(1+4*r())+'"/>';
  for(let j=0;j<4;j++)lights+='<path stroke="#ffca75" opacity="'+(.34-.07*j)+'" d="M'+(x-r()*4)+' '+(270+r()*50)+'h'+(2+6*r())+'"/>';
 }
 root.innerHTML='<svg class="range" viewBox="0 0 1200 360" preserveAspectRatio="none"><g class="stars" fill="#fff">'+stars.join('')+'</g></svg><button class="moon" id="moon" title="海上月" aria-label="看月亮"></button><svg class="range" viewBox="0 0 1200 360" preserveAspectRatio="none">'+shore+'<path fill="#285770" d="M0 265H1200V360H0Z"/>'+lights+'</svg><div class="mist"></div><div class="mist lower"></div>';
 const paths={help:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M9 9a3 3 0 1 1 4 2.83Q12 12 12 14M12 17v.4',reset:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',left:'M8 4 3 9l5 5M4 9h9a7 7 0 0 1 0 14',right:'M16 4l5 5-5 5M20 9h-9a7 7 0 0 0 0 14',in:'M12 4v16M4 12h16',out:'M4 12h16',home:'M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M12 1v5m0 12v5M1 12h5m12 0h5M11 12a1 1 0 1 1 2 0 1 1 0 1 1-2 0',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7'};
 for(const [id,d] of Object.entries(paths)){
  const b=document.getElementById(id);
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="'+d+'"/></svg>'+(['help','reset'].includes(id)?b.textContent:'');
 }
})();
/* Four distinct profiles from the harbour register. */
function vessel(i){
 const ink='#23373c',ochre=['#a3432a','#31655d','#254358','#a36635'][i];
 const outlines=[
 'M9 49L10 42L44 43L50 39L91 36L111 30L99 52L23 54Z',
 'M10 37L60 40L111 35L101 53H19Z',
 'M8 34L37 38H98L111 33L104 50L97 54H18Z',
 'M11 42L69 41L108 34L93 54L20 53Z'];
 const detail=[
 '<path d="M27 41V28H52L56 41ZM31 28V24H49V28"/><path d="M67 42V4M66 9L55 38H65ZM70 12L95 33L70 36Z" fill="#f9edca"/><path d="M67 7L55 9V5Z" fill="#ac4b32"/>',
 '<path d="M25 39V29H83V37ZM47 28V19H71V29M43 18H75M31 28L28 12H38L40 28" /><path d="M28 13L30 23H39L37 13Z" fill="#ad5432"/><path d="M12 38V20L24 24L12 26M88 38V11L105 36M16 33H26"/>',
 '<path d="M14 36L18 18H38V37ZM13 18H42M26 17V8H32V17M42 37V27H57V37M60 37V25H75V37M79 37V26H94V37" /><path d="M46 36V8L71 26M88 38L89 11L70 26M46 13L88 13" fill="none"/><path d="M46 9H53L46 6Z" fill="#b7432a"/>',
 '<path d="M25 41V30H60V41ZM38 29V19H58V29M34 19H60M19 41V12L36 27M73 40V9L98 34M25 14L71 10M73 13L61 33M22 18L73 15" fill="none"/><path d="M18 13L8 15L18 18Z" fill="#a44729"/>'
 ];
 const port=Array.from({length:7},(_,j)=>'<circle cx="'+(25+j*10)+'" cy="45" r="1.35" fill="#ffedaa" stroke="none"/>').join('');
 return '<svg class="ship" viewBox="0 0 120 68" aria-hidden="true"><g stroke="'+ink+'" stroke-linejoin="round" stroke-width="1.4" fill="#f4e7c7">'+detail[i]+'<path d="'+outlines[i]+'" fill="'+ochre+'"/><path d="M20 51L100 50M17 49L101 48" stroke="#1d323e"/>'+port+'<path stroke-width="3.7" stroke-dasharray="4 2" d="M'+[30,49,19,40][i]+' '+[33,23,22,24][i]+'h18"/><path stroke-width=".9" d="M3 56H56M62 56H117M11 59H27M34 59H87M90 59H107M20 62H73M50 65H81"/></g></svg>'
}
document.getElementById('seal').innerHTML='<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="currentColor"><circle cx="40" cy="40" r="36" stroke-width="2.2"/><circle cx="40" cy="40" r="32"/><path d="M11 33Q40 28 69 33M12 51Q40 56 68 51M29 62q4 -3 8 0t8 0t8 0"/><g text-anchor="middle" fill="currentColor" stroke="none" font-weight="bold"><text x="40" y="26" font-size="9" letter-spacing="0">雾港港务局</text><text x="40" y="49" font-size="17" letter-spacing="1">存 查</text></g></svg>';
const timepiece=document.createElement('span');timepiece.className='timepiece';timepiece.innerHTML='<i></i><i></i>';document.getElementById('watch').prepend(timepiece);
const sky=document.getElementById('vista');
sky.insertAdjacentHTML('beforeend','<div id="ghost" hidden>'+vessel(1)+'</div><div id="lights" hidden>'+Array.from({length:18},(_,i)=>'<i style="--x:'+((i*37)%88+6)+'%;--t:'+((i*7)%13)*.21+'s"></i>').join('')+'</div>');
document.querySelector('aside').insertAdjacentHTML('beforeend','<div id="cat" hidden><svg viewBox="0 0 106 77" fill="#253436"><path d="M13 65Q0 50 12 31L13 4L37 20Q49 16 64 20L88 3L89 32Q102 51 88 66Z"/><path d="M10 71h83" stroke="#253436" stroke-width="10"/><path d="M22 38q18 -6 18 6Q25 49 22 38M78 38q-18 -6 -18 6Q75 49 78 38" fill="#eccc77"/><path d="M32 38v8m36-8v8" stroke="#263437" stroke-width="3"/><path d="M46 50h8l-4 4Z" fill="#d69378"/><path d="M20 53L0 48M23 57L1 55M80 53L105 48M78 57L102 55" stroke="#253436" stroke-width="2"/></svg></div>');
let extras=new Set(),rareTimer,sealTaps=0;
function clearRare(){
 clearTimeout(rareTimer);['cat','lights','ghost','rare'].forEach(id=>document.getElementById(id).hidden=true);
}
function hiddenTale(id,story){
 clearRare();extras.add(id);
 const art=document.getElementById(id),note=document.getElementById('rare');
 art.hidden=false;note.hidden=false;
 note.textContent=story+'　·　拾遗 '+extras.size+'/3';
 rareTimer=setTimeout(clearRare,10500);
}
document.getElementById('moon').onclick=()=>hiddenTale('ghost','月下有一班早已停航的旧渡轮。');
document.getElementById('watch').onclick=()=>{
 if(document.getElementById('clock').textContent==='21:00'){
  pause();hiddenTale('lights','九点整，岸上的人放起了祈安灯。');
 }else{
  clearRare();const n=document.getElementById('rare');n.textContent='表盖里刻了一行字，九点整，看天。';n.hidden=false;rareTimer=setTimeout(clearRare,3400);
 }
};
document.getElementById('seal').onclick=e=>{
 const el=e.currentTarget;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{scale:'1'},{scale:'.85'},{scale:'1'}],{duration:230});
 if(++sealTaps===3){sealTaps=0;hiddenTale('cat','“墨团”一直睡在卷宗后头。')}
};
const moonButton=document.getElementById('moon');
document.getElementById('map').appendChild(moonButton);moonButton.style.left='70%';
