import type {EffectId,EffectConfig} from './effect-types';
import type {ButtonRelease} from './button-motion';
import { curatedResources } from './curated';
import { typographyCatalog } from './typography';
import frameworkSources from './resource-source-pins.json';

export type RecipeV2 = {
  designBrief?: {version:1;emphasis:'functional'|'editorial'|'showcase'|'immersive';colorPolicy:'project'|'reference';foundationRules?:('alignment'|'spacing'|'typography'|'contrast'|'controls'|'feedback')[]};
  resourcePlan?: {
    version:1;
    patternId?:string;
    frameworks:string[];
    omitted:string[];
    branches:string[];
    decisions:Record<string,string>;
  };
  designLanguage?: {
    version:1;
    edges?:{shadow?:'none'|'soft'|'lifted';highlight?:'none'|'edge'|'directional'};
    interaction?:{selection?:'tint'|'fill'|'mark';hover?:'surface'|'light';press?:'inset'|'compress';release?:ButtonRelease;feedback?:'inline'|'toast'};
    effects?:Partial<Record<EffectId,EffectConfig>>;
    locks?:string[];
  };
  principles?: Record<string,{enabled:boolean;origin?:'user'|'preset';before?:Record<string,string|number|boolean|null|undefined>}>;
  compositionId?:string;
  systemPresetId?:string;
  schema: "frontend-prescription/v2";
  foundations: { grid: string; alignment: string; typeScale: string; fontFamily: string; contrast: string; accessibility: string; status: string; reuse: string; mediaRatio?: string; gridSystem?: string; gridGutter?: string; pageMargin?: string; verticalRhythm?: string; spacingSystem?: string; columnRatio?: string; contentWidth?: string; lineHeight?: string; lineLength?: string; textScript?: string; boundary?: string; controlSize?: string; focusStyle?: string; colorMode?:string; numericStyle?:string; titleWrap?:string; targetDevice?:string; orientation?:string; inputMode?:string; buttonShape?:string; navigationStyle?:string; disabledStyle?:string; actionHierarchy?:string; materialLayers?:string };
  visual: { palette: string; paletteSet?:string[]; paletteEdits?:Record<string,Partial<Record<'background'|'ink'|'accent'|'surface',string>>>; material: string; geometry: string; density: string; aspectRatio: string; iconLanguage: string; artFinish?:string; lightColor?:string; lightDirection?:number; glassStrength?:number; glassFrost?:number; glassBackground?:string; glassShape?:string; art?: string; styleId?: string };
  motion: { profile: string; spring: number; scrollMode: string; reducedMotion: boolean; artSpeed?:number };
  content: { toneId: string; copySetId: string; overrides?: Record<string,string>; drafts?:Record<string,Record<string,string>> };
  artDirection?: { id: string };
  website?: { presetId:string; variantId:string; name:string; description:string; url:string };
  overrides?: string[];
  trackId: string; templateId: string; sceneId: string; sources: string[];
  /** Optional projects the user explicitly wants to pass to their Agent. */
  referenceIds?: string[];
  components?: {id:string;source:string;name:string;family:string;variant:string;state:string;parameters?:Record<string,string|number|boolean>;theme?:'original'|'project';implementation:string;url:string;license:string}[];
  compliance: { icp?: { label: string; href: string }; police?: { label: string; href: string; icon?: string } };
};

export const foundations = [
  { id: "grid", title: "网格与对齐", detail: "统一内容起点、列距与基线。", options: [{ id: "12", label: "等宽分栏" }, { id: "8", label: "主栏与侧栏" }, { id: "editorial", label: "杂志排版" }] },
  { id: "typeScale", title: "字号与层级", detail: "标题、正文、标签和数字共用比例。", options: [{ id: "major", label: "功能界面" }, { id: "minor", label: "内容阅读" }, { id: "fluid", label: "展示标题" }] },
  { id: "contrast", title: "对比与色彩", detail: "语义色承担结果，强调色只承担动作。", options: [{ id: "aa", label: "标准清晰" }, { id: "aaa", label: "黑白分明" }, { id: "soft", label: "柔和底色" }] },
  { id: "status", title: "状态与反馈", detail: "焦点、按下、选中、错误、成功、加载完整。", options: [{ id: "full", label: "标准反馈" }, { id: "quiet", label: "轻量反馈" }, { id: "signal", label: "醒目反馈" }] },
  { id: "reuse", title: "组件与复用", detail: "共享行为和令牌，页面只表达差异。", options: [{ id: "shared", label: "共享组件" }, { id: "source", label: "源码组件" }, { id: "hybrid", label: "组合组件" }] },
  { id: "accessibility", title: "键盘与动态", detail: "键盘可达、状态可读、动态可减。", options: [{ id: "ready", label: "跟随系统" }, { id: "strict", label: "减少动态" }] },
];

export const palettes = [
  { id: "ink", label: "墨线与柑橘", colors: ["#17221e", "#f5f1e9", "#ee6a47"], note: "清楚、克制、具有温度" },
  { id: "ocean", label: "深海与月白", colors: ["#0b1f2a", "#e8f3f0", "#4cc6b3"], note: "空间、流动、低重力" },
  { id: "paper", label: "纸页与朱砂", colors: ["#2a211e", "#f4eee4", "#b94b36"], note: "编辑、阅读、章节" },
  { id: "signal", label: "石墨与黄光", colors: ["#171b18", "#e9efdb", "#d6eb62"], note: "系统、状态、效率" },
  { id: "neutral", label: "陶白与青墨", colors: ["#24332f", "#f5f7f4", "#397c65"], note: "产品与状态" },
  { id: "graphite", label: "石墨与硫黄", colors: ["#e0e6dd", "#171d1b", "#d5ea86"], note: "监控与信号" },
  { id: "swiss", label: "印白与朱红", colors: ["#222522", "#f3f2ec", "#cf4530"], note: "严格网格" },
  { id: "clay", label: "杏陶与玫瑰", colors: ["#57443e", "#f4efea", "#c7a69b"], note: "柔和触感" },
  { id: "titanium", label: "钛灰与铜光", colors: ["#353d3f", "#e8e9e5", "#9b7258"], note: "空间金属" },
  { id: "botanical", label: "茶纸与植绿", colors: ["#354533", "#f0f0e4", "#718461"], note: "自然有机" },
  { id: "print", label: "炭黑与印黄", colors: ["#242821", "#eeeee5", "#e4df62"], note: "平面与票据" },
  { id: "chalk", label: "石灰与烟褐", colors: ["#4b4943", "#f5f4ef", "#8d7c66"], note: "建筑与留白" },
  { id: "gallery", label: "展白与暗银", colors: ["#3d4343", "#eeede8", "#6a8585"], note: "雕塑与体积" },
  { id: "field", label: "深墨与铂银", colors: ["#d6dddd", "#11191c", "#9fc4ca"], note: "液态形态" },
  { id: "archive", label: "档案纸与赤褐", colors: ["#3e3b35", "#eceae2", "#a76547"], note: "索引与记录" },
];
export const materials = [
  { id: "matte", label: "细砂哑光", note: "低反光", className: "matte" }, { id: "paper", label: "纤维纸面", note: "漫反射", className: "paper" },
  { id: "glass", label: "磨砂玻璃", note: "半透明表面", className: "glass" }, { id: "metal", label: "拉丝金属", note: "方向光", className: "metal" }, { id: "ink", label: "釉面墨色", note: "局部高光", className: "ink" },
];
export const geometry = [{ id: "sharp", label: "精确", values: "4 / 8 / 12" }, { id: "balanced", label: "均衡", values: "8 / 14 / 20" }, { id: "soft", label: "柔和", values: "14 / 22 / 32" }];
export const fonts = typographyCatalog;
export const tracks = [
  { id: "product", label: "产品工作台", note: "高信息密度 · 状态优先", accent: "#ee6a47" }, { id: "campaign", label: "产品宣传页", note: "大尺度 · 叙事优先", accent: "#4cc6b3" },
  { id: "editorial", label: "编辑阅读", note: "章节 · 节奏 · 留白", accent: "#b94b36" }, { id: "commerce", label: "商业转化", note: "证据 · 选择 · 行动", accent: "#d6eb62" }, { id: "immersive", label: "沉浸实验", note: "空间 · 光场 · 指针", accent: "#9f8cff" },
];
export {copyTones as tones} from './copy-library';

export { scenes, families, type Scene, type SceneMode } from "./scenarios";

export type LibraryResource={id:string;name:string;role:string;license:string;url:string;repository?:string};
const baseLibraries:LibraryResource[] = [
 {id:'anti-slop',name:'Anti-Slop',role:'设计问题识别、文案与状态原则',license:'MIT',url:'https://github.com/miqdadbadjuber/anti-slop',repository:'https://github.com/miqdadbadjuber/anti-slop'},
 {id:'huashu-design',name:'Huashu Design',role:'设计方向、中文排版与评审规范',license:'MIT',url:'https://github.com/alchaincyf/huashu-design',repository:'https://github.com/alchaincyf/huashu-design'},
 {"id": "radix-themes", "name": "Radix Themes", "role": "成套主题、排版、控件与可访问交互", "license": "MIT", "url": "https://www.radix-ui.com/themes/docs/overview/getting-started", "repository": "https://github.com/radix-ui/themes"},
 {"id": "daisyui", "name": "daisyUI", "role": "官方主题、语义色、表面与CSS组件", "license": "MIT", "url": "https://daisyui.com/components/", "repository": "https://github.com/saadeghi/daisyui"},

 {id:'rdev-glass',name:'Liquid Glass Optics',role:'光学公式与历史实现归档',license:'MIT',url:'https://github.com/sohumsuthar/liquid-glass/tree/fb0e2dd45c1c76f2385dabffbb448c1099cd19cc',repository:'https://github.com/sohumsuthar/liquid-glass'},
 {id:'paper-shaders',name:'Paper Shaders',role:'流动光场与液态金属着色器',license:'Apache-2.0',url:'https://github.com/paper-design/shaders',repository:'https://github.com/paper-design/shaders'},
  {
    "id": "radix",
    "name": "Radix Primitives",
    "role": "焦点管理、选择器、对话框",
    "license": "MIT",
    "url": "https://www.radix-ui.com/primitives/docs/overview/introduction",
    "repository": "https://github.com/radix-ui/primitives"
  },
  {
    "id": "react-aria",
    "name": "React Aria",
    "role": "集合控件、数字输入与键盘行为",
    "license": "Apache-2.0",
    "url": "https://react-spectrum.adobe.com/react-aria/",
    "repository": "https://github.com/adobe/react-spectrum"
  },
  {
    "id": "phosphor",
    "name": "Phosphor Icons",
    "role": "图标字重与选中状态",
    "license": "MIT",
    "url": "https://phosphoricons.com/",
    "repository": "https://github.com/phosphor-icons/react"
  },
  {
    "id": "motion",
    "name": "Motion",
    "role": "弹簧、布局与可中断转场",
    "license": "MIT",
    "url": "https://motion.dev/docs/react",
    "repository": "https://github.com/motiondivision/motion"
  },
  {
    "id": "fflate",
    "name": "fflate",
    "role": "浏览器 ZIP 打包",
    "license": "MIT",
    "url": "https://github.com/101arrowz/fflate",
    "repository": "https://github.com/101arrowz/fflate"
  },
  {
    "id": "shadcn",
    "name": "shadcn/ui Registry",
    "role": "可拥有源码的组件分发",
    "license": "MIT",
    "url": "https://ui.shadcn.com/docs/registry",
    "repository": "https://github.com/shadcn-ui/ui"
  },
  {
    "id": "tanstack",
    "name": "TanStack Table",
    "role": "复杂表格、排序与行模型",
    "license": "MIT",
    "url": "https://github.com/TanStack/table",
    "repository": "https://github.com/TanStack/table"
  },
  {
    "id": "codemirror",
    "name": "CodeMirror",
    "role": "可扩展代码编辑器",
    "license": "MIT",
    "url": "https://github.com/codemirror/dev",
    "repository": "https://github.com/codemirror/dev"
  },
  {
    "id": "xyflow",
    "name": "React Flow",
    "role": "节点编辑与流程画布",
    "license": "MIT",
    "url": "https://github.com/xyflow/xyflow",
    "repository": "https://github.com/xyflow/xyflow"
  },
  {
    "id": "r3f",
    "name": "React Three Fiber",
    "role": "React 场景图与渲染循环",
    "license": "MIT",
    "url": "https://github.com/pmndrs/react-three-fiber",
    "repository": "https://github.com/pmndrs/react-three-fiber"
  },
  {
    "id": "drei",
    "name": "Drei",
    "role": "光学材质与 Three helpers",
    "license": "MIT",
    "url": "https://github.com/pmndrs/drei",
    "repository": "https://github.com/pmndrs/drei"
  },
  {
    "id": "three",
    "name": "Three.js",
    "role": "3D 渲染与物理材质",
    "license": "MIT",
    "url": "https://github.com/mrdoob/three.js",
    "repository": "https://github.com/mrdoob/three.js"
  },
  {
    "id": "gsap",
    "name": "GSAP",
    "role": "时间线与滚动编排",
    "license": "标准许可",
    "url": "https://gsap.com/community/standard-license/",
    "repository": "https://github.com/greensock/GSAP"
  },
  {
    "id": "fluid",
    "name": "Fluid",
    "role": "跨框架 Web Components、表单与布局",
    "license": "MIT",
    "url": "https://fluid-web.dev/",
    "repository": "https://github.com/RHeijnen/fluid_ds"
  },
  {
    "id": "liquid-glass",
    "name": "Apple Liquid Glass",
    "role": "R3F 光学效果研究",
    "license": "MIT",
    "url": "https://github.com/ektogamat/apple-liquid-glass",
    "repository": "https://github.com/ektogamat/apple-liquid-glass"
  },
  {
    "id": "mantine",
    "name": "Mantine",
    "role": "组件、表单与 hooks",
    "license": "MIT",
    "url": "https://mantine.dev/",
    "repository": "https://github.com/mantinedev/mantine"
  },
  {
    "id": "antd",
    "name": "Ant Design",
    "role": "企业数据界面与表格",
    "license": "MIT",
    "url": "https://ant.design/components/overview/",
    "repository": "https://github.com/ant-design/ant-design"
  },
  {
    "id": "mui",
    "name": "Material UI",
    "role": "Material 组件与主题系统",
    "license": "MIT",
    "url": "https://mui.com/material-ui/",
    "repository": "https://github.com/mui/material-ui"
  },
  {
    "id": "baseui",
    "name": "Base UI",
    "role": "无样式 React 交互原语",
    "license": "MIT",
    "url": "https://base-ui.com/react/overview/quick-start",
    "repository": "https://github.com/mui/base-ui"
  },
  {
    "id": "headlessui",
    "name": "Headless UI",
    "role": "无样式菜单与选择器",
    "license": "MIT",
    "url": "https://headlessui.com/",
    "repository": "https://github.com/tailwindlabs/headlessui"
  },
  {
    "id": "ark",
    "name": "Ark UI",
    "role": "状态机驱动的跨框架原语",
    "license": "MIT",
    "url": "https://ark-ui.com/",
    "repository": "https://github.com/chakra-ui/ark"
  },
  {
    "id": "park",
    "name": "Park UI",
    "role": "基于 Ark 的源码组件",
    "license": "MIT",
    "url": "https://park-ui.com/",
    "repository": "https://github.com/chakra-ui/park-ui"
  },
  {
    "id": "aceternity",
    "name": "Aceternity UI",
    "role": "空间、卡片与动态构件",
    "license": "组件授权",
    "url": "https://ui.aceternity.com/"
  },
  {
    "id": "magic",
    "name": "Magic UI",
    "role": "可复制的动画组件",
    "license": "MIT",
    "url": "https://magicui.design/",
    "repository": "https://github.com/magicuidesign/magicui"
  },
  {
    "id": "motion-primitives",
    "name": "Motion Primitives",
    "role": "排版、过渡与反馈组件",
    "license": "MIT",
    "url": "https://motion-primitives.com/",
    "repository": "https://github.com/ibelick/motion-primitives"
  },
  {
    "id": "animata",
    "name": "Animata",
    "role": "独立交互与动效案例",
    "license": "MIT",
    "url": "https://animata.design/",
    "repository": "https://github.com/codse/animata"
  },
  {
    "id": "recharts",
    "name": "Recharts",
    "role": "组合式 React 数据图表",
    "license": "MIT",
    "url": "https://recharts.org/",
    "repository": "https://github.com/recharts/recharts"
  },
  {
    "id": "visx",
    "name": "visx",
    "role": "D3 与 React 可视化原语",
    "license": "MIT",
    "url": "https://visx.airbnb.tech/",
    "repository": "https://github.com/airbnb/visx"
  },
  {
    "id": "tiptap",
    "name": "Tiptap Core",
    "role": "可扩展富文本编辑器",
    "license": "MIT（核心）",
    "url": "https://tiptap.dev/",
    "repository": "https://github.com/ueberdosis/tiptap"
  },
  {
    "id": "lenis",
    "name": "Lenis",
    "role": "平滑滚动与节奏控制",
    "license": "MIT",
    "url": "https://lenis.dev/",
    "repository": "https://github.com/darkroomengineering/lenis"
  },
  {
    "id": "ogl",
    "name": "OGL",
    "role": "轻量 WebGL 渲染接口",
    "license": "Unlicense",
    "url": "https://github.com/oframe/ogl",
    "repository": "https://github.com/oframe/ogl"
  },
  {
    "id": "cobe",
    "name": "COBE",
    "role": "轻量程序化地球",
    "license": "MIT",
    "url": "https://github.com/shuding/cobe",
    "repository": "https://github.com/shuding/cobe"
  },
  {
    "id": "tabler",
    "name": "Tabler Icons",
    "role": "统一线性图标",
    "license": "MIT",
    "url": "https://tabler.io/icons",
    "repository": "https://github.com/tabler/tabler-icons"
  },
  {
    "id": "lucide",
    "name": "Lucide",
    "role": "可调笔画图标系统",
    "license": "ISC / MIT",
    "url": "https://lucide.dev/",
    "repository": "https://github.com/lucide-icons/lucide"
  },
  {
    "id": "remix",
    "name": "Remix Icon",
    "role": "线性与实心图标",
    "license": "Remix Icon v1.0",
    "url": "https://remixicon.com/",
    "repository": "https://github.com/Remix-Design/RemixIcon"
  },
 {id:'astrowind',name:'AstroWind',role:'宣传网站与完整页面模板',license:'MIT',url:'https://astrowind.vercel.app',repository:'https://github.com/arthelokyo/astrowind'},
 ...curatedResources.filter(resource=>resource.id!=='daisyui').map(resource=>({id:resource.id,name:resource.name,role:resource.capabilities.slice(0,2).join(' · '),license:resource.license,url:resource.website,repository:resource.repository})),
];
export const libraries:LibraryResource[]=[...baseLibraries,...frameworkSources.filter(source=>!baseLibraries.some(existing=>existing.id===source.id)).map(source=>({id:source.id,name:source.name,role:source.adoption,license:source.license,url:source.repository,repository:source.repository}))];
export const referenceSites = [{ name: "Apple Mac", type: "产品宣传", url: "https://www.apple.com/macbook-pro/" }, { name: "Apple iPhone Duo", type: "空间转场", url: "https://www.apple.com/iphone-duo/" }, { name: "HarmonyOS 7", type: "光感粒子", url: "https://consumer.huawei.com/cn/harmonyos-7/" }, { name: "Refs.Gallery", type: "案例检索", url: "https://refs.gallery/collections" }, { name: "Mesh 3D Gallery", type: "3D 作品", url: "https://www.mesh3d.gallery/" }];

export const initialRecipe: RecipeV2 = { schema: "frontend-prescription/v2", foundations: { grid: "12", alignment: "baseline", typeScale: "major", fontFamily: "system", contrast: "aa", accessibility: "ready", status: "full", reuse: "shared", spacingSystem: "carbon" }, visual: { palette: "ink", material: "matte", geometry: "balanced", density: "balanced", aspectRatio: "16:10", iconLanguage: "weight" }, motion: { profile: "spring", spring: 62, scrollMode: "section", reducedMotion: false }, content: { toneId: "direct", copySetId: "default" }, trackId: "campaign", templateId: "template-story", sceneId: "scene-001", sources: ["radix", "phosphor", "motion", "fflate"], referenceIds: [], compliance: {} };

export const presets = [
 {id:'precision',name:'精密工作台',palette:'ink',material:'matte',font:'system',geometry:'balanced',motion:'precise',art:'field',density:'compact'},
 {id:'ocean',name:'海岸日落',palette:'ocean',material:'glass',font:'humanist',geometry:'soft',motion:'fluid',art:'sunset',density:'relaxed'},
 {id:'editorial',name:'纸间叙事',palette:'paper',material:'paper',font:'editorial',geometry:'sharp',motion:'scroll',art:'sculpture',density:'relaxed'},
 {id:'graphite',name:'石墨信号',palette:'signal',material:'matte',font:'mono',geometry:'sharp',motion:'precise',art:'field',density:'compact'},
 {id:'optic',name:'光学玻璃',palette:'ocean',material:'glass',font:'system',geometry:'soft',motion:'fluid',art:'glass',density:'balanced'},
 {id:'fold',name:'空间折叠',palette:'ink',material:'metal',font:'system',geometry:'balanced',motion:'spatial',art:'fold',density:'balanced'},
 {id:'fluid',name:'磁力流体',palette:'signal',material:'ink',font:'humanist',geometry:'soft',motion:'fluid',art:'fluid',density:'relaxed'},
 {id:'sculpture',name:'抽象雕塑',palette:'paper',material:'metal',font:'editorial',geometry:'balanced',motion:'spatial',art:'sculpture',density:'relaxed'},
];
