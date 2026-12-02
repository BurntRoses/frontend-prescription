import { familyLabels, groups, inferFamily, type AtlasItem } from './atlas-model';
import { componentLabel, componentOptions, designsFor } from './component-designs';
import { designName } from './design-names';
import { componentRole } from './component-role';
import { resourceEntries, styleEntries } from './registry';
import { presetOriginFor } from './preset-origins';
import { artDirectionFor, type ArtDirectionId } from './art-directions';
import { templateSourceFiles } from './source-template-files';
import { frameworkMeta } from './resource-plan-state';
import { composeRoute, resourceRoute, type StudioRoute } from './studio';
import { visualPresets } from './visual-presets';
import { websitePresets } from './website-presets';
import archived from './resource-source-manifest.json';
import implementations from './framework-runtime-adoptions.json';
import curated from './curated-resources.json';
import foundations from './vendor/foundation-sources.json';
import guides from '../vendor/design-guides/sources.json';
import chartSources from '../vendor/charts/provenance.json';
import tableSources from '../vendor/tables/provenance.json';
import originalIndex from './component-index.json';
import sourceAudit from './source-audit.json';
import packages from './package-metadata.json';
import iconSources from '../vendor/icons/provenance.json';
import paperSources from '../vendor/optical/paper/provenance.json';
import spatialSources from '../vendor/spatial/provenance.json';
import optics from '../vendor/optics/sohum/provenance.json';
import artSources from '../vendor/art-directions/sources.json';
import sharedControls from '../vendor/templates/shadcn-shared/provenance.json';
import { effectDirectory } from './visual-effects-directory';
import { effectPreview } from './effect-preview';
import { foundationReferences, spacingSystems, type SpacingSystemId } from './foundations';
import { copyReferences } from './copy-library';

export const sourcePurposes = [
  {id:'structure', label:'布局与排版'}, {id:'input', label:'表单与选择'},
  {id:'action', label:'按钮与导航'}, {id:'feedback', label:'浮层与反馈'},
  {id:'data', label:'数据与编辑'}, {id:'icons', label:'图标'},
  {id:'effects', label:'材质与动效'}, {id:'websites', label:'网站页面'},
  {id:'system', label:'状态与交付'},
] as const;
export type SourcePurpose = typeof sourcePurposes[number]['id'];
export type SourceFilter = 'all' | 'in-workbench' | 'reference' | SourcePurpose;
export type SourcePreview =
  | {kind:'website'; id:string; variant:string}
  | {kind:'behavior'; id:'anchored-panel'|'media-sequence'}
  | {kind:'template'; id:string; focus?:'task-search'|'task-filter'|'dashboard-table'|'dashboard-drag'|'dashboard-drawer'|'dashboard-chart'}
  | {kind:'art'; id:ArtDirectionId};
export type SourceOption = {
  id: string; label: string; detail: string; purpose: SourcePurpose; alsoFor?: SourcePurpose[]; keywords?: string;
  target: {kind:'component'; id:string; library?:string} | {kind:'route'; route:StudioRoute}
    | {kind:'spacing'; id:SpacingSystemId} | SourcePreview;
};
export type SourceFile = { label:string; url:string; local?:string; name?:string; purpose?:SourcePurpose; keywords?:string };
export type DirectorySource = {
  id:string; name:string; description:string; repository:string; website?:string;
  license:string; licenses:SourceFile[]; revisions:SourceFile[]; files:SourceFile[];
  guides:SourceFile[]; status:string; purposes:SourcePurpose[]; keywords:string[]; options:SourceOption[]; frameworks:string[];
};

const purposeLabel = new Map(sourcePurposes.map(purpose => [purpose.id, purpose.label]));
const frameworkPurpose:Record<string,SourcePurpose> = {structure:'structure',input:'input',action:'action',feedback:'feedback',collection:'data',content:'structure',effect:'effects',system:'system'};
const categoryPurpose:Record<string,SourcePurpose> = {'组件系统':'action','交互底座':'feedback','模板与内容':'websites','视觉构件':'effects','图标':'icons','动画':'effects','空间与视觉':'effects','数据与编辑':'data','设计规范':'structure','工程':'system'};
const componentPurpose:Record<string,SourcePurpose> = {action:'action',input:'input',overlay:'feedback',data:'data',display:'structure',art:'effects',system:'system'};
const archivedPurposes:Record<string,SourcePurpose[]> = {starlight:['websites','action'], 'astro-paper':['websites','structure'],'medusa-starter':['websites','input'],tremor:['data'],kibo:['input'],kokonut:['action','input'],flowbite:['action','input'],daisyui:['action','input'],'origin-ui':['input']};
const tokenInfo = {
  'open-props':{id:'open-props',name:'Open Props',description:'按钮与浮层过渡采用 Open Props 缓动，尺寸刻度可查阅源码。',uses:[['过渡节奏','试用按钮与界面的缓动节奏','effects','interaction','rhythm']]},
  '@carbon/layout':{id:'carbon',name:'Carbon',description:'用 Carbon 间距刻度区分组内、组间和章节留白，查阅数据表的排序模型。',uses:[]},
  '@radix-ui/themes':{id:'radix-themes',name:'Radix Themes',description:'选用原库表单与按钮，查阅文字、间距和圆角的具体取值。',uses:[['文字层级','字号与行高','structure','visual','typography'],['按钮形状','圆角刻度','action','components','shape']]},
} as const;
const familyPurpose = new Map<string,SourcePurpose>();
for (const group of groups) for (const family of group.families) familyPurpose.set(family,componentPurpose[group.id]);
const ruleLink = (step:string, rule:string) => composeRoute('language', step, rule);
const shortVersion = (value:string) => /^[a-f\d]{32,}$/i.test(value) ? value.slice(0,9) : value;

const interactionDetails:Partial<Record<AtlasItem['family'],string>> = {
  accordion:'展开或收起一段内容', checkbox:'勾选或取消一项', radio:'在同一组里切换选择', switch:'切换开和关',
  input:'输入和编辑文本', number:'输入数值，或用步进按钮微调', otp:'按顺序填写分格验证码', password:'输入密码，切换字符可见性',
  select:'打开选项列表并选择一项', combobox:'输入关键词缩小选项范围', tags:'添加和移除标签',
  slider:'拖动滑块调整数值', tabs:'切换页签查看对应内容', dialog:'打开和关闭对话框', drawer:'打开侧边面板查看详情',
  menu:'展开操作列表，选择一项', popover:'在触发位置查看附加内容', tooltip:'聚焦或悬停时查看提示',
  rating:'选择评分', pagination:'切换页码', date:'查看日期或时间的选中位置', upload:'选择文件，查看文件状态',
  color:'查看或调整当前颜色', table:'查看列标题、行数据与选中状态', tree:'展开分组查看下级项目',
  progress:'查看进度或等待状态', skeleton:'查看内容载入时预留的位置', alert:'查看结果信息与操作提示',
  toast:'操作后查看短时提示', navigation:'查看当前位置与其他入口', stepper:'查看已完成和当前步骤',
  avatar:'查看人员和头像的排列', badge:'查看文字旁的状态标记', card:'查看标题、正文和操作的排布',
  editor:'编辑文字并查看排版', code:'编辑代码并查看语法着色', nodes:'移动节点，连接前后步骤',
};
const iconDetails:Record<string,string> = {
  phosphor:'切换字重与填充，查看选中态',lucide:'调整线宽与尺寸，比较选中颜色',
  tabler:'调整笔画粗细，比较线形与填充',remix:'比较同一图标的线形和填充',
};
const componentNames:Record<string,string> = {
  '单行文本':'单行文本框','多行文本':'多行文本框','手风琴':'折叠面板','下拉单选':'下拉选择',
  '互斥切换':'单选按钮组','滑入填充':'悬停填充按钮',
};
const componentActions:Record<string,string> = {
  'IconButton':'点书签图标加入或移出收藏','ActionIcon':'点加号收藏，再点一次取消',
  'CloseButton':'移除一项后可恢复','CopyButton':'复制组件名，按钮显示“已复制”','Copy Button':'将组件名称复制到剪贴板',
  'Button Group':'点选组内一项，选中项显示实色','Toggle Button':'三个选项中仅保留一个选中项',
  'FloatButton':'点编辑切换到完成状态','Floating Action Button':'点加号，图标切换为勾选',
  'Ripple Button':'点按钮，从点击位置向外扩散涟漪','Shimmer Button':'观察沿按钮边缘移动的高光',
  'Interactive Hover Button':'指针移入时底色铺开，文字和箭头滑入',
  'JsonInput':'编辑设计令牌，离开文本框时校验格式','Mentions':'在输入框中提及协作成员',
  'Fieldset':'在集合分组中填写名称','ThemeIcon':'查看图标与底色的组合',
  'Dropdown':'打开集合操作，复制名称、重命名或归档','Transfer':'在两列之间移动选中项',
  'Descriptions':'查看项目属性和值','Statistic':'并排查看组件数与完成率','Popconfirm':'先查看确认提示，再执行操作',
  'Backdrop':'打开遮罩，点击后关闭','App Bar':'在顶部操作栏保存项目','Speed Dial':'展开悬浮菜单，查看复制、收藏和导出',
  'QRCode':'扫描二维码打开组件文档','Splitter':'拖动分隔条调整两栏宽度','ScrollArea':'滚动内容并保持外框尺寸',
  'System':'切换整套主题，比较颜色、文字与控件','ColorSwatch':'比较并排排列的色块',
};
const shadcnActions:Record<string,string> = {
  Input:'编辑项目名称，切换状态可查看字段报错', Textarea:'在项目名称栏中换行编辑文字',
  Checkbox:'勾选或取消“同步项目更新”',Select:'打开项目分类，选定后回填到按钮',
  'Radio Group':'在“概览”“动态”“设置”中单选',Switch:'打开或关闭自动保存',
  Slider:'拖动滑块调整间距',Tabs:'切换页签，查看对应资源清单',
  Accordion:'展开分类查看项目说明，再次点击收起',Progress:'开始整理资源，查看完成百分比',
};
const basicControlOrder: Record<string,number> = {Button:0,Input:1,TextInput:1,TextField:1,'Text Field':1,Checkbox:2,Select:3};
const controlPurposes:Record<string,SourcePurpose> = {
  Fieldset:'input', ThemeIcon:'icons', Dropdown:'feedback', Transfer:'input', Descriptions:'data', Statistic:'data',
  Popconfirm:'feedback', Backdrop:'feedback', 'App Bar':'action', 'Speed Dial':'action', ScrollArea:'structure', QRCode:'data',
};
function componentSummary(item:AtlasItem){
  const role=componentRole(item),design=designName(item),settings=componentOptions(item);
  const label=item.family==='icons'||item.family==='table'?design:componentNames[role]??role;
  const variants=settings.variants?settings.variantOptions.map(option=>option.label):[];
  let detail=componentActions[item.name]??interactionDetails[item.family];
  if(item.family==='icons')detail=iconDetails[item.source];
  if(item.name==='Button')detail=['radix-themes','daisyui'].includes(item.source)?'点“加入集合”，按钮显示“已加入”':'点“创建项目”，按钮显示“已创建”';
  if(item.source==='shadcn')detail=shadcnActions[item.name]??detail;
  if(item.family==='chart')detail=design+'，指向图形查看数值';
  if(!detail)detail=variants.length?'切换'+variants.slice(0,3).join('、')+'外观':'查看'+label+'的排布与内容';
  return {label,detail,keywords:[item.name,role,design,componentLabel(item.family),...variants].join(' ')};
}

function sourceDirectory() {
  const records=new Map<string,DirectorySource>();
  const source = (id:string,name:string,description:string,repository:string,license:string):DirectorySource => {
    let record=records.get(id);
    if (!record) {
      record={id,name,description,repository,license,status:'设计参考',guides:[],licenses:[],revisions:[],files:[],purposes:[],keywords:[],options:[],frameworks:[]};
      records.set(id,record);
    }
    return record;
  };
  const includePurpose=(record:DirectorySource,purpose:SourcePurpose)=>{if (!record.purposes.includes(purpose)) record.purposes.push(purpose);};
  const option=(record:DirectorySource,item:SourceOption)=>{
    if (record.options.some(existing=>existing.id===item.id)) return;
    record.options.push(item);
    includePurpose(record,item.purpose);
    for(const purpose of item.alsoFor??[])includePurpose(record,purpose);
  };
  const link=(list:SourceFile[],label:string,url:string,local?:string) => {
    const existing=list.find(file => file.url===url && (!file.local || !local || file.local===local));
    if (existing) { if (local) existing.local=local; }
    else list.push({label,url,local});
  };
  const snapshot=(record:DirectorySource,repository:string,rev:string)=>link(record.revisions,'源码 '+shortVersion(rev),repository+'/tree/'+rev);
  for (const entry of resourceEntries) {
    const record=source(entry.id,entry.name,entry.role,entry.repository??entry.url,entry.license);
    if (entry.url!==record.repository) record.website=entry.url;
  }
  for (const entry of archived) {
    const record=source(entry.id,entry.name,entry.adoption,entry.repository,entry.license);
    record.description=entry.adoption; record.status='源码收录';
    record.frameworks=entry.frameworks;
    for (const framework of frameworkMeta.filter(item=>entry.frameworks.includes(item.id))) {
      record.keywords.push(framework.label);
      includePurpose(record,frameworkPurpose[framework.group]);
    }
    snapshot(record,entry.repository,entry.commit);
    for (const file of entry.files) link(file.originalPath===entry.licenseFile?record.licenses:record.files,file.originalPath,file.url,file.localPath);
  }
  for (const entry of curated) {
    const record=source(entry.id,entry.name,entry.capabilities.join('、'),entry.repository,entry.license);
    record.status=entry.archived?'已归档源码':'源码收录';
    record.description=entry.capabilities.slice(0,3).join('、');
    record.keywords.push(...entry.capabilities);
    for (const purpose of archivedPurposes[entry.id]??[]) includePurpose(record,purpose);
    link(record.licenses,'许可证',entry.licenseUrl,entry.licensePath);
    link(record.revisions,(entry.version?'v'+entry.version+' · ':'')+shortVersion(entry.commit),entry.repository+'/tree/'+entry.commit);
    for (const file of entry.files) link(record.files,file.originalPath,file.url,file.path);
  }
  for (const entry of guides) {
    const record=records.get(entry.id)!;
    record.status='规则参考';
    record.description=entry.id==='anti-slop'?'检查重复文案、操作状态与动效。':'检查中文行长、文字层级和页面布局。';
    snapshot(record,entry.repository,entry.commit);
    const copy=entry.id==='anti-slop';
    option(record,{id:'rule',label:copy?'操作与状态文案':'文字层级',detail:'工作台规范',purpose:copy?'feedback':'structure',target:{kind:'route',route:copy?ruleLink('voice','voice'):ruleLink('visual','typography')}});
    for (const file of entry.files.filter(path=>!path.startsWith('assets/'))) link(file==='LICENSE'?record.licenses:record.files,file,entry.repository+'/blob/'+entry.commit+'/'+file,'src/vendor/design-guides/'+entry.id+'/'+file);
  }
  for (const entry of websitePresets) {
    const record=records.get(entry.id)!;
    record.status='完整网站'; record.description=entry.capabilities.slice(0,4).join('、');
    record.website=entry.website;
    const licensePath=entry.id==='astrowind'?'LICENSE.md':'LICENSE';
    link(record.licenses,licensePath,entry.repository+'/blob/'+entry.commit+'/'+licensePath,'src/vendor/site-presets/'+entry.id+'/LICENSE');
    record.keywords.push(...entry.capabilities);
    snapshot(record,entry.repository,entry.commit);
    for (const page of entry.variants) {
      option(record,{id:'site-'+page.id,label:page.name,detail:entry.project+' 原项目页面',purpose:'websites',target:{kind:'website',id:entry.id,variant:page.id}});
      const path=(entry.originalPath==='.'?'':entry.originalPath+'/')+page.source;
      link(record.files,path,entry.repository+'/blob/'+entry.commit+'/'+path,'website:'+entry.id+':'+page.source);
    }
  }
  for (const entry of [...chartSources.sources,...tableSources.sources]) {
    const record=records.get(entry.id);
    if(!record)continue;
    snapshot(record,entry.repository,entry.ref);
    for(const file of entry.files)if('originalPath' in file && file.originalPath && 'url' in file && file.url)link(/license/i.test(file.originalPath)?record.licenses:record.files,file.originalPath,file.url,'localPath' in file?file.localPath:undefined);
  }
  for (const entry of foundations) {
    const info=tokenInfo[entry.name as keyof typeof tokenInfo];
    if(!info)continue;
    const repository=entry.repository.url.replace(/^git\+/,'').replace(/\.git$/,'');
    const record=source(info.id,info.name,info.description,repository,entry.license);
    const packageUrl='https://cdn.jsdelivr.net/npm/'+entry.name+'@'+entry.version+'/';
    record.description=info.description; record.status='规范已采用';
    link(record.revisions,entry.name+' '+entry.version,packageUrl);
    const packageDirectory=entry.name.replace(/^@/,'').replace('/','-');
    for (const file of entry.adoptedFiles) link(/^LICENSE/i.test(file)?record.licenses:record.files,file,packageUrl+file,'src/vendor/foundations/'+packageDirectory+'/'+file);
    for (const [label,detail,purpose,step,rule] of info.uses) option(record,{id:'rule-'+rule,label,detail,purpose,target:{kind:'route',route:ruleLink(step,rule)}});
  }
  for (const entry of implementations) {
    const record=records.get(entry.id)!;
    record.status='交互已接入';
    record.description=entry.id==='floating-ui'?'浮层跟随触发位置，管理焦点、关闭操作和键盘导航。':'拖动或用键盘切换轮播内容，保持当前项目的位置。';
    const versionUrl=entry.commit?entry.repository+'/tree/'+entry.commit:'https://www.npmjs.com/package/'+entry.package+'/v/'+entry.version;
    link(record.revisions,entry.package+' '+entry.version,versionUrl);
    for (const file of entry.files??[]) link(/^LICENSE/i.test(file.originalPath)?record.licenses:record.files,file.originalPath,file.url,file.localPath);
    const anchored=entry.id==='floating-ui';
    option(record,{id:'runtime',label:anchored?'定位浮层':'拖动与键盘切换',detail:anchored?'打开菜单、选择排序并返回触发按钮':'拖动内容，或按方向键逐项切换',purpose:anchored?'feedback':'action',target:{kind:'behavior',id:anchored?'anchored-panel':'media-sequence'}});
  }
  const renderedEffects=new Set(visualPresets.map(entry=>entry.componentId));
  for (const record of records.values()) {
    const designs=designsFor(undefined,record.id).sort((a,b)=>(basicControlOrder[a.name]??4)-(basicControlOrder[b.name]??4));
    for (const item of designs) {
      if (renderedEffects.has(item.id)) continue;
      const icon=item.family==='icons';
      const purpose=icon?'icons':controlPurposes[item.name]??familyPurpose.get(item.family);
      if (!purpose) continue;
      option(record,{id:item.id,...componentSummary(item),purpose,target:icon?{kind:'route',route:resourceRoute('icons',record.id)}:{kind:'component',id:item.id}});
    }
    if(designs.length)record.status=record.id==='radix-themes'?'组件与规范':'可预览';
  }
  for (const effect of visualPresets) {
    const record=records.get(effect.source.id)!;
    record.status='可预览';
    option(record,{id:effect.id,label:effect.name,detail:effect.detail,keywords:[effect.use,effect.groupLabel,effect.source.originalName,effect.source.kind==='upstream-preset'?'原版预设':'适配实现'].join(' '),purpose:'effects',target:{kind:'route',route:resourceRoute('visuals',effect.id)}});
    if(effect.source.version){
      const revision=effect.source.version;
      const isCommit=/^[a-f\d]{32,}$/i.test(revision);
      if(isCommit)snapshot(record,effect.source.repository,revision);
      else if(record.id==='paper-shaders'||record.id==='motion')link(record.revisions,'版本 '+revision,'https://www.npmjs.com/package/'+(record.id==='paper-shaders'?'@paper-design/shaders-react':'motion')+'/v/'+revision);
    }
  }
  // These shadcn controls import the named Radix primitives. Open the actual control, not the collection landing page.
  const radix=records.get('radix')!;
  radix.status='工作台已接入';
  radix.description='下拉选择、单选、页签和折叠面板使用 Radix 管理键盘操作和焦点。';
  const radixUses = [
    ['select','键盘选择分类','展开后用方向键选择，回车确认','input'],
    ['radio-group','单选组','用方向键更改同一组中的选项','input'],
    ['tabs','键盘切换页签','移动焦点并切换相应面板','action'],
    ['accordion','展开与收起','在标题上按回车或空格展开内容','feedback'],
  ] as const;
  for(const [control,label,detail,purpose] of radixUses){
    const component='shadcn/'+control;
    option(radix,{id:component,label,detail,purpose,target:{kind:'component',id:component,library:'shadcn'}});
  }
  const reactAria=records.get('react-aria')!;
  reactAria.status='工作台已接入';
  reactAria.description='渐变背景的调色面板使用 React Aria，可拖动色相和透明度，也可直接填写色值。';
  option(reactAria,{id:'shader-colors',label:'渐变背景调色',detail:'在参数中点选颜色，调整色相、透明度或色值',purpose:'input',alsoFor:['effects'],target:{kind:'route',route:resourceRoute('visuals','mesh-gradient-default')}});
  const zip=records.get('fflate')!;
  zip.status='工作台已接入';
  zip.description='将处方、源码和引用文件打包成 ZIP。';
  option(zip,{id:'local-fflate',label:'打开处方导出',detail:'下载项目文件',purpose:'system',target:{kind:'route',route:{mode:'review',section:'',tab:'export'}}});
  // The source vault holds originals only. Runtime choices continue to come from their live catalogues.
  const versions=new Map(sourceAudit.map(entry=>[entry.id,entry.treeCommit]));
  const registryIds=new Set<string>();
  for (const item of originalIndex) {
    if (!item.localSource || !item.localSource.startsWith('source-vault/') || !item.sourcePath) continue;
    const record=records.get(item.source);
    if (!record) continue;
    registryIds.add(record.id);
    const revision=versions.get(record.id);
    const family=inferFamily(item.name,record.id);
    const purpose=familyPurpose.get(family)??'system';
    includePurpose(record,purpose);
    const url=revision?`${record.repository}/blob/${revision}/${item.sourcePath}`:item.url;
    record.files.push({label:item.sourcePath,name:item.name,url,local:'vault:'+item.id,purpose,keywords:familyLabels[family]});
  }
  for(const id of registryIds){
    const record=records.get(id)!;
    const version=versions.get(id);
    if(version)snapshot(record,record.repository,version);
    link(record.licenses,'组件原稿许可证',record.repository,'vault-license:'+id);
  }
  for(const entry of iconSources.sources){
    const record=records.get(entry.id)!;
    record.license=entry.license;
    const packageUrl=`https://www.npmjs.com/package/${entry.package}/v/${entry.version}`;
    link(record.revisions,entry.package+' '+entry.version,packageUrl);
    for(const file of entry.licenses) link(record.licenses,entry.license,'url' in file ? file.url : packageUrl,'src/vendor/icons/'+file.path);
  }
  for(const file of paperSources.files){
    const record=records.get('paper-shaders')!;
    const path=file.path.slice(file.path.indexOf('/')+1);
    const license=path==='LICENSE'||path==='NOTICE';
    link(license?record.licenses:record.files,file.path,`https://cdn.jsdelivr.net/npm/${file.package}@${file.version}/${path}`,'src/vendor/optical/paper/'+file.path);
  }
  const drei=records.get('drei')!;
  snapshot(drei,spatialSources.repository,spatialSources.commit);
  for(const file of spatialSources.sources)link(drei.files,file.upstreamPath,`${spatialSources.repository}/blob/${spatialSources.commit}/${file.upstreamPath}`,file.archive);
  const glass=records.get('rdev-glass')!;
  glass.repository=optics.repository;
  snapshot(glass,optics.repository,optics.commit);
  for(const file of optics.originals)link(file.path==='LICENSE'?glass.licenses:glass.files,file.path,`${optics.repository}/blob/${optics.commit}/${file.path}`,file.archivePath);
  for(const entry of artSources){
    const record=source(entry.id,entry.name,entry.adopted,entry.repository,entry.license);
    includePurpose(record,entry.id==='neobrutalism'?'action':'structure');
    for(const file of entry.files){
      const path=file.replace(/\.source$/,'');
      link(file==='LICENSE'?record.licenses:record.files,path,`${entry.repository}/blob/${entry.commit}/${path}`,'src/vendor/art-directions/'+entry.name+'/'+file);
    }
    snapshot(record,entry.repository,entry.commit);
  }
  const shadcn=records.get('shadcn')!;
  for(const file of sharedControls.files)link(shadcn.files,file.originalPath,`${sharedControls.repository}/blob/${sharedControls.commit}/${file.originalPath}`,file.archivePath);
  snapshot(shadcn,sharedControls.repository,sharedControls.commit);
  const packagesBySource:Record<string,string>={radix:'@radix-ui/react-select','react-aria':'react-aria-components',motion:'motion',fflate:'fflate',mantine:'@mantine/core',antd:'antd',mui:'@mui/material',baseui:'@base-ui/react',headlessui:'@headlessui/react',ark:'@ark-ui/react',tanstack:'@tanstack/react-table',codemirror:'@codemirror/view',tiptap:'@tiptap/react',xyflow:'@xyflow/react',r3f:'@react-three/fiber',drei:'@react-three/drei',three:'three',gsap:'gsap',recharts:'recharts',visx:'@visx/shape',lenis:'lenis',ogl:'ogl',cobe:'cobe'};
  for(const [id,name] of Object.entries(packagesBySource)){
    const record=records.get(id),pkg=packages.find(entry=>entry.name===name);
    if(!record||!pkg)continue;
    const url=`https://www.npmjs.com/package/${name}/v/${pkg.version}`;
    link(record.revisions,name+' '+pkg.version,url);
    if(!record.licenses.length){
      if(id==='gsap')link(record.licenses,pkg.license,'https://gsap.com/standard-license');
      else if(id==='ogl')link(record.licenses,pkg.license,'https://github.com/oframe/ogl/blob/master/LICENSE');
      else if(id==='r3f')link(record.licenses,pkg.license+' · 软件包声明',`https://cdn.jsdelivr.net/npm/${name}@${pkg.version}/package.json`);
      else link(record.licenses,pkg.license,url,'package:'+name);
    }
  }
  const guideNames:Record<string,string[]>={
    carbon:['Carbon 间距与网格','Carbon 2x Grid','IBM 图形网格'],
    'spectrum-data':['Adobe Spectrum 间距总览','Adobe Spectrum 布局间距'],
    govuk:['GOV.UK 间距','GOV.UK 布局'], 'radix-themes':['Radix Themes 文字层级'],
    radix:['Radix 单选组件'], 'open-props':['Open Props'],
  };
  for(const [id,names] of Object.entries(guideNames)){
    const record=records.get(id)!;
    for(const entry of foundationReferences.filter(ref=>names.includes(ref.name)))link(record.guides,entry.name,entry.url);
  }
  for(const system of spacingSystems){
    const id=system.id==='spectrum'?'spectrum-data':system.id==='govuk'?'govuk':'carbon';
    const record=records.get(id)!;
    const [inside,group,section]=system.levels.balanced;
    const scale=inside+' / '+group+' / '+section+' px';
    const detail=system.id==='editorial'?'本地编排，沿用 Carbon 尺度':system.id==='govuk'?'宽栏间距，窄栏自动缩小':'组内、组间、章节';
    option(record,{id:'spacing-'+system.id,label:system.id==='editorial'?'编辑页大段留白':system.name,detail:'试用'+(system.id==='govuk'?'宽栏':'标准密度')+' '+scale+' · '+detail,purpose:'structure',target:{kind:'spacing',id:system.id}});
    record.status='规范已采用';
  }
  const fluent=records.get('fluent')!;
  fluent.status='规则参考';
  fluent.description='用主动语态写清操作和结果，查阅 Fluent 对话框的状态管理。';
  for(const guide of copyReferences.filter(entry=>entry.name.includes('Fluent'))){
    link(fluent.guides,guide.name,guide.url);
    option(fluent,{id:'content-design',label:'操作与状态文案',detail:'用短句写清谁在做什么，以及操作结果',purpose:'feedback',target:{kind:'route',route:ruleLink('voice','voice')}});
  }
  const owners={spatial:['drei','r3f','three'],lightField:['paper-shaders'],reveal:['motion'],grain:[]} as const;
  const implementation:Record<string,string>={drei:'材质与灯光',r3f:'画布与场景',three:'三维渲染','paper-shaders':'光色着色器',motion:'入场过渡'};
  for(const effect of effectDirectory){
    if(effect.kind!=='standard')continue;
    for(const id of owners[effect.family]){
      const record=records.get(id)!;
      record.status='可预览';
      option(record,{id:effect.id,label:effect.name,detail:effectPreview[effect.family].variants[effect.variant]+' · '+implementation[id],purpose:'effects',target:{kind:'route',route:resourceRoute('visuals',effect.id)}});
    }
  }
  const projectIds:Record<string,string> = {'shadcn/ui':'shadcn','Mantine UI':'mantine','Material UI':'mui'};
  for(const style of styleEntries){
    const origin=presetOriginFor(style.id);
    const owner=origin&&records.get(projectIds[origin.project]);
    if(!origin||!owner)continue;
    option(owner,{id:'template-'+style.id,label:style.name,detail:origin.adopted.slice(0,3).join('、'),purpose:'websites',target:{kind:'template',id:style.id}});
  }
  for(const entry of templateSourceFiles){
    const record=records.get(entry.owner)!;
    if(entry.kind==='revision')link(record.revisions,entry.label,entry.url);
    else if(entry.kind==='license')link(record.licenses,entry.label,entry.url,entry.local);
    else if(!record.files.some(file=>file.url===entry.url)){
      link(record.files,entry.label,entry.url,entry.local);
    }
  }
  const task='upstream-tasks', dashboard='upstream-dashboard';
  const templateUses = [
    ['tanstack',task,'task-search','任务表的筛选与分页','输入任务名，再排序或翻页','data'],
    ['tanstack',dashboard,'dashboard-table','文档表格','搜索、排序和选择记录','data'],
    ['cmdk',task,'task-filter','多选筛选','按状态或优先级查找任务','input'],
    ['dnd-kit',dashboard,'dashboard-drag','拖动表格行','拖动行首手柄，或按空格和方向键调整顺序','data'],
    ['vaul',dashboard,'dashboard-drawer','记录编辑抽屉','点击文档标题，打开和关闭编辑面板','feedback'],
    ['recharts',dashboard,'dashboard-chart','趋势图表','切换日期范围，查看各时段数值','data'],
  ] as const;
  for(const [id,preset,focus,label,detail,purpose] of templateUses){
    const record=records.get(id)!;
    option(record,{id:'template-'+preset,label,detail,purpose,target:{kind:'template',id:preset,focus}});
    record.status='组件已接入';
  }
  for(const [id,art,label,detail,purpose] of [
    ['baseui','neobrutalism','按钮与复选框','在创作项目中按类别筛选和收藏','input'],
    ['neobrutalism','neobrutalism','硬阴影按钮','按下时阴影移位，勾选后保留选中状态','action'],
    ['terminalcss','cassette','节拍控制台','用终端按钮切换节拍、播放和静音','action'],
  ] as const){
    const record=records.get(id)!;
    option(record,{id:'art-'+art,label,detail:artDirectionFor(art)!.name+' · '+detail,purpose,target:{kind:'art',id:art}});
    record.status='组件已接入';
  }
  const aceternity=records.get('aceternity')!;
  link(aceternity.licenses,'Aceternity License · 官方使用条款','https://ui.aceternity.com/licence');
  const glassStudy=records.get('liquid-glass')!;
  const glassStudyVersion=versions.get(glassStudy.id);
  if(glassStudyVersion){
    snapshot(glassStudy,glassStudy.repository,glassStudyVersion);
    link(glassStudy.licenses,'MIT · 作者在 README 中声明',`${glassStudy.repository}/blob/${glassStudyVersion}/README.md#license`);
  }
  const descriptions:Record<string,string> = {
    shadcn:'试用按钮、输入框与折叠控件，也可在任务表和数据总览中操作。',
    'spectrum-data':'沿 Adobe Spectrum 的尺度调整组内、组间和章节留白。',
    govuk:'比较宽栏和窄栏的间距，查阅字段报错和任务清单的原稿。',
    drei:'在同一个物体上比较透射玻璃、镜面金属和陶瓷。',
    'paper-shaders':'调整纸张纹理、光束、渐变和金属表面的着色效果。',
    mantine:'试用表单控件，或在团队权限与联系表单里查看组合方式。',
    mui:'比较表单外观、登录与结账流程，也可查看期刊和宣传页面。',
    tanstack:'在任务表里筛选和翻页，在文档表里搜索、排序与选择记录。',
    cmdk:'在任务表的状态或优先级列表里搜索并勾选多项。',
    'dnd-kit':'拖动文档行首的手柄调整顺序，也支持键盘操作。',
    vaul:'点开一条文档记录，在抽屉里编辑字段。',
    'rdev-glass':'比较折射边缘，调整玻璃对背景的偏移。',
    'liquid-glass':'Anderson Mancini 用 React Three Fiber 实现的玻璃折射研究。',
  };
  for (const record of records.values()) {
    if(descriptions[record.id])record.description=descriptions[record.id];
    if(!record.options.length)record.status=record.files.length?'可选源码':'可选参考';
    if(!record.purposes.length) {
      const library=resourceEntries.find(item=>item.id===record.id);
      includePurpose(record,categoryPurpose[library?.category??'']??'system');
    }
  }
  const priority=['shadcn','radix-themes','floating-ui','open-props','phosphor','motion','carbon','paper-shaders','mantine','embla','recharts','starlight'];
  const rank=(item:DirectorySource)=>{
    const position=priority.indexOf(item.id);
    return position>=0?position:item.options.length?100:item.files.length?200:300;
  };
  return [...records.values()].sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name,'en'));
}
export const directorySources=sourceDirectory();
const normalize=(text:string)=>text.toLocaleLowerCase().replace(/[-_]/g,' ');
const searchTerms=(query:string)=>normalize(query.trim()).split(/\s+/).filter(Boolean);
function detailTerms(source:DirectorySource,query:string){
  const name=normalize([source.id,source.name,source.license].join(' '));
  return searchTerms(query).filter(term=>!name.includes(term));
}
function acceptsPurpose(filter:SourceFilter,purpose?:SourcePurpose){
  return filter==='all'||filter==='in-workbench'||filter==='reference'||!purpose||filter===purpose;
}
function matchesText(text:string,terms:string[]){
  const value=normalize(text);
  return terms.every(term=>value.includes(term));
}
export function optionsFor(source:DirectorySource,purpose:SourceFilter,query:string) {
  const terms=detailTerms(source,query);
  return source.options.filter(item=>(acceptsPurpose(purpose,item.purpose)||item.alsoFor?.some(id=>acceptsPurpose(purpose,id)))&&matchesText([item.label,item.detail,item.id,item.keywords,purposeLabel.get(item.purpose)].join(' '),terms));
}
export function filesFor(source:DirectorySource,purpose:SourceFilter,query:string){
  const terms=detailTerms(source,query);
  return source.files.filter(file=>acceptsPurpose(purpose,file.purpose)&&matchesText([file.label,file.name,file.keywords,file.purpose&&purposeLabel.get(file.purpose)].join(' '),terms));
}
export function referencesFor(source:DirectorySource,query=''){
  const terms=detailTerms(source,query);
  const documents=[...source.guides.map(file=>({kind:'设计指南',file})),...source.licenses.map(file=>({kind:'许可与声明',file})),...source.revisions.map(file=>({kind:'收录版本',file}))];
  return documents.filter(({kind,file})=>matchesText([kind,file.label].join(' '),terms));
}

export function sourceListDetail(source:DirectorySource) {
  const purposes=source.options.length?source.options.flatMap(option=>[option.purpose,...option.alsoFor??[]]):source.purposes;
  const labels=Array.from(new Set(purposes)).slice(0,2).map(id=>purposeLabel.get(id)).join('、');
  const scope=source.options.length?`${source.options.length} 项用法`:source.files.length?`${source.files.length} 份源码`:'参考资料';
  return labels?scope+' · '+labels:scope;
}
export function sourceMatches(source:DirectorySource,purpose:SourceFilter,query:string){
  if(purpose==='in-workbench'&&!source.options.length||purpose==='reference'&&source.options.length)return false;
  if(!source.purposes.some(value=>acceptsPurpose(purpose,value)))return false;
  const terms=detailTerms(source,query);
  if(!terms.length)return true;
  return !!optionsFor(source,purpose,query).length || !!filesFor(source,purpose,query).length || !!referencesFor(source,query).length || matchesText([source.description,source.status,...source.keywords,...source.purposes.map(id=>purposeLabel.get(id))].join(' '),terms);
}
