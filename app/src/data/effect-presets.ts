import type {EffectId,EffectConfig,SurfaceScope} from './effect-types';

export type EffectParameter = {
 key: 'amount'|'speed'|'scale'|'frost'|'thickness'|'dispersion'|'roughness'|'ior'|'duration'|'stagger';
 label: string; min: number; max: number; step: number; value: number; unit?: string;
};
type EffectDefinition = {
 name:string; targets:SurfaceScope[]; scopes:SurfaceScope[]; defaultVariant:string;
 variants:{id:string;label:string}[]; parameters:EffectParameter[];
 source:string; packageName:string; license:string; url:string; use:string;
 runtime:string; originals:string[];
};
const parameter=(key:EffectParameter['key'],label:string,min:number,max:number,step:number,value:number,unit=''):EffectParameter=>({key,label,min,max,step,value,unit});

/** The editor, renderer, exported rules and resource catalog share this capability registry. */
export const effectCatalog:Record<EffectId,EffectDefinition>={
 liquidGlass:{
  name:'液态玻璃',targets:['navigation','overlay'],scopes:['navigation','overlay','control','container'],defaultVariant:'clear',
  variants:[{id:'clear',label:'清透'},{id:'soft',label:'柔光'},{id:'lens',label:'厚透镜'}],
  parameters:[parameter('amount','折射',0,72,1,40),parameter('frost','散射',0,8,.25,.5,'px'),parameter('thickness','边缘厚度',8,40,1,18),parameter('dispersion','色散',0,1,.05,0)],
  source:'rdev-glass',packageName:'',license:'MIT',url:'https://github.com/sohumsuthar/liquid-glass',
  use:'Snell / Fresnel 光学映射与连续边缘；本地背景取样、指针高光和按压适配',
  runtime:'src/components/design-system/SystemEffects.tsx',originals:['src/vendor/optics/sohum/glass-optics.mjs.source','src/components/materials/glass/GlassSurface.tsx'],
 },
 grain:{
  name:'表面纹理',targets:['background'],scopes:['background','container'],defaultVariant:'fine',
  variants:[{id:'fine',label:'细砂颗粒'},{id:'fiber',label:'横向纸纹'},{id:'coarse',label:'粗砂颗粒'}],
  parameters:[parameter('amount','浓度',0,100,1,40,'%'),parameter('scale','颗粒尺度',0,100,1,50)],
  source:'svg-filter',packageName:'',license:'project',url:'https://www.w3.org/TR/filter-effects-1/',use:'本地 SVG feTurbulence 肌理，按 W3C Filter Effects 规范实现',
  runtime:'src/components/design-system/GrainTexture.tsx',originals:[],
 },
 lightField:{
  name:'背景光影',targets:['background'],scopes:['background','visual'],defaultVariant:'rays',
  variants:[{id:'rays',label:'细密光束'},{id:'scatter',label:'散射光束'},{id:'mesh',label:'渐变色块'},{id:'warp',label:'弯曲色带'}],
  parameters:[parameter('amount','混合比例',0,100,1,40,'%'),parameter('speed','流动速度',0,100,1,30),parameter('scale','场景尺度',0,100,1,50)],
  source:'paper-shaders',packageName:'@paper-design/shaders-react',license:'Apache-2.0',url:'https://github.com/paper-design/shaders',
  use:'Paper GodRays / Linear、GodRays / Default、MeshGradient / Beach、Warp / Live Ink 官方参数，独立映射方案颜色、速度与尺度',
  runtime:'src/components/design-system/LightFieldLayer.tsx',originals:['src/data/shader-presets.json','src/components/atlas/OpticalSpecimen.tsx','src/vendor/optical/paper'],
 },
 spatial:{
  name:'三维材质',targets:['visual'],scopes:['visual'],defaultVariant:'glass',
  variants:[{id:'glass',label:'透射玻璃'},{id:'chrome',label:'镜面金属'},{id:'ceramic',label:'釉面陶瓷'}],
  parameters:[parameter('amount','主体尺寸',0,100,1,40),parameter('speed','旋转速度',0,100,1,30),parameter('roughness','粗糙度',0,1,.005,.025),parameter('ior','折射率',1,2.4,.01,1.45)],
  source:'drei',packageName:'@react-three/drei',license:'MIT',url:'https://github.com/pmndrs/drei',
  use:'Drei MeshTransmissionMaterial、Environment、ContactShadows、OrbitControls；本地形体、相机取景和灯光组合',
  runtime:'src/components/design-system/SpatialLayer.tsx',originals:['src/components/materials/spatial/SpatialStudio.tsx'],
 },
 reveal:{
  name:'逐项入场',targets:['container'],scopes:['container','navigation'],defaultVariant:'rise',
  variants:[{id:'rise',label:'上移淡入'},{id:'fade',label:'原位淡入'},{id:'scale',label:'放大淡入'}],
  parameters:[parameter('amount','变化幅度',0,100,1,40),parameter('duration','持续时间',120,1000,10,360,'ms'),parameter('stagger','分段间隔',0,200,10,60,'ms')],
  source:'motion',packageName:'motion',license:'MIT',url:'https://github.com/motiondivision/motion',use:'Motion 可中断进入转场、视野触发、同组错峰与非线性缓动',
  runtime:'src/components/design-system/SystemEffects.tsx',originals:[],
 },
};
export const effectScopes:Record<SurfaceScope,string>={navigation:'导航',overlay:'浮层',container:'内容表面',control:'控件',background:'场景背景',visual:'主视觉'};
export const effectGroups=[{label:'表面',ids:['liquidGlass','grain']},{label:'场景',ids:['lightField','spatial']},{label:'进入',ids:['reveal']}] as const;
// Retained public API for existing callers; every value originates in the registry.
export const effectOptions=Object.fromEntries(Object.entries(effectCatalog).map(([id,item])=>[id,{...item,label:item.parameters[0].label,speed:item.parameters.some(p=>p.key==='speed'),scale:item.parameters.some(p=>p.key==='scale')}])) as Record<EffectId,EffectDefinition&{label:string;speed:boolean;scale:boolean}>;
export const effectCombinations:{id:string;label:string;effects:Partial<Record<EffectId,Partial<EffectConfig>>>}[]=[
 {id:'none',label:'无效果',effects:{}},
 {id:'paper-reading',label:'纸面阅读',effects:{grain:{enabled:true,variant:'fiber',amount:46,scale:55,scopes:['background','container']},reveal:{enabled:true,variant:'fade',amount:15,duration:280,stagger:40,scopes:['container']}}},
 {id:'clear-navigation',label:'清透导航',effects:{liquidGlass:{enabled:true,variant:'clear',amount:38,frost:.5,thickness:18,dispersion:0,scopes:['navigation','overlay']},lightField:{enabled:true,variant:'mesh',amount:45,speed:12,scale:55,scopes:['background']}}},
 {id:'soft-light',label:'柔光场景',effects:{lightField:{enabled:true,variant:'scatter',amount:72,speed:25,scale:50,scopes:['visual']},reveal:{enabled:true,variant:'rise',amount:25,duration:420,stagger:60,scopes:['container','navigation']}}},
 {id:'spatial-display',label:'空间陈列',effects:{spatial:{enabled:true,variant:'glass',shape:'ring',amount:70,speed:18,roughness:.025,ior:1.45,environment:'studio',scopes:['visual']},lightField:{enabled:true,variant:'mesh',amount:48,speed:15,scale:50,scopes:['background']}}},
];
export function effectParameters(id:EffectId,config:EffectConfig){
 return effectCatalog[id].parameters.filter(p=>!(id==='reveal'&&config.variant==='fade'&&p.key==='amount')&&!(id==='spatial'&&config.variant!=='glass'&&p.key==='ior'));
}
export function effectVariantDefaults(id:EffectId,variant:string):Partial<EffectConfig>{
 if(id==='liquidGlass')return variant==='soft'?{frost:5,thickness:16,dispersion:0}:variant==='lens'?{frost:.25,thickness:28,dispersion:.15}:{frost:.5,thickness:18,dispersion:0};
 if(id==='spatial')return variant==='chrome'?{roughness:.17,environment:'contrast'}:variant==='ceramic'?{roughness:.28,environment:'warm'}:{roughness:.025,ior:1.45,environment:'studio'};
 return {};
}
export function normalizeEffectParameter(parameter:EffectParameter,value:number){
 const {min,max,step}=parameter,clamped=Math.max(min,Math.min(max,value));
 return Number((min+Math.round((clamped-min)/step)*step).toFixed(6));
}
export function normalizeEffect(id:EffectId,config?:Partial<EffectConfig>):EffectConfig{
 const info=effectCatalog[id];
 const variant=info.variants.some(v=>v.id===config?.variant)?config!.variant!:info.defaultVariant;
 const defaults=effectVariantDefaults(id,variant),result:EffectConfig={enabled:config?.enabled===true,variant};
 const previous=Array.isArray(config?.scopes)?config.scopes.map(scope=>id==='spatial'&&scope==='container'?'visual':id==='lightField'&&scope==='container'?'background':scope):[];
 const scopes=info.scopes.filter(scope=>previous.includes(scope));
 result.scopes=scopes.length?scopes:[...info.targets];
 for(const p of info.parameters){const value=config?.[p.key];result[p.key]=typeof value==='number'&&Number.isFinite(value)?normalizeEffectParameter(p,value):Number(defaults[p.key]??p.value);}
 if(id==='spatial'){
  result.shape=config?.shape==='knot'||config?.shape==='pebble'?config.shape:'ring';
  result.environment=['studio','contrast','warm'].includes(config?.environment??'')?config!.environment:defaults.environment;
 }
 return result;
}

export type EffectCandidate = {family: EffectId; variant: string};
/** Calculate the same parameters for the catalogue swatch, comparison plate and editable draft. */
export function previewEffectVariant(family: EffectId, current: EffectConfig, variant: string): EffectConfig {
 if (variant === current.variant) return current;
 return normalizeEffect(family, {...current, ...effectVariantDefaults(family, variant), environment: current.environment, variant});
}
