'use strict';
const codes=[
  'import pandas as pd','from audit import reconcile, mape','',
  'raw = pd.read_excel("总表.xlsx")','stores = raw.drop_duplicates("store_id")',
  'assert stores.store_id.nunique() == 289','',
  'clean = reconcile(stores, key="store_id")','sales = clean.groupby("region").sales.sum()',
  'assert sales.sum() == 36440','error = mape(clean.actual, clean.forecast)',
  'assert error < 0.02, "variance alert"','clean.to_parquet("q4_verified.parquet")'];
const stream=[
  [212,'> python audit_pipeline.py'],[222,'[OK] Loaded 289 stores'],[232,'[FIX] 14 missing, 3 #DIV/0!'],[242,'[FIX] 2 #VALUE!, 1 #N/A, 1 #REF!'],[252,'[OK] Unique keys: 289 / 289'],[264,'[OK] Revenue: 36,440 (CNY 10k)'],[276,'[OK] Variance check MAPE=1.8%'],[288,'[FLAG] CN-1139  Foshan  -21.4%'],[302,'[OK] Export: q4_verified.parquet'],[316,'[OK] Audit report saved'],[328,'EXIT 0']];

function syntax(code,left,top){
  for(const token of code.match(/"[^"]*"|\w+|[^\w"]/g)||[]){
    let color='#d8e6fb';if(/^(import|from|as|assert)$/.test(token))color='#d9a5ff';
    else if(/^"/.test(token))color='#f5bf8f';else if(/^\d/.test(token))color='#bcdf91';
    else if(/^(reconcile|read_excel|drop_duplicates|mape|to_parquet|nunique|groupby|sum)$/.test(token))color='#75e6cd';
    left+=text(token,left,top,20,color,false,'left',mono);
  }return left;
}

function editor(){
  windowBox(0,718,'#101c2d');titleBar(0,718,'›_',blue,'Visual Studio Code   /   finance-ops',frame>=332,true);
  box(0,55,718,46,'#162338');box(0,55,263,46,'#101c2d');line(0,56,263,56,'#57acff',3);
  text('Py',20,78,18,'#f4c76b',true);text('audit_pipeline.py',58,78,19,white,true,'left',mono);text('×',235,78,20,'#c0d3ef');
  const run=[646,78];pill(frame<212?'▷  运行':frame<328?'■  执行中':'✓  通过',584,62,116,32,frame<212?'#244337':'#17624c','#91ffcf',17);
  text('finance-ops   ›   scripts   ›   audit_pipeline.py',23,120,16,'#9eb3cd');
  const source=codes.slice(7).join('\n'),written=source.slice(0,Math.floor(phase(182,256)*source.length)).split('\n');
  const active=6+written.length;let caret=[220,340];
  codes.forEach((code,index)=>{
    const top=151+index*27,added=index>=7&&index<=active;
    if(added){box(55,top-13,663,27,'#183534');box(53,top-13,4,27,'#5cda9d');text('+',70,top,18,'#74efaa',true,'center',mono)}
    text(index+1,38,top,17,'#8498b4',false,'right',mono);
    const end=syntax(index<7?code:written[index-7]||'',87,top);
    if(index===active){caret=[end+3,top+3];if(frame<264)line(end+2,top-11,end+2,top+11,'#f2f7ff',2)}
  });
  if(frame<276){box(57,138+27*active,654,27,null,2,'#61a5ff',1.5);agent('B1',frame<256?'写入断言':'语法复核',[Math.min(620,caret[0]),caret[1]],'br',[186,214,256])}

  // Terminal pane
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
    if(index===shown.length-1&&frame<336)box(16,top-13,469,27,null,3,'#48d9ab',1.5);
  });ctx.restore();
  box(0,795,718,37,'#185789',[0,0,14,14]);text('⑂  main     ↑  0     ↓  0',18,813,16,white);text('UTF-8     LF     Python 3.12     Ln '+(active+1),695,813,16,white,false,'right');
  if(frame>=204&&frame<220)focus(582,60,120,36,'B2');
  const entries=[[204,[560,78]],[210,run],[215,run],[226,[470,597]],[252,[470,655]],[276,[470,713]],[302,[470,742]],[328,[320,768]]];
  follow('B2',frame<212?'运行脚本':frame<328?'核对日志':'退出码 0',entries,frame>=250?'tr':'br',[212,252,288,328]);

  // 6 VS Code & Terminal swarm workers!
  swarmWorker({id:'W01',color:'#38bdf8',start:180,end:336,side:'tr',clicks:[194,230,272,312],
    verbFn:f=>f<235?'检依赖导入':'复审类型',
    keys:[[180,[280,151]],[206,[380,178]],[238,[420,232]],[278,[460,259]],[336,[490,286]]]});
  swarmWorker({id:'W02',color:'#818cf8',start:182,end:338,side:'br',clicks:[202,240,280,318],
    verbFn:f=>f<245?'查去重逻辑':'核单测覆盖',
    keys:[[182,[470,259]],[214,[450,286]],[250,[510,340]],[292,[530,367]],[338,[560,421]]]});
  swarmWorker({id:'W03',color:'#a78bfa',start:184,end:340,side:'bl',clicks:[216,254,296,326],
    verbFn:f=>f<255?'校验和断言':'查MAPE阈值',
    keys:[[184,[390,394]],[224,[440,421]],[266,[520,448]],[304,[580,475]],[340,[610,475]]]});
  swarmWorker({id:'W04',color:'#34d399',start:196,end:342,side:'br',clicks:[224,252,276,304],
    verbFn:'审289店日志',
    keys:[[196,[260,570]],[224,[310,597]],[252,[350,655]],[284,[370,684]],[342,[390,713]]]});
  swarmWorker({id:'W05',color:'#f59e0b',start:202,end:344,side:'tl',clicks:[234,264,288,318],
    verbFn:'盯佛山告警',
    keys:[[202,[210,626]],[236,[240,626]],[268,[255,668]],[292,[270,713]],[344,[285,742]]]});
  swarmWorker({id:'W06',color:'#2dd4bf',start:210,end:346,side:'tr',clicks:[244,278,308,330],
    verbFn:'核Parquet导出',
    keys:[[210,[540,565]],[246,[510,635]],[282,[520,695]],[310,[490,742]],[346,[470,768]]]});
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
      const begin=curvePoint(split);line(begin[0],81,begin[0],250,'#b69be2',1.5,[5,4]);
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
  editor();windowBox(738,1102,'#eef3f9');titleBar(738,1102,'BI','#2653af','Q4 经营驾驶舱   /   Executive BI',frame>=340);
  text('全国门店经营分析',761,90,25,ink,true);text('2026 Q4    /    289 家门店    /    金额：亿元',761,133,17,muted);
  const kpiP=ease(186,260);
  [['营收合计',(3.286+0.358*kpiP).toFixed(3)+' 亿'],['环比增长','+'+(10.9*kpiP).toFixed(1)+'%'],['预测误差',frame>=276?'1.8%':(3.6-1.8*phase(186,276)).toFixed(1)+'%']].forEach(([label,value],index)=>{
    const left=1160+index*224;box(left,66,210,91,white,10,edge);text(label,left+16,88,16,muted);text(value,left+15,125,28,index===1?green:ink,true);
    if(frame>=186+index*8&&frame<280)cellFlash(left,66,210,91,WORKER_COLORS[index+6],.45);
  });

  // 4 BI Charts + Lead agents (all overlap heavily from 182 to 342!)
  const chartDefs=[
    ['B3',182,202,302,'区域'],
    ['B4',190,210,316,'驱动项'],
    ['B6',196,216,334,'达成率'],
    ['B5',206,226,342,'周序列']
  ];
  positions.forEach(([left,top],index)=>{
    const [id,start,drop,finish,chip]=chartDefs[index];
    const color=roles[id][5],progress=phase(drop+6,finish),source=[left+295,top+27],dest=[left+445,top+27];
    sub(left,top,()=>{
      box(0,0,524,312,white,12,edge);text(chartTitles[index],19,27,20,ink,true);
      if(frame<drop){pill('⋮⋮ '+chip,247,11,96,32,'#e5efff',blue,16);ctx.setLineDash([4,3]);box(373,10,133,34,'#f6f8fd',6,'#94aac6',1.5);ctx.setLineDash([]);text('＋ 放入字段',440,27,16,muted,false,'center')}
      else pill('✓  '+chip,388,11,118,31,color+'16',color,16);
      chart(index,progress);
      if(frame<drop){box(139,137,244,52,'#f2f6fb',9,edge);text('等待绑定「'+chip+'」',261,163,18,muted,true,'center')}
      if(frame>=drop&&frame<finish)focus(4,4,516,304,id,true);
    });
    if(frame<start||frame>=finish+14)return;
    const pointAt=now=>{
      if(now<drop)return arc(source,dest,ease(start+2,drop,now),-.17);
      const amount=phase(drop+6,finish,now);
      let target;
      if(index<2){
        const heights=index===0?[1.38,.91,.58,.45,.324]:[.286,.526,.706,.624,.644,.644];
        const anchors=heights.map((height,column)=>[(column+.68)/heights.length,[index===0?113+89*column:86+74*column,250-height*(index===0?102.5:205)]]);
        target=route([[0,[index===0?113:86,250]],...anchors],amount);
      }
      if(index===2)target=[467,102+156*amount];
      if(index===3)target=curvePoint(amount);
      return arc(dest,[left+target[0],top+target[1]],ease(drop,drop+6,now),.13);
    };
    const point=pointAt(frame);
    if(frame>=start+2&&frame<drop){glow(point[0]-45,point[1]-18,94,34,white,7,8);pill(chip,point[0]-45,point[1]-18,94,34,color,white)}
    agent(id,frame<drop?'拖入字段':['对比营收','拆解增量','填色矩阵','绘制预测'][index],point,index===2||index===0?'bl':'br',[drop,finish],pointAt(frame-1.4));
  });

  // 12 BI Dashboard Swarm Workers (KPIs + individual chart bars/blocks/curves!)
  // KPI workers (W07-W09)
  swarmWorker({id:'W07',color:'#0284c7',start:182,end:320,side:'bl',clicks:[196,238,284],verbFn:'刷营收KPI',
    keys:[[182,[1230,122]],[224,[1290,122]],[270,[1255,112]],[320,[1310,122]]]});
  swarmWorker({id:'W08',color:'#059669',start:184,end:324,side:'br',clicks:[204,248,292],verbFn:'算环比+10.9%',
    keys:[[184,[1450,122]],[230,[1510,122]],[280,[1480,115]],[324,[1525,122]]]});
  swarmWorker({id:'W09',color:'#7c3aed',start:186,end:330,side:'bl',clicks:[214,260,284],verbFn:'核MAPE误差',
    keys:[[186,[1680,122]],[240,[1735,122]],[284,[1710,122]],[330,[1755,122]]]});

  // Bar Chart sub-workers (W10-W12) lifting individual region bars!
  const b0=positions[0];
  swarmWorker({id:'W10',color:'#2563eb',start:196,end:332,side:'tr',clicks:[218,248,286],verbFn:'拉华东柱',
    keys:[[196,[b0[0]+102,b0[1]+240]],[232,[b0[0]+102,b0[1]+108]],[276,[b0[0]+191,b0[1]+156]],[332,[b0[0]+113,b0[1]+108]]]});
  swarmWorker({id:'W11',color:'#3b82f6',start:200,end:334,side:'br',clicks:[228,262,298],verbFn:'拉华北/中',
    keys:[[200,[b0[0]+280,b0[1]+240]],[246,[b0[0]+280,b0[1]+190]],[288,[b0[0]+369,b0[1]+204]],[334,[b0[0]+369,b0[1]+196]]]});
  swarmWorker({id:'W12',color:'#0ea5e9',start:206,end:336,side:'tl',clicks:[238,274,306],verbFn:'标西区数值',
    keys:[[206,[b0[0]+458,b0[1]+240]],[254,[b0[0]+458,b0[1]+215]],[296,[b0[0]+458,b0[1]+204]],[336,[b0[0]+430,b0[1]+196]]]});

  // Waterfall sub-workers (W13-W14)
  const b1=positions[1];
  swarmWorker({id:'W13',color:'#ea580c',start:204,end:336,side:'tr',clicks:[230,264,296],verbFn:'拆客流/客单',
    keys:[[204,[b1[0]+160,b1[1]+220]],[244,[b1[0]+160,b1[1]+145]],[282,[b1[0]+234,b1[1]+108]],[336,[b1[0]+234,b1[1]+104]]]});
  swarmWorker({id:'W14',color:'#e11d48',start:210,end:338,side:'bl',clicks:[242,276,312],verbFn:'算退货扣减',
    keys:[[210,[b1[0]+308,b1[1]+135]],[256,[b1[0]+308,b1[1]+122]],[296,[b1[0]+382,b1[1]+120]],[338,[b1[0]+456,b1[1]+118]]]});

  // Matrix heatmap sub-workers (W15-W16)
  const b2=positions[2];
  swarmWorker({id:'W15',color:'#0d9488',start:210,end:340,side:'tr',clicks:[232,256,282,308],verbFn:'染10-11月',
    keys:[[210,[b2[0]+130,b2[1]+103]],[244,[b2[0]+234,b2[1]+142]],[278,[b2[0]+130,b2[1]+181]],[312,[b2[0]+234,b2[1]+220]],[340,[b2[0]+130,b2[1]+259]]]});
  swarmWorker({id:'W16',color:'#0891b2',start:216,end:342,side:'bl',clicks:[242,268,296,322],verbFn:'染12月/季',
    keys:[[216,[b2[0]+338,b2[1]+103]],[250,[b2[0]+442,b2[1]+142]],[286,[b2[0]+338,b2[1]+181]],[318,[b2[0]+442,b2[1]+220]],[342,[b2[0]+338,b2[1]+259]]]});

  // Forecast curve sub-workers (W17-W18)
  const b3=positions[3];
  swarmWorker({id:'W17',color:'#6366f1',start:218,end:342,side:'tl',clicks:[246,274,302],verbFn:'绘实际折线',
    keys:[[218,[b3[0]+80,b3[1]+220]],[256,[b3[0]+190,b3[1]+175]],[296,[b3[0]+305,b3[1]+150]],[342,[b3[0]+355,b3[1]+138]]]});
  swarmWorker({id:'W18',color:'#9333ea',start:226,end:346,side:'bl',clicks:[268,300,330],verbFn:'拉90%置信带',
    keys:[[226,[b3[0]+375,b3[1]+142]],[272,[b3[0]+425,b3[1]+118]],[310,[b3[0]+470,b3[1]+98]],[346,[b3[0]+486,b3[1]+90]]]});
}
