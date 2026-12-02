import {Disclosure} from '../studio/Disclosure';
import {IconButton} from '../studio/ControlPrimitives';
import {MousePointer2,Pause,Play,RotateCcw,X} from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import {ColorArea,ColorSlider,ColorThumb,ColorField,Input,SliderTrack,parseColor} from 'react-aria-components';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import {Slider} from '../upstream/shadcn/ui/slider';
import type {MaterialControl,MaterialParameters} from '../../data/material-controls';
import {opticalColorSlots,opticalControls,opticalQuality,opticalSpeedFor,resolveOpticalParameters} from '../../data/optical-presets';
import css from '../../styles/optical-controls.css?inline';

function ColorControl({label,value,onChange}:{label:string;value:string;onChange:(color:string)=>void}){
 const color=parseColor(value).toFormat('hsb');
 const update=(next:ReturnType<typeof parseColor>)=>onChange(next.toString('hexa'));
 return <Popover.Root><Popover.Trigger className="optical-color-trigger" aria-label={'编辑'+label} title={label}><span style={{background:value}}/></Popover.Trigger><Popover.Portal container={document.querySelector('.app-root')??undefined}><Popover.Content className="optical-color-editor" sideOffset={10} align="end" collisionPadding={12} aria-label={label}>
  <header><strong>{label}</strong><Popover.Close aria-label="关闭颜色编辑"><X size={16}/></Popover.Close></header>
  <ColorArea className="optical-color-area" aria-label={label+'饱和度与亮度'} colorSpace="hsb" xChannel="saturation" yChannel="brightness" value={color} onChange={update}><ColorThumb className="optical-color-thumb"/></ColorArea>
  <ColorSlider className="optical-color-channel" aria-label={label+'色相'} channel="hue" value={color} onChange={update}><SliderTrack className="optical-color-track"><ColorThumb className="optical-color-thumb"/></SliderTrack></ColorSlider>
  <ColorSlider className="optical-color-channel" aria-label={label+'不透明度'} channel="alpha" value={color} onChange={update}><SliderTrack className="optical-color-track optical-alpha-track"><ColorThumb className="optical-color-thumb"/></SliderTrack></ColorSlider>
  <div className="optical-color-values"><ColorField aria-label={label+'色值'} value={color} onChange={next=>{if(next)update(next.withChannelValue('alpha',color.getChannelValue('alpha')));}}><Input/></ColorField><output aria-label="不透明度">{Math.round(color.getChannelValue('alpha')*100)}%</output></div>
 </Popover.Content></Popover.Portal></Popover.Root>;
}

/** React Aria colour editing and the installed Paper shader's parameter schema. */
export function OpticalControls({name,variant,parameters,onChange}:{name:string;variant:string;parameters:MaterialParameters;onChange:(next:MaterialParameters)=>void}){
 const resolved=resolveOpticalParameters(name,variant,parameters),controls=opticalControls(name),animated=name!=='Paper Texture',speedRange=opticalSpeedFor(name);
 const colorValue=(key:string)=>/^color\d+$/.test(key)?(resolved.uniforms.colors as string[])[Number(key.slice(5))]:String(resolved.uniforms[key]);
 const update=(key:string,value:string|number|boolean)=>onChange({...parameters,[key]:value});
 const render=(control:MaterialControl)=>{
  const value=resolved.uniforms[control.key]??control.value;
  return <div className="material-parameter" key={control.key}><span>{control.label}</span>{control.type==='choice'?<ChoiceGroup label={control.label} value={String(value)} options={control.options} onChange={next=>update(control.key,next)}/>:control.type==='range'?<><div className="upstream-shadcn upstream-component material-slider"><Slider aria-label={control.label} min={control.min} max={control.max} step={control.step} value={[Number(value)]} onValueChange={next=>update(control.key,next[0])}/></div><output>{Number(value).toLocaleString('zh-CN',{maximumFractionDigits:2})}</output></>:null}</div>;
 };
 return <div className="material-parameters optical-controls"><style>{css}</style>
  <div className="optical-colors"><span>色彩</span><div>{opticalColorSlots(name,variant).map(slot=><ColorControl key={slot.key} label={slot.label} value={colorValue(slot.key)} onChange={next=>update(slot.key,next)}/>)}</div></div>
  <div className="material-playback">{animated&&<><label className="material-speed"><span>速度</span><div className="upstream-shadcn upstream-component material-slider"><Slider aria-label="动画速度" {...speedRange} max={Math.max(speedRange.max,resolved.speed)} value={[resolved.speed]} onValueChange={next=>update('speed',next[0])}/></div><output>{resolved.speed.toLocaleString('zh-CN',{maximumFractionDigits:2})}</output></label><IconButton label={resolved.running?'暂停动态':'播放动态'} aria-pressed={resolved.running} onClick={()=>update('running',!resolved.running)}>{resolved.running?<Pause size={16}/>:<Play size={16}/>}</IconButton></>}<IconButton label="指针跟随" aria-pressed={resolved.followPointer} onClick={()=>update('followPointer',!resolved.followPointer)}><MousePointer2 size={16}/></IconButton><IconButton label="恢复光场默认参数" onClick={()=>onChange({})}><RotateCcw size={16}/></IconButton></div>
  <Disclosure className="material-details" title="精细调节">{controls.map(render)}<div className="material-parameter"><span>适配</span><ChoiceGroup label="画面适配" value={String(resolved.uniforms.fit)} options={[{id:'contain',label:'完整'},{id:'cover',label:'铺满'},{id:'none',label:'原始'}]} onChange={value=>update('fit',value)}/></div><div className="material-parameter"><span>画质</span><ChoiceGroup label="渲染质量" value={resolved.quality.id} options={opticalQuality} onChange={value=>update('quality',value)}/></div>{resolved.followPointer&&<div className="material-parameter"><span>跟随幅度</span><div className="upstream-shadcn upstream-component material-slider"><Slider aria-label="跟随幅度" min={0} max={.4} step={.01} value={[resolved.pointerStrength]} onValueChange={next=>update('pointerStrength',next[0])}/></div><output>{resolved.pointerStrength.toFixed(2)}</output></div>}</Disclosure>
 </div>;
}
