/* A miniature harbour model. x points east, -z points north. */
function buildHarbor(canvas,markers,onPick){
  const T=THREE,TAU=Math.PI*2;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,6,-6,.1,85);
  scene.add(new T.HemisphereLight(0xa6c3d7,0x597193,1.48));
  const sun=new T.DirectionalLight(0xffe1ba,1.57);sun.position.set(-6,10,4);scene.add(sun);
  const rim=new T.DirectionalLight(0x8fdaff,2.18);rim.position.set(4,4,-6);scene.add(rim);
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
  const steel=0x274255,ink=0x172938,wood=0x845b3e,ivory=0xf3ddb3,red=0xac3221,gold=0xc9832f,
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
  const water=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tick:{value:0},view:{value:.5},heading:{value:1.57}},vertexShader:`
    varying vec3 pos;
    void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
    varying vec3 pos;uniform float tick,view,heading;
    float shimmer(vec2 p,float t){
      return .45*sin(p.x*4.5+1.35*sin(p.y*14.+t)+t)
       +.35*sin(p.y*32.+2.*sin(p.x*3.7-t)+t*2.)+.2*sin(p.y*77.+sin(p.x*17.+t)+2.*t);
    }
    void main(){
      vec2 p=pos.xy;float r=length(p);
      vec2 side=vec2(cos(view),sin(view)),away=vec2(-side.y,side.x);
      vec2 uv=vec2(dot(p,side),dot(p,away));
      float a=shimmer(p,tick),b=shimmer(uv, tick*.79);
      vec3 col=mix(vec3(.03,.127,.19),vec3(.044,.32,.34),max(0.,1.-r/8.));
      col+=vec3(.033,.09,.11)*(a*.7+b*.66);
      col+=vec3(.16,.40,.41)*smoothstep(.64,.9,b);
      float reflected=abs(uv.x+.32*a+.1*sin(uv.y*8.+tick));
      float streak=exp(-reflected*2.1)*smoothstep(1.,2.2,-uv.y)*(1.-smoothstep(4.,7.,-uv.y));
      float moon=exp(-abs(uv.x-2.95+a*.53)*1.35)*smoothstep(1.,5.,uv.y);
      col+=vec3(1.,.59,.22)*streak*(.12+1.2*smoothstep(.22,.76,b));
      col+=vec3(.96,.81,.55)*moon*(.22+smoothstep(.11,.85,b));
      vec2 light=vec2(sin(heading),cos(heading));
      float splash=length(p-light*5.25+vec2(a,b)*.22);
      col+=vec3(1.,.69,.23)*exp(-splash*1.18)*(.68+.8*b);
      gl_FragColor=vec4(col,1.-smoothstep(5.2,8.25,r));
    }`});
  const sea=mesh(scene,new T.PlaneGeometry(19,19),water,0,0,0);sea.rotation.x=-Math.PI/2;sea.renderOrder=-10;
  for(const r of [3.5,5.74,5.84])ring(scene,r,0x7ddbd2,r>5.4?.44:.19);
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
  sparkle.setAttribute('position',new T.Float32BufferAttribute(pts,3));const glitter=new T.LineSegments(sparkle,new T.LineBasicMaterial({color:0xb6ede5,transparent:true,opacity:.21}));scene.add(glitter);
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
  const lantern=glow(tower,0,2.74,0,2.95,'#ffb546',.96);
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
  const buoys=[];
  for(const g of [west,east,south])for(const s of [-1,1]){
    const b=group(g,g===south?s*1.5:0,0,g===south?0:s*1.39);
    cyl(b,0,.13,0,.086,.16,.24,red,8);cyl(b,0,.3,0,.044,.044,.16,lamp,6);buoys.push([b,glow(b,0,.43,0,.97)]);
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
  const wakes=[];
  for(let j=0;j<3;j++)for(const s of [-1,1])wakes.push(line(boat,[[-1.18,.093,s*.17],[-.37,.093,s*(.6+j*.13)],[1.25,.093,s*(.73+j*.2)]],0xa4e3d4,.6-j*.14));
  for(let i=0;i<17;i++){
    const a=rand()*TAU,r=6.3+rand()*.67;
    rock(scene,r*Math.sin(a),r*Math.cos(a),.15+rand()*.42,.13+rand()*.42);
  }
  const beam=group(scene,0,3.71,0);
  const end=new T.Vector3(0,-3.52,-5.67);
  const rays=[];
  for(let i=0;i<5;i++){
    const b=cyl(beam,0,end.y/2,end.z/2,.045,.16+i*.215,end.length(),new T.MeshBasicMaterial({color:0xffdc83,transparent:true,opacity:.15,blending:T.AdditiveBlending,depthWrite:false}),28);
    rays.push(b);b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.clone().normalize().negate());
  }
  glow(beam,0,-3.5,-5.59,2.4,'#ffdc65',.81);
  glow(beam,0,-.26,-.4,1.35,'#ffdf83',.7);
  const shine=new T.PointLight(0xffcd66,8,3.1);beam.add(shine);shine.position.set(0,-2.3,-4.66);
  const pins=[[0,4.37,0],[4.72,2.69,0],[0,1.97,4.61],[-4.65,2.22,0],[0.5,1.8,-4.72]];
  const labels=['灯塔','东闸','南堤','西闸','引航船'];
  const buttons=pins.map((v,i)=>{
    const b=document.createElement('button');b.className='pin';b.dataset.site=i;b.title='调查'+labels[i];b.setAttribute('aria-label',b.title);
    b.innerHTML='<i>0'+(i+1)+'</i><span>'+labels[i]+'</span>';b.onclick=()=>onPick(i);markers.appendChild(b);return b;
  });

  // Weather, moored pilot boat, and signals all share the harbour coordinate system.
  const vapor=Array.from({length:11},()=>glow(boat,.69,1.3,0,.5,'#c9dae0',.3));
  const ripples=[];
  for(const [x,z,r] of [[0,0,1.52],[-4.62,0,1.29],[4.6,0,1.08],[0,4.6,.98],[.5,-4.72,.83]]){
    for(let n=0;n<2;n++){
      const wave=line(scene,Array.from({length:100},(_,k)=>{
        const a=k/99*TAU,dist=r*(1+.05*Math.cos(a*7)+.03*Math.sin(a*12));
        return [Math.cos(a)*dist,.04,Math.sin(a)*dist*.89]
      }),0xbceada,.26);
      wave.position.set(x,0,z);ripples.push(wave);
    }
  }
  // Small detail work on the pilot house, landing stage and signal tower.
  for(const a of [-1,1]){
    for(let k=0;k<=4;k++){
      const z=1.16+k*.32;
      cyl(base,.16+a*.354,.59,z,.022,.028,.43,wood,7);
      if(k>0)rod(base,[.16+a*.354,.77,z-.32],[.16+a*.354,.77,z],.013,0xdbc595);
    }
    for(const z of [-.18,.18])box(boat,.574,.8,z,.02,.2,.14,lamp);
    for(let i=0;i<3;i++)box(west,(i-1)*.24,1.21,a*.724,.13,.18,.13,lamp);
  }
  for(let k=0;k<3;k++)box(tower,0,.22+k*.89,.61-k*.1,.081,.18,.03,lamp);
  const lamplight=new T.PointLight(0xffb35b,2.2,2.85);scene.add(lamplight);lamplight.position.set(.18,1.65,1.6);
  // Timber facing, a hand winch, braced cases and tarred mooring lines.
  for(const [x,z,y] of [[.34,0,.78],[.73,0,.78]]){
    for(const j of [-1,1])rod(south,[x-.165,y-.16,z+.196],[x+.165,y+.16*j,z+.196],.019,0xc2985c);
    box(south,x,y+.185,z,.042,.025,.38,ink);
  }
  for(let j=0;j<8;j++)box(west,0,.69+j*.104,.713,1.33,.009,.006,0x783926);
  for(const x of [-.6,.6])box(west,x,1.095,.724,.045,.89,.046,wood);
  box(west,0,1.4,.76,1.34,.047,.14,wood);
  for(let i=0;i<3;i++){
    const y=.85+i*.32;
    box(east,.35,y,.79,.86,.026,.034,wood);
    for(const x of [.07,.63])box(east,x,y,.57,.045,.302,.44,ink);
  }
  for(let j=0;j<16;j++){
    const a=j*TAU/16;
    const x=Math.sin(a)*1.075,z=Math.cos(a)*1.075;
    if(z<.74)cyl(base,x,1.15,z,.023,.031,.43,steel,6);
    if(z<.74&&Math.cos(a+TAU/16)*1.075<.74)
      rod(base,[x,1.34,z],[Math.sin(a+TAU/16)*1.075,1.34,Math.cos(a+TAU/16)*1.075],.019,0xbea476);
  }
  for(const side of [-1,1]){
    const l=group(west,1.14+side*.34,.49,.95);
    cyl(l,0,.12,0,.034,.044,.42,ink,8);cyl(l,0,.36,0,.07,.07,.11,lamp,6);glow(l,0,.36,0,.54);
  }
  for(const sign of [-1,1])rod(boat,[-.5,1.48,0],[sign<0?-1.08:.84,.47,.11*sign],.009,ivory);
  // Launch route across the five stations. Moorings stay clear of buildings.
  const stops=[[-.6,2.42],[2.83,.7],[.85,3.33],[-2.6,.94],[.18,-3.54]];
  const tender=group(scene);tender.visible=false;
  const launch=mesh(tender,new T.ExtrudeGeometry(hull,{depth:.31,bevelEnabled:false}),0xb13823,0,.06,0);
  launch.rotation.x=-Math.PI/2;tender.scale.setScalar(.55);
  box(tender,.12,.42,0,.9,.2,.52,ivory);cyl(tender,0,.69,0,.085,.08,.32,lamp);glow(tender,0,.74,0,1.9);
  let sail=null,trip=null;
  function routePath(a,b){
    const way={'04':[-2.04,-.21],'01':[1.92,2.06],'02':[0,3.1],'03':[-1.7,1.62],'14':[2.84,-2.16],'34':[-2.68,-1.86],'12':[2.38,2.77],'23':[-1.64,3.11]};
    return new T.CatmullRomCurve3([stops[a],way[[a,b].sort().join('')],stops[b]].map(q=>new T.Vector3(q[0],.095,q[1])));
  }
  function voyage(path){
    if(trip){scene.remove(trip);trip.geometry.dispose();trip.material.dispose();trip=null}
    tender.visible=path.length>0;sail=null;if(!path.length)return;
    const [x,z]=stops[path[path.length-1]];tender.position.set(x,.095,z);
    if(path.length===1)return;
    const points=[];
    for(let j=1;j<path.length;j++){
      const curve=routePath(path[j-1],path[j]);
      points.push(...curve.getPoints(28).map(v=>v.toArray()));
      sail={curve,at:performance.now()};
    }
    trip=line(scene,points,0xffdda0,.95);
  }
  const flights=[];
  for(let i=0;i<3;i++){
    const gull=group(scene),wings=[];
    for(const sign of [-1,1]){
      let wing=group(gull);wings.push(wing);
      rod(wing,[0,0,0],[sign*.13,.076,0],.023,'#ffe8bc');
      rod(wing,[sign*.13,.076,0],[sign*.26,.03,.05],.014,'#f2d5a9');
    }
    flights.push([gull,wings]);
  }
  const marked=['E','S','W'].map((id,n)=>{
    const lane=group(scene);lane.rotation.y=-(n+1)*TAU/4;lane.visible=false;
    const route=line(lane,[[0,.065,-1.08],[0,.065,-4.6]],0xffda84,.8);
    const cursor=glow(lane,0,.16,-2,.57,'#ffcd74',1);
    const halo=group(lane,0,.08,-4.6);ring(halo,1.52,0xffd276,.95);
    return {id,lane,cursor,route,halo}
  });
  let yaw=.50,zoom=1,W,H,start=null,dirty=true,goalYaw=.50,goalZoom=1;
  let heading=Math.PI/2,fromHeading=heading,target=heading,turnStart=-1e4,turnMs=450;
  const ping=group(scene);ring(ping,1,0xffdf90,.96);ping.visible=false;let pingAt=-2000;

  function position(){
    const aspect=W/H,half=Math.max(6.18,7.12/aspect)/zoom;
    cam.left=-half*aspect;cam.right=half*aspect;cam.top=half;cam.bottom=-half;
    cam.position.set(Math.sin(yaw)*17,14,Math.cos(yaw)*17);cam.lookAt(0,.58,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    const placed=[];
    water.uniforms.view.value=yaw;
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
  canvas.onpointerdown=e=>{goalYaw=yaw;start=[e.clientX,yaw];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(start){goalYaw=yaw=start[1]-(e.clientX-start[0])*.008;dirty=true}};
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{start=null};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prev=-100;
  function frame(t){
    requestAnimationFrame(frame);
    if(!W||!H||document.hidden||(!dirty&&(reduced||t-prev<32)))return;
    const k=reduced?1:1-Math.exp(-Math.min(80,t-prev)*.013);
    if(Math.abs(goalYaw-yaw)+Math.abs(goalZoom-zoom)>.0001){
      yaw+=(goalYaw-yaw)*k;zoom+=(goalZoom-zoom)*k;dirty=true;
    }
    if(dirty)position();
    prev=t;
    const sec=reduced?0:t*.001;
    const u=reduced?1:Math.min(1,Math.max(0,(t-turnStart)/turnMs));
    heading=fromHeading+(target-fromHeading)*u*u*(3-2*u);
    beam.rotation.y=-heading;
    water.uniforms.heading.value=heading;
    water.uniforms.tick.value=sec*1.52;
    const intensity=.92+.085*Math.sin(sec*3.5)+.07*Math.cos(5*sec);
    rays.forEach((ray,i)=>ray.material.opacity=intensity*[.28,.165,.11,.075,.046][i]);
    lantern.material.opacity=.92*intensity;shine.intensity=7.2*intensity;
    glitter.material.opacity=.16+.08*Math.sin(sec*1.5);glitter.position.z=.11*Math.sin(sec*.91);
    boat.position.y=.078+.076*Math.sin(sec*1.92);boat.position.x=.5+.19*Math.sin(sec*.63);
    boat.rotation.z=.054*Math.sin(sec*1.92-.28);boat.rotation.x=.052*Math.sin(sec*1.6);boat.rotation.y=-.13+.086*Math.sin(sec*.73);
    vapor.forEach((v,i)=>{
      const f=(i/11+sec*.39)%1;
      v.position.set(.69+1.12*f*f+.08*Math.sin(8*f+sec),1.33+1.5*f,-.17*f);
      v.scale.setScalar(.23+f*.89);v.material.opacity=.34*(1-f)*Math.sin(Math.PI*f);
    });
    wakes.forEach((w,i)=>{const f=(Math.floor(i/2)/3+sec*.48)%1;w.scale.z=.8+f*.52;w.material.opacity=.52*Math.sin(Math.PI*f)});
    ripples.forEach((v,i)=>{const f=(sec*.34+i*.5+.13*Math.floor(i/2))%1;v.scale.setScalar(.94+f*.44);v.material.opacity=.36*Math.sin(f*Math.PI)});
    buoys.forEach(([b,s],i)=>{b.position.y=.05*Math.sin(sec*2+i);b.rotation.z=.11*Math.cos(sec*2+i);s.material.opacity=.27+.7*Math.pow(.5+.5*Math.sin(sec*3.14+i%2*3.14),3)});
    flights.forEach(([g,w],i)=>{
      const a=sec*.31+i*.14+.46;
      g.position.set(Math.sin(a)*(5.6-i*.22),2.3+i*.27+.21*Math.sin(sec*1.11-i),-Math.cos(a)*4.23);
      g.rotation.y=-a-Math.PI/2;g.rotation.z=.25;
      w.forEach((v,j)=>v.rotation.z=(j?1:-1)*(.12+.46*Math.sin(sec*7+i)*Math.max(0,Math.sin(sec*1.6+i*.3))));
    });
    for(const m of marked)if(m.lane.visible){
      m.cursor.position.z=-1.5-2.33*(reduced?.54:sec*.56%1);
      m.halo.scale.setScalar(1+.046*Math.cos(4*sec));
    }
    if(ping.visible){
      const f=Math.min(1,Math.max(0,(t-pingAt)/1050));
      ping.scale.setScalar(.38+2.05*f);ping.children[0].material.opacity=1-f;if(f===1)ping.visible=false;
    }
    if(tender.visible){
      if(sail){
        const u=reduced?1:Math.min(1,Math.max(0,(t-sail.at)/980));
        tender.position.copy(sail.curve.getPoint(u));const dir=sail.curve.getTangent(u);
        tender.rotation.y=Math.atan2(dir.z,-dir.x);
        if(u===1)sail=null;
      }
      tender.position.y=.095+Math.sin(sec*3)*.055;
    }
    renderer.render(scene,cam);
  }
  requestAnimationFrame(frame);
  return {
    sail(path){voyage(path);dirty=true},
    trace(route){marked.forEach(m=>m.lane.visible=route.includes(m.id));dirty=true},
    pulse(i){if(reduced)return;ping.position.set(pins[i][0],.14,pins[i][2]);pingAt=performance.now();ping.visible=true;dirty=true},
    setAngle(deg,auto){
      const rad=deg*TAU/360;
      fromHeading=heading;target=heading+Math.atan2(Math.sin(rad-heading),Math.cos(rad-heading));
      turnStart=performance.now();turnMs=auto?870:325;dirty=true;
    },
    rotate(d){goalYaw+=d;dirty=true},
    home(){goalYaw=yaw+Math.atan2(Math.sin(.5-yaw),Math.cos(.5-yaw));goalZoom=1;dirty=true},
    scale(d){goalZoom=Math.max(.8,Math.min(1.21,goalZoom+d));dirty=true},
    get yaw(){return yaw},buttons
  };
}
