import {Activity,lazy,memo,Suspense,useCallback,useState,type Dispatch,type SetStateAction,type ReactNode} from 'react';
import type {RecipeV2} from '../../data/catalog';
import type {PreviewKind} from '../../data/preview-window';
const DesignSystemPreview=lazy(()=>import('../design-system/DesignSystemPreview').then(module=>({default:module.DesignSystemPreview})));
const PreviewPanel=lazy(()=>import('./PreviewPanel').then(module=>({default:module.PreviewPanel})));
const ComponentPreviewPanel=lazy(()=>import('../atlas/ComponentPreviewPanel').then(module=>({default:module.ComponentPreviewPanel})));
const AppliedEffectPreview=lazy(()=>import('../atlas/ComponentPreviewPanel').then(module=>({default:module.AppliedEffectPreview})));
const FoundationPreviewPanel=lazy(()=>import('../foundations/FoundationPreviewPanel').then(module=>({default:module.FoundationPreviewPanel})));
const AppearancePreviewPanel=lazy(()=>import('../appearance/AppearancePreviewPanel').then(module=>({default:module.AppearancePreviewPanel})));
const CopyPreviewPanel=lazy(()=>import('../typography/CopyPreviewPanel').then(module=>({default:module.CopyPreviewPanel})));
import type {WebsiteSettingsPatch} from '../../data/website-presets';

/** Keep drafts when switching panels, and disconnect effects while hidden. */
function RetainedPreview({active,children}:{active:boolean;children:ReactNode}){
 const [visited,setVisited]=useState(active);
 if(active&&!visited)setVisited(true);
 return visited||active?<Activity mode={active?'visible':'hidden'}><Suspense fallback={<div className="preview-pending" role="status">正在加载预览</div>}>{children}</Suspense></Activity>:null;
}

export const PreviewDeck=memo(function PreviewDeck({kind,recipe,setRecipe,section,copyVersion,collapsed=false,presentation='combined',onInspect,parametersOpen=false,onParametersOpenChange}:{kind:PreviewKind;recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>;section:string;copyVersion:'draft'|'original';collapsed?:boolean;presentation?:'combined'|'controls'|'stage';onInspect?:()=>void;parametersOpen?:boolean;onParametersOpenChange?:(open:boolean)=>void}){
 const componentPreview=kind==='component'||kind==='effect';
 const presetId=recipe.website?.presetId;
 const onWebsiteChange=useCallback((patch:WebsiteSettingsPatch)=>setRecipe(current=>current.website?.presetId===presetId&&current.website?{...current,website:{...current.website,...patch}}:current),[presetId,setRecipe]);
 return <div className="preview-deck" data-kind={kind}>
  <div className="project-preview-holder" hidden={kind!=='system'}><RetainedPreview active={!collapsed&&kind==='system'}><DesignSystemPreview recipe={recipe} stage={section} collapsed={collapsed||kind!=='system'}/></RetainedPreview></div>
  <div className="project-preview-holder" hidden={kind!=='project'}><RetainedPreview active={!collapsed&&kind==='project'}><PreviewPanel recipe={recipe} onWebsiteChange={onWebsiteChange} collapsed={collapsed||kind!=='project'}/></RetainedPreview></div>
  {kind==='foundations'&&<RetainedPreview active={!collapsed}><FoundationPreviewPanel recipe={recipe} collapsed={collapsed}/></RetainedPreview>}
  <div className="preview-surface-holder" hidden={!componentPreview}><RetainedPreview active={!collapsed&&componentPreview}><ComponentPreviewPanel recipe={recipe} setRecipe={setRecipe} effectTrial={kind==='effect'} collapsed={collapsed||!componentPreview} presentation={presentation} onInspect={onInspect} parametersOpen={parametersOpen} onParametersOpenChange={onParametersOpenChange}/></RetainedPreview></div>
  {kind==='applied-effect'&&!collapsed&&<div className="preview-surface-holder"><Suspense fallback={<div className="preview-pending" role="status">正在加载预览</div>}><AppliedEffectPreview recipe={recipe} mode={section==='before-component'?'component':'effect'}/></Suspense></div>}
  {kind==='appearance'&&<RetainedPreview active={!collapsed}><AppearancePreviewPanel recipe={recipe} section={section} collapsed={collapsed}/></RetainedPreview>}
  {kind==='copy'&&<RetainedPreview active={!collapsed}><CopyPreviewPanel recipe={copyVersion==='original'?{...recipe,content:{...recipe.content,overrides:undefined}}:recipe} collapsed={collapsed}/></RetainedPreview>}
 </div>;
});
