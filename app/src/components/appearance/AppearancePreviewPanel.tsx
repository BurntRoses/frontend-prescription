import {previewRecipe} from '../../data/preview-environment';
import {PreviewInputControl,usePreviewInput} from '../preview/PreviewInputControl';
import {usePreviewValue} from '../preview/PreviewState';
import {memo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {PreviewDevice} from '../../data/preview';
import type {RecipeV2} from '../../data/catalog';
import {FoundationCanvas} from '../foundations/FoundationCanvas';
import {PreviewDeviceControls,desktopAndPhone} from '../preview/PreviewDeviceControls';
import {foundationPreviewStyles} from '../foundations/preview-styles';
const documentSource='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body></body></html>';
export const AppearancePreviewPanel=memo(function AppearancePreviewPanel({recipe,section,collapsed}:{recipe:RecipeV2;section:string;collapsed:boolean}){
 const [body,setBody]=useState<HTMLElement|null>(null),[device,setDevice]=usePreviewValue<PreviewDevice>('appearance.device','desktop'),[frames,setFrames]=usePreviewValue('appearance.frames',{desktop:false,phone:true});
 const iframe=useRef<HTMLIFrameElement>(null);
 const [input,setInput]=usePreviewInput('appearance');
 const scene=section==='fonts'?'reading':section==='layout'?'directory':'form';
 const title=section==='fonts'?'阅读排版':section==='layout'?'资源目录':'设置表单';
 const ratio=section==='layout'&&device==='desktop'?recipe.visual.aspectRatio.replace(':','/') : undefined;
 const ratioNumber=recipe.visual.aspectRatio.split(':').map(Number).reduce((width,height)=>width/height);
 return <section className="foundation-preview-panel appearance-preview-panel" aria-label="外观实时样本" data-collapsed={collapsed} inert={collapsed} aria-hidden={collapsed}>
  <header className="foundation-preview-toolbar"><strong>{title}</strong><div className="foundation-preview-tools"><PreviewInputControl value={input} onChange={setInput}/><PreviewDeviceControls devices={desktopAndPhone} device={device} onDeviceChange={setDevice} framed={frames[device]} onToggleFrame={()=>setFrames(f=>({...f,[device]:!f[device]}))}/></div></header>
  <div className="foundation-preview-stage" data-device={device} data-framed={frames[device]}><div className="foundation-preview-device" style={ratio?{aspectRatio:ratio,height:'auto',minHeight:0,flex:'none',width:`min(100%, calc((100vh - 170px) * ${ratioNumber}))`,alignSelf:'center'}:undefined}><iframe ref={iframe} title={title+'交互样本'} srcDoc={documentSource} onLoad={()=>setBody(iframe.current?.contentDocument?.body??null)}/></div></div>
  {body&&createPortal(<><style>{foundationPreviewStyles}</style><FoundationCanvas recipe={previewRecipe(recipe,device,undefined,input==='project'?undefined:input)} scene={scene}/></>,body)}
 </section>;
});
