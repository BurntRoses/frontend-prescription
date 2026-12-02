import { useEffect, useState } from 'react';
import { applyArtDirection } from '../../data/art-directions';
import { initialRecipe, type RecipeV2 } from '../../data/catalog';
import { applyStyleRecipe } from '../../data/recipe';
import { styleEntries } from '../../data/registry';
import { standaloneTemplate } from '../../data/standalone-export';
import type { SourcePreview } from '../../data/source-directory';

type Template = Extract<SourcePreview,{kind:'template'|'art'}>;
type Target=NonNullable<Extract<Template,{kind:'template'}>['focus']>;
const controls:Record<Target,string>={
  'task-search':'input[aria-label="搜索任务名称"]',
  'task-filter':'button[aria-haspopup="dialog"]',
  'dashboard-table':'input[aria-label="搜索文档标题、类型或审阅人"]',
  'dashboard-drag':'tbody button[aria-roledescription]',
  'dashboard-drawer':'tbody button[data-variant="link"], tbody td:nth-child(3) button',
  'dashboard-chart':'#shadcn-dashboard-chart',
};
function sourceRecipe(subject:Template,recipe:RecipeV2){
  const base={...initialRecipe,motion:{...initialRecipe.motion,reducedMotion:recipe.motion.reducedMotion},foundations:{...initialRecipe.foundations,accessibility:recipe.foundations.accessibility}};
  if(subject.kind==='art')return applyArtDirection(base,subject.id);
  const style=styleEntries.find(entry=>entry.id===subject.id);
  if(!style)throw new Error('未找到这个页面');
  return applyStyleRecipe(base,style);
}

/** Render the same standalone project as the preset exporter. Only the embedded page receives its recipe. */
export default function SourceTemplatePreview({subject,title,recipe,close}:{subject:Template;title:string;recipe:RecipeV2;close:()=>void}){
  const [html,setHtml]=useState('');
  const [failure,setFailure]=useState(false);
  const [doc,setDocument]=useState<Document|null>(null);
  useEffect(()=>{
    let active=true;
    (async()=>standaloneTemplate(sourceRecipe(subject,recipe)))().then(value=>{if(active)setHtml(value);},()=>{if(active)setFailure(true);});
    return ()=>{active=false;};
  },[subject,recipe]);
  useEffect(()=>{
    if(!doc)return;
    const escape=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&!event.defaultPrevented&&!doc.querySelector('[role="dialog"],[role="menu"],[role="listbox"]'))close();
    };
    doc.addEventListener('keydown',escape,true);
    return ()=>doc.removeEventListener('keydown',escape,true);
  },[doc,close]);
  useEffect(()=>{
    const focus=subject.kind==='template'?subject.focus:undefined;
    if(!doc||!focus)return;
    const reveal=()=>{
      const nodes=[...doc.querySelectorAll<HTMLElement>(controls[focus])];
      const node=focus==='task-filter'?nodes.find(item=>item.textContent?.trim().startsWith('状态')):nodes[0];
      if(!node)return false;
      node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      if(focus==='task-filter'||focus==='dashboard-drawer')node.click();
      else {
        const control=focus==='dashboard-chart'?node.querySelector<HTMLElement>('button,[role=combobox]'):node;
        control?.focus({preventScroll:true});
      }
      return true;
    };
    if(reveal())return;
    // Exported renderers may finish mounting after the iframe load event.
    const observer=new MutationObserver(()=>{if(reveal())observer.disconnect();});
    observer.observe(doc.body,{childList:true,subtree:true});
    return ()=>observer.disconnect();
  },[doc,subject]);
  if(!html)return <p className="source-reader-message" role="status">{failure?'页面载入失败':'正在打开页面'}</p>;
  return <iframe className="source-website-frame" title={title} srcDoc={html} onLoad={event=>setDocument(event.currentTarget.contentDocument)}/>;
}
