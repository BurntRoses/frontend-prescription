import snapshots from './shader-presets.json';
import {opticalCatalog,type MaterialParameters} from './material-controls';

export const opticalSizing=[
 {key:'scale',label:'尺度',type:'range',min:.01,max:4,step:.01,value:1},
 {key:'rotation',label:'方向',type:'range',min:0,max:360,step:1,value:0},
 {key:'offsetX',label:'水平位置',type:'range',min:-1,max:1,step:.01,value:0},
 {key:'offsetY',label:'垂直位置',type:'range',min:-1,max:1,step:.01,value:0},
] as const;
export const opticalQuality=[{id:'economy',label:'轻量',ratio:1,pixels:1000000},{id:'balanced',label:'标准',ratio:1.5,pixels:2073600},{id:'high',label:'精细',ratio:2,pixels:8294400}] as const;
export const opticalSpeed={min:0,max:20,step:.05};
export function opticalSpeedFor(name:string){
 const presets=(snapshots as Record<string,{params:{speed:number}}[]>)[name]??[];
 return {...opticalSpeed,max:Math.max(2,...presets.map(preset=>preset.params.speed))};
}
type ShaderParameters=Record<string,string|number|boolean|string[]>;
const hexColor=/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i;
const colorNames:Record<string,string>={colorBack:'背景',colorBloom:'泛光',colorTint:'金属色',colorPaper:'纸色',colorShadow:'阴影'};
export function opticalPreset(name:string,variant:string){
 const entries=(snapshots as Record<string,{id:string;name:string;params:ShaderParameters}[]>)[name];
 return entries?.find(p=>p.id===variant)??entries?.[0];
}
export function opticalColorSlots(name:string,variant:string){
 const preset=opticalPreset(name,variant);if(!preset)return [];
 return Object.entries(preset.params).flatMap(([key,value])=>Array.isArray(value)?value.map((color,index)=>({key:'color'+index,label:'颜色 '+(index+1),value:color})):typeof value==='string'&&key.startsWith('color')?[{key,label:colorNames[key]??key,value}]:[]);
}
export function opticalControls(name:string){
 return [...(opticalCatalog[name]?.controls??[]),...opticalSizing.map(control=>control.key==='scale'&&['Liquid Metal','Paper Texture'].includes(name)?{...control,min:.1}:control)];
}
/** Preserve published presets; only known scalar overrides and colour slots reach the shader. */
export function resolveOpticalParameters(name:string,variant:string,parameters:MaterialParameters={}){
 const original=opticalPreset(name,variant)?.params??{};
 const uniforms:ShaderParameters={...original},controls=opticalControls(name);
 for(const [key,value]of Object.entries(parameters)){
  if(!(key in original)||Array.isArray(original[key])||typeof value!==typeof original[key])continue;
  if(typeof value==='number'){
   if(!Number.isFinite(value))continue;
   const control=controls.find(item=>item.key===key);
   uniforms[key]=control?.type==='range'?Math.max(control.min,Math.min(control.max,value)):value;
  }else if(typeof value==='string'){
   if(key.startsWith('color')){if(hexColor.test(value))uniforms[key]=value;}
   else if(key==='fit'){if(['contain','cover','none'].includes(value))uniforms[key]=value;}
   else {const control=controls.find(item=>item.key===key);if(control?.type==='choice'&&control.options.some(option=>option.id===value))uniforms[key]=value;}
  }else uniforms[key]=value;
 }
 if(Array.isArray(original.colors))uniforms.colors=original.colors.map((value,index)=>{const next=parameters['color'+index];return typeof next==='string'&&hexColor.test(next)?next:value;});
 const speed=typeof parameters.speed==='number'&&Number.isFinite(parameters.speed)?Math.max(opticalSpeed.min,Math.min(opticalSpeed.max,parameters.speed)):Number(original.speed??0);
 const quality=opticalQuality.find(item=>item.id===parameters.quality)??opticalQuality[0];
 return {uniforms,speed,running:parameters.running!==false,followPointer:parameters.followPointer!==false,quality,
  pointerStrength:typeof parameters.pointerStrength==='number'&&Number.isFinite(parameters.pointerStrength)?Math.max(0,Math.min(.4,parameters.pointerStrength)):.14};
}
export function splitOpticalColor(value:string){
 let hex=value.slice(1);if(hex.length<=4)hex=[...hex].map(c=>c+c).join('');
 return {rgb:'#'+hex.slice(0,6),alpha:hex.length===8?parseInt(hex.slice(6),16)/255:1};
}
export function joinOpticalColor(rgb:string,alpha:number){
 const opacity=Math.round(Math.max(0,Math.min(1,alpha))*255);
 return rgb.toLowerCase()+(opacity===255?'':opacity.toString(16).padStart(2,'0'));
}
