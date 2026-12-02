import { libraries } from './catalog';
import { curatedFor } from './curated';
import { websitePresetFor } from './website-presets';
import {presetOriginFor} from './preset-origins';
import frameworkSources from './resource-source-pins.json';
import frameworkImplementations from './framework-runtime-adoptions.json';

export type StyleEntry={id:string;name:string;english:string;category:string;tags:string[];palette:string;material:string;font:string;geometry:string;motion:string;art:string;density:string;preview:string;sources:string[]};
export const styleEntries:StyleEntry[]=[
 {id:'upstream-tasks',name:'任务管理',english:'shadcn Tasks',category:'应用界面',tags:['官方模板','表格','组合筛选','批量操作'],palette:'neutral',material:'matte',font:'system',geometry:'balanced',motion:'precise',art:'field',density:'balanced',preview:'upstream-tasks',sources:['shadcn','tanstack','radix','lucide']},
 {id:'upstream-dashboard',name:'数据总览',english:'shadcn Dashboard',category:'应用界面',tags:['官方模板','侧栏','数据图表','拖拽编辑'],palette:'neutral',material:'matte',font:'system',geometry:'balanced',motion:'precise',art:'field',density:'balanced',preview:'upstream-dashboard',sources:['shadcn','tanstack','radix','recharts','tabler']},
 {id:'mantine-team',name:'团队权限',english:'Mantine Team',category:'应用界面',tags:['官方区块组合','成员管理','角色权限','通知设置'],palette:'neutral',material:'matte',font:'system',geometry:'balanced',motion:'precise',art:'field',density:'balanced',preview:'mantine-team',sources:['mantine','tabler']},
 {id:'mantine-contact',name:'联系服务',english:'Mantine Contact',category:'服务表单',tags:['官方区块组合','联系表单','常见问题','表单校验'],palette:'neutral',material:'matte',font:'system',geometry:'balanced',motion:'precise',art:'field',density:'relaxed',preview:'mantine-contact',sources:['mantine','tabler']},
 {id:'material-checkout',name:'订单结账',english:'Material Checkout',category:'交易与账户',tags:['官方模板','收货信息','支付方式','订单确认'],palette:'neutral',material:'matte',font:'system',geometry:'balanced',motion:'precise',art:'field',density:'balanced',preview:'material-checkout',sources:['mui','lucide']},
 {id:'material-signin',name:'账户登录',english:'Material Sign In',category:'交易与账户',tags:['官方模板','登录表单','密码显隐','本地会话'],palette:'neutral',material:'matte',font:'system',geometry:'balanced',motion:'precise',art:'field',density:'relaxed',preview:'material-signin',sources:['mui','lucide']},
 {"id": "material-editorial", "name": "编辑期刊", "english": "Material Blog", "category": "应用界面", "tags": ["官方模板", "编辑布局", "分类搜索", "全文阅读", "收藏清单"], "palette": "neutral", "material": "matte", "font": "system", "geometry": "balanced", "motion": "precise", "art": "field", "density": "balanced", "preview": "material-editorial", "sources": ["mui", "lucide"]},
 {"id": "material-marketing", "name": "协作产品宣传", "english": "Material Marketing", "category": "产品宣传", "tags": ["官方模板", "产品叙事", "功能切换", "方案选择", "项目试用"], "palette": "neutral", "material": "matte", "font": "system", "geometry": "balanced", "motion": "precise", "art": "field", "density": "balanced", "preview": "material-marketing", "sources": ["mui", "lucide"]},
];
// Legacy combinations remain readable in saved recipes; recommendations use full source pages.
export const curatedStyleEntries=styleEntries.filter(entry=>presetOriginFor(entry.id)?.kind==='upstream-template');
const categories:Record<string,string>={'floating-ui':'交互底座',embla:'交互底座',cmdk:'交互底座',vaul:'交互底座',zag:'交互底座','tanstack-virtual':'工程','tanstack-query':'工程',govuk:'设计规范',cloudscape:'组件系统',carbon:'组件系统',fluent:'组件系统',primer:'组件系统','spectrum-data':'设计规范',uppy:'工程','dnd-kit':'工程','anti-slop':'设计规范','huashu-design':'设计规范','radix-themes':'组件系统',daisyui:'组件系统','rdev-glass':'空间与视觉','paper-shaders':'空间与视觉',radix:'交互底座','react-aria':'交互底座',phosphor:'图标',motion:'动画',fflate:'工程',shadcn:'组件系统',tanstack:'数据与编辑',codemirror:'数据与编辑',xyflow:'数据与编辑',r3f:'空间与视觉',drei:'空间与视觉',three:'空间与视觉',gsap:'动画',fluid:'交互底座','liquid-glass':'空间与视觉',mantine:'组件系统',antd:'组件系统',mui:'组件系统',baseui:'交互底座',headlessui:'交互底座',ark:'交互底座',park:'组件系统',aceternity:'视觉构件',magic:'视觉构件','motion-primitives':'动画',animata:'动画',recharts:'数据与编辑',visx:'数据与编辑',tiptap:'数据与编辑',lenis:'动画',ogl:'空间与视觉',cobe:'空间与视觉',tabler:'图标',lucide:'图标',remix:'图标'};
Object.assign(categories, { 'media-chrome': '交互底座', maplibre: '数据与编辑', papaparse: '工程' });
const runtimeIds=new Set(['radix-themes','daisyui','phosphor','fluid','mantine','antd','mui','tabler','lucide','remix','paper-shaders']);
export const resourceEntries=libraries.map(resource=>{
 const curated=curatedFor(resource.id);
 const website=websitePresetFor(resource.id);
 const integration=frameworkImplementations.some(implementation=>implementation.id===resource.id)?'runtime':frameworkSources.some(source=>source.id===resource.id)?'source-archive':website?'native-project':(resource.id==='rdev-glass'||curated&&!runtimeIds.has(resource.id))?'source-archive':['shadcn','magic','motion-primitives','neobrutalism','terminalcss'].includes(resource.id)?'adapted':runtimeIds.has(resource.id)?'runtime':['radix','tanstack','recharts','motion'].includes(resource.id)?'dependency':['shadcn','park','motion-primitives','animata','magic'].includes(resource.id)?'source-archive':'reference';
 const status=({'native-project':'网站模板','source-archive':'源码收录',adapted:'源码移植',runtime:'原库组件',dependency:'运行依赖',reference:'设计参考'} as Record<string,string>)[integration];
 return {...resource,category:website?'模板与内容':curated?({模板:'模板与内容',数据:'数据与编辑',动态:'动画'} as Record<string,string>)[curated.category]??'组件系统':categories[resource.id]??'组件系统',integration,status,integrated:integration==='runtime'||integration==='adapted'||integration==='native-project'};
});
export const resourceCategories=['全部','组件系统','交互底座','模板与内容','视觉构件','图标','动画','空间与视觉','数据与编辑','设计规范','工程'];
