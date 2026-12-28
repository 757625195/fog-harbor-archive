'use strict';
// The starter intentionally contains no deduction logic or answer key.
const canvas=document.querySelector('canvas');
const message=document.getElementById('msg');
function investigate(index){
  message.textContent='收到现场事件 '+(index+1)+' / 5';
  // TODO: implement R2 evidence collection, notes and progress.
}
if(canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})){
  const view=buildHarbor(canvas,document.getElementById('pins'),investigate);
  view.setAngle(90);
  document.getElementById('home').onclick=()=>view.home();
  // TODO: add case materials, time dial, a branch-based verifier and replay.
}else message.textContent='请在支持 WebGL 2 的浏览器中打开。';
