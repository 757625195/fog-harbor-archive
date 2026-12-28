/* A miniature harbour model. x points east, -z points north. */
function buildHarbor(canvas,markers,onPick){
  const T=THREE,TAU=Math.PI*2;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,6,-6,.1,85);
  scene.add(new T.HemisphereLight(0xc5edff,0x546492,1.76));
  const sun=new T.DirectionalLight(0xffe2ba,2.05);sun.position.set(-6,10,4);scene.add(sun);
  const rim=new T.DirectionalLight(0x67ceff,2.25);rim.position.set(4,4,-6);scene.add(rim);
  const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
  const materials=new Map(),geos=new Map();
  function mat(c) {
    if(typeof c==='object')return c;
    if(!materials.has(c))materials.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.82}));
    return materials.get(c);
  }
  function mesh(p,g,c,x,y,z){const m=new T.Mesh(g,mat(c));p.add(m);m.position.set(x,y,z);return m}
  function cached(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
  const box=(p,x,y,z,w,h,d,c)=>{const b=mesh(p,cached('box',()=>new T.BoxGeometry()),c,x,y,z);b.scale.set(w,h,d);return b};
  const cyl=(p,x,y,z,a,b,h,c,n=16)=>mesh(p,cached([a,b,h,n].join(),()=>new T.CylinderGeometry(a,b,h,n)),c,x,y,z);
  function rod(p,a,b,r,c){const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v),m=v.addScaledVector(d,.5);
    const o=cyl(p,m.x,m.y,m.z,r,r,d.length(),c,7);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
  let seed=9841;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const steel=0x274255,ink=0x172938,wood=0x845b3e,ivory=0xf4e8c9,red=0xcd4528,gold=0xe8a13a,
    lamp='#ffdf88', foam='#8ddccb';
  function line(p,points,c,opacity=1){
    const m=new T.Line(new T.BufferGeometry().setFromPoints(points.map(v=>new T.Vector3(...v))),new T.LineBasicMaterial({color:c,transparent:true,opacity}));
    p.add(m);return m;
  }
  function ring(p,r,c,opacity,y=.025){
    line(p,Array.from({length:129},(_,i)=>[Math.sin(i*TAU/128)*r,y,Math.cos(i*TAU/128)*r]),c,opacity);
  }
  // Soft glows occupy a camera-facing sprite, independent of view azimuth.
  const tex=document.createElement('canvas');tex.width=tex.height=96;
  const ctx=tex.getContext('2d'),gr=ctx.createRadialGradient(48,48,0,48,48,48);
  gr.addColorStop(0,'#fff');gr.addColorStop(.24,'#ffffff75');gr.addColorStop(1,'#ffffff00');ctx.fillStyle=gr;ctx.fillRect(0,0,96,96);
  const glowTex=new T.CanvasTexture(tex);
  function glow(p,x,y,z,r,c='#ffbc47',opacity=.65){
    const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}));
    s.position.set(x,y,z);s.scale.set(r,r,1);p.add(s);return s;
  }
  const water=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tick:{value:0}},vertexShader:`
    varying vec3 pos;
    void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
    varying vec3 pos;uniform float tick;
    void main(){
      vec2 p=pos.xy;float r=length(p);
      float a=sin(p.x*3.+sin(p.y*13.+tick))*cos(p.y*9.-tick*.7);
      float b=sin(p.y*41.+sin(p.x*6.+tick)+sin(5.*p.y+tick));
      vec3 col=mix(vec3(.032,.135,.202),vec3(.055,.39,.43),max(0.,1.-r/7.4));
      col+=vec3(.018,.06,.065)*(a*.43+b*.21);
      col+=vec3(.10,.26,.23)*smoothstep(.94,1.,a*b);
      gl_FragColor=vec4(col,1.-smoothstep(5.35,8.7,r));
    }`});
  const sea=mesh(scene,new T.PlaneGeometry(19,19),water,0,0,0);sea.rotation.x=-Math.PI/2;sea.renderOrder=-10;
  for(const r of [2.2,3.5,5.15,5.74,5.84])ring(scene,r,0x7ddbd2,r>5.4?.44:.19);
  for(let i=0;i<72;i++){
    const a=TAU*i/72,u=Math.sin(a),v=-Math.cos(a),r=i%6===0?5.43:5.63;
    line(scene,[[r*u,.03,r*v],[5.74*u,.03,5.74*v]],i%6===0?0xecc476:0x7ddbd2,.73);
  }
  for(let i=0;i<4;i++){const o=group(scene);o.rotation.y=i*Math.PI/2;
    for(let j=0;j<13;j++)box(o,0,.018,-1.3-j*.31,.018,.008,.15,'#42868e')}
  const north=group(scene,0,.02,-5.94);
  line(north,[[-.16,0,.13],[0,0,-.28],[.16,0,.13],[0,0,.04],[-.16,0,.13]],0xffd999);
  const sparkle=new T.BufferGeometry(),pts=[];
  for(let i=0;i<760;i++){
    const r=6.2*Math.sqrt(rand()),a=rand()*TAU,x=Math.sin(a)*r,z=Math.cos(a)*r;
    pts.push(x,.022,z,x+.044+rand()*.19,.022,z);
  }
  sparkle.setAttribute('position',new T.Float32BufferAttribute(pts,3));scene.add(new T.LineSegments(sparkle,new T.LineBasicMaterial({color:0x81ebe0,transparent:true,opacity:.33})));
  const rocks=[0x34475b,0x506076,0x23364c,0x435d6f];
  function rock(p,x,z,r,h){
    const b=mesh(p,cached('rock',()=>new T.DodecahedronGeometry(1)),rocks[Math.floor(rand()*4)],x,.02,z);
    b.scale.set(r,h,r*(.68+rand()*.35));b.rotation.y=rand()*TAU;
    const f=cyl(p,x,.011,z,r*1.04,r*1.04,.012,0x448c90,9);f.scale.z=b.scale.z/r;
  }
  function island(p,r,h){
    rock(p,0,0,r,h);
    for(let i=0;i<20;i++){
      const a=i*TAU/20,d=r*(.72+.44*rand());
      rock(p,Math.sin(a)*d,Math.cos(a)*d,r*(.18+rand()*.29),h*(.3+rand()*.55));
    }
  }
  function house(p,x,y,z,w,h,d,c){
    const b=group(p,x,y,z);
    box(b,0,h/2,0,w,h,d,c);
    for(const s of [-1,1]){
      box(b,s*w*.25,h+.095,0,w*.61,.09,d+.16,ink).rotation.z=-s*.37;
      for(let j=0;j<3;j++)box(b,s*(w*.5+.006),h*.6,(j-1)*d*.28,.02,h*.27,.11,lamp);
      box(b,0,h*.32,s*d*.504,.2,h*.65,.035,steel);
    }
    box(b,.2,h+.24,-.17,.105,.34,.14,steel);
    glow(b,w*.55,h*.57,0,.95);
    return b;
  }
  function deck(p,x,z,w,d,y=.35){
    const b=group(p,x,y,z);box(b,0,0,0,w,.15,d,wood);
    for(let i=0;i<d/.19;i++)box(b,0,.096,-d/2+.09+i*.19,w,.048,.168,i%2?0xb38855:0xa67749);
    for(let a of [-1,1])for(let k of [-1,1])cyl(b,a*(w*.5-.07),-.06,k*(d*.5-.09),.064,.076,.78,ink,8);
    return b;
  }
  function pine(p,x,z,h){
    cyl(p,x,h*.43,z,.055,.07,h*.7,wood,6);
    for(let j=0;j<3;j++)cyl(p,x,h*(.57+j*.21),z,.01,h*(.25-j*.04),h*.54,j%2?0x17605e:0x184349,7);
  }
  const base=group(scene);island(base,1.45,.85);
  cyl(base,0,.68,0,1.12,1.28,.37,steel,12);cyl(base,0,.91,0,1.11,1.13,.12,0x829092,12);
  const tower=group(base,0,.96,0);
  for(let i=0;i<5;i++)cyl(tower,0,.23+i*.46,0,.61-(i+1)*.05,.61-i*.05,.465,i%2===1?red:ivory,16);
  for(let j=0;j<3;j++)box(tower,0,.22+j*.89,.59-j*.1,.125,.225,.034,ink);
  cyl(tower,0,2.34,0,.6,.44,.18,ink);cyl(tower,0,2.45,0,.6,.6,.09,red);
  cyl(tower,0,2.75,0,.34,.34,.58,lamp);
  for(let i=0;i<12;i++){
    let a=i*TAU/12;
    cyl(tower,.55*Math.cos(a),2.59,.55*Math.sin(a),.016,.016,.29,ink,6);
    if(i%2===0)cyl(tower,.35*Math.cos(a),2.75,.35*Math.sin(a),.025,.025,.55,ink,6);
  }
  ring(tower,.55,0x1c2e39,1,2.74);
  cyl(tower,0,3.2,0,.085,.48,.36,red,12);cyl(tower,0,3.49,0,.025,.04,.34,gold);
  glow(tower,0,2.74,0,2.45,'#ffb62b',.82);
  house(base,.72,.53,.81,.77,.62,1.03,0xceb07b).rotation.y=.25;
  for(const [x,z,h] of [[-1,-.6,1.55],[-.62,-1,1.8],[-1,.36,1.12],[.8,-.82,1.2]])pine(base,x,z,h);
  deck(base,.16,1.78,.78,1.55,.28);
  const east=group(scene,4.6,0,0);island(east,1.02,.62);
  deck(east,-.2,0,1.74,2.04,.53);
  const crane=group(east,-.25,.66,-.16);
  cyl(crane,0,.12,0,.36,.43,.24,steel,10);
  for(const s of [-1,1]){
    rod(crane,[s*.24,.2,0],[s*.13,1.48,0],.065,gold);
    rod(crane,[0,1.5,s*.07],[-1.08,2.02,s*.07],.048,gold);
    rod(crane,[0,1.21,s*.07],[-1.08,2.02,s*.07],.053,gold);
  }
  box(crane,.16,1.28,0,.53,.43,.51,gold);box(crane,.13,1.36,.265,.36,.15,.02,lamp);
  rod(crane,[-1.08,2.02,0],[-1.08,1.16,0],.016,ink);box(crane,-1.08,1.12,0,.11,.13,.11,gold);
  for(let i=0;i<3;i++)box(east,.35,.85+i*.32,.57,.86,.29,.42,[red,steel,gold][i]);
  const west=group(scene,-4.62,0,0);island(west,1.25,.85);
  house(west,0,.65,-.05,1.36,.91,1.52,0xb75037);
  deck(west,1.14,.34,.83,1.63);
  for(let i=0;i<6;i++)pine(west,-.97+rand()*.5,rand()*1.6-.8,1.06+rand()*.83);
  const south=group(scene,0,0,4.6);island(south,.94,.54);deck(south,0,0,2.3,1.02,.45);
  for(let i=0;i<7;i++)cyl(south,-.18,.66+i*.17,0,.088,.088,.17,i%2?red:ivory,8);
  box(south,-.18,1.89,0,.25,.18,.25,lamp);glow(south,-.18,1.88,0,.8);
  for(let i=0;i<2;i++)box(south,.34+.39*i,.78,0,.36,.37,.38,wood);
  for(const g of [west,east,south])for(const s of [-1,1]){
    const b=group(g,g===south?s*1.5:0,0,g===south?0:s*1.39);
    cyl(b,0,.13,0,.086,.16,.24,red,8);cyl(b,0,.3,0,.044,.044,.16,lamp,6);glow(b,0,.4,0,.7);
  }
  const boat=group(scene,0.5,0,-4.72);boat.rotation.y=-.13;
  const hull=new T.Shape();hull.moveTo(-1.21,0);hull.lineTo(-.55,.46);hull.lineTo(.94,.39);hull.lineTo(.94,-.39);hull.lineTo(-.55,-.46);hull.closePath();
  for(const [y,c,h] of [[.03,red,.22],[.25,ink,.18],[.435,ivory,.04]]){
    const ship=mesh(boat,new T.ExtrudeGeometry(hull,{depth:h,bevelEnabled:false}),c,0,y,0);ship.rotation.x=-Math.PI/2;
  }
  box(boat,.18,.72,0,.77,.5,.59,ivory);box(boat,.18,.99,0,.94,.09,.69,red);
  for(let i=0;i<3;i++)for(const s of [-1,1])box(boat,-.07+i*.25,.78,.3*s,.16,.18,.016,lamp);
  cyl(boat,.69,.86,0,.115,.146,.8,steel);cyl(boat,.69,1.22,0,.13,.13,.13,red);
  cyl(boat,-.5,1.02,0,.021,.028,1.21,ivory);box(boat,-.33,1.53,0,.34,.2,.04,red);
  glow(boat,.19,.78,.3,.91);
  for(let j=0;j<3;j++)for(const s of [-1,1])line(boat,[[-1.18,.093,s*.17],[-.37,.093,s*(.6+j*.13)],[1.25,.093,s*(.73+j*.2)]],0x89d9cd,.6-j*.14);
  for(let i=0;i<17;i++){
    const a=rand()*TAU,r=6.3+rand()*.67;
    rock(scene,r*Math.sin(a),r*Math.cos(a),.15+rand()*.42,.13+rand()*.42);
  }
  const beam=group(scene,0,3.71,0);
  const end=new T.Vector3(0,-3.52,-5.67);
  for(let i=0;i<3;i++){
    const b=cyl(beam,0,end.y/2,end.z/2,.07,.31+i*.32,end.length(),new T.MeshBasicMaterial({color:0xffde79,transparent:true,opacity:[.14,.11,.08][i],blending:T.AdditiveBlending,depthWrite:false}),28);
    b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.clone().normalize().negate());
  }
  glow(beam,0,-3.5,-5.59,2,'#ffdc65',.65);
  const shine=new T.PointLight(0xffcd66,8,3.1);beam.add(shine);shine.position.set(0,-2.3,-4.66);
  const pins=[[0,4.37,0],[4.72,2.69,0],[0,1.97,4.61],[-4.65,2.22,0],[0.5,1.8,-4.72]];
  const labels=['灯塔','东闸','南堤','西闸','引航船'];
  const buttons=pins.map((v,i)=>{
    const b=document.createElement('button');b.className='pin';b.dataset.site=i;b.title='调查'+labels[i];b.setAttribute('aria-label',b.title);
    b.innerHTML='<i>0'+(i+1)+'</i><span>'+labels[i]+'</span>';b.onclick=()=>onPick(i);markers.appendChild(b);return b;
  });
  let yaw=.50,zoom=1,W,H,start=null,dirty=true;
  function position(){
    const aspect=W/H,half=Math.max(6.12,7.12/aspect)/zoom;
    cam.left=-half*aspect;cam.right=half*aspect;cam.top=half;cam.bottom=-half;
    cam.position.set(Math.sin(yaw)*17,14,Math.cos(yaw)*17);cam.lookAt(0,.58,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    const placed=[];
    pins.forEach((v,i)=>{
      const p=new T.Vector3(...v).project(cam);
      const w=buttons[i].offsetWidth,h=buttons[i].offsetHeight;
      let x=Math.max(w/2+3,Math.min(W-w/2-3,(p.x+1)*W/2)),y=Math.max(h+8,Math.min(H-6,(1-p.y)*H/2));
      for(let j=0;j<6&&placed.some(q=>Math.abs(q.x-x)<(q.w+w)/2+2&&Math.abs(q.y-y)<h+3);j++)y=y>h*2+8?y-h-5:y+2*h+10;
      placed.push({x,y,w});buttons[i].style.left=x+'px';buttons[i].style.top=y+'px';
    });
    markers.style.setProperty('--yaw',yaw+'rad');dirty=false;
  }
  new ResizeObserver(()=>{W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;renderer.setSize(W,H,false);dirty=true}).observe(canvas);
  canvas.onpointerdown=e=>{start=[e.clientX,yaw];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(start){yaw=start[1]-(e.clientX-start[0])*.008;dirty=true}};
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{start=null};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prev=-100;
  function frame(t){
    requestAnimationFrame(frame);
    if(!W||!H||(!dirty&&(reduced||t-prev<40)))return;
    if(dirty)position();
    prev=t;
    water.uniforms.tick.value=t*.00065;
    boat.position.y=.06+Math.sin(t*.0018)*.048;boat.rotation.z=.03*Math.sin(t*.0015);
    renderer.render(scene,cam);
  }
  requestAnimationFrame(frame);
  return {
    setAngle(deg){beam.rotation.y=-deg*Math.PI/180;dirty=true},
    rotate(d){yaw+=d;dirty=true},
    home(){yaw=.50;zoom=1;dirty=true},
    scale(d){zoom=Math.max(.8,Math.min(1.21,zoom+d));dirty=true},
    get yaw(){return yaw},buttons
  };
}
