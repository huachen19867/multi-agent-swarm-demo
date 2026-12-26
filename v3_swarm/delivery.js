'use strict';
const slideNames=['全国门店经营复盘','经营概览','区域表现','增量归因','预测与风险','下季行动'];
const slideReady=[378,432,396,412,428,446];

function miniSlides(){
  box(0,106,187,684,'#f2f6fa');line(187,106,187,790);
  slideNames.forEach((name,index)=>{
    const top=126+index*110,done=frame>=slideReady[index];
    text(index+1,16,top+9,15,index===1?blue:muted,true,'center');
    box(32,top,140,81,index===0?'#133666':white,4,index===1?blue:done?'#62c9a6':'#cbd5df',index===1?3:1.4);
    if(frame>=slideReady[index]-24&&!done)cellFlash(32,top,140,81,WORKER_COLORS[index],.7);
    if(!index){text('Q4',43,top+20,22,mint,true);text(name,43,top+49,12,white,true);line(43,top+66,146,top+66,mint,2);}
    else{
      text(name,42,top+13,12,ink,true);line(42,top+24,158,top+24,edge);
      const p=index===1?1:phase(slideReady[index]-26,slideReady[index]);
      if(index<5){sub(39,top+17,()=>chart([0,0,2,1,3][index],Math.max(.18,p)),.2)}
      else for(let item=0;item<3;item++){dot(46,top+33+15*item,3,green);box(55,top+31+15*item,(93-item*10)*Math.max(.2,p),4,'#a3b6cf',2)}
    }
    if(done){dot(162,top+10,7,green);tick(162,top+10,white,3.8)}
  });
}

function deckCard(left,top,index,dragging){
  sub(left,top,()=>{
    if(dragging)glow(0,0,460,285,white,10,21);
    box(0,0,460,285,'#fcfdff',10,dragging?blue:'#d4e0ed',dragging?2:1);
    text(chartTitles[index],18,25,19,ink,true);text(index===0?'01  /  REGIONS':'02  /  BRIDGE',440,25,14,muted,true,'right',mono);
    sub(4,4,()=>chart(index,1),.86);
  },1,dragging?.94:1);
}

function deck(){
  windowBox(0,1250,'#e3ebf3');titleBar(0,1250,'P','#c24a27','Q4_经营复盘汇报_vFinal.pptx',frame>=462);
  box(0,55,1250,51,white);['文件','开始','插入','设计','切换','动画','放映','审阅'].forEach((item,index)=>{
    text(item,24+index*77,80,17,index===2?blue:ink,index===2);
  });line(178,102,214,102,blue,3);pill('▷  从当前页播放',1073,64,156,32,'#fff0e9','#aa481f');
  miniSlides();text('图表素材',214,773,16,muted,true);
  const cards=[[0,322,366,396,239],[1,573,404,436,731]];
  text('＋  新建幻灯片       |       版式  ▾          表格          图片          图表          文本框          对齐  ▾',215,141,17,ink,true);
  text('智能参考线   开启',1216,141,16,muted,true,'right');
  glow(203,178,1024,568,white,2,17);box(203,178,1024,7,'#1d4378');
  cards.forEach(([index,left,start,end])=>{
    const locked=frame>=end;box(left,755,194,33,locked?'#d4f5eb':white,7,locked?'#b2e7d4':'#bfccde');
    if(locked)tick(left+19,771);else text('⋮⋮',left+8,771,17,blue,true);
    text(index===0?'区域对比图':'增量瀑布图',left+37,771,17,locked?green:blue,true);
  });
  text('经营概览    /    全国零售事业部',239,214,17,blue,true);text('2026   Q4                                      02 / 06',1191,214,16,muted,true,'right',mono);
  const headline='全国营收达 3.64 亿元，环比增长 10.9%';
  if(frame>=357&&frame<366)box(236,231,362,50,'#c2dbff',3);
  const content=frame<366?'第四季度经营情况':headline.slice(0,Math.ceil(phase(366,406)*headline.length));
  const endText=239+text(content,239,258,38,'#123461',true);
  if(frame<412){focus(230,229,967,59,'C2');line(endText+2,236,endText+2,278,blue,2)}

  const kpiCards=[['全国门店','289 家',376],['环比增量','+3,580 万',390],['预测误差','1.8%',404],['重点核查','佛山  −21.4%',418]];
  kpiCards.forEach(([name,value,doneAt],index)=>{
    const left=239+index*242,ready=frame>=doneAt;
    box(left,307,226,76,index===3?'#fff1ef':'#eff5fb',7,ready?null:'#d5e1ee');
    if(!ready&&frame>=doneAt-22)cellFlash(left,307,226,76,WORKER_COLORS[index+5],.7);
    text(name,left+15,326,15,muted,true);
    text(ready?value:'同步中...',left+15,359,ready?25:19,ready?(index===3?red:index===1?green:ink):muted,true);
  });

  text('数据来源：门店经营总表   /   2026 年第四季度',239,722,15,muted);text('经营分析组    ·    内部汇报',1190,722,15,muted,true,'right');
  box(0,790,1250,42,white,[0,0,15,15]);text('幻灯片  2 / 6      |      中文（中国）',22,811,16,muted);text('备注        网格视图        − ━━━━━●━━  ＋     100%',1225,811,16,muted,false,'right');

  const keys=[];
  cards.forEach(([index,left,start,end,dest])=>{
    const source=[left+90,771],target=[dest+230,650];keys.push([start,source],[end,target,-.12],[end+4,target]);
    if(frame>=end)deckCard(dest,401,index,false);
    else{
      ctx.save();ctx.setLineDash([8,6]);box(dest,401,460,285,'#f5f9fc',10,'#99afc6',2);ctx.restore();
      text('＋  '+chartTitles[index],dest+230,544,22,'#7891ab',true,'center');
    }
    if(frame>=start&&frame<end){
      const point=arc(source,target,ease(start,end),-.12),scale=.34+.66*ease(start,start+12);
      sub(point[0],point[1],()=>deckCard(-230,-249,index,true),scale,ease(start,start+5));
    }
    if(frame>=end-10&&frame<end+8){
      for(const horizontal of [401,686])line(205,horizontal,1226,horizontal,'#eb4051',2,[7,4]);
      for(const vertical of [dest,dest+460])line(vertical,184,vertical,749,'#eb4051',2,[7,4]);
      for(const horizontal of [401,686])for(const vertical of [dest,dest+460])box(vertical-4,horizontal-4,8,8,white,0,'#df3547',2);
      pill('对齐',dest+376,386,69,28,'#d9324e',white,16);
    }
  });
  keys.push([468,[1040,560]]);
  follow('C1',frame<366?'选中柱图':frame<384?'拖拽至画布':frame<404?'吸附对齐':frame<422?'放置瀑布图':'锁定网格',keys,'tr',[366,396,404,436,464]);
  const titleTarget=frame<366?arc([endText,255],[239,255],ease(357,365),0):[Math.min(1120,endText+3),255];
  agent('C2',frame<366?'选中标题':frame<408?'改写大标题':'校验KPI条',titleTarget,'tr',[357,406]);

  // 12 PPT Swarm Workers: 5 on left thumbnails + 4 on KPI cards + 3 on canvas layout/footer!
  swarmWorker({id:'W01',color:'#0d9488',start:354,end:464,side:'br',clicks:[378,424],verbFn:'排P1封面',
    keys:[[354,[95,166]],[378,[142,166]],[426,[105,180]],[464,[152,166]]]});
  swarmWorker({id:'W02',color:'#2563eb',start:356,end:466,side:'br',clicks:[396,438],verbFn:'排P3区域页',
    keys:[[356,[82,386]],[396,[145,386]],[436,[112,400]],[466,[154,386]]]});
  swarmWorker({id:'W03',color:'#ea580c',start:358,end:468,side:'tr',clicks:[412,446],verbFn:'排P4归因页',
    keys:[[358,[86,496]],[412,[146,496]],[444,[108,512]],[468,[152,496]]]});
  swarmWorker({id:'W04',color:'#9333ea',start:360,end:470,side:'br',clicks:[428,454],verbFn:'排P5预测页',
    keys:[[360,[90,606]],[428,[148,606]],[452,[118,620]],[470,[154,606]]]});
  swarmWorker({id:'W05',color:'#059669',start:362,end:472,side:'tr',clicks:[446,464],verbFn:'排P6行动页',
    keys:[[362,[92,716]],[446,[148,716]],[472,[155,716]]]});

  // Main slide KPI & canvas sub-workers (W06-W12)
  swarmWorker({id:'W06',color:'#0284c7',start:356,end:458,side:'bl',clicks:[376,418],verbFn:'填门店数',
    keys:[[356,[290,355]],[376,[365,355]],[420,[320,340]],[458,[380,355]]]});
  swarmWorker({id:'W07',color:'#10b981',start:360,end:462,side:'br',clicks:[390,432],verbFn:'填增量+3580',
    keys:[[360,[540,355]],[390,[625,355]],[432,[585,342]],[462,[640,355]]]});
  swarmWorker({id:'W08',color:'#6366f1',start:364,end:466,side:'tl',clicks:[404,442],verbFn:'核误差1.8%',
    keys:[[364,[780,355]],[404,[860,355]],[442,[820,342]],[466,[870,355]]]});
  swarmWorker({id:'W09',color:'#e11d48',start:368,end:470,side:'tr',clicks:[418,452],verbFn:'标红佛山风险',
    keys:[[368,[1030,355]],[418,[1125,355]],[452,[1080,342]],[470,[1145,355]]]});
  swarmWorker({id:'W10',color:'#0891b2',start:362,end:468,side:'tl',clicks:[398,444],verbFn:'调柱图字号',
    keys:[[362,[340,515]],[400,[410,555]],[440,[510,490]],[468,[565,580]]]});
  swarmWorker({id:'W11',color:'#d97706',start:370,end:472,side:'bl',clicks:[436,458],verbFn:'校瀑布注释',
    keys:[[370,[840,520]],[416,[920,545]],[444,[1010,510]],[472,[1090,565]]]});
  swarmWorker({id:'W12',color:'#65a30d',start:364,end:470,side:'tr',clicks:[406,450],verbFn:'齐页脚来源',
    keys:[[364,[380,722]],[414,[640,722]],[454,[980,722]],[470,[1120,722]]]});
}

const notes=[['全国 289 家门店营收达 3.64 亿元。',362,388],['环比增长 10.9%，华东贡献 38%。',386,412],['佛山千灯湖店同比下滑 21.4%，',408,434],['建议优先核查退货及客流变化。',430,456]];
function composer(){
  windowBox(1270,570);titleBar(1270,570,'✉','#3266d9','邮件草稿',frame>=474);
  text('经营复盘  /  新邮件',1297,91,23,ink,true);pill('仅草稿',1723,74,91,31,'#e9eef7',muted);
  text('收件人',1298,151,17,muted);pill('全国经营管理组',1373,133,161,35,'#e8f1fd',blue,17,18);line(1296,187,1812,187);
  text('主题',1298,217,17,muted);text('Q4 经营复盘与下季行动建议',1373,217,20,ink,true);line(1296,249,1812,249);
  text('各位好，以下为本季经营摘要：',1299,282,19,ink);
  let cursor=[1301,320];
  notes.forEach(([value,start,end],index)=>{
    const top=333+index*42;
    if(frame<start)return;
    if(index<3)dot(1308,top,5,index===2?red:blue);
    const part=value.slice(0,Math.ceil(value.length*phase(start,end)));
    const width=text(part,1327,top,20,index>1?'#a43746':ink,index===1);
    cursor=[1330+width,top+3];
  });
  if(frame>=356&&frame<460){focus(1292,306,520,181,'C3');line(cursor[0],cursor[1]-14,cursor[0],cursor[1]+10,blue,2)}
  const anchor=route([[356,[1307,333]],[386,[1307,333]],[392,[1307,375]],[412,[1307,375]],[418,[1307,417]],[436,[1307,417]],[442,[1307,459]],[464,[1520,459]]]);
  agent('C3',frame<412?'撰写摘要':'补充风险',anchor,'br',[362,386,408,430,456]);
  line(1296,513,1812,513);text('随附文件',1298,543,19,ink,true);text([412,434,454].filter(moment=>frame>=moment).length+' / 3  已校验',1807,543,17,green,true,'right');
  const files=[['X','总表.xlsx','428 KB',green],['PDF','审计报告.pdf','186 KB',red],['P','汇报稿.pptx','2.4 MB','#c55227']];
  const targets=[[370,[1782,543]]];
  files.forEach(([letter,label,size,color],index)=>{
    const top=570+index*56,moment=412+21*index,done=frame>=moment;
    box(1298,top,512,46,done?'#edf9f5':'#f5f8fc',9,done?'#c9ecde':edge);pill(letter,1310,top+7,42,32,color,white,letter==='PDF'?14:20);text(label,1366,top+23,18,ink,true);text(size,1735,top+23,16,muted,false,'right');check(1780,top+23,done);
    if(frame>=moment-14&&frame<moment+4)focus(1298,top,512,46,'C4');
    targets.push([moment,[1780,top+23],0],[moment+5,[1780,top+23]]);
  });
  const done=frame>=474;line(1295,751,1811,751);text(done?'已保存，未发送':'自动保存至草稿箱',1298,791,17,muted);
  pill(done?'✓  核验完成':'核验并保存',1619,768,189,45,done?green:blue,white,19);
  targets.push([474,[1742,791]]);follow('C4',frame<460?'逐项核验':'保存草稿',targets,'tl',[412,433,454,474]);

  // 6 Email Composer Swarm Workers (W13-W18)
  swarmWorker({id:'W13',color:'#2563eb',start:356,end:466,side:'br',clicks:[374,412],verbFn:'核收件人组',
    keys:[[356,[1440,151]],[390,[1510,151]],[430,[1590,217]],[466,[1650,217]]]});
  swarmWorker({id:'W14',color:'#0d9488',start:360,end:468,side:'tr',clicks:[388,424],verbFn:'校营收摘要',
    keys:[[360,[1490,333]],[394,[1610,333]],[432,[1575,375]],[468,[1645,375]]]});
  swarmWorker({id:'W15',color:'#db2777',start:366,end:470,side:'br',clicks:[414,446],verbFn:'审风险建议',
    keys:[[366,[1470,417]],[416,[1585,417]],[446,[1560,459]],[470,[1640,459]]]});
  swarmWorker({id:'W16',color:'#059669',start:372,end:472,side:'bl',clicks:[412,442],verbFn:'验总表哈希',
    keys:[[372,[1520,593]],[412,[1690,593]],[448,[1620,593]],[472,[1720,593]]]});
  swarmWorker({id:'W17',color:'#e11d48',start:378,end:474,side:'tl',clicks:[433,456],verbFn:'验审计PDF',
    keys:[[378,[1510,649]],[433,[1680,649]],[458,[1610,649]],[474,[1715,649]]]});
  swarmWorker({id:'W18',color:'#ea580c',start:384,end:476,side:'bl',clicks:[454,474],verbFn:'验PPT附件',
    keys:[[384,[1525,705]],[454,[1685,705]],[476,[1680,791]]]});
}
function delivery(){deck();composer()}
