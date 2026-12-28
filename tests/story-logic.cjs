const a=require('node:assert/strict');
const {reviewChapter,leg,voyageState,dispatches,testimony}=require('../reference/casebook.js');
const permutations=x=>x.length?x.flatMap((item,i)=>permutations(x.filter((_,j)=>j!==i)).map(t=>[item,...t])):[[]];
const seen=[0,1,2,3,4],proof={seen,answers:{}};
let solutions=0;
for(const boxes of permutations([17,24,36,51])){
 if(boxes[2]!==17||boxes.indexOf(51)!==boxes.indexOf(24)+1)continue;
 for(const boats of permutations(['白桦号','浮鲸号','雁尾号','银鲱号'])){
  if(boats[0]!=='银鲱号'||boats[3]!=='雁尾号'||boats.indexOf('浮鲸号')!==boats.indexOf('白桦号')+1)continue;
  for(const goods of permutations(['药棉','铜件','纱布','灯油'])){
   if(goods[2]!=='灯油'||goods[3]!=='铜件'||goods.indexOf('药棉')>goods.indexOf('纱布'))continue;
   const delta=boxes.map((b,i)=>[12000,17800,23000,34000][i]-({17:3000,24:4000,36:6000,51:5000}[b])-({药棉:8000,纱布:12000,铜件:28000,灯油:20000}[goods[i]]));
   if(delta.filter(n=>n===0).length!==3||!delta.includes(800))continue;
   solutions++;
   boxes.forEach((num,i)=>Object.assign(proof.answers,{['case'+i]:String(num),['ship'+i]:boats[i],['cargo'+i]:goods[i]}));
   Object.assign(proof.answers,{box:boxes[delta.indexOf(800)],extra:800});
   a.equal(reviewChapter(1,proof),'');
  }
 }
}
a.equal(solutions,1);
const times=dispatches.map(([site,t])=>t-({引航船:2,灯塔:0,西闸:-1,东栈:-2,南堤:3}[site]));
proof.strips=times.map((_,i)=>i).sort((x,y)=>times[x]-times[y]);
const order=proof.strips.map(i=>dispatches[i]);
a.equal(order.map(r=>r[3]).join(''),'原片藏在南堤');
proof.answers.locker=[0,1,2].map(i=>(order[i][2]+order[5-i][2])%10).join('');
times.forEach((t,i)=>proof.answers['stamp'+i]=t);
a.equal(reviewChapter(2,proof),'');
let count=0,min=Infinity;
function route(path){
 const s=voyageState(path);if(s.error)return;
 if(s.done){count++;min=Math.min(min,s.t);a.equal(reviewChapter(3,{seen,path}),'');return}
 for(let i=0;i<5;i++)if(!leg(s.place,i,s.t).error)route(path.concat(i));
}
route([4]);a.equal(count,4);a.equal(min,24);
a.ok(leg(0,1,11).error);a.equal(leg(0,1,20).time,4);a.ok(leg(0,2,6).error);a.equal(leg(0,2,17).time,2);
proof.possible=[];
for(const [i,[pre,dt,post,back]] of [[39,5,49,2],[38,4,52,8],[36,5,51,5],[35,8,47,2]].entries()){
 proof.answers['arrive'+i]=pre+dt;proof.answers['leave'+i]=post-back;
 if(pre+dt<=43&&post-back>=45)proof.possible.push(i)
}
Object.assign(proof.answers,{start:43,end:45,key:'沈砚'});a.equal(reviewChapter(4,proof),'');
Object.assign(proof.answers,{all:216/18,missing:216/18-6,annual:216-18*6,total:10*(216-18*6),who:'陆衡',taken:'沈砚',year:6});
[6,3,4,0,5,1,2].forEach((v,i)=>proof.answers['support'+i]=testimony[v]);a.equal(reviewChapter(5,proof),'');
for(const [i,k] of [[1,'ship1'],[2,'locker'],[4,'leave0'],[5,'support4']]){a.ok(reviewChapter(i,{...proof,answers:{...proof.answers,[k]:''}}));a.ok(reviewChapter(i,{...proof,seen:seen.slice(1)}))}
console.log('PASS II unique manifest, III ordered receipts and locker, IV all four legal routes and closure boundaries, V alibis, VI accounting, incomplete and wrong submissions');
