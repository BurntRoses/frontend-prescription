import { Check, Copy, DownloadSimple, Plus, X } from '@phosphor-icons/react';
import { useState, type Dispatch, type SetStateAction } from 'react';
import type { RecipeV2 } from '../../data/catalog';
import { downloadFile } from '../../data/downloads';
import { selectedReferenceSources, referencesMarkdown } from '../../data/reference-sources';
import { resourceFrameworks } from '../../data/resource-framework';
import { compositionPatterns } from '../../data/resource-framework/patterns';
import { resolveResourcePlan, resourcePlanDocument } from '../../data/resource-framework/resolve';
import { normalizeResourcePlan, planFrameworkIds, setPlanDecision, setPlanPattern, togglePlanBranch, togglePlanFramework } from '../../data/resource-plan-state';
import { ActionButton, SelectControl } from '../StudioControls';

export default function SourcePlan({recipe,setRecipe}:{recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>}) {
  const [active,setActive]=useState('');
  const plan=normalizeResourcePlan(recipe.resourcePlan);
  const ids=planFrameworkIds(plan);
  const pattern=compositionPatterns.find(item=>item.id===plan.patternId);
  const framework=resourceFrameworks.find(item=>item.id===active);
  const chosen=resourceFrameworks.filter(item=>ids.includes(item.id));
  const references=selectedReferenceSources(recipe);
  const copy=()=>{
    const document=resourcePlanDocument(recipe,{includeEffects:false});
    return navigator.clipboard.writeText([document,referencesMarkdown(references)].filter(Boolean).join('\n\n'));
  };
  const exportJson=()=>downloadFile('实现参考方案.json',JSON.stringify({...resolveResourcePlan(recipe,{includeEffects:false}),selectedSources:references},null,2));
  return <div className="source-plan-body">
    <div className="source-plan-fields"><label><span>按任务组合</span><SelectControl label="按任务组合" value={plan.patternId??'none'} onChange={id=>setRecipe(current=>setPlanPattern(current,id==='none'?'':id))} options={[{id:'none',label:'自行组合'},...compositionPatterns]}/></label>
      {pattern&&<div className="source-plan-branches"><span>{pattern.goal}</span>{pattern.branches.map(branch=><button type="button" key={branch.id} aria-pressed={plan.branches.includes(branch.id)} onClick={()=>setRecipe(current=>togglePlanBranch(current,branch.id))}>{branch.label}{plan.branches.includes(branch.id)?<Check aria-hidden="true"/>:<Plus aria-hidden="true"/>}</button>)}</div>}
      <label><span>添加交互规范</span><SelectControl label="添加交互规范" value={active||'none'} onChange={id=>setActive(id==='none'?'':id)} options={[{id:'none',label:'选择规范'},...resourceFrameworks]}/></label>
      {framework&&<div className="source-plan-choice"><p>{framework.goal}</p><button className="source-save" type="button" aria-pressed={ids.includes(framework.id)} onClick={()=>setRecipe(current=>togglePlanFramework(current,framework.id))}>{ids.includes(framework.id)?<Check aria-hidden="true"/>:<Plus aria-hidden="true"/>}{ids.includes(framework.id)?'已选用':'选用规范'}</button>
        {ids.includes(framework.id)&&framework.decisions.map(decision=><label key={decision.id}><span>{decision.label}</span><SelectControl label={decision.label} options={[{id:'none',label:'由目标项目决定'},...decision.options]} value={plan.decisions[framework.id+'/'+decision.id]??'none'} onChange={id=>setRecipe(current=>setPlanDecision(current,framework.id,decision.id,id==='none'?'':id))}/></label>)}
      </div>}
    </div>
    {!!chosen.length&&<div className="source-plan-chosen"><strong>已选规范</strong>{chosen.map(item=><button type="button" key={item.id} aria-label={'移除'+item.label} onClick={()=>setRecipe(current=>togglePlanFramework(current,item.id))}>{item.label}<X aria-hidden="true"/></button>)}</div>}
    <div className="source-plan-actions"><span>{references.length} 个来源 · {chosen.length} 条规范</span><ActionButton quiet onAction={copy} success="已复制"><Copy aria-hidden="true"/>复制方案</ActionButton><ActionButton quiet onAction={exportJson} success="已导出"><DownloadSimple aria-hidden="true"/>导出 JSON</ActionButton></div>
  </div>;
}
