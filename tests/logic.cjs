'use strict';
const assert=require('node:assert/strict');
const {gates,ships,angle,inspect,enumerate,valid,grade}=require('../reference/rules');
const all=[0,1,2,3,4];
console.log('Node',process.version,'Three.js r169 / port clock 21:00-21:35');
const expected={A:['S20:dark','W20:ok'],B:['E14:closed','E17:dark','W12:dark'],C:['E19:dark','S14:dark','S17:ok'],D:['E2:ok','W0:dark']};
assert.deepEqual([0,2,5,8,11,12,35].map(angle),[30,90,180,270,0,30,0]);
let checked=0;
// Independent oracle: literal sweep phases, intervals and durations in port time.
for(const s of ships) {
  const list=[];
  for(const key of s.routes)for(let m=0;m<36;m++){
    const x=inspect(s,key,m);
    const phase={E:2,S:5,W:8}[key], [start,stop]={E:[13,16],S:[5,9],W:[16,20]}[key];
    const minutes=(key==='E'?7:9)+(s.id==='C'||s.id==='D'?2:0)+(m<=15?3:0);
    assert.equal(x.lit,m%12===phase);
    assert.equal(x.closed,m>=start&&m<stop);
    assert.equal(x.arrival,m+minutes);
    assert.equal(x.onTime,m+minutes==={A:29,B:24,C:28,D:14}[s.id]);
    checked++;
    if(x.onTime)list.push(key+m+':'+(!x.lit?'dark':x.closed?'closed':'ok'));
  }
  assert.deepEqual(list,expected[s.id]);console.log(s.id,list.join(' '));
}
assert.equal(checked,288);
assert.deepEqual(ships.filter(s=>!valid(s).length).map(s=>s.id),['B']);
console.log('PASS 288 routes/minutes. Impossible statements: B only.');
const proof={id:'B',others:{A:{key:'W',m:20},C:{key:'S',m:17},D:{key:'E',m:2}},
  exclusions:[{key:'E',m:14,why:'closed'},{key:'E',m:17,why:'dark'},{key:'W',m:12,why:'dark'}]};
assert.equal(grade(proof,all),'solved');
for(const i of all)assert.equal(grade(proof,all.filter(n=>i!==n)),'missing');
for(let i=0;i<3;i++){
  const x=structuredClone(proof);x.exclusions.splice(i,1);assert.equal(grade(x,all),'invalid');
  x.exclusions.push(x.exclusions[0]);assert.equal(grade(x,all),'invalid');
}
const extra=structuredClone(proof);extra.exclusions.push({key:'E',m:2,why:'dark'});
assert.equal(grade(extra,all),'invalid');
let mutations=0;
for(const index of [0,1,2])for(const key of 'ESW')for(let m=0;m<36;m++)for(const why of ['dark','closed']){
  const p=structuredClone(proof);p.exclusions[index]={key,m,why};
  assert.equal(grade(p,all)==='solved',JSON.stringify(p)===JSON.stringify(proof));mutations++;
}
for(const id of ['A','C','D'])for(const key of 'ESW')for(let m=0;m<36;m++){
  const p=structuredClone(proof);p.others[id]={key,m};
  assert.equal(grade(p,all)==='solved',JSON.stringify(p)===JSON.stringify(proof));mutations++;
}
console.log('PASS',mutations,'one-field substitutions, missing sites, missing/duplicate/extra branches');
let attempts=0,wins=0;
// Complete cartesian product of ledger-compatible routes and all reason assignments.
for(const suspect of ships){
  const paths=s=>[...s.routes].flatMap(key=>enumerate(s,key));
  const rejected=paths(suspect),others=ships.filter(s=>s!==suspect);
  for(let mask=0;mask<2**rejected.length;mask++){
    const exclusions=rejected.map(({key,m},i)=>({key,m,why:mask&(1<<i)?'dark':'closed'}));
    for(const a of paths(others[0]))for(const b of paths(others[1]))for(const c of paths(others[2])){
      const p={id:suspect.id,exclusions,others:Object.fromEntries(others.map((s,i)=>[s.id,[a,b,c][i]]))};
      attempts++;
      if(grade(p,all)==='solved'){wins++;assert.equal(p.id,'B')}
    }
  }
}
assert.equal(wins,1);console.log('PASS complete proofs:',attempts,'accepted:',wins);
