const scenes=[workbook,analytics,delivery],ends=[174,344,479],snapshots=[];
function backdrop(){
  ctx=layers[0];box(0,0,1920,1080,gradient(0,0,1920,1080,'#101f37','#183656','#13243f','#121f34'));
  for(const [left,top,color] of [[0,460,'#126b73'],[1690,410,'#375c98']]){
    const fill=ctx.createRadialGradient(left,top,0,left,top,790);fill.addColorStop(0,color);fill.addColorStop(1,color+'00');box(0,0,1920,1080,fill);
  }
  for(let index=0;index<35;index++){
    ctx.beginPath();ctx.moveTo(-50,640+index*13);ctx.bezierCurveTo(790,180+index*8,910,1140+index*9,2010,160+index*11);ctx.strokeStyle='#b5e3ff13';ctx.lineWidth=1.3;ctx.stroke();
  }
}
function chromeUI(act){
  ctx=layers[2];ctx.clearRect(0,0,1920,1080);box(0,0,1920,69,'#0b182cf5');line(0,69,1920,69,'#96bce836');
  sub(57,34,()=>{ctx.rotate(Math.PI/4);for(let index=0;index<4;index++)box(index%2*17-16,Math.floor(index/2)*17-16,14,14,[mint,'#87aef9','#30b49b','#e2f7ff'][index],4)});
  text('多智能体协同工作台',94,34,25,white,true);text('·  模拟演示',327,34,21,mint,true);
  ['清洗总表','审计与制图','编排与交付','协同总览'].forEach((label,index)=>{
    const left=592+index*187,hot=index===act;
    if(hot)box(left-11,13,166,43,'#24435b',11,'#6bcdb576');
    dot(left+11,34,14,hot?mint:index<act?'#1f6e62':'#30455f');
    if(index<act)tick(left+11,34,white,7);else text(index+1,left+11,34,16,hot?ink:'#c3d1e2',true,'center');
    text(label,left+37,34,18,hot?white:'#b3c4da',hot);
    if(index<3)line(left+160,34,left+170,34,'#546783',2);
  });
  pill('非真实 Computer Use 执行',1596,15,284,39,'#213148','#e1ebf9',18,9);
  const subset=act===3?jobs:jobs.filter(job=>job[0][0]==='ABC'[act]);
  box(40,939,1840,89,'#0d1c31f2',15,'#b5d7ff3b');
  text('智能体分工',64,966,20,white,true);const completedCount=jobs.filter(job=>frame>=job[4]).length;
  text(String(completedCount).padStart(2,'0')+' / 16  已完成',64,1000,16,mint,true);
  const width=1634/subset.length;
  subset.forEach(([id,role,target,start,end,color],index)=>{
    const left=224+index*width,active=frame>=start&&frame<end,done=frame>=end;
    if(act===3){
      sub(left+width/2,965,()=>{const arrow=new Path2D('M-8 -10 L-4 14 L2 6 L13 3 Z');ctx.lineWidth=1.5;ctx.strokeStyle='#d8edff';ctx.stroke(arrow);ctx.fillStyle=color;ctx.fill()},1,.83);
      text(id+' '+role,left+width/2,1000,16,'#c7d8ea',true,'center');return;
    }
    line(left-5,957,left-5,1011,'#30465f');pill(id,left+14,955,43,28,active?color:done?'#195b52':'#273b55',active?white:done?mint:'#9fb4cd',17);
    text(role,left+68,969,19,active?white:done?'#cde1ed':'#9cb2cc',true);
    if(done)tick(left+width-31,970,mint);else if(active){dot(left+width-31,970,8,'#58d9bd2a');dot(left+width-31,970,4,mint)}
    text(target,left+15,1001,16,active?'#deebfa':'#a7bbd0');
    const length=width-174;box(left+147,998,length,6,'#304761',3);if(frame>start)box(left+147,998,length*phase(start,end),6,done?'#4caa99':mint,3);
  });
  text('模拟演示   /   非真实 Computer Use 执行',43,1053,17,'#e0edf9',true);
  box(469,1051,1189,5,'#425977',3);box(469,1051,1189*(frame+1)/540,5,mint,3);
  for(const position of [180,354,480])line(469+1189*position/540,1047,469+1189*position/540,1060,'#13263f',3);
  text('00:'+String(Math.floor(frame/30)).padStart(2,'0')+'.'+Math.floor(frame%30/3)+' / 00:18.0',1880,1053,18,white,true,'right',mono);
}
function paintScene(index){
  pointers=[];bounds=[];scenes[index]();pointers.forEach(draw=>draw());
}
function snapshot(index){
  if(!snapshots[index]){
    const layer=document.createElement('canvas');layer.width=1840;layer.height=832;
    const prior=[ctx,frame,bounds,pointers];ctx=layer.getContext('2d');frame=ends[index];pointers=[];bounds=[];scenes[index]();
    [ctx,frame,bounds,pointers]=prior;snapshots[index]=layer;
  }return snapshots[index];
}
function finale(){
  const opening=ease(480,496),show=ease(483,497);bounds=[];
  for(const index of [0,1,2]){
    const dest=40+index*620,main=index===2;
    const left=main?mix(40,dest,opening):dest,top=main?mix(88,238,opening):238+46*(1-opening);
    const width=main?mix(1840,600,opening):600,height=width*832/1840;
    sub(left,top,()=>{
      sub(0,0,()=>{
        glow(0,-68,600,414,'#f8fbff',15,26);pill(['X','BI','P'][index],17,-52,38,37,[green,blue,'#bc4822'][index],white,20);
        text(['全国门店经营总表','审计与经营驾驶舱','复盘汇报与邮件草稿'][index],68,-33,23,ink,true);completed(482,-48);
        text(['289 家门店   /   重复记录已移除','4 类图表   /   预测误差 1.8%','6 页汇报稿   /   3 份附件已校验'][index],300,308,20,ink,true,'center');
      },1,opening);
      ctx.imageSmoothingQuality='high';ctx.drawImage(snapshot(index),0,0,width,height);
    },1,main?1:opening);
  }
  sub(960,732+24*(1-show),()=>{
    glow(-825,-94,1650,218,'#eff9ffed',28,40,'#010e2350');box(-825,-94,1650,218,gradient(-825,-94,760,124,'#f8fffff2','#e8f7ffef','#e0fcf8d9'),28,'#ffffffde',2);
    dot(0,-91,44,'#edfffa');dot(0,-91,34,green);tick(0,-91,white,17);
    text('3 大应用 · 16 个分工智能体 · 289 条门店明细 · 4 类图表 · 6 页汇报稿',0,-5,40,'#122e49',true,'center');
    text('全部任务已协同完成（模拟演示 · 非真实执行）',0,53,24,green,true,'center');
    text('模拟演示  /  非真实 Computer Use 执行',0,94,17,'#4c657d',false,'center');
  },.96+.04*show,show);
}
function renderFrame(index){
  frame=Math.max(0,Math.min(539,Math.floor(index)));ctx=layers[1];ctx.clearRect(0,0,1920,1080);
  const act=frame<180?0:frame<354?1:frame<480?2:3;
  const boundary=[180,354].find(moment=>frame>=moment-8&&frame<moment+8);
  let zoom=1,pan=0;
  if(act===3)finale();else if(boundary){
    const next=boundary===180?1:2,progress=ease(boundary-8,boundary+8);
    zoom=1-.045*Math.sin(progress*Math.PI);pan=-12*Math.sin(progress*Math.PI);
    sub(40-230*progress,88,()=>paintScene(next-1),1,1-progress);
    sub(40+1920*(1-progress),88,()=>paintScene(next));
  }else sub(40,88,()=>paintScene(act));
  ctx.canvas.style.transform=`translateY(${pan}px) scale(${zoom})`;
  chromeUI(act);
  return bounds;
}
backdrop();window.__renderFrame=renderFrame;renderFrame(0);window.__ready=true;
if(!location.search.includes('render')){
  let start;
  function play(now){start??=now;const current=Math.floor((now-start)*.03);renderFrame(current);if(current<539)requestAnimationFrame(play)}
  requestAnimationFrame(play);
}
