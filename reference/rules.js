/* All times are integer minutes from 21:00, in port time unless marked. */
(function (root) {
  'use strict';
  const gates = {
    E:{name:'东闸',deg:90,base:7,log:[12,15]},
    S:{name:'南闸',deg:180,base:9,log:[4,8]},
    W:{name:'西闸',deg:270,base:9,log:[15,19]}
  };
  const ships = [
    {id:'A',name:'雁尾号',routes:'SW',clock:31,heavy:false,role:'领航员',quote:'路签写着南或西。过闸时，光正好扫过我的驾驶室。'},
    {id:'B',name:'白桦号',routes:'EW',clock:26,heavy:false,role:'大副',quote:'我走的是东西两闸中的一座。过线那刻，灯塔直照船头。'},
    {id:'C',name:'浮鲸号',routes:'ES',clock:30,heavy:true,role:'轮机长',quote:'那晚只准走东或南。船头压上闸线时，我看见了正对我们的光。'},
    {id:'D',name:'银鲱号',routes:'EW',clock:16,heavy:true,role:'船长',quote:'通行证只开了东、西两线。我们的船过线时恰好被照亮。'}
  ];
  const time=m=>'21:'+String(m).padStart(2,'0');
  const angle=m=>(30+30*m)%360;
  function inspect(ship,key,m) {
    const g=gates[key];
    const arrival=m+g.base+(ship.heavy?2:0)+(m<16?3:0);
    const lit=angle(m)===g.deg;
    const closed=m-1>=g.log[0] && m-1<g.log[1];
    return {key,m,arrival,lit,closed,onTime:arrival===ship.clock-2};
  }
  function enumerate(ship,key) {
    return Array.from({length:36},(_,i)=>inspect(ship,key,i)).filter(x=>x.onTime);
  }
  function valid(ship) {
    return [...ship.routes].flatMap(k=>enumerate(ship,k)).filter(x=>x.lit&&!x.closed);
  }
  // A proof must cover all time branches of both routes of the disputed statement and exhibit
  // one feasible crossing for every other ship. Never score a partial proof.
  function grade(proof,found) {
    if(![0,1,2,3,4].every(n=>found.includes(n)))return 'missing';
    const accused=ships.find(s=>s.id===proof.id);
    if(!accused||!proof.others||!proof.exclusions)return 'incomplete';
    for(const s of ships) {
      if(s===accused) {
        const paths=[...s.routes].flatMap(k=>enumerate(s,k));
        if(!Array.isArray(proof.exclusions)||paths.length!==proof.exclusions.length)return 'invalid';
        for(const x of paths){
          const e=proof.exclusions.find(v=>v.key===x.key&&v.m===x.m);
          if(!e)return 'invalid';
          if(!((e.why==='dark'&&!x.lit)||(e.why==='closed'&&x.closed)))return 'invalid';
        }
      }else{
        const a=proof.others[s.id];
        if(!a||!a.key||!Number.isInteger(a.m))return 'incomplete';
        if(!valid(s).some(x=>x.key===a.key&&x.m===a.m))return 'invalid';
      }
    }
    return 'solved';
  }
  const api={gates,ships,time,angle,inspect,enumerate,valid,grade};
  if(typeof module!=='undefined')module.exports=api;else root.CaseRules=api;
})(globalThis);
