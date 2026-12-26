const codes=[
  'import pandas as pd','from audit import reconcile, mape','',
  'raw = pd.read_excel("总表.xlsx")','stores = raw.drop_duplicates("store_id")',
  'assert stores.store_id.nunique() == 289','',
  'clean = reconcile(stores, key="store_id")','sales = clean.groupby("region").sales.sum()',
  'assert sales.sum() == 36440','error = mape(clean.actual, clean.forecast)',
  'assert error < 0.02, "variance alert"','clean.to_parquet("q4_verified.parquet")'];
const stream=[
  [236,'> python audit_pipeline.py'],[244,'[OK] Loaded 289 stores'],[252,'[FIX] 14 missing, 3 #DIV/0!'],[260,'[FIX] 1 #VALUE!, 1 #N/A'],[268,'[OK] Unique keys: 289 / 289'],[276,'[OK] Revenue: 36,440 (CNY 10k)'],[284,'[OK] Variance check MAPE=1.8%'],[292,'[FLAG] CN-1139  Foshan  -21.4%'],[300,'[OK] Export: q4_verified.parquet'],[309,'[OK] Audit report saved'],[318,'EXIT 0']];
function syntax(code,left,top){
  for(const token of code.match(/"[^"]*"|\w+|[^\w"]/g)||[]){
    let color='#d8e6fb';if(/^(import|from|as|assert)$/.test(token))color='#d9a5ff';
    else if(/^"/.test(token))color='#f5bf8f';else if(/^\d/.test(token))color='#bcdf91';
    else if(/^(reconcile|read_excel|drop_duplicates|mape|to_parquet|nunique|groupby|sum)$/.test(token))color='#75e6cd';
    left+=text(token,left,top,20,color,false,'left',mono);
  }return left;
}
function editor(){
  windowBox(0,718,'#101c2d');titleBar(0,718,'›_',blue,'Visual Studio Code   /   finance-ops',frame>=324,true);
  box(0,55,718,46,'#162338');box(0,55,263,46,'#101c2d');line(0,56,263,56,'#57acff',3);
  text('Py',20,78,18,'#f4c76b',true);text('audit_pipeline.py',58,78,19,white,true,'left',mono);text('×',235,78,20,'#c0d3ef');
  const run=[646,78];pill(frame<236?'▷  运行':frame<318?'■  执行中':'✓  通过',584,62,116,32,frame<236?'#244337':'#17624c','#91ffcf',17);
  text('finance-ops   ›   scripts   ›   audit_pipeline.py',23,120,16,'#9eb3cd');
  const source=codes.slice(7).join('\n'),written=source.slice(0,Math.floor(phase(187,232)*source.length)).split('\n');
  const active=6+written.length;let caret;
  codes.forEach((code,index)=>{
    const top=151+index*27,added=index>=7&&index<=active;
    if(added){box(55,top-13,663,27,'#183534');box(53,top-13,4,27,'#5cda9d');text('+',70,top,18,'#74efaa',true,'center',mono)}
    text(index+1,38,top,17,'#8498b4',false,'right',mono);
    const end=syntax(index<7?code:written[index-7]||'',87,top);
    if(index===active){caret=[end+3,top+3];if(frame<236)line(end+2,top-11,end+2,top+11,'#f2f7ff',2)}
  });
  if(frame<238){box(57,138+27*active,654,27,null,2,'#61a5ff',1.5);agent('B1',frame<187?'定位补丁':'写入断言',[74,caret[1]],'br',[187,232])}
  box(0,504,718,291,'#0a1422');line(0,504,718,504,'#3d526a');
  ['问题','输出','调试控制台','终端'].forEach((label,index)=>text(label,[22,93,164,288][index],528,17,index===3?white:'#a9bad1',index===3));line(285,547,329,547,'#72c9ff',3);
  text('Python    +    ∨',689,528,17,'#adc5e2',false,'right');
  const shown=stream.filter(item=>frame>=item[0]);let scroll=0;
  for(const [time] of stream.slice(8))scroll+=ease(time-3,time);
  ctx.save();path(10,551,698,240);ctx.clip();
  if(!shown.length)text('PS D:\\finance-ops>  ▏',23,573,19,'#92b4db',false,'left',mono);
  shown.forEach(([time,label],index)=>{
    const top=568+(index-scroll)*29;
    text(label,24,top,20,label.startsWith('[F')?'#f9c58b':index===0?white:'#77e5b9',index===10,'left',mono);
    if(index===shown.length-1&&frame<324)box(16,top-13,469,27,null,3,'#48d9ab',1.5);
  });ctx.restore();
  box(0,795,718,37,'#185789',[0,0,14,14]);text('⑂  main     ↑  0     ↓  0',18,813,16,white);text('UTF-8     LF     Python 3.12     Ln '+(active+1),695,813,16,white,false,'right');
  if(frame>=218&&frame<240)focus(582,60,120,36,'B2');
  const entries=[[218,[560,78]],[232,run],[237,run],[245,[481,597]]];
  for(const [index,[time]] of stream.entries())if(index>1&&index<=7)entries.push([time-4,[481,568+(index-1)*29]],[time,[481,568+index*29],0]);
  follow('B2',frame<236?'运行脚本':frame<318?'核对日志':'退出码 0',entries,frame>=260?'tr':'br',[236,284,318]);
}
const chartTitles=['区域营收对比','营收增量归因','区域达成矩阵','销售趋势与预测'];
const positions=[[758,172],[1296,172],[758,500],[1296,500]];
const series=[86,102,97,117,109,124,120,137,132,145,152,161];
function curvePoint(amount){
  const pos=amount*11,index=Math.min(10,Math.floor(pos)),part=pos-index;
  return [53+amount*439,249-(mix(series[index],series[index+1],part)-75)*1.88];
}
function chart(index,progress){
  if(index!==2){
    for(let row=0;row<5;row++){
      const top=86+row*41;line(52,top,493,top,'#dfe7f0',1,[4,4]);
      text([['1.6','1.2','0.8','0.4','0'],['3.8','3.6','3.4','3.2','3.0'],[],['165','142','120','98','75']][index][row],42,top,14,muted,false,'right');
    }
  }
  if(index===0){
    [[1.22,1.38],[.81,.91],[.55,.58],[.4,.45],[.306,.324]].forEach(([prior,current],column)=>{
      const left=74+column*89;
      for(const [group,value] of [prior,current].entries()){
        const height=value*102.5*smooth(progress*5-column);
        box(left+group*28,250-height,23,height,group?'#3469df':'#a9c5f7',[4,4,0,0]);
        if(group&&progress*5-column>.93)text(value.toFixed(2),left+39,237-height,15,blue,true,'center');
      }
      text(['华东','华南','华北','华中','西区'][column],left+24,273,16,muted,true,'center');
    });
    dot(57,60,5,'#a9c5f7');text('上季',69,60,15,muted);dot(124,60,5,blue);text('本季   /   亿元',136,60,15,muted);
  }else if(index===1){
    const totals=[3.286,3.526,3.706,3.624,3.644,3.644];
    totals.forEach((value,column)=>{
      const left=65+column*74,last=column===5||column===0,prior=last?3:totals[column-1],height=value-prior;
      const grow=smooth(progress*6-column),top=250-(prior-3)*205,end=top-height*205*grow;
      const color=last?'#3167d4':height>0?'#12977e':'#e15b55';
      box(left,Math.min(top,end),42,Math.abs(top-end),color,3);
      if(grow>.9){text(['3.286','+.24','+.18','−.082','+.02','3.644'][column],left+21,Math.min(top,end)-13,15,color,true,'center');if(column<5)line(left+42,end,left+74,end,muted,1,[3,2])}
      text(['上季','客流','客单','退货','其他','本季'][column],left+21,273,16,muted,true,'center');
    });text('环比净增   +3,580 万元',26,59,16,green,true);
  }else if(index===2){
    const values=[[103,108,117,109],[97,106,112,105],[91,103,111,102],[94,99,107,100],[88,96,101,95]];
    ['10 月','11 月','12 月','季度'].forEach((label,column)=>text(label,130+column*104,68,16,muted,true,'center'));
    values.forEach((row,record)=>{
      text(['华东','华南','华北','华中','西区'][record],23,103+record*39,16,muted,true);
      row.forEach((value,column)=>{
        const left=80+column*104,top=85+record*39,color=value>110?'#087967':value>=105?'#58c9ad':value>=100?'#bbecdd':value>=95?'#ffebc5':'#ffbda9';
        box(left,top,100,35,'#eff4f9',5);sub(0,0,()=>{box(left,top,100,35,color,5);text(value+'%',left+50,top+18,17,value>110?white:ink,true,'center')},1,clamp(progress*5.7-record-column*.2));
      });
    });
  }else{
    const split=8/11;
    text('实际值',51,59,15,blue,true);text('预测   /   90% 置信区间',132,59,15,'#7949ca',true);
    if(progress>split){
      const begin=curvePoint(split),end=curvePoint(progress);line(begin[0],81,begin[0],250,'#b69be2',1.5,[5,4]);
      ctx.beginPath();for(const sign of [1,-1])for(let step=0;step<=36;step++){
        const ratio=mix(split,progress,sign===1?step/36:1-step/36),[left,top]=curvePoint(ratio);ctx.lineTo(left,top+sign*(6+95*(ratio-split)));
      }ctx.closePath();ctx.fillStyle='#e4dcfb';ctx.fill();
    }
    for(let column=0;column<11;column++){
      if(column/11>=progress)break;
      const first=curvePoint(column/11),last=curvePoint(Math.min(progress,(column+1)/11));
      const color=column>=8?'#8044d1':blue;line(...first,...last,color,3.5,column>=8?[7,4]:[]);dot(...first,4.5,color);
    }
    if(progress)dot(...curvePoint(progress),6,'#8253d4');
    ['10 月','11 月','12 月','次年 1 月'].forEach((label,column)=>text(label,73+column*128,274,16,muted,true,'center'));
  }
}
function analytics(){
  editor();windowBox(738,1102,'#eef3f9');titleBar(738,1102,'BI','#2653af','Q4 经营驾驶舱   /   Executive BI',frame>=335);
  text('全国门店经营分析',761,90,25,ink,true);text('2026 Q4    /    289 家门店    /    金额：亿元',761,133,17,muted);
  [['营收合计','3.644 亿'],['环比增长','+10.9%'],['预测误差',frame>=284?'1.8%':'校验中']].forEach(([label,value],index)=>{
    const left=1160+index*224;box(left,66,210,91,white,10,edge);text(label,left+16,88,16,muted);text(value,left+15,125,28,index===1?green:ink,true);
  });
  positions.forEach(([left,top],index)=>{
    const [id,start,drop,finish,chip]=[['B3',184,206,253,'区域'],['B4',207,229,278,'驱动项'],['B6',239,258,308,'达成率'],['B5',259,280,335,'周序列']][index];
    const color=roles[id][5],progress=phase(drop+8,finish),source=[left+295,top+27],dest=[left+445,top+27];
    sub(left,top,()=>{
      box(0,0,524,312,white,12,edge);text(chartTitles[index],19,27,20,ink,true);
      if(frame<drop){pill('⋮⋮ '+chip,247,11,96,32,'#e5efff',blue,16);ctx.setLineDash([4,3]);box(373,10,133,34,'#f6f8fd',6,'#94aac6',1.5);ctx.setLineDash([]);text('＋ 放入字段',440,27,16,muted,false,'center')}
      else pill('✓  '+chip,388,11,118,31,color+'16',color,16);
      chart(index,progress);
      if(frame<drop){box(139,137,244,52,'#f2f6fb',9,edge);text('等待绑定「'+chip+'」',261,163,18,muted,true,'center')}
      if(frame>=drop&&frame<finish)focus(4,4,516,304,id,true);
    });
    if(frame<start||frame>=finish+10)return;
    const pointAt=now=>{
      if(now<drop)return arc(source,dest,ease(start+4,drop,now),-.17);
      const amount=phase(drop+8,finish,now);
      let target;
      if(index<2){
        const heights=index===0?[1.38,.91,.58,.45,.324]:[.286,.526,.706,.624,.644,.644];
        const anchors=heights.map((height,column)=>[(column+.68)/heights.length,[index===0?113+89*column:86+74*column,250-height*(index===0?102.5:205)]]);
        target=route([[0,[index===0?113:86,250]],...anchors],amount);
      }
      if(index===2)target=[467,102+156*amount];
      if(index===3)target=curvePoint(amount);
      return arc(dest,[left+target[0],top+target[1]],ease(drop,drop+8,now),.13);
    };
    const point=pointAt(frame);
    if(frame>=start+4&&frame<drop){glow(point[0]-45,point[1]-18,94,34,white,7,8);pill(chip,point[0]-45,point[1]-18,94,34,color,white)}
    agent(id,frame<drop?'拖入字段':['对比营收','拆解增量','填色矩阵','绘制预测'][index],point,index===2||index===0?'bl':'br',[drop,finish],pointAt(frame-1));
  });
}
