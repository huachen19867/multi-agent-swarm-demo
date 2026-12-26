'use strict';
const layers=['base','desk','hud'].map(id=>{const layer=document.getElementById(id);layer.width=1920;layer.height=1080;return layer.getContext('2d')});
let ctx=layers[0],frame=0,pointers=[],bounds=[],activeCursors=0;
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

// 16 lead agent groups (total 32 agents including swarm sub-workers)
const jobs=[
  ['A1','清洗组','×4 重复/格式',0,96,'#087e69',4],
  ['A2','纠错组','×5 缺失/报错',0,108,'#c24925',5],
  ['A3','公式组','×5 SUMIFS列',12,132,'#235dd6',5],
  ['A4','热力组','×5 热力/数据条',32,148,'#8542bb',5],
  ['A5','批注组','×2 异常核查',64,162,'#c43256',2],
  ['A6','汇总组','×3 透视/汇总',88,174,'#087896',3],
  ['B1','脚本组','×4 audit.py',180,276,'#2469dc',4],
  ['B2','终端组','×4 质量审计',204,340,'#087c6a',4],
  ['B3','柱图组','×4 区域对比',182,302,'#235bd4',4],
  ['B4','瀑布组','×4 增量归因',190,316,'#b65122',4],
  ['B5','折线组','×4 预测区间',206,342,'#7041c3',4],
  ['B6','矩阵组','×4 达成矩阵',196,334,'#007f86',4],
  ['C1','排版组','×7 6页+网格',354,468,'#285adc',7],
  ['C2','指标组','×5 标题/KPI',354,448,'#b14478',5],
  ['C3','摘要组','×5 邮件正文',356,464,'#007e79',5],
  ['C4','校验组','×5 附件核对',370,476,'#7651bd',5]
];
const roles=Object.fromEntries(jobs.map(job=>[job[0],job]));
const WORKER_COLORS=['#0d9488','#e11d48','#2563eb','#9333ea','#d97706','#059669','#0284c7','#db2777','#4f46e5','#ea580c','#0891b2','#65a30d'];

function focus(left,top,width,height,id,dashed=false){
  const color=roles[id]?roles[id][5]:id;
  ctx.save();if(dashed){ctx.setLineDash([7,4]);ctx.lineDashOffset=-frame*1.3}
  box(left+1,top+1,width-2,height-2,color+'10',3,color,2.2);ctx.restore();
}
function cellFlash(left,top,width,height,color,strength=1){
  if(strength<=0.02)return;
  ctx.save();ctx.globalAlpha*=strength;
  box(left+1,top+1,width-2,height-2,color+'1c',3,color,1.8);
  ctx.restore();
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
  if(now<=keys[0][0])return keys[0][1];
  for(let index=1;index<keys.length;index++){
    const [start,first]=keys[index-1],[end,last,bend=.08]=keys[index];
    if(now<=end)return arc(first,last,ease(start,end,now),bend);
  }
  return keys.at(-1)[1];
}

// Greedy non-overlapping badge placement so 20+ simultaneous cursors stay crisp and legible
function placeBadge(left,top,width,height,pref='br',maxW=1836,maxH=826){
  const dirs={
    br:[left+16,top+16],
    tr:[left+16,top-height-8],
    bl:[left-width-12,top+16],
    tl:[left-width-12,top-height-8],
    mr:[left+20,top-height/2],
    ml:[left-width-14,top-height/2],
    bm:[left-width/2,top+26],
    tm:[left-width/2,top-height-14]
  };
  const order=[pref,'br','tr','bl','tl','mr','ml','bm','tm'];
  const clampPos=([x,y])=>[Math.max(4,Math.min(maxW-width,x)),Math.max(3,Math.min(maxH-height,y))];
  let best=clampPos(dirs[pref]||dirs.br),bestScore=1e9;
  for(const key of order){
    const [cx,cy]=clampPos(dirs[key]);
    let score=key===pref?0:12;
    for(const b of bounds){
      const [bx,by,bw,bh]=b.rect;
      const ox=Math.max(0,Math.min(cx+width+3,bx+bw+3)-Math.max(cx-3,bx-3));
      const oy=Math.max(0,Math.min(cy+height+3,by+bh+3)-Math.max(cy-3,by-3));
      if(ox>0&&oy>0)score+=ox*oy+200;
    }
    if(score<bestScore){bestScore=score;best=[cx,cy];if(score<=12)break;}
  }
  return best;
}

// Lead agent (larger crisp pill, primary workflow driver)
function agent(id,verb,point,side='br',clicks=[],previous=null,cross=false){
  const [,role,,start,finish,color]=roles[id];
  if(frame<start||frame>=finish+14)return;
  activeCursors++;
  const alpha=Math.min(ease(start-3,start+3),1-ease(finish+5,finish+14));
  const label=`${id} ${role.replace('组','')} · ${frame>=finish?'完成✓':verb}`;
  font(16,true);const width=Math.ceil(ctx.measureText(label).width)+22,height=31;
  const [left,top]=point;
  const [posX,posY]=placeBadge(left,top,width,height,side);
  bounds.push({id,rect:[posX,posY,width,height],lead:true});
  pointers.push({z:2,draw:()=>sub(0,0,()=>{
    if(previous){
      const dx=previous[0]-left,dy=previous[1]-top,dist=Math.hypot(dx,dy);
      if(dist>3){
        const maxLen=Math.min(dist,32);
        for(let i=1;i<7;i++){
          const t=i/7;
          dot(left+dx/dist*maxLen*t,top+dy/dist*maxLen*t,3.8-i*.46,color+'55');
        }
      }
    }
    for(const moment of clicks){
      if(frame>=moment&&frame<moment+11){
        const wave=phase(moment,moment+11);
        ctx.save();ctx.globalAlpha*=1-wave;
        const r=8+22*wave;
        box(left-r,top-r,2*r,2*r,null,r,color,2.6);
        ctx.restore();
      }
    }
    sub(left,top,()=>{
      ctx.save();ctx.shadowColor='#0b152e66';ctx.shadowBlur=5;ctx.shadowOffsetY=2;
      if(cross){
        for(const [tone,thick] of [[white,7],[color,3.6]]){line(-10,0,10,0,tone,thick);line(0,-10,0,10,tone,thick)}
      }else{
        const arrow=new Path2D('M0 0 L6.5 27 L12.5 18 L21 30 L26.5 26.5 L18 14.5 L29 12.5 Z');
        ctx.lineJoin='round';ctx.lineWidth=3.6;ctx.strokeStyle=white;ctx.stroke(arrow);ctx.fillStyle=color;ctx.fill(arrow);
      }
      ctx.restore();
    },.94);
    glow(posX,posY,width,height,color,9,8,'#14233a44');
    box(posX,posY,width,height,null,9,'#ffffffd8',1.4);
    text(label,posX+width/2,posY+height/2,16,white,true,'center');
  },1,alpha)});
}
function follow(id,verb,keys,side='br',clicks=[],cross=false){
  agent(id,verb,route(keys),side,clicks,route(keys,frame-1.5),cross);
}

// High-density Swarm Worker (compact sharp badge, zero-clutter short trail, real target coupling)
function swarmWorker(spec){
  const {id,color,start,end,keys,verbFn,side='br',clicks=[],cross=false,maxW=1836,maxH=826}=spec;
  if(frame<start||frame>=end+10)return;
  activeCursors++;
  const alpha=Math.min(ease(start-2,start+3),1-ease(end+3,end+10));
  const point=route(keys,frame);
  const prev=route(keys,frame-1.6);
  const verb=frame>=end?'✓':(typeof verbFn==='function'?verbFn(frame):verbFn);
  const label=`${id} ${verb}`;
  font(13,true);const width=Math.ceil(ctx.measureText(label).width)+15,height=23;
  const [left,top]=point;
  const [posX,posY]=placeBadge(left,top,width,height,side,maxW,maxH);
  bounds.push({id,rect:[posX,posY,width,height],lead:false});
  pointers.push({z:1,draw:()=>sub(0,0,()=>{
    const dx=prev[0]-left,dy=prev[1]-top,dist=Math.hypot(dx,dy);
    if(dist>2.5){
      const maxLen=Math.min(dist,24);
      for(let i=1;i<6;i++){
        const t=i/6;
        dot(left+dx/dist*maxLen*t,top+dy/dist*maxLen*t,2.9-i*.42,color+'52');
      }
    }
    for(const moment of clicks){
      if(frame>=moment&&frame<moment+9){
        const wave=phase(moment,moment+9);
        ctx.save();ctx.globalAlpha*=(1-wave)*0.9;
        const r=5+15*wave;
        box(left-r,top-r,2*r,2*r,null,r,color,2.1);
        ctx.restore();
      }
    }
    sub(left,top,()=>{
      ctx.save();ctx.shadowColor='#0b152e55';ctx.shadowBlur=4;ctx.shadowOffsetY=1.5;
      if(cross){
        for(const [tone,thick] of [[white,5.5],[color,2.8]]){line(-8,0,8,0,tone,thick);line(0,-8,0,8,tone,thick)}
      }else{
        const arrow=new Path2D('M0 0 L5.4 22 L10.2 14.8 L17.2 24.5 L21.6 21.5 L14.6 11.8 L23.8 10.2 Z');
        ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle=white;ctx.stroke(arrow);ctx.fillStyle=color;ctx.fill(arrow);
      }
      ctx.restore();
    },.95);
    box(posX,posY,width,height,color+'ee',7,'#ffffffcc',1.2);
    text(label,posX+width/2,posY+height/2+.5,13,white,true,'center');
  },1,alpha)});
}

function flushPointers(){
  pointers.sort((a,b)=>a.z-b.z).forEach(p=>p.draw());
}
