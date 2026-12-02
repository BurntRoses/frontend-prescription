import {exportDesignSystemProject,exportDesignSystemHtml} from '../../data/design-system-export';
import {Disclosure} from '../studio/Disclosure';
import {Panel} from '../studio/ControlPrimitives';
import type {Dispatch,SetStateAction} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {useMemo,useRef,useState} from 'react';
import {Copy,DownloadSimple,Code,FileText} from '@phosphor-icons/react';
import {artDirectionFor} from '../../data/art-directions';
import {websitePresetFor} from '../../data/website-presets';
import {styleEntries} from '../../data/registry';
import {readRecipeFile} from '../../data/recipe';
import {createRecipeJson,createImplementationPrompt,createPrescriptionDocument as designSpecification} from '../../data/recipe-serialization';
import {exportProject,exportPortable,exportGallery,downloadFile as download} from '../../data/downloads';
import {SegmentedControl} from '../studio/SegmentedControl';
import {ActionButton} from '../StudioControls';
const formats=[{id:'prompt',label:'实现提示词'},{id:'json',label:'JSON'},{id:'specification',label:'设计规范'}] as const;
export default function ExportView({recipe,setRecipe}:{recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>}) {
 const [tab,setTab]=useState<typeof formats[number]['id']>('prompt'),[importState,setImportState]=useState<'idle'|'loading'|'done'|'error'>('idle');
 const importer=useRef<HTMLInputElement>(null);
 const importRequest=useRef(0);
 const payload=useMemo(()=>createRecipeJson(recipe),[recipe]),prompt=useMemo(()=>createImplementationPrompt(recipe),[recipe]),specification=useMemo(()=>designSpecification(recipe),[recipe]);
 const website=websitePresetFor(recipe.website?.presetId),currentName=recipe.systemPresetId?'液态玻璃':artDirectionFor(recipe.artDirection?.id)?.name??website?.name??styleEntries.find(entry=>entry.id===recipe.visual.styleId)?.name??'组件组合';
 async function importRecipe(file:File) {
  const request=++importRequest.current;
  setImportState('loading');
  try {
   const next=readRecipeFile(JSON.parse(await file.text()));
   if(request!==importRequest.current)return;
   setRecipe(next);
   setImportState('done');
  } catch {
   if(request===importRequest.current)setImportState('error');
  }
 }
 return <div className="delivery-export">
  <Panel className="delivery-export-group"><header><h2>交给 Agent</h2></header><div className="delivery-export-actions"><ActionButton onAction={()=>download('DESIGN.md',specification,'text/markdown;charset=utf-8')} success="已导出"><FileText size={18}/>下载规范 Markdown</ActionButton><ActionButton quiet onAction={()=>download('前端处方.json',payload)} success="已导出"><DownloadSimple size={18}/>下载处方 JSON</ActionButton><ActionButton quiet onAction={()=>navigator.clipboard.writeText(prompt)} success="已复制"><Copy size={18}/>复制实现提示词</ActionButton></div></Panel>
  <Disclosure className="delivery-details" title="资产交付"><div className="delivery-export-actions"><ActionButton quiet onAction={()=>exportDesignSystemProject(recipe)} success="已导出"><Code size={18}/>共享样本工程</ActionButton><ActionButton quiet onAction={()=>exportDesignSystemHtml(recipe)} success="已导出"><DownloadSimple size={18}/>共享样本 HTML</ActionButton><ActionButton quiet onAction={()=>exportProject(recipe,'preset')} success="已导出"><Code size={18}/>{website?'网站源码':currentName+'源码'}</ActionButton><ActionButton quiet onAction={()=>exportPortable(recipe)} success="已导出"><DownloadSimple size={18}/>预设 HTML</ActionButton><ActionButton quiet onAction={()=>exportGallery(recipe)} success="已导出"><DownloadSimple size={18}/>离线工作台</ActionButton></div></Disclosure>
  <div className="delivery-import">
   <button type="button" className="delivery-import-button" onClick={()=>importer.current?.click()}>导入处方</button>
   <span role="status" data-error={importState==='error'}>{importState==='error'?'文件格式有误，当前处方已保留。':importState==='done'?'已导入':importState==='loading'?'正在导入…':''}</span>
   <input ref={importer} className="delivery-import-input" type="file" accept="application/json,.json" aria-label="导入处方文件" onChange={e=>{const file=e.target.files?.[0];if(file)void importRecipe(file);e.target.value='';}}/>
  </div>
  <Disclosure className="delivery-details" title="处方内容"><div className="delivery-details-body">
    <SegmentedControl className="delivery-format-switch" label="处方格式" value={tab} onChange={setTab} options={formats}/>
    <pre className="delivery-code" role="region" aria-label={`处方正文（${formats.find(format=>format.id===tab)!.label}）`} tabIndex={0}><code>{tab==='json'?payload:tab==='specification'?specification:prompt}</code></pre>
  </div></Disclosure>

 </div>;
}
