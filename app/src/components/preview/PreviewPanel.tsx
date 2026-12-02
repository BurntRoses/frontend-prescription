import {IconButton} from '../studio/ControlPrimitives';
import {useControlPortal} from '../studio/useControlPortal';
import {previewRecipe} from '../../data/preview-environment';
import {PreviewInputControl,usePreviewInput} from './PreviewInputControl';
import {usePreviewValue} from './PreviewState';
import {artDirectionFor} from '../../data/art-directions';
import {resetTemplateState} from '../../data/template-state';
import { websitePresetFor, type WebsiteSettingsPatch } from '../../data/website-presets';
import { WebsiteGenerationControls } from '../studio/WebsitePresets';
import { PreviewViewport } from './PreviewViewport';
import { PreviewDeviceControls, desktopAndPhone } from './PreviewDeviceControls';
import { lazy, Suspense, memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ArrowCounterClockwise, Info } from '@phosphor-icons/react';
import {type PreviewDevice} from '../../data/preview';
import * as Popover from '@radix-ui/react-popover';
import {presetCapabilities} from '../../data/preset-capabilities';
import {styleEntries} from '../../data/registry';
import { palettes, type RecipeV2 } from '../../data/catalog';

import { SegmentedControl } from '../studio/SegmentedControl';
import presetStyles from '../../styles/preset-css';
import { PresetExperience } from '../presets/PresetExperience';


const GlassSpecimen=lazy(()=>import('../materials/GlassSpecimen'));
const CombinationResources=lazy(()=>import('../presets/CombinationResources'));
const ArtDirectionCanvas=lazy(()=>import('../art/ArtDirectionCanvas').then(module=>({default:module.ArtDirectionCanvas})));
export const PreviewPanel = memo(function PreviewPanel({ recipe, collapsed, onWebsiteChange }: { recipe: RecipeV2; collapsed?: boolean; onWebsiteChange:(patch:WebsiteSettingsPatch)=>void }) {
  const [bundleView,setBundleView]=usePreviewValue('project.bundleView','page');
  const preferredDevice:PreviewDevice=recipe.foundations.targetDevice==='phone'?'phone':'desktop';
  const [device, setDevice] = usePreviewValue<PreviewDevice>('project.device',preferredDevice);
  const [frames, setFrames] = usePreviewValue('project.frames',{ phone: true, desktop: false });
  const [reset, setReset] = usePreviewValue('project.reset',0);
  const [body, setBody] = useState<HTMLElement | null>(null);
  useEffect(() => { body?.ownerDocument.defaultView?.scrollTo(0, 0); }, [body, reset, recipe.visual.styleId,recipe.artDirection?.id]);
  const lastPreferredDevice=useRef(preferredDevice);
  useEffect(()=>{
    if(lastPreferredDevice.current===preferredDevice)return;
    lastPreferredDevice.current=preferredDevice;
    setDevice(preferredDevice);
  },[preferredDevice,setDevice]);
  const {container,attachTrigger}=useControlPortal();
  const [input,setInput]=usePreviewInput('project');
  const renderedRecipe=previewRecipe(recipe,device,undefined,input==='project'?undefined:input);
  const art=artDirectionFor(recipe.artDirection?.id);
  const website=websitePresetFor(recipe.website?.presetId);
  const glass=recipe.systemPresetId==='liquid-glass-system'?recipe.components?.find(component=>component.id==='rdev-glass/refraction-engine'):undefined;
  const currentName=glass?'液态玻璃':styleEntries.find(entry=>entry.id===recipe.visual.styleId)?.name??'页面预览';
  const capability=presetCapabilities(recipe);
  const palette = palettes.find(p => p.id === recipe.visual.palette) ?? palettes[0];
  const framed = frames[device];
  const surface = { '--device-bg': palette.colors[1], '--device-ink': palette.colors[0], '--stage-tint': palette.colors[2] } as CSSProperties;
  const resetScene = () => { resetTemplateState(recipe); setReset(n => n + 1); };
  return <section className="scene-preview-panel" aria-label="场景预览区" data-website={!!website} data-collapsed={collapsed} inert={collapsed} aria-hidden={collapsed} style={surface}>
    <header className="preview-toolbar">
      <div className="art-preview-heading"><strong>{art?.name??website?.name??currentName}</strong>{!website&&<IconButton label="重置预览" onClick={resetScene}><ArrowCounterClockwise size={19}/></IconButton>}</div>
      <div className="preview-tools"><PreviewInputControl value={input} onChange={setInput}/><Popover.Root><Popover.Trigger asChild><IconButton ref={attachTrigger} className="preview-capability-trigger" label="参数作用范围"><Info size={19}/></IconButton></Popover.Trigger><Popover.Portal container={container}><Popover.Content className="editor-group-menu preview-capability-menu" align="end" sideOffset={12}><section><strong>页面生效</strong><p>{capability.page.join(" · ")}</p></section><section><strong>规范与样本</strong><p>{capability.samples.join(" · ")}</p></section></Popover.Content></Popover.Portal></Popover.Root>{recipe.compositionId&&!art&&!website&&<SegmentedControl label="组合预览" value={bundleView} onChange={setBundleView} options={[{id:'page',label:'页面'},{id:'resources',label:'组合资源'}]}/>}<PreviewDeviceControls devices={desktopAndPhone} device={device} onDeviceChange={setDevice} framed={framed} onToggleFrame={()=>setFrames(f=>({...f,[device]:!f[device]}))}/>
      </div>{website&&recipe.website&&<WebsiteGenerationControls settings={recipe.website} onChange={onWebsiteChange}/>}
    </header>
    <PreviewViewport fluid={device==='desktop'} minDesktopWidth={800} device={device} framed={framed} title={art?'艺术预览：'+art.name:'示例：'+currentName} website={website} settings={recipe.website} onBody={setBody}/>
    {body?.ownerDocument.defaultView && !website && createPortal(<><style>{presetStyles + '\nhtml,body{background:' + palette.colors[1] + ';}'+(glass?'.liquid-glass-system{height:100dvh!important}':'')}</style>{glass?<Suspense fallback={null}><GlassSpecimen key={reset} variant={glass.variant} reduced={renderedRecipe.motion.reducedMotion} parameters={{...glass.parameters,targetDevice:device,inputMode:renderedRecipe.foundations.inputMode??'pointer',orientation:renderedRecipe.foundations.orientation??'landscape'}}/></Suspense>:art?<Suspense fallback={null}><ArtDirectionCanvas recipe={renderedRecipe} reset={reset}/></Suspense>:recipe.compositionId&&bundleView==='resources'?<Suspense fallback={null}><CombinationResources recipe={recipe}/></Suspense>:<PresetExperience recipe={renderedRecipe} reset={reset}/>}</>, body)}
  </section>;
});
