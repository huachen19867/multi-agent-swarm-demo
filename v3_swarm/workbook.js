'use strict';
const stores='上海静安寺 杭州湖滨 南京新街口 苏州中心 广州天河 深圳万象城 厦门中山路 北京国贸 天津大悦城 成都太古里 重庆解放碑 佛山千灯湖 武汉江汉路 长沙五一广场 青岛万象城 西安钟楼 郑州二七 昆明南屏'.split(' ');
const regions='东东东东南南南北北西西南中中北西中西';
const growth=[18.6,12.3,8.6,5.8,15.2,20.1,-3.2,16.4,9.3,17.8,7.4,-21.4,10.2,6.8,11.7,3.9,-2.3,8.9];
const widths=[46,116,206,99,115,133,128,129,137,126,116,106];
const col=widths.map((width,index)=>widths.slice(0,index).reduce((sum,item)=>sum+item,0));
const cell=(column,row)=>[col[column]+widths[column]-14,248+row*30+17];
const cellMid=(column,row)=>[col[column]+widths[column]*0.5,248+row*30+15];

// Expanded dirty-data matrix (12 dirty cells fixed concurrently by 4 error-fixing workers + A2)
const issues=[
  [6,1,24,'MISSING','W04'],[9,3,36,'#DIV/0!','W04'],[5,5,50,'MISSING','W04'],
  [6,4,22,'MISSING','A2'],[9,6,38,'#DIV/0!','A2'],[7,9,56,'#VALUE!','A2'],
  [5,8,28,'ERR','W05'],[6,10,44,'MISSING','W05'],[9,12,60,'#REF!','W05'],
  [5,13,30,'MISSING','W06'],[7,15,48,'#VALUE!','W06'],[7,16,64,'#N/A','W06'],
  [6,14,34,'MISSING','W07'],[9,17,52,'#DIV/0!','W07']
];

// Row-level completion timings tied directly to individual swarm workers!
const profitDoneFrame=[26,32,38,44,50,56,62,68,74,80,86,92,98,104,110,116,122,128];
const heatDoneFrame  =[46,52,58,64,70,76,82,88,94,100,106,112,118,124,130,134,137,140];
const barDoneFrame   =[50,56,62,68,74,80,86,92,98,104,110,116,122,128,133,136,139,141];

const formula='=IFERROR(SUMIFS(流水[毛利], 流水[门店编码], A2), 0)';

function workbook(){
  windowBox(0,1840);titleBar(0,1840,'X',green,'Q4_全国门店经营总表_2026.xlsx  ·  模拟演示',frame>=172);
  pill('自动保存  开',620,12,119,30,'#e2f4ee',green,16,16);box(795,10,385,34,'#eaf0f6',7);text('搜索工具、命令和帮助',987,27,16,muted,false,'center');
  const tab=frame<38?'数据':frame<86?'公式':'开始';
  ['文件','开始','插入','页面布局','公式','数据','审阅','视图','帮助'].forEach((label,index)=>{
    const left=21+index*90;text(label,left,75,17,label===tab?green:ink,label===tab);if(label===tab)line(left,92,left+36,92,green,3);
  });
  pill('共享',1728,60,90,29,green,white);box(8,96,1824,55,'#f5f8fb',9);
  const tools=[['▦','表格'],['⇅','排序'],['≠','删除重复项'],['✓','数据验证'],['ƒx','插入函数'],['Σ','自动求和'],['▥','数据条'],['◩','条件格式'],['＋','新建批注'],['▤','数据透视表'],['↻','全部刷新']];
  tools.forEach(([icon,label],index)=>{
    const left=15+index*165,hit=(index===2&&frame>=10&&frame<46)||(index===4&&frame>=18&&frame<86)||(index===6&&frame>=46&&frame<140)||(index===7&&frame>=42&&frame<140)||(index===8&&frame>=88&&frame<145)||(index===9&&frame>=138);
    if(hit)box(left,102,152,43,'#d4f4e8',6,'#43aa88');
    text(icon,left+20,123,23,hit?green:[green,blue,green][index%3],true,'center');text(label,left+43,123,17,ink,hit);line(left+157,110,left+157,137,edge);
  });
  const typed=formula.slice(0,Math.floor(formula.length*phase(18,58)));
  box(10,157,120,32,white,5,edge);text(frame<18?'B3':frame<60?'H2':'H2:H19',26,173,17,ink,true,'left',mono);text('⌄',106,170);
  text('ƒx',158,172,21,green,true);box(194,156,1630,34,'#fbfdfd',5,frame>=18&&frame<88?blue:edge,1.5);
  const textWidth=text(frame<18?'杭州湖滨店':typed,210,173,20,ink,true,'left',mono);
  if(frame>=18&&frame<62)line(212+textWidth,161,212+textWidth,185,blue,2);
  const summary=frame>=144;
  box(0,195,1457,23,'#eef3f6');box(0,218,1457,30,'#146c56');
  const labels=['1','门店编码','门店名称','区域','订单数','目标 / 万','营收 / 万','同比','毛利 / 万','毛利率','达成率','状态'];
  labels.forEach((label,index)=>{
    const left=col[index],width=widths[index];
    if((index===8&&frame>=22&&frame<135)||(index===7&&frame>=42&&frame<142)||(index===10&&frame>=46&&frame<142))box(left,195,width,23,'#c9e4fb');
    text(index?String.fromCharCode(64+index):'◢',left+width/2,206,15,muted,true,'center');text(label,left+width/2-3,233,16,white,true,'center');
    if(index)text('▾',left+width-12,232,13,'#c7ece2',true,'center');
  });

  const sweep=ease(14,44);
  for(let row=0;row<18;row++){
    const top=248+row*30,dup=(row===2&&frame<42)||(row===11&&frame<28),index=row===2&&frame<42?1:row;
    const revenue=+(82+((index*197+29)%71)+growth[index]*1.2).toFixed(1),target=100+index*13%43,margin=26.4+(index*3.7%12);
    const ratio=100*revenue/target,delta=growth[index],flag=index===11;
    const hasProfit=frame>=profitDoneFrame[row];
    const heatAmt=ease(heatDoneFrame[row]-10,heatDoneFrame[row]);
    const barAmt=ease(barDoneFrame[row]-10,barDoneFrame[row]);
    const data=[
      row+2,
      `CN-${1062+index*7}`,
      stores[index]+'店',
      regions[index]==='西'?'西区':'华'+regions[index],
      Math.round(revenue*92).toLocaleString('en-US'),
      target.toFixed(1),
      revenue.toFixed(1),
      (delta>0?'+':'')+delta+'%',
      hasProfit?(revenue*margin/100).toFixed(1):'',
      hasProfit?margin.toFixed(1)+'%':'',
      hasProfit?ratio.toFixed(1)+'%':'',
      flag?'待核查':ratio>=100?'达标':'跟进'
    ];
    box(0,top,1457,30,row%2?'#f4f8fa':white);box(0,top,46,30,'#edf2f5');
    if((row===1||row===2)&&frame<42)box(46,top,322,30,'#fff0c9');
    data.forEach((value,column)=>{
      const left=col[column],width=widths[column],center=left+width/2;
      const issue=issues.find(([field,record])=>column===field&&row===record);
      const dirty=issue&&frame<issue[2],special=flag&&column===7;
      if(dirty){value=issue[3];box(left,top,width,30,value==='MISSING'?'#ffdf81':'#ffcecd')}
      if(issue&&!dirty&&frame<issue[2]+12)cellFlash(left,top,width,30,'#10b981',1-phase(issue[2],issue[2]+12));
      if((column===8||column===9)&&hasProfit&&frame<profitDoneFrame[row]+12)cellFlash(left,top,width,30,'#2563eb',1-phase(profitDoneFrame[row],profitDoneFrame[row]+12));
      if(column===7&&heatAmt>0){
        sub(0,0,()=>box(left,top,width,30,delta<0?flag?'#ffbdbd':'#fee1dd':`hsl(164 54% ${95-delta*1.15}%)`),1,heatAmt);
        if(heatAmt<1)cellFlash(left,top,width,30,'#9333ea',.9);
      }
      if(column===10&&barAmt>0){
        box(left+3,top+4,Math.min(width-6,ratio*.73)*barAmt,22,'#a7d3ff',2);
        if(barAmt<1)cellFlash(left,top,width,30,'#0284c7',.9);
      }
      if(row===2&&frame<42&&column===2)pill('重复',left+140,top+4,58,22,'#f6c253','#78450b',14);
      if(column===11){
        const stShow=hasProfit?1:.35;
        sub(0,0,()=>pill(value,center-37,top+4,74,22,flag?'#fee3e6':ratio>=100?'#def4eb':'#fff0da',flag?red:ratio>=100?green:'#945715',15),1,stShow);
        return;
      }
      let color=dirty?value==='MISSING'?'#814602':'#b31e37':column===7?delta<0?red:green:column===0?muted:ink;
      const right=column>=4&&!dirty;
      const trimDone=row<6?frame>=26:row<12?frame>=48:frame>=68;
      const offset=!trimDone&&[3,5,7,10,12,15,17].includes(row)&&column===2?26:0;
      if(!trimDone&&offset&&column===2)cellFlash(left,top,width,30,'#0d9488',.6);
      text(value,column===2?left+13+offset:right?left+width-15:center,top+15,dirty?16:column===0?15:17,color,dirty||column===7||column===8,column===2?'left':right?'right':'center',column===1?mono:sans);
      if(special&&frame>=94)box(left+width-8,top,8,8,red);
    });
    line(0,top+30,1457,top+30,edge);
  }
  col.forEach(left=>line(left+.5,195,left+.5,788,edge));

  // Visual selection frames for lead agents
  if(frame<46){focus(46,278,322,60,'A1',true);box(46,278,322*sweep,60,'#29bb882b');if(frame>=14)line(46+322*sweep,278,46+322*sweep,338,green,3)}
  const a2Cur=issues.find(i=>i[4]==='A2'&&frame<i[2]+4);
  if(a2Cur&&frame>=4)focus(col[a2Cur[0]],248+30*a2Cur[1],widths[a2Cur[0]],30,'A2');
  const fillProg=ease(60,126);
  const handle=[col[9],278+510*fillProg];
  if(frame>=18&&frame<132){focus(col[8],248,widths[8],30+510*fillProg,'A3',frame>=60);box(handle[0]-5,handle[1]-5,10,10,blue,1,white)}
  if(frame>=42&&frame<142){focus(col[7],248,widths[7],Math.max(4,540*ease(42,138)),'A4',true)}

  box(0,788,1457,44,'#edf2f5',[0,0,0,15]);text('‹     ›',24,809,21,muted,true);
  ['原始明细','经营汇总','异常清单'].forEach((label,index)=>{
    const left=102+index*142,selected=index===Number(summary);
    if(selected){box(left,789,140,41,white);line(left,829,left+140,829,green,4)}text(label,left+70,809,17,selected?green:muted,selected,'center');
  });text('＋',554,809,21,muted);text('已筛选  18 / '+(frame<42?'292':'289')+' 条     |     人民币 · 万元',1435,810,16,muted,false,'right');
  auditPanel(summary);

  if(frame>=94&&!summary){
    focus(col[7],578,widths[7],30,'A5');
    const show=ease(94,104);
    sub(col[7]-115,616,()=>{
      glow(0,0,418,79,white,10,20);box(0,0,6,79,red,[8,0,0,8]);
      text('佛山千灯湖店  -21.4%  建议核查',20,25,21,red,true);
      text('A5 批注组  ·  同比降幅超过 15% 阈值',20,56,17,muted);
    },1,show);
  }
  if(summary){
    sub(0,0,pivotSheet,1,ease(144,151));
    sub(0,0,()=>box(0,195,1457,593,'#effffb'),1,.55*(1-ease(144,151)));
  }

  // ========= 6 LEAD AGENTS (Overlapping cleanly across the entire Act 1) =========
  follow('A1',frame<16?'选中重复行':frame<42?'批量去重':'校验唯一键',[[0,cell(2,2)],[8,cell(2,2)],[15,[422,126]],[24,[210,307]],[42,[360,307]],[70,cell(1,7)],[96,cell(1,14)]],'br',[15,42,70]);
  const a2Keys=[[0,cell(6,4)]];for(const [c,r,m] of issues.filter(i=>i[4]==='A2'))a2Keys.push([m,cell(c,r)],[m+5,cell(c,r)]);a2Keys.push([108,cell(7,12)]);
  follow('A2',a2Cur?.[3]==='MISSING'?'回填缺失':a2Cur?'修正报错':'复核公式',a2Keys,'br',[22,38,56,88]);
  const formulaTarget=[214+textWidth,177];
  if(frame>=18&&frame<58)agent('A3','敲入 SUMIFS',formulaTarget,'tr',[18,40]);
  else if(frame>=60&&frame<132)agent('A3','拖填充柄',handle,'bl',[60,96,126],null,true);
  else follow('A3','定位公式栏',[[12,[158,173]],[18,[214,177]],[58,formulaTarget],[60,handle]],'tr',[18]);
  follow('A4',frame<46?'选条件格式':'渲染热力/条',[[32,[col[7]+55,233]],[42,[1256,125]],[58,cell(7,3)],[96,cell(10,5)],[138,cell(10,16)],[148,cell(10,17)]],'tr',[42,96,138]);
  follow('A5',frame<94?'扫描异常值':'写入红标批注',[[64,cell(7,6)],[80,cell(7,9)],[94,cell(7,11)],[128,cell(7,11)],[162,cell(11,11)]],'tl',[94,128]);
  follow('A6',frame<144?'核验透视表':'切换并汇总',[[88,[1560,290]],[116,[1610,515]],[138,[314,809]],[144,[314,809]],[162,[560,451]],[174,[663,451]]],'tr',[116,144,162]);

  // ========= 18 HIGH-DENSITY SWARM WORKERS (Real per-row / per-cell jobs!) =========
  if(!summary){
    // Trim & format workers (W01-W03)
    swarmWorker({id:'W01',color:'#0d9488',start:0,end:138,side:'br',clicks:[14,32,58,86,118],
      verbFn:f=>f<42?'清缩进R4':'核编码R'+Math.min(18,2+Math.floor(f/10)),
      keys:[[0,cellMid(2,3)],[26,cellMid(2,3)],[50,cellMid(2,5)],[78,cellMid(1,8)],[110,cellMid(1,12)],[138,cellMid(1,15)]]});
    swarmWorker({id:'W02',color:'#14b8a6',start:2,end:140,side:'tr',clicks:[22,48,74,104,130],
      verbFn:f=>f<60?'清空格R8':'校门店名',
      keys:[[2,cellMid(2,7)],[30,cellMid(2,7)],[58,cellMid(2,10)],[88,cellMid(2,12)],[116,cellMid(2,15)],[140,cellMid(2,17)]]});
    swarmWorker({id:'W03',color:'#0f766e',start:4,end:140,side:'bl',clicks:[18,44,72,102,128],
      verbFn:f=>f<70?'核区域码':'审订单数',
      keys:[[4,cellMid(3,1)],[28,cellMid(3,5)],[56,cellMid(3,9)],[86,cellMid(4,11)],[114,cellMid(4,14)],[140,cellMid(4,17)]]});

    // Error fixing workers (W04-W07) directly mapped to the 11 extra dirty cells!
    swarmWorker({id:'W04',color:'#e11d48',start:0,end:136,side:'tr',clicks:[24,36,50,84,118],
      verbFn:f=>f<24?'补缺失R2':f<36?'修#DIV/0':f<50?'补缺失R6':'复核R1-R6',
      keys:[[0,cellMid(6,1)],[24,cellMid(6,1)],[36,cellMid(9,3)],[50,cellMid(5,5)],[84,cellMid(6,3)],[118,cellMid(5,2)],[136,cellMid(6,5)]]});
    swarmWorker({id:'W05',color:'#ea580c',start:2,end:138,side:'br',clicks:[28,44,60,92,124],
      verbFn:f=>f<28?'修ERR R9':f<44?'补缺失R11':f<60?'修#REF!':'校目标额',
      keys:[[2,cellMid(5,8)],[28,cellMid(5,8)],[44,cellMid(6,10)],[60,cellMid(9,12)],[92,cellMid(5,10)],[124,cellMid(6,8)],[138,cellMid(5,11)]]});
    swarmWorker({id:'W06',color:'#dc2626',start:4,end:140,side:'bl',clicks:[30,48,64,98,128],
      verbFn:f=>f<30?'补缺失R14':f<48?'修#VALUE':f<64?'修#N/A':'核净营收',
      keys:[[4,cellMid(5,13)],[30,cellMid(5,13)],[48,cellMid(7,15)],[64,cellMid(7,16)],[98,cellMid(6,15)],[128,cellMid(6,16)],[140,cellMid(5,16)]]});
    swarmWorker({id:'W07',color:'#d97706',start:6,end:140,side:'tl',clicks:[34,52,82,112,134],
      verbFn:f=>f<34?'补缺失R15':f<52?'修#DIV/0':'核毛利率',
      keys:[[6,cellMid(6,14)],[34,cellMid(6,14)],[52,cellMid(9,17)],[82,cellMid(9,14)],[112,cellMid(9,15)],[140,cellMid(9,16)]]});

    // Formula & profit backfill workers (W08-W11) distributed across 4 vertical bands!
    swarmWorker({id:'W08',color:'#2563eb',start:8,end:138,side:'br',clicks:[26,32,38,44,50],cross:true,
      verbFn:f=>f<54?'填毛利R2-5':'校毛利率',
      keys:[[8,cellMid(8,0)],[26,cellMid(8,0)],[32,cellMid(8,1)],[38,cellMid(8,2)],[44,cellMid(8,3)],[56,cellMid(9,2)],[96,cellMid(9,4)],[138,cellMid(8,4)]]});
    swarmWorker({id:'W09',color:'#3b82f6',start:14,end:140,side:'tr',clicks:[50,56,62,68,74],cross:true,
      verbFn:f=>f<76?'填毛利R6-9':'算达成率',
      keys:[[14,cellMid(8,4)],[50,cellMid(8,4)],[56,cellMid(8,5)],[62,cellMid(8,6)],[68,cellMid(8,7)],[74,cellMid(8,8)],[108,cellMid(9,7)],[140,cellMid(9,8)]]});
    swarmWorker({id:'W10',color:'#4f46e5',start:22,end:140,side:'bl',clicks:[80,86,92,98,104],cross:true,
      verbFn:f=>f<106?'填毛利R10-13':'校毛利额',
      keys:[[22,cellMid(8,9)],[80,cellMid(8,9)],[86,cellMid(8,10)],[92,cellMid(8,11)],[98,cellMid(8,12)],[104,cellMid(8,13)],[126,cellMid(9,11)],[140,cellMid(8,12)]]});
    swarmWorker({id:'W11',color:'#1d4ed8',start:30,end:142,side:'tl',clicks:[110,116,122,128],cross:true,
      verbFn:f=>f<130?'填毛利R14-18':'汇总复算',
      keys:[[30,cellMid(8,14)],[110,cellMid(8,14)],[116,cellMid(8,15)],[122,cellMid(8,16)],[128,cellMid(8,17)],[142,cellMid(9,17)]]});

    // Heatmap & data-bar workers (W12-W15)
    swarmWorker({id:'W12',color:'#9333ea',start:18,end:142,side:'br',clicks:[46,58,70,82],
      verbFn:'染同比热力',
      keys:[[18,cellMid(7,0)],[46,cellMid(7,0)],[58,cellMid(7,2)],[70,cellMid(7,4)],[82,cellMid(7,6)],[116,cellMid(7,7)],[142,cellMid(7,8)]]});
    swarmWorker({id:'W13',color:'#7c3aed',start:26,end:142,side:'tl',clicks:[94,106,118,130],
      verbFn:'染同比下半',
      keys:[[26,cellMid(7,9)],[94,cellMid(7,9)],[106,cellMid(7,11)],[118,cellMid(7,13)],[130,cellMid(7,15)],[142,cellMid(7,17)]]});
    swarmWorker({id:'W14',color:'#0284c7',start:22,end:142,side:'tr',clicks:[50,62,74,86,98],
      verbFn:'刷达成条',
      keys:[[22,cellMid(10,0)],[50,cellMid(10,0)],[62,cellMid(10,2)],[74,cellMid(10,4)],[86,cellMid(10,6)],[98,cellMid(10,8)],[142,cellMid(10,9)]]});
    swarmWorker({id:'W15',color:'#0891b2',start:32,end:142,side:'bl',clicks:[104,116,128,139],
      verbFn:'标状态徽章',
      keys:[[32,cellMid(11,9)],[70,cellMid(11,10)],[104,cellMid(10,11)],[116,cellMid(10,13)],[128,cellMid(10,15)],[142,cellMid(11,17)]]});

    // Right-side Pivot & Audit Panel workers (W16-W18)
    swarmWorker({id:'W16',color:'#059669',start:10,end:144,side:'bl',clicks:[34,54,64,105],
      verbFn:'勾审计项',
      keys:[[10,[1520,278]],[34,[1515,278]],[54,[1515,320]],[64,[1515,362]],[105,[1515,404]],[144,[1680,404]]]});
    swarmWorker({id:'W17',color:'#db2777',start:16,end:144,side:'tl',clicks:[48,88,124],
      verbFn:'核营收卡',
      keys:[[16,[1590,515]],[52,[1670,515]],[94,[1570,555]],[144,[1720,515]]]});
    swarmWorker({id:'W18',color:'#65a30d',start:20,end:144,side:'bl',clicks:[44,78,112,138],
      verbFn:'算区域占比',
      keys:[[20,[1620,666]],[50,[1680,705]],[86,[1640,744]],[118,[1690,783]],[144,[1740,666]]]});
  }else{
    // Pivot Summary Sheet Swarm (144-180): 16 workers swarm across all 6 summary rows & right panel!
    const sumCols=[90,282,474,663,870,1072,1292];
    for(let i=0;i<16;i++){
      const rowIdx=i%6,colIdx=1+(i%6);
      const yBase=i<12?258+rowIdx*39:538+(i-12)*52;
      const x1=i<12?sumCols[colIdx]:col[4+(i%5)]+40;
      const x2=i<12?sumCols[(colIdx+2)%7]:col[6+(i%4)]+40;
      const verbs=['核华东','核华南','核华北','核华中','核西区','校合计','核净增','核环比','拉占比','核抽样','审毛利','核达标','校透视','核同比','查明细','终确认'];
      swarmWorker({
        id:'W'+String(i+1).padStart(2,'0'),
        color:WORKER_COLORS[i%WORKER_COLORS.length],
        start:144,end:178,
        side:i%2?'br':'tr',
        clicks:[152+i,168],
        verbFn:verbs[i],
        keys:[[144,[x1,yBase]],[158,[(x1+x2)/2,yBase]],[174,[x2,yBase]]]
      });
    }
  }
}

function pivotSheet(){
  box(0,195,1457,323,'#f3f8fa');
  const records=[['华东',99,12200,13800],['华南',72,8100,9100],['华北',46,5500,5800],['华中',39,4000,4500],['西区',33,3060,3240],['全国合计',289,32860,36440]];
  const columns=[90,282,474,663,870,1072,1292];
  box(0,195,1457,44,'#125e4d');
  ['区域','门店数','上季 / 万','本季 / 万','净增 / 万','环比','营收占比'].forEach((value,index)=>text(value,columns[index],217,18,white,true,'center'));
  records.forEach(([name,count,before,after],index)=>{
    const top=239+index*39,total=index===5;
    box(0,top,1457,39,total?'#cdf0e3':index%2?'#eff6f8':white);
    const share=after/36440;
    const grow=ease(145+index*2,164+index*2);
    if(!total)box(1177,top+6,share*563*grow,27,'#b4ead8',3);
    [name,count,before.toLocaleString('en-US'),after.toLocaleString('en-US'),'+'+(after-before).toLocaleString('en-US'),'+'+(100*(after/before-1)).toFixed(1)+'%',(100*share).toFixed(1)+'%'].forEach((value,field)=>{
      text(value,columns[field],top+19,18,field>=4?green:ink,total||field===3,'center');
    });line(0,top+39,1457,top+39,edge);
  });
  box(0,473,1457,45,'#1e4659');text('重点门店  /  抽样明细',23,495,18,white,true);
  ['区域','订单数','目标 / 万','营收 / 万','同比','毛利 / 万','毛利率','达成率','状态'].forEach((label,index)=>text(label,col[index+3]+widths[index+3]/2,495,16,white,true,'center'));
  focus(375,434,390,39,'A6',frame<172);
  box(10,157,120,32,white,5,edge);text('D7',26,173,17,ink,true,'left',mono);box(198,158,1590,30,'#fbfdfd');text('=SUM(D2:D6)',210,173,20,ink,true,'left',mono);
}

function auditPanel(summary){
  const left=1457,progress=ease(144,172);box(left,195,383,637,'#f6f9fc',[0,0,15,0]);line(left,195,left,832);
  text('数据透视表',1482,224,22,ink,true);text('门店审计',1809,224,16,green,true,'right');line(1480,248,1816,248);
  const fixed=issues.filter(issue=>frame>=issue[2]).length;
  [['重复记录',frame>=42?'已移除 3 条':'发现 3 条',42],['缺失字段',frame>=50?'已补齐 14 项':'14 项待补齐',50],['公式错误',fixed===issues.length?'已修复 14 项':`${fixed}/14 已修`,64],['毛利计算',frame>=128?'289 / 289':`${Math.floor(289*phase(24,128))} / 289`,128]].forEach(([label,value,moment],index)=>{
    const top=278+index*42;check(1495,top,frame>=moment);text(label,1518,top,18,ink,true);text(value,1809,top,17,frame>=moment?green:'#ae5a17',true,'right');
  });
  box(1479,447,339,143,'#0f5149',11);text('全国营收合计  /  万元',1500,474,17,'#c6e9e3');
  text(summary?(32860+3580*progress).toLocaleString('en-US',{maximumFractionDigits:0}):(32860+Math.floor(1200*phase(20,144))).toLocaleString('en-US'),1498,519,42,white,true);
  text(summary?'环比  +'+(10.9*progress).toFixed(1)+'%    ·    289 家门店':'并发清洗中   ·   289 家门店',1500,564,17,'#9af4d2',true);
  text('区域贡献',1483,626,19,ink,true);text(summary?'Q4  营收占比':'实时测算中',1811,626,15,muted,false,'right');
  ['华东','华南','华北','其他'].forEach((label,index)=>{const top=666+index*39,ratio=mix([35,23,19,23][index],[38,25,16,21][index],summary?progress:phase(20,144)*.5);text(label,1483,top,17);box(1540,top-6,194,12,'#e0e7ef',6);box(1540,top-6,ratio*5,12,index?'#56b79e':green,6);text(Math.round(ratio)+'%',1810,top,17,ink,true,'right')});
  if(summary&&frame<174)focus(1478,446,341,145,'A6',true);
}
