import {IconButton} from '../studio/ControlPrimitives';
import {previewRecipe} from '../../data/preview-environment';
import {PreviewInputControl,usePreviewInput} from '../preview/PreviewInputControl';
import {usePreviewValue} from '../preview/PreviewState';
import { memo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GridFour, LinkSimple, ArrowsClockwise } from '@phosphor-icons/react';
import type { RecipeV2 } from '../../data/catalog';
import { foundationScenes } from '../../data/foundations';
import { useFoundationWorkspace } from './FoundationWorkspace';
import { FoundationCanvas } from './FoundationCanvas';
import {PreviewDeviceControls,desktopTabletAndPhone} from '../preview/PreviewDeviceControls';
import {SelectControl} from '../StudioControls';
import {foundationPreviewStyles} from './preview-styles';
const documentSource='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>基础规范实时样本</title></head><body></body></html>';
function foundationDevice(value?:string){return value==='phone'||value==='tablet'?value:'desktop';}
export const FoundationPreviewPanel=memo(function FoundationPreviewPanel({recipe,collapsed}:{recipe:RecipeV2;collapsed:boolean}){
 const {draft,selectScene,toggleGuides,toggleFollow}=useFoundationWorkspace();
 const [body,setBody]=useState<HTMLElement|null>(null),[deviceChoice,setDevice]=usePreviewValue('foundation.device',foundationDevice(recipe.foundations.targetDevice)),[frame,setFrame]=usePreviewValue('foundation.frames',{desktop:false,tablet:false,phone:true}),[orientation,setOrientation]=usePreviewValue('foundation.orientation',recipe.foundations.orientation??'landscape');
 const device=foundationDevice(deviceChoice);
 const iframe=useRef<HTMLIFrameElement>(null);
 const [input,setInput]=usePreviewInput('foundation');
 const environment=useRef({device:recipe.foundations.targetDevice??'desktop',orientation:recipe.foundations.orientation??'landscape'});
 useEffect(()=>{const next={device:recipe.foundations.targetDevice??'desktop',orientation:recipe.foundations.orientation??'landscape'};if(next.device!==environment.current.device||next.orientation!==environment.current.orientation){setDevice(foundationDevice(next.device));setOrientation(next.orientation);environment.current=next;}},[recipe.foundations.targetDevice,recipe.foundations.orientation]);
 return <section className="foundation-preview-panel" aria-label="基础规范实时样本" data-collapsed={collapsed} inert={collapsed} aria-hidden={collapsed}>
  <header className="foundation-preview-toolbar"><SelectControl label="规范样本" value={draft.scene} options={foundationScenes} onChange={value=>selectScene(value as typeof draft.scene)}/><div className="foundation-preview-tools"><PreviewInputControl value={input} onChange={setInput}/><IconButton className="foundation-icon-button" label="预览跟随设置" title="预览跟随设置" aria-pressed={draft.follow} onClick={toggleFollow}><LinkSimple size={19}/></IconButton><IconButton className="foundation-icon-button" label={draft.guides?'隐藏对齐网格':'显示对齐网格'} title={draft.guides?'隐藏对齐网格':'显示对齐网格'} aria-pressed={draft.guides} onClick={toggleGuides}><GridFour size={19}/></IconButton><IconButton className="foundation-icon-button" label="旋转预览" title="旋转预览" onClick={()=>setOrientation(v=>v==='portrait'?'landscape':'portrait')}><ArrowsClockwise size={19}/></IconButton><PreviewDeviceControls devices={desktopTabletAndPhone} device={device} onDeviceChange={setDevice} framed={frame[device]} onToggleFrame={()=>setFrame(f=>({...f,[device]:!f[device]}))}/></div></header>
  <div className="foundation-preview-stage" data-device={device} data-orientation={orientation} data-framed={frame[device]}><div className="foundation-preview-device"><iframe ref={iframe} title="基础规范交互样本" srcDoc={documentSource} onLoad={()=>setBody(iframe.current?.contentDocument?.body??null)}/></div></div>
  {body&&createPortal(<><style>{foundationPreviewStyles}</style><FoundationCanvas recipe={previewRecipe(recipe,device,orientation,input==='project'?undefined:input)} scene={draft.scene} topic={draft.topic} revision={draft.revision} guides={draft.guides}/></>,body)}
 </section>;
});
