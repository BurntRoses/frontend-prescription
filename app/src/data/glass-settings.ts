import type {RecipeV2} from './catalog';
export type GlassParameters=Record<string,string|number|boolean>;
export const glassOpticsSource={repository:'https://github.com/sohumsuthar/liquid-glass',commit:'fb0e2dd45c1c76f2385dabffbb448c1099cd19cc',license:'MIT'} as const;
export const glassDefaults={strength:44,frost:1.5,thickness:18,tint:8,dispersion:.3,background:'contours'};
export const glassVariants=[{id:'system',label:'山河景点'},{id:'gallery',label:'影像浏览'},{id:'focus',label:'专注任务'},{id:'components',label:'组件状态'}];
export const isGlassScene=(variant:string)=>glassVariants.some(scene=>scene.id===variant);
/** Local optical combinations; upstream physics and Apple design guidance stay attributed separately. */
export const glassOpticalPresets=[
 {id:'balanced',label:'均衡',parameters:{...glassDefaults,material:'regular',appearance:'auto'}},
 {id:'clear',label:'清透',parameters:{...glassDefaults,strength:48,frost:.25,thickness:22,tint:0,material:'clear',appearance:'auto'}},
 {id:'soft',label:'柔光',parameters:{...glassDefaults,strength:32,frost:5,thickness:16,tint:12,material:'regular',appearance:'auto'}},
 {id:'night',label:'深色',parameters:{...glassDefaults,strength:40,frost:2.5,thickness:20,tint:4,material:'regular',appearance:'dark'}},
] as const;

export const glassTokens={
 spacing:{unit:4,controlGap:8,groupGap:24,sectionGap:40},
 radius:{control:999,field:14,panel:28,content:20},
 type:{family:'-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',body:16,label:15,title:24},
 hit:{pointer:44,touch:48,hybrid:48},
 spring:{type:'spring' as const,stiffness:380,damping:34},
 color:{light:{ink:'#1d1d1f',surface:'#f8f8fa',accent:'#007aff'},dark:{ink:'#f5f5f7',surface:'#19191b',accent:'#73b7ff'}},
};
export function resolveGlassParameters(input?:GlassParameters){
 const number=(key:string,min:number,max:number,initial:number)=>{const value=Number(input?.[key]??initial);return Number.isFinite(value)?Math.max(min,Math.min(max,value)):initial;};
 return {dispersion:number('dispersion',0,4,glassDefaults.dispersion),strength:number('strength',0,72,glassDefaults.strength),frost:number('frost',0,8,glassDefaults.frost),thickness:number('thickness',8,48,glassDefaults.thickness),tint:number('tint',0,30,glassDefaults.tint),background:['contours','typography','spectrum'].includes(String(input?.background))?String(input?.background):'contours'};
}

export const glassDesignSystem={
 id:'liquid-glass-hig',kind:'adapted-design-system',
 reference:'https://developer.apple.com/design/human-interface-guidelines/materials',
 implementation:'Apple Landmarks 页面结构；Sohum 光学、0xysh 弹簧、Radix 与 Motion',
 source:glassOpticsSource,
 interactionSource:{repository:'https://github.com/0xysh/liquid-glass',commit:'1f2142de02225d495c41bfb75acc41a3f807f940',license:'MIT',adopted:'解析弹簧、按压与释放参数、共享帧调度'},
 selfAdoption:{selection:'SelectionPill',feedback:'usePressFeedback',workbench:['工作区导航','分屏选择','图标按钮','保留调整开关','基础规范预览工具栏','页面预览工具栏']},
 tokens:glassTokens,
 components:['GlassLayer','GlassButton','GlassNavigation','GlassSearchField','GlassSegmented','GlassSwitch','GlassSlider'],
 layouts:['宽屏悬浮侧栏与内容轨道','窄屏底部导航与单列内容','媒体背景与影像胶片轨道','任务面板与专注计时','表单与组件状态'],
 scenes:glassVariants,
 opticalPresets:glassOpticalPresets,
 sceneProvenance:{system:'Apple Landmarks 页面结构与流程移植',gallery:'本地组合：独立许可摄影、共享光学与导航控件',focus:'本地组合：Radix 任务状态、真实计时、共享光学与控件',components:'共享控件状态组合'},
 flows:['景点搜索','详情与返回','收藏与取消','收藏集创建与编辑','笔记持久化','景点导出','影像筛选与逐张浏览','完整显示与画面填充','影像收藏与信息','任务新增与完成','专注计时暂停与恢复','计时跨场景恢复'],
 export:{entry:'src/components/materials/GlassSpecimen.tsx',rules:'glass.system.json',project:'React / Vite',components:'src/components/materials/glass/GlassPrimitives.tsx'},
 sample:{title:'Landmarks: Building an app with Liquid Glass',url:'https://developer.apple.com/documentation/swiftui/landmarks-building-an-app-with-liquid-glass',archive:'7cb327e44540',license:'Apple Sample Code License (2026)',originals:'src/vendor/optics/apple-landmarks',photos:'独立许可摄影，见 media.json'},
 layers:{content:'普通表面承载景点摄影、正文与列表',controls:'单一悬浮玻璃层承载导航与工具，不叠放玻璃'},
 materials:{regular:'文字密集的导航、侧栏和工具栏；背景模糊与明度适应',clear:'媒体背景上的短控制；浅色内容后加入 35% 局部暗化，深色内容保持清透'},
 geometry:{controls:'胶囊或连续圆角',content:'圆角矩形',inset:'同心圆角按内距相减'},
 optics:{sampling:'完整界面共享实际摄影与排版取样，滚动只更新偏移；独立控件取样同一 SVG 场景',edge:'清晰透镜边缘、Fresnel 反射、BK7 色散与指针高光',scattering:'边缘清晰折射与中心散射分别合成，文字独立呈现'},
 states:['默认','按压增强折射','滑块抬升透镜','按下形变','当前导航','键盘焦点','禁用','即时反馈','滚动边缘'],
 input:{pointer:'悬停高光、鼠标键盘、44 CSS px 热区',touch:'48 CSS px 热区、直接可见操作',hybrid:'48 CSS px 热区并保留键鼠能力'},
 adaptation:'方向、设备与输入方式独立记录；宽屏侧栏，窄屏底部导航；内容重排',
 preferences:['减少动态取消位移与缩放','减少透明度使用实色表面','增强对比使用实色表面'],
 provenance:'布局与页面行为移植 Apple Landmarks；Web 光学与原生 SwiftUI 实现分别归属。',
};

export const glassEnvironment=(recipe:Pick<RecipeV2,'foundations'>)=>({targetDevice:recipe.foundations.targetDevice??'desktop',orientation:recipe.foundations.orientation??'landscape',inputMode:recipe.foundations.inputMode??'pointer'});
