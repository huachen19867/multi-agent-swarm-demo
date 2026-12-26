const stores='上海静安寺 杭州湖滨 南京新街口 苏州中心 广州天河 深圳万象城 厦门中山路 北京国贸 天津大悦城 成都太古里 重庆解放碑 佛山千灯湖 武汉江汉路 长沙五一广场 青岛万象城 西安钟楼 郑州二七 昆明南屏'.split(' ');
const regions='东东东东南南南北北西西南中中北西中西';
const growth=[18.6,12.3,8.6,5.8,15.2,20.1,-3.2,16.4,9.3,17.8,7.4,-21.4,10.2,6.8,11.7,3.9,-2.3,8.9];
const widths=[46,116,206,99,115,133,128,129,137,126,116,106];
const col=widths.map((width,index)=>widths.slice(0,index).reduce((sum,item)=>sum+item,0));
const cell=(column,row)=>[col[column]+widths[column]-9,248+row*30+19];
const issues=[[6,4,18,'MISSING'],[9,6,29,'#DIV/0!'],[7,9,42,'#VALUE!'],[5,13,54,'MISSING'],[7,16,64,'#N/A']];
const formula='=IFERROR(SUMIFS(流水[毛利], 流水[门店编码], A2), 0)';
function workbook(){
  windowBox(0,1840);titleBar(0,1840,'X',green,'Q4_全国门店经营总表_2026.xlsx  ·  模拟演示',frame>=169);
  pill('自动保存  开',620,12,119,30,'#e2f4ee',green,16,16);box(795,10,385,34,'#eaf0f6',7);text('搜索工具、命令和帮助',987,27,16,muted,false,'center');
  const tab=frame<39?'数据':frame<83?'公式':'开始';
  ['文件','开始','插入','页面布局','公式','数据','审阅','视图','帮助'].forEach((label,index)=>{
    const left=21+index*90;text(label,left,75,17,label===tab?green:ink,label===tab);if(label===tab)line(left,92,left+36,92,green,3);
  });
  pill('共享',1728,60,90,29,green,white);box(8,96,1824,55,'#f5f8fb',9);
  const tools=[['▦','表格'],['⇅','排序'],['≠','删除重复项'],['✓','数据验证'],['ƒx','插入函数'],['Σ','自动求和'],['▥','数据条'],['◩','条件格式'],['＋','新建批注'],['▤','数据透视表'],['↻','全部刷新']];
  tools.forEach(([icon,label],index)=>{
    const left=15+index*165,hit=(index===2&&frame>=15&&frame<39)||(index===4&&frame>=40&&frame<76)||(index===7&&frame>=96&&frame<134)||(index===9&&frame>=144);
    if(hit)box(left,102,152,43,'#d4f4e8',6,'#43aa88');
    text(icon,left+20,123,23,hit?green:[green,blue,green][index%3],true,'center');text(label,left+43,123,17,ink,hit);line(left+157,110,left+157,137,edge);
  });
  const typed=formula.slice(0,Math.floor(formula.length*phase(43,74)));
  box(10,157,120,32,white,5,edge);text(frame<40?'B3':frame<84?'H2':'H2:H19',26,173,17,ink,true, 'left',mono);text('⌄',106,170);
  text('ƒx',158,172,21,green,true);box(194,156,1630,34,'#fbfdfd',5,frame>=40&&frame<83?blue:edge,1.5);
  const textWidth=text(frame<40?'杭州湖滨店':typed,210,173,20,ink,true,'left',mono);
  if(frame>=40&&frame<78)line(212+textWidth,161,212+textWidth,185,blue,2);
  const summary=frame>=142;
  box(0,195,1457,23,'#eef3f6');box(0,218,1457,30,'#146c56');
  const labels=['1','门店编码','门店名称','区域','订单数','目标 / 万','营收 / 万','同比','毛利 / 万','毛利率','达成率','状态'];
  labels.forEach((label,index)=>{
    const left=col[index],width=widths[index];
    if(index===8&&frame>=41)box(left,195,width,23,'#c9e4fb');
    text(index?String.fromCharCode(64+index):'◢',left+width/2,206,15,muted,true,'center');text(label,left+width/2-3,233,16,white,true,'center');
    if(index)text('▾',left+width-12,232,13,'#c7ece2',true,'center');
  });
  const fill=ease(83,105),sweep=ease(19,38),heat=ease(97,131);
  for(let row=0;row<18;row++){
    const top=248+row*30,dup=row===2&&frame<34,index=dup?1:row;
    const revenue=+(82+((index*197+29)%71)+growth[index]*1.2).toFixed(1),target=100+index*13%43,margin=26.4+(index*3.7%12);
    const ratio=100*revenue/target,delta=growth[index],flag=index===11;
    const data=[row+2,`CN-${1062+index*7}`,stores[index]+'店','华'+regions[index],Math.round(revenue*92).toLocaleString('en-US'),target.toFixed(1),revenue.toFixed(1),(delta>0?'+':'')+delta+'%',row<=Math.floor(17*fill)&&frame>=74?(revenue*margin/100).toFixed(1):'',margin.toFixed(1)+'%',ratio.toFixed(1)+'%',flag?'待核查':ratio>=100?'达标':'跟进'];
    if(regions[index]==='西')data[3]='西区';
    box(0,top,1457,30,row%2?'#f4f8fa':white);box(0,top,46,30,'#edf2f5');
    if(dup||row===1&&frame<34)box(46,top,322,30,'#fff0c9');
    data.forEach((value,column)=>{
      const left=col[column],width=widths[column],center=left+width/2;
      const issue=issues.find(([field,record])=>column===field&&row===record);
      const dirty=issue&&frame<issue[2],special=flag&&column===7;
      if(dirty){value=issue[3];box(left,top,width,30,value==='MISSING'?'#ffdf81':'#ffcecd')}
      if(issue&&!dirty&&frame<issue[2]+10)box(left,top,width,30,'#bbf4de');
      if(column===8&&frame>=74&&row<=17*fill&&frame<114)box(left,top,width,30,'#dfecff');
      const wash=clamp(heat*21-row);
      if(column===7&&wash)sub(0,0,()=>box(left,top,width,30,delta<0?flag?'#ffbdbd':'#fee1dd':`hsl(164 54% ${95-delta*1.15}%)`),1,wash);
      if(column===10&&wash)box(left+3,top+4,Math.min(width-6,ratio*.73)*wash,22,'#a7d3ff',2);
      if(dup&&column===2)pill('重复',left+140,top+4,58,22,'#f6c253','#78450b',14);
      if(column===11){pill(value,center-37,top+4,74,22,flag?'#fee3e6':ratio>=100?'#def4eb':'#fff0da',flag?red:ratio>=100?green:'#945715',15);return}
      let color=dirty?value==='MISSING'?'#814602':'#b31e37':column===7?delta<0?red:green:column===0?muted:ink;
      const right=column>=4&&!dirty,offset=frame<32&&[3,7,12,15].includes(row)&&column===2?28:0;
      text(value,column===2?left+13+offset:right?left+width-15:center,top+15,dirty?16:column===0?15:17,color,dirty||column===7||column===8,column===2?'left':right?'right':'center',column===1?mono:sans);
      if(special&&frame>=118)box(left+width-8,top,8,8,red);
    });line(0,top+30,1457,top+30,edge);
  }
  col.forEach(left=>line(left+.5,195,left+.5,788,edge));
  if(frame<40){focus(46,278,322,60,'A1',true);box(46,278,322*sweep,60,'#29bb882b');if(frame>=19)line(46+322*sweep,278,46+322*sweep,338,green,3)}
  const current=issues.find(issue=>frame<issue[2]+3);
  if(current&&frame>=8)focus(col[current[0]],248+30*current[1],widths[current[0]],30,'A2');
  const handle=[col[9],278+510*fill];
  if(frame>=39&&frame<113){focus(col[8],248,widths[8],30+510*fill,'A3',frame>=83);box(handle[0]-5,handle[1]-5,10,10,blue,1,white)}
  if(frame>=97&&frame<134){for(const field of [7,10])focus(col[field],248,widths[field],Math.max(4,540*heat),'A4',true)}
  box(0,788,1457,44,'#edf2f5',[0,0,0,15]);text('‹     ›',24,809,21,muted,true);
  ['原始明细','经营汇总','异常清单'].forEach((label,index)=>{
    const left=102+index*142,selected=index===Number(summary);
    if(selected){box(left,789,140,41,white);line(left,829,left+140,829,green,4)}text(label,left+70,809,17,selected?green:muted,selected,'center');
  });text('＋',554,809,21,muted);text('已筛选  18 / '+(frame<34?'292':'289')+' 条     |     人民币 · 万元',1435,810,16,muted,false,'right');
  auditPanel(summary);
  if(frame>=118){focus(col[7],578,widths[7],30,'A5');const show=ease(118,126);sub(col[7]-110,616,()=>{
    glow(0,0,409,79,white,10,20);box(0,0,6,79,red,[8,0,0,8]);text('佛山千灯湖店  -21.4%  建议核查',20,25,21,red,true);text('A5 批注   ·   同比降幅超过 15% 阈值',20,56,17,muted);
  },1,show)}
  if(summary){
    sub(0,0,pivotSheet,1,ease(142,149));
    sub(0,0,()=>box(0,195,1457,593,'#effffb'),1,.6*(1-ease(142,149)));
  }
  follow('A1',frame<15?'选中重复行':frame<24?'删除重复项':'去重并去空格',[[0,cell(2,2)],[6,cell(2,2)],[15,[422,126]],[20,[422,126]],[27,[197,307]],[38,[368,307],0]],'br',[15,34]);
  const fixes=[[6,cell(6,4)]];for(const [column,row,moment] of issues)fixes.push([moment,cell(column,row)],[moment+3,cell(column,row)]);
  follow('A2',current?.[3]==='MISSING'?'回填缺失':'修正报错',fixes,'br',issues.map(issue=>issue[2]));
  const formulaTarget=[214+textWidth,177];
  if(frame>=43&&frame<75)agent('A3','输入 SUMIFS',formulaTarget,'tr',[43]);
  else if(frame>=83)agent('A3','向下填充',handle,'bl',[83,105],null,true);
  else follow('A3',frame<43?'选中公式栏':'抓取填充柄',[[34,[158,173]],[40,[214,177]],[74,formulaTarget],[83,handle]],frame<43?'tr':'br',[40]);
  follow('A4',frame<97?'选择条件格式':'绘制数据条',[[82,[col[10]+42,233]],[96,[1256,125]],[99,[1256,125]],[132,[col[11]-3,786],0]],'tr',[96,132]);
  follow('A5',frame<118?'定位异常':'标记跌幅',[[107,[col[7]+65,475]],[118,cell(7,11)]],'tl',[118]);
  follow('A6',frame<142?'切换工作表':'核对总额',[[128,[172,809]],[142,[314,809],0],[146,[314,809]],[160,[495,451],.08]],'tr',[142,169]);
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
    if(!total)box(1177,top+6,share*563,27,'#b4ead8',3);
    [name,count,before.toLocaleString('en-US'),after.toLocaleString('en-US'),'+'+(after-before).toLocaleString('en-US'),'+'+(100*(after/before-1)).toFixed(1)+'%',(100*share).toFixed(1)+'%'].forEach((value,field)=>{
      text(value,columns[field],top+19,18,field>=4?green:ink,total||field===3,'center');
    });line(0,top+39,1457,top+39,edge);
  });
  box(0,473,1457,45,'#1e4659');text('重点门店  /  抽样明细',23,495,18,white,true);
  ['区域','订单数','目标 / 万','营收 / 万','同比','毛利 / 万','毛利率','达成率','状态'].forEach((label,index)=>text(label,col[index+3]+widths[index+3]/2,495,16,white,true,'center'));
  focus(375,434,390,39,'A6',frame<169);
  box(10,157,120,32,white,5,edge);text('D7',26,173,17,ink,true,'left',mono);box(198,158,1590,30,'#fbfdfd');text('=SUM(D2:D6)',210,173,20,ink,true,'left',mono);
}
function auditPanel(summary){
  const left=1457,progress=ease(142,169);box(left,195,383,637,'#f6f9fc',[0,0,15,0]);line(left,195,left,832);
  text('数据透视表',1482,224,22,ink,true);text('门店审计',1809,224,16,green,true,'right');line(1480,248,1816,248);
  const fixed=issues.filter(issue=>frame>=issue[2]).length;
  [['重复记录',frame>=34?'已移除 3 条':'发现 3 条',34],['缺失字段',frame>=54?'已补齐 14 项':'14 项待补齐',54],['公式错误',fixed===5?'已修复 5 项':'5 项待修复',64],['毛利计算',frame>=105?'289 / 289':'等待填充',105]].forEach(([label,value,moment],index)=>{
    const top=278+index*42;check(1495,top,frame>=moment);text(label,1518,top,18,ink,true);text(value,1809,top,17,frame>=moment?green:'#ae5a17',true,'right');
  });
  box(1479,447,339,143,'#0f5149',11);text('全国营收合计  /  万元',1500,474,17,'#c6e9e3');
  text(summary?(32860+3580*progress).toLocaleString('en-US',{maximumFractionDigits:0}):'32,860',1498,519,42,white,true);
  text(summary?'环比  +'+(10.9*progress).toFixed(1)+'%    ·    289 家门店':'上季基准    ·    等待汇总',1500,564,17,'#9af4d2',true);
  text('区域贡献',1483,626,19,ink,true);text(summary?'Q4  营收占比':'Q3  营收占比',1811,626,15,muted,false,'right');
  ['华东','华南','华北','其他'].forEach((label,index)=>{const top=666+index*39,ratio=mix([35,23,19,23][index],[38,25,16,21][index],progress);text(label,1483,top,17);box(1540,top-6,194,12,'#e0e7ef',6);box(1540,top-6,ratio*5,12,index?'#56b79e':green,6);text(Math.round(ratio)+'%',1810,top,17,ink,true,'right')});
  if(summary&&frame<172)focus(1478,446,341,145,'A6',true);
}
