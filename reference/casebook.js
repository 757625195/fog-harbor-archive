'use strict';
const wharfs=['灯塔','东闸','南堤','西闸','引航船'];
const channels=[[4,3,4],[4,1,5],[3,2,4],[2,1,5],[3,0,3,0,10],[0,1,4,11,20],[0,2,2,6,17],[4,0,2]];
const dispatches=[['东栈',51,4,'在'],['灯塔',55,8,'堤'],['西闸',50,3,'片'],['引航船',56,9,'南'],['灯塔',50,7,'原'],['南堤',55,2,'藏']];
const people=['林芥','何松','唐玫','沈砚'];
const testimony=['灯塔标定单与封航电报、靠泊簿','磅房纸带与空箱、净重底单','六张报纸和各处校钟记录','门锁纸带、行踪和钥匙棉线','原片上的签名及饭盒名单','总会存根及签收回单','柜员的验印纸和亲签','只凭现任经办代号'];
const issues=['十年间谁亲自领取了余款','谁在东栈房开过箱','船上还有六名临时工','白桦号的证词存在矛盾','每年实际发到家属手中的钱','五十一号箱入库时装了铁筒','原片在南堤而非东栈房'];
const stepName=['领物票','底片','封签'];
function leg(place,dest,t){
 const edge=channels.find(e=>e.slice(0,2).includes(place)&&e.slice(0,2).includes(dest)&&place!==dest);
 if(!edge)return {error:'没有直达航道。'};
 if(t>=edge[3]&&t<edge[4])return {error:'这段水道封航至 22:'+String(edge[4]).padStart(2,'0')+'。'};
 return {time:edge[2]};
}
function voyageState(path){
 let t=0,place=4,items=0;
 const log=[];
 if(path[0]!==4)return {error:'应从引航船出发'};
 for(const dest of path.slice(1)){
  const turn=leg(place,dest,t);if(turn.error)return turn;
  t+=turn.time;place=dest;
  if(t>24)return {error:'到达时已经过了 22:24。请撤回一段或重排路线。'};
  const before=items;
  if(place===3&&t>=5&&items===0)items++;
  if(place===2&&t>=12&&items===1)items++;
  if(place===1&&items===2)items++;
  log.push({place,t,stamp:items>before?stepName[before]:''});
 }
 return {place,t,items,log,done:place===0&&items===3};
}
function reviewChapter(n,d){
 const group=(key,list)=>list.every((x,i)=>String(d.answers[key+i]??'').trim()===String(x));
 const units=(key,val)=>String(d.answers[key]??'').trim()===String(val);
 if(d.seen.length!==5)return '请先查清这五处的物证。';
 switch(n){
  case 1:
   if(!group('ship',['银鲱号','白桦号','浮鲸号','雁尾号'])||!group('case',[24,51,17,36]))return '过磅先后和搬运工的说法对不上。再看船名与箱号。';
   if(!group('cargo',['药棉','纱布','灯油','铜件'])||!units('box',51)||!units('extra',800))return '货物与过磅差额不合。核对空箱和净重，最后用克填。';
   break;
  case 2:
   if(d.strips.join()!=='4,2,5,0,3,1'||!group('stamp',[53,55,51,54,50,52]))return '发报顺序和校时表有出入。每张报纸都要记下港时。';
   if(!units('locker',526))return '柜号不符。将电文从中间对折，先读最外面的一对。';
   break;
  case 3:if(!voyageState(d.path).done)return '要依次拿到领物票、底片、封签，再回到灯塔。';break;
  case 4:
   if(!group('arrive',[44,42,41,43])||!group('leave',[47,44,46,45]))return '有人赶不上前站或后站。早到用加法，最迟离开用减法。';
   if(!units('start',43)||!units('end',45)||!units('key','沈砚')||(d.possible||[]).slice().sort().join()!=='2,3')return '只有能覆盖全部开门时间的人才有机会。再用锁芯里的棉线辨认。';
   break;
  case 5:
   if(!units('all',12)||!units('missing',6)||!units('annual',108)||!units('total',1080))return '年度拨入，应等于六户实收与支走余款之和。核对年度、人数和十年总额。';
   if(!units('who','陆衡')||!units('taken','沈砚')||!units('year',6))return '代号可以易主。再分清今夜进库的人与十次亲自支款的人。';
   if(!group('support',[6,3,4,0,5,1,2].map(i=>testimony[i])))return '有证据只能说明动机，不能直接证明行为。再看每项质证。';
   break;
 }
 return '';
}
if(typeof module!=='undefined')module.exports={reviewChapter,leg,voyageState,channels,dispatches,testimony};
