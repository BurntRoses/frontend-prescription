import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, Check, X } from '@phosphor-icons/react';
import type { RecipeV2 } from '../../data/catalog';
import { resolveDesignSystem } from '../../data/design-system';
import { directorySources, sourceListDetail, type SourceFile, type SourcePreview } from '../../data/source-directory';
import { readSourceFile } from '../../data/source-reader';
import { defaultWebsiteSettings, websitePresetFor } from '../../data/website-presets';
import { AnchoredLayer } from '../design-system/AnchoredLayer';
import { MediaSequence } from '../design-system/MediaSequence';
import { SystemContext } from '../design-system/SystemEffects';
import { EmbeddedWebsiteFrame } from '../preview/EmbeddedWebsiteFrame';

const SourceTemplatePreview=lazy(()=>import('./SourceTemplatePreview'));
export type ReadableSource = {kind:'file'; file:SourceFile} | (SourcePreview & {label:string});

type DialogProps={title:string;close:()=>void;trigger:HTMLElement|null;children:ReactNode;wide?:boolean};
export function SourceDialog({title,close,trigger,children,wide}:DialogProps){
  const content=useRef<HTMLDivElement>(null);
  return <Dialog.Root open onOpenChange={value=>{if(!value)close();}}>
    <Dialog.Portal container={document.querySelector<HTMLElement>('.app-root')??undefined}>
      <Dialog.Overlay className="source-reader-overlay"/>
      <Dialog.Content ref={content} className="source-reader" data-wide={wide||undefined} aria-describedby={undefined}
        onEscapeKeyDown={event=>{if(content.current?.querySelector('.ds-anchored-panel'))event.preventDefault();}}
        onCloseAutoFocus={event=>{if(trigger?.isConnected){event.preventDefault();trigger.focus({preventScroll:true});}}}>
        <header><Dialog.Title>{title}</Dialog.Title><Dialog.Close type="button" aria-label="关闭查看器"><X aria-hidden="true"/></Dialog.Close></header>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

function FileContents({file}:{file:SourceFile}){
  const [result,setResult]=useState<{text:string}|{error:string}|null>(null);
  useEffect(()=>{
    let active=true;
    readSourceFile(file).then(text=>{if(active)setResult({text});},()=>{if(active)setResult({error:'本地文件未能载入，可打开上游页面查看。'});});
    return ()=>{active=false;};
  },[file]);
  return <><div className="source-reader-meta"><code>{file.label}</code><a href={file.url} target="_blank" rel="noreferrer">上游页面<ArrowUpRight aria-hidden="true"/></a></div>
    {result&&'text' in result?<pre className="source-reader-code" tabIndex={0} aria-label="文件内容"><code>{result.text}</code></pre>:<p className="source-reader-message" role="status">{result&&'error' in result?result.error:'正在读取文件'}</p>}
  </>;
}

const sampleProjects=directorySources.filter(source=>['open-props','embla','floating-ui'].includes(source.id));
const sortLabels={directory:'目录顺序',name:'名称顺序'} as const;
type SortOrder=keyof typeof sortLabels;
function BehaviorPreview({id,recipe}:{id:'anchored-panel'|'media-sequence';recipe:RecipeV2}){
  const [root,setRoot]=useState<HTMLDivElement|null>(null);
  const spec=useMemo(()=>resolveDesignSystem(recipe),[recipe]);
  const [order,setOrder]=useState<SortOrder>('directory');
  const projects=order==='name'?[...sampleProjects].sort((a,b)=>a.name.localeCompare(b.name,'en')):sampleProjects;
  const reduced=recipe.motion.reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return <div ref={setRoot} className="source-behavior">
    {id==='anchored-panel'?<SystemContext.Provider value={{root,spec}}>
      <div className="source-behavior-title"><strong>参考项目</strong>
        <AnchoredLayer label="更改排序">{close=><div className="source-layer-options">{(Object.keys(sortLabels) as SortOrder[]).map(key=><button key={key} type="button" aria-pressed={order===key} onClick={()=>{setOrder(key);close();}}>{sortLabels[key]}{order===key&&<Check aria-hidden="true"/>}</button>)}</div>}</AnchoredLayer>
      </div>
      <ul className="source-sorted-projects" aria-label={'参考项目，'+sortLabels[order]} aria-live="polite">{projects.map(project=><li key={project.id}><strong>{project.name}</strong><small>{sourceListDetail(project)}</small></li>)}</ul>
    </SystemContext.Provider>:<MediaSequence label="参考项目" reduced={reduced} items={sampleProjects.map(project=>({id:project.id,label:project.name,content:<article className="source-slide"><h3>{project.name}</h3><p>{project.description}</p></article>}))}/>}
  </div>;
}

export default function SourceReader({subject,source,trigger,close,recipe}:{subject:ReadableSource;source:string;trigger:HTMLElement|null;close:()=>void;recipe:RecipeV2}){
  const site=subject.kind==='website'?websitePresetFor(subject.id):undefined;
  const variant=subject.kind==='website'?site?.variants.find(entry=>entry.id===subject.variant):undefined;
  const title=subject.kind==='file'?(subject.file.name??subject.file.label.split('/').at(-1)!):subject.label;
  return <SourceDialog title={source+' · '+title} close={close} trigger={trigger} wide={subject.kind==='website'||subject.kind==='template'||subject.kind==='art'}>
    {subject.kind==='file'&&<FileContents file={subject.file}/>}
    {subject.kind==='website'&&site&&variant&&<EmbeddedWebsiteFrame preset={site} settings={{...defaultWebsiteSettings(site),variantId:variant.id}} title={site.project+' · '+variant.name} width={960} height={620} className="source-website-frame"/>}
    {(subject.kind==='template'||subject.kind==='art')&&<Suspense fallback={<p className="source-reader-message" role="status">正在打开页面</p>}><SourceTemplatePreview subject={subject} title={title} recipe={recipe} close={close}/></Suspense>}
    {subject.kind==='behavior'&&<BehaviorPreview id={subject.id} recipe={recipe}/>}
  </SourceDialog>;
}
