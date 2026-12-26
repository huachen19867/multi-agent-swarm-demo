'use strict';
const layers=['base','desk','hud'].map(id=>{const layer=document.getElementById(id);layer.width=1920;layer.height=1080;return layer.getContext('2d')});
let ctx=layers[0],frame=0,pointers=[],bounds=[];
const ink='#16293e',muted='#596d83',edge='#dce4ed',green='#087959',blue='#2664d9',red='#c0394c',white='#ffffff',mint='#67e8c0';
const sans='"Segoe UI","Microsoft YaHei",sans-serif',mono='Consolas,"Microsoft YaHei",monospace';
const clamp=value=>Math.max(0,Math.min(1,value));
const phase=(start,end,now=frame)=>clamp((now-start)/(end-start));
const smooth=value=>(1-Math.cos(Math.PI*clamp(value)))/2;
const ease=(start,end,now=frame)=>smooth(phase(start,end,now));
const mix=(first,last,amount)=>first+(last-first)*amount;
const sub=(left,top,draw,scale=1,opacity=1)=>{ctx.save();ctx.translate(left,top);ctx.scale(scale,scale);ctx.globalAlpha*=opacity;draw();ctx.restore()};
function path(left,top,width,height,radius=0){ctx.beginPath();ctx.roundRect(left,top,width,height,radius)}
function box(left,top,width,height,color,radius=0,stroke=null,weight=1){
  path(left,top,width,height,radius);if(color){ctx.fillStyle=color;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke()}
}
function glow(left,top,width,height,color,radius=12,blur=20,shade='#01143330'){
  ctx.save();ctx.shadowColor=shade;ctx.shadowBlur=blur;ctx.shadowOffsetY=blur/3;box(left,top,width,height,color,radius);ctx.restore();
}
function line(x1,y1,x2,y2,color=edge,weight=1,dash=[]){ctx.save();ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=weight;ctx.strokeStyle=color;ctx.stroke();ctx.restore()}
function dot(left,top,radius,color){ctx.beginPath();ctx.arc(left,top,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function font(size,bold=false,family=sans){ctx.font=`${bold?700:400} ${size}px ${family}`}
function text(value,left,top,size=18,color=ink,bold=false,align='left',family=sans){
  font(size,bold,family);ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(value,left,top);
  return ctx.measureText(value).width;
}
function pill(label,left,top,width,height,bg,fg,size=16,radius=7){box(left,top,width,height,bg,radius);text(label,left+width/2,top+height/2,size,fg,true,'center')}
function tick(left,top,color=green,size=7){line(left-size,top,left-2,top+size*.67,color,2.6);line(left-2,top+size*.67,left+size,top-size*.72,color,2.6)}
function check(left,top,done,color=green){dot(left,top,11,done?color:'#d3ddea');if(done)tick(left,top,white,6);else dot(left,top,8,white)}
function gradient(x1,y1,x2,y2,...colors){const fill=ctx.createLinearGradient(x1,y1,x2,y2);colors.forEach((color,index)=>fill.addColorStop(index/(colors.length-1),color));return fill}
function windowBox(left,width,background=white){glow(left,0,width,832,background,15,23,'#00091655')}
function titleBar(left,width,letter,color,title,done=false,dark=false){
  box(left,0,width,54,dark?'#202d41':'#f8fbff',[15,15,0,0]);line(left,54,left+width,54,dark?'#36465d':edge);
  pill(letter,left+17,11,32,32,color,white,21);text(title,left+61,27,19,dark?white:ink,true);
  if(done)completed(left+width-235,12);
  const end=left+width,tint=dark?'#aabbd0':muted;
  line(end-112,27,end-98,27,tint,1.6);box(end-73,20,13,13,null,1,tint,1.5);line(end-34,20,end-21,33,tint,1.6);line(end-34,33,end-21,20,tint,1.6);
}
function completed(left,top){box(left,top,98,30,'#d5f6e9',15);tick(left+20,top+15);text('已完成',left+36,top+15,16,green,true)}
const jobs=[
  ['A1','清洗','重复门店',0,38,'#087e69'],['A2','纠错','缺失与报错',6,66,'#c24925'],['A3','公式','H2:H19',34,105,'#235dd6'],['A4','热力','条件格式',82,132,'#8542bb'],['A5','批注','佛山千灯湖',107,150,'#c43256'],['A6','汇总','经营汇总',128,169,'#087896'],
  ['B1','脚本','audit_pipeline.py',181,232,'#2469dc'],['B2','终端','质量审计',218,324,'#087c6a'],['B3','柱图','区域对比',184,253,'#235bd4'],['B4','瀑布','增量归因',207,278,'#b65122'],['B5','折线','预测区间',259,335,'#7041c3'],['B6','区域','区域矩阵',239,308,'#007f86'],
  ['C1','排版','图表对齐',358,441,'#285adc'],['C2','标题','执行摘要',354,398,'#b14478'],['C3','摘要','邮件正文',361,444,'#007e79'],['C4','校验','附件核对',408,471,'#7651bd']
];
const roles=Object.fromEntries(jobs.map(job=>[job[0],job]));
function focus(left,top,width,height,id,dashed=false){
  const color=roles[id][5];ctx.save();if(dashed){ctx.setLineDash([7,4]);ctx.lineDashOffset=-frame*1.3}
  box(left+1,top+1,width-2,height-2,color+'0c',3,color,2.5);ctx.restore();
}
function arc(first,last,progress,bend=.1){
  const [fromX,fromY]=first,[toX,toY]=last,dx=toX-fromX,dy=toY-fromY;
  const control=(start,delta,offset)=>{
    const before=1-progress;
    return start+3*before*before*progress*(delta*.34+offset)+3*before*progress*progress*(delta*.71+offset)+progress**3*delta;
  };
  return [control(fromX,dx,-dy*bend),control(fromY,dy,dx*bend)];
}
function route(keys,now=frame){
  for(let index=1;index<keys.length;index++){
    const [start,first]=keys[index-1],[end,last,bend]=keys[index];
    if(now<=end)return arc(first,last,ease(start,end,now),bend);
  }
  return keys.at(-1)[1];
}
function agent(id,verb,point,side='br',clicks=[],previous=null,cross=false){
  const [,role,,start,finish,color]=roles[id];if(frame<start||frame>=finish+10)return;
  const alpha=Math.min(ease(start-4,start+3),1-ease(finish+3,finish+10));
  const label=`${id} ${role}  ${frame>=finish?'已完成':verb}`;
  font(18,true);const width=Math.ceil(ctx.measureText(label).width)+26;
  const [left,top]=point,posX=Math.max(4,Math.min(1836-width,left+(side[1]==='l'?-width-12:18)));
  const posY=Math.max(3,Math.min(791,top+(side[0]==='t'?-44:20)));
  bounds.push({id,rect:[posX,posY,width,36]});
  pointers.push(()=>sub(0,0,()=>{
    if(previous){const dx=previous[0]-left,dy=previous[1]-top,dist=Math.hypot(dx,dy);if(dist>4){
      for(let index=1;index<8;index++)dot(left+dx*index/8*Math.min(1,33/dist),top+dy*index/8*Math.min(1,33/dist),4-index*.46,color+'45');
    }}
    for(const moment of clicks){if(frame>=moment&&frame<moment+11){const wave=phase(moment,moment+11);ctx.save();ctx.globalAlpha*=1-wave;const radius=9+24*wave;box(left-radius,top-radius,2*radius,2*radius,null,radius,color,3);ctx.restore()}}
    sub(left,top,()=>{ctx.save();ctx.shadowColor='#0b152e66';ctx.shadowBlur=5;ctx.shadowOffsetY=2;
      if(cross){for(const [tone,thick] of [[white,8],[color,4]]){line(-11,0,11,0,tone,thick);line(0,-11,0,11,tone,thick)}}else{
        const arrow=new Path2D('M0 0 L7 29 L13 19 L22 32 L28 28 L19 15 L31 13 Z');ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle=white;ctx.stroke(arrow);ctx.fillStyle=color;ctx.fill(arrow);
      }ctx.restore()},.94);
    glow(posX,posY,width,36,color,10,9,'#14233a44');box(posX,posY,width,36,null,10,'#ffffffcc',1.5);text(label,posX+width/2,posY+18,18,white,true,'center');
  },1,alpha));
}
function follow(id,verb,keys,side,clicks,cross=false){agent(id,verb,route(keys),side,clicks,route(keys,frame-1.4),cross)}
