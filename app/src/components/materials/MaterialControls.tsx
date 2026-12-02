import {Disclosure} from '../studio/Disclosure';
import {IconButton} from '../studio/ControlPrimitives';
import {Pause,Play,RotateCcw} from 'lucide-react';
import type {CSSProperties} from 'react';
import {Slider} from '../upstream/shadcn/ui/slider';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import {spatialControls,type MaterialControl,type MaterialParameters} from '../../data/material-controls';
import {glassDefaults,glassOpticalPresets,isGlassScene} from '../../data/glass-settings';
import {resolveSpatialParameters,spatialColorways,type SpatialVariant} from '../../data/spatial-presets';
const glassSystemControls:MaterialControl[]=[{key:'material',label:'控件材质',type:'choice',value:'regular',options:[{id:'regular',label:'常规'},{id:'clear',label:'清透'}]},{key:'appearance',label:'明暗',type:'choice',value:'auto',options:[{id:'auto',label:'随背景'},{id:'light',label:'浅色'},{id:'dark',label:'深色'}]},{key:'transparency',label:'透明度',type:'choice',value:'glass',options:[{id:'glass',label:'玻璃'},{id:'solid',label:'减少透明度'}]}];
const glassControls:MaterialControl[]=[{key:'background',label:'背景',type:'choice',value:'contours',options:[{id:'contours',label:'曲线'},{id:'typography',label:'文字'},{id:'spectrum',label:'光谱'}]},{key:'strength',label:'折射',type:'range',min:0,max:72,step:1,value:glassDefaults.strength},{key:'dispersion',label:'色散',type:'range',min:0,max:4,step:.1,value:glassDefaults.dispersion},{key:'thickness',label:'厚度',type:'range',min:8,max:48,step:1,value:glassDefaults.thickness},{key:'frost',label:'雾度',type:'range',min:0,max:8,step:.25,value:glassDefaults.frost},{key:'tint',label:'明度',type:'range',min:0,max:30,step:1,value:glassDefaults.tint}];
export function MaterialControls({kind,variant,parameters,onChange}:{kind:string;name:string;variant:string;parameters:MaterialParameters;onChange:(parameters:MaterialParameters)=>void}){
 const colorways=spatialColorways[variant as SpatialVariant]??spatialColorways.glass;
 const selectedColor=typeof parameters.color==='string'?parameters.color.toLowerCase():'';
 const colorOptions=selectedColor&&!colorways.some(option=>option.id===selectedColor)?[...colorways,{id:selectedColor,label:'自选'}]:colorways;
 const controls=(kind==='glass'?([...glassSystemControls,...glassControls.filter(control=>!isGlassScene(variant)||control.key!=='background')]):kind==='spatial'?[...spatialControls.slice(0,1),{key:'color',label:'色泽',type:'choice' as const,value:colorways[0].id,options:colorOptions},...spatialControls.slice(1)]:[]).filter(control=>control.key!=='running'&&!(kind==='spatial'&&variant!=='glass'&&['ior','thickness','backdrop'].includes(control.key)));
 const spatial=resolveSpatialParameters(variant);
 const defaults:Record<string,unknown>=kind==='glass'?glassDefaults:spatial;
 const update=(key:string,value:string|number|boolean)=>onChange({...parameters,[key]:value});
 const render=(control:MaterialControl)=>{
  const value=control.key==='color'?(selectedColor||defaults.color):(parameters[control.key]??defaults[control.key]??control.value);
  return <div className="material-parameter" key={control.key}><span>{control.label}</span>{control.type==='choice'?<ChoiceGroup label={control.label} value={String(value)} className={control.key==='color'?'material-color-choices':undefined} options={control.options.map(option=>control.key==='color'?{...option,style:{'--material-swatch':option.id} as CSSProperties}:option)} onChange={next=>update(control.key,next)}/>:control.type==='range'?<><div className="upstream-shadcn upstream-component material-slider"><Slider aria-label={control.label} min={control.min} max={control.max} step={control.step} value={[Number(value)]} onValueChange={next=>update(control.key,next[0])}/></div><output>{Number(value).toLocaleString('zh-CN',{maximumFractionDigits:2})}</output></>:null}</div>;
 };
 const animated=kind==='spatial';
 const glassPreset=glassOpticalPresets.find(preset=>Object.entries(preset.parameters).every(([key,value])=>(parameters[key]??defaults[key]??glassSystemControls.find(control=>control.key===key)?.value)===value));
 return <div className="material-parameters">{kind==='glass'&&<div className="material-parameter"><span>光学组合</span><ChoiceGroup label="光学组合" value={glassPreset?.id??null} options={glassOpticalPresets} onChange={id=>{const preset=glassOpticalPresets.find(preset=>preset.id===id);if(preset)onChange({...parameters,...preset.parameters});}}/></div>}{controls.filter(control=>control.type==='choice').map(render)}<Disclosure className="material-details" title="精细调节">{controls.filter(control=>control.type!=='choice').map(render)}<button type="button" className="material-defaults" onClick={()=>onChange({})}><RotateCcw size={15}/>还原材质参数</button></Disclosure>{animated&&<div className="material-playback"><IconButton label={parameters.running===false?'播放动态':'暂停动态'} aria-pressed={parameters.running!==false} onClick={()=>update('running',parameters.running===false)}>{parameters.running===false?<Play size={16}/>:<Pause size={16}/>}</IconButton>{kind==='spatial'&&<IconButton label="恢复视角" onClick={()=>update('reset',Number(parameters.reset??0)+1)}><RotateCcw size={16}/></IconButton>}</div>}</div>;
}
