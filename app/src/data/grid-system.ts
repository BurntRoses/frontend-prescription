/** Parameter adaptations of published guidance; no upstream component code is copied. */
export type GridSelection = {
  mediaRatio?: string;
  gridSystem?: string;
  gridGutter?: string;
  pageMargin?: string;
  verticalRhythm?: string;
  columnRatio?: string;
  contentWidth?: string;
};
export const mediaRatios=[
  {id:'auto',label:'随内容'}, {id:'16/9',label:'16 : 9'}, {id:'4/3',label:'4 : 3'},
  {id:'3/2',label:'3 : 2'}, {id:'2/1',label:'2 : 1'}, {id:'1/1',label:'1 : 1'},
] as const;
export const gridDefaults = {
  mediaRatio:'auto', gridSystem: 'universal', gridGutter: 'auto', pageMargin: 'auto',
  verticalRhythm: 'auto', columnRatio: 'two-one',
};
export const gridProfiles = [
  {id:'universal',label:'12 列网格',maxWidth:1200,gutter:24,margin:24,rhythm:4,
    steps:[{min:0,columns:4},{min:640,columns:8},{min:960,columns:12}],sources:['uswds-grid'],
    adopted:'十二列和跨列组织；宽度、断点、列距与页边距为本项目参数。'},
  {id:'carbon',label:'16 列网格',maxWidth:1584,gutter:32,margin:16,rhythm:8,
    steps:[{min:0,columns:4},{min:672,columns:8},{min:1056,columns:16}],sources:['carbon-grid'],
    adopted:'4 / 8 / 16 列、32px 列距、8px 单位与 1584px 上限；按预览容器宽度适配。'},
  {id:'reading',label:'阅读网格',maxWidth:1020,gutter:30,margin:30,rhythm:4,
    steps:[{min:0,columns:4},{min:768,columns:12}],sources:['govuk-layout'],
    adopted:'1020px 页宽和 2:1 正文/辅助栏；轨道划分、断点和节奏为本项目适配。'},
  {id:'editorial',label:'6 列网格',maxWidth:1280,gutter:24,margin:40,rhythm:4,
    steps:[{min:0,columns:4},{min:720,columns:6}],sources:['css-grid'],
    adopted:'六列编辑构图为本地研究组合，采用 CSS Grid 共同轨道与内容顺序规则。'},
] as const;
export const gridReferences = [
  {id:'ibm-graphic-grid',name:'IBM 图形网格',url:'https://www.ibm.com/design/language/2x-grid/',use:'版心内等分列轨、均匀列距、图片宽度对齐列轨并按比例决定高度；区分区块节奏与文字基线',checked:'2026-11-07',version:'在线指南，页面更新 2026-11-05'},
  {id:'meaningful-sequence',name:'WCAG 有意义的顺序',url:'https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html',use:'需要顺序的内容在代码中保持可理解的阅读次序',checked:'2026-11-07',version:'1.3.2 A'},
  {id:'descriptive-headings',name:'WCAG 标题与标签',url:'https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html',use:'简洁、准确地描述主题与操作目的',checked:'2026-11-07',version:'2.4.6 AA'},
  {id:'carbon-grid',name:'Carbon 2x Grid',url:'https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview',use:'8px 单位、4/8/16 列与 32px 列距',checked:'2026-11-07',version:'页面更新 2026-09-25'},
  {id:'govuk-layout',name:'GOV.UK 布局',url:'https://design-system.service.gov.uk/styles/layout/',use:'1020px 最大页宽、2:1 主辅布局、按可用宽度重排',checked:'2026-11-07',version:'在线指南 2026-11-07'},
  {id:'uswds-grid',name:'USWDS 布局网格',url:'https://designsystem.digital.gov/utilities/layout-grid/',use:'十二列、跨列与响应式组织',checked:'2026-11-07',version:'3.14.0 在线指南'},
  {id:'css-grid',name:'CSS Grid 规范',url:'https://www.w3.org/TR/css-grid/',use:'共同列轨、跨列与正常文档顺序',checked:'2026-11-07',version:'CSS Grid Layout Level 1'},
  {id:'subgrid',name:'CSS Subgrid',url:'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid',use:'子网格继承父级轨道；显式列轨作为回退',checked:'2026-11-07',version:'在线指南'},
  {id:'grid-access',name:'网格与阅读顺序',url:'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Accessibility',use:'DOM、阅读与键盘顺序一致',checked:'2026-11-07',version:'在线指南'},
  {id:'text-spacing',name:'WCAG 2.2 文字间距',url:'https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html',use:'支持用户覆写文字间距；不将测试值强制为默认值',checked:'2026-11-07',version:'1.4.12 AA'},
  {id:'reading-measure',name:'WCAG 2.2 阅读呈现',url:'https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html',use:'AAA 阅读参考：可调至中文每行不超过 40 字、西文不超过 80 字符；本项目提供对应行长选项',checked:'2026-11-07',version:'1.4.8 AAA'},
  {id:'uswds-type',name:'USWDS 正文排版',url:'https://designsystem.digital.gov/components/typography/',use:'正文行长、字阶与无单位行高；西文行长参考不直接套用于中文',checked:'2026-11-07',version:'在线指南'},
  {id:'carbon-spacing',name:'Carbon 间距',url:'https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview',use:'通过组内、组间与章节间距表达内容关系',checked:'2026-11-07',version:'在线指南'},
];
const numberOption=(value:string|undefined,fallback:number,allowed:number[])=>allowed.includes(Number(value))?Number(value):fallback;
export function resolveGrid(selection:GridSelection={},containerWidth=1200) {
  const f={...gridDefaults,...selection};
  const profile=gridProfiles.find(p=>p.id===f.gridSystem)??gridProfiles[0];
  const maxWidth=({narrow:640,standard:960,wide:1280} as Record<string,number>)[f.contentWidth??'auto']??profile.maxWidth;
  const available=Math.max(0,Number.isFinite(containerWidth)?containerWidth:1200);
  // Breakpoints describe available container space, independently of input or device labels.
  const width=Math.min(available,maxWidth);
  const columns=[...profile.steps].reverse().find(step=>width>=step.min)!.columns;
  const gutter=numberOption(f.gridGutter,profile.gutter,[16,24,30,32]);
  const margin=numberOption(f.pageMargin,profile.margin,[16,24,30,40]);
  const rhythm=f.verticalRhythm==='free'?0:numberOption(f.verticalRhythm,profile.rhythm,[4,8]);
  const inset=Math.min(margin,width*.1);
  const innerWidth=Math.max(0,width-2*inset);
  const gap=Math.min(gutter,columns>1?innerWidth/(columns*2-1):gutter);
  const columnWidth=Math.max(0,(innerWidth-gap*(columns-1))/columns);
  const ratio=({ 'two-one':2, 'three-two':1.5, golden:(1+Math.sqrt(5))/2 } as Record<string,number>)[f.columnRatio]??2;
  const split=width>=720;
  const main=split?Math.max(1,Math.min(columns-1,Math.round(columns*ratio/(1+ratio)))):columns;
  const cards=columns>=16?4:columns>=12?3:columns===8?2:columns===6?3:1;
  const nav=split?Math.max(1,Math.round(columns/4)):columns;
  return {id:profile.id,label:profile.label,adopted:profile.adopted,sources:[...profile.sources],steps:profile.steps,
    maxWidth,width,innerWidth,columns,gutter:gap,requestedGutter:gutter,margin:inset,requestedMargin:margin,
    rhythm,columnWidth,main,aside:split?columns-main:columns,cardSpan:columns/cards,nav,content:split?columns-nav:columns,split,
    mediaRatio:mediaRatios.some(item=>item.id===f.mediaRatio)?f.mediaRatio:'auto',ratio:f.columnRatio,requestedRatio:ratio};
}
export function gridVariables(selection:GridSelection={},width=1200):Record<string,string>{
  const g=resolveGrid(selection,width);
  return {'--f-media-ratio':g.mediaRatio==='auto'?'3 / 2':g.mediaRatio,'--g-columns':String(g.columns),'--g-gutter':g.gutter+'px','--g-margin':g.margin+'px',
    '--g-width':g.maxWidth+'px','--g-main':String(g.main),'--g-aside':String(g.aside),
    '--g-card':String(g.cardSpan),'--g-nav':String(g.nav),'--g-content':String(g.content),'--g-rhythm':g.rhythm+'px'};
}
export function snapSpacing(value:number,selection:GridSelection={}){
  const rhythm=resolveGrid(selection).rhythm;
  return rhythm?Math.max(rhythm,Math.round(value/rhythm)*rhythm):value;
}
export function gridSpecification(selection:GridSelection={}){
  const g=resolveGrid(selection),profile=gridProfiles.find(p=>p.id===g.id)!;
  const current=Object.fromEntries(Object.entries({...gridDefaults,contentWidth:'auto'}).map(([key,value])=>[key,selection[key as keyof GridSelection]??value]));
  return {schema:'frontend-grid/v1',selection:current,profile,
    rules:['标题、正文、字段与操作共用内容起点。','容器决定列数；设备、方向和输入方式独立。','同一网格共享列距，跨列布局复用共同轨道。','主次比例吸附到整数列，窄栏按文档顺序堆叠。','垂直节奏约束区块间距，文字行高按阅读需要设置。','图片宽度对齐列轨，高度按所选比例确定；文字区域保持自然高度。','在扣除页边距和列距后等分版心，避免将列距叠加到既有等分列宽。','DOM 顺序符合阅读和键盘顺序。','字号放大与用户文字间距覆写后保留内容及操作。'],
    resolved:g,references:gridReferences.filter(r=>[...g.sources,'ibm-graphic-grid','meaningful-sequence','descriptive-headings','subgrid','grid-access','text-spacing','reading-measure','uswds-type','carbon-spacing'].includes(r.id))};
}
export function gridDocument(selection:GridSelection={}){
  const spec=gridSpecification(selection),g=spec.resolved;
  return ['# 网格规范','',g.label,'',spec.profile.adopted,'',
    '- 页宽上限：'+g.maxWidth+'px；页边距：'+g.requestedMargin+'px；列距：'+g.requestedGutter+'px。',
    '- 容器断点：'+g.steps.map(s=>s.min+'px 起 '+s.columns+' 列').join('；')+'。',
    '- 主次比例：'+({'two-one':'2:1','three-two':'3:2',golden:'黄金比'}[g.ratio]??'2:1')+'，按整数列取近似值；不足 720px 时顺序堆叠。',
    '- 图片比例：'+(g.mediaRatio==='auto'?'随内容':g.mediaRatio.replace('/', ':'))+'；约束媒体容器，正文与表单保持自然高度。',
    '- 区块节奏：'+(g.rhythm?g.rhythm+'px':'自由间距')+'。','',...spec.rules.map(rule=>'- '+rule),'',
    '## 来源','',...spec.references.map(r=>'- '+r.name+'：'+r.url+'（'+r.version+'，核对 '+r.checked+'）'),'',
    '## 使用','',
    '`grid.css` 提供 `.prescription-grid-host` 容器与 `.prescription-grid` 轨道。子元素使用 `grid-column: span n`；跨层对齐可采用 subgrid。具体组件布局由任务决定。',
    'WCAG 1.4.12 验证用户覆写行高 1.5、段后 2em、字距 .12em、词距 .16em 后的内容与功能。测试值用于覆写检查。',''].join('\n');
}
/** Standalone CSS uses container queries, matching the runtime geometry. */
export function gridCss(selection:GridSelection={}){
  const g=resolveGrid(selection),points=[...new Set([0,720,...g.steps.map(s=>s.min)])].sort((a,b)=>a-b);
  const declarations=(width:number)=>Object.entries(gridVariables(selection,width)).map(([key,value])=>key+':'+value+';').join('');
  return '/* 参数来源与适配范围见 grid.sources.json / GRID.md。 */\n.prescription-grid-host{container:prescription-grid / inline-size;}\n'+
    '.prescription-grid{'+declarations(320)+'display:grid;grid-template-columns:repeat(var(--g-columns),minmax(0,1fr));column-gap:var(--g-gutter);max-inline-size:var(--g-width);margin-inline:auto;padding-inline:var(--g-margin);box-sizing:border-box;}\n'+
    points.filter(p=>p>0).map(point=>'@container prescription-grid (min-width:'+point+'px){.prescription-grid{'+declarations(point)+'}}').join('\n')+'\n';
}
