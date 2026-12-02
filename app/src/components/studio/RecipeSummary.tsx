import {useMemo,useRef,useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {CaretRight,FloppyDisk,X} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import {buttonPressLabels} from '../../data/button-motion';
import {axisValue,designSteps,stepAxes,stepDecisions,selectedDecision} from '../../data/design-steps';
import {effectDefinitions,resolveDesignSystem} from '../../data/design-system';
import {selectedVisualEffects} from '../../data/visual-presets';
import {composeRoute,resourceRoute,type SavedPreset} from '../../data/studio';
import type {Navigate} from './StudioNavigation';
import {ActionButton} from '../StudioControls';
import {IconButton} from './ControlPrimitives';
import '../../styles/delivery-ux.css';
import '../../styles/design-builder.css';
import '../../styles/prescription-review.css';

const saveTriggerId='review-save-preset';

export function RecipeSummary({recipe,navigate,onSave}:{recipe:RecipeV2;navigate:Navigate;onSave:()=>void}) {
  const spec=useMemo(()=>resolveDesignSystem(recipe),[recipe]);
  const effects=[...spec.effects.map(effect=>({id:`standard-${effect.id}-${effect.variant}`,label:effectDefinitions[effect.id].variants.find(variant=>variant.id===effect.variant)?.label??effect.name})),
    ...selectedVisualEffects(recipe).map(effect=>({id:effect.id,label:effect.name}))];
  return <section className="prescription-summary" aria-label="已应用的设置">
    <header><h2>已应用的设置</h2><button id={saveTriggerId} className="review-save" onClick={onSave} type="button" aria-haspopup="dialog"><FloppyDisk size={16} aria-hidden="true"/>保存为预设</button></header>
    <ul>{designSteps.map(step=>{
      const choices=stepDecisions[step.id].filter(decision=>decision.id!=='states').map(decision=>selectedDecision(recipe,decision)?.label).filter(Boolean);
      const values=stepAxes[step.id].map(axis=>{
        const value=axisValue(recipe,axis);
        let label=axis.options.find(option=>option.id===value)?.label??String(value);
        const paths=[axis.path];
        if(axis.path==='designLanguage.interaction.press'){
          const {mode}=spec.rules.motion.button;
          label=buttonPressLabels[mode];
          if(mode!=='surface')paths.push('designLanguage.interaction.release');
          if(mode==='spring')label+=`（${spec.rules.motion.spring}/100）`;
        }
        return label+(spec.locks.some(lock=>paths.includes(lock.path))?'（锁定）':'');
      });
      if(step.id==='interaction'&&spec.rules.motion.reduced)values.push('减少动态');
      return <li key={step.id}>
        <button type="button" className="review-section-link" onClick={()=>navigate(composeRoute('language',step.id))}>
          <strong>{step.label}</strong><span>{step.id==='effects'?(effects.length?`${effects.length} 款效果`:'基础表面'):[...choices,...values].join(' · ')}</span><CaretRight aria-hidden="true" size={14}/>
        </button>
        {step.id==='effects'&&effects.length>0&&<div className="review-effect-links" aria-label="已应用的效果">{effects.map(effect=><button type="button" key={effect.id} onClick={()=>navigate(resourceRoute('visuals',effect.id))}>{effect.label}</button>)}</div>}
      </li>;
    })}</ul>
  </section>;
}
export function SavePresetDialog({recipe,onSave,onClose}:{recipe:RecipeV2;onSave:(preset:SavedPreset)=>void;onClose:()=>void}){
 const [name,setName]=useState('');
 const [trigger]=useState(()=>document.getElementById(saveTriggerId));
 const savedName=useRef('');
 const host=trigger?.closest<HTMLElement>('.studio-app');
 function restoreFocus(event:Event){
   event.preventDefault();
   if(!savedName.current){trigger?.focus();return;}
   // Saving navigates to the preset library and unmounts the original trigger.
   const library=host?.querySelector<HTMLElement>('.preset-library');
   const newPreset=library?.querySelector<HTMLButtonElement>(`.preset-choice[aria-label="${CSS.escape(savedName.current)}"]`);
   (newPreset??library?.querySelector<HTMLElement>('.preset-search-toggle'))?.focus();
 }
 function save(){
   const trimmed=name.trim();
   if(!trimmed)return;
   savedName.current=trimmed;
   onSave({id:crypto.randomUUID(),name:trimmed,savedAt:new Date().toISOString(),recipe:structuredClone(recipe)});
   onClose();
 }
 return <Dialog.Root open onOpenChange={open=>{if(!open)onClose();}}>
   <Dialog.Portal container={host}><Dialog.Overlay className="registry-modal-overlay"/>
     <Dialog.Content className="save-preset-dialog" aria-describedby={undefined} onCloseAutoFocus={restoreFocus}>
       <header><Dialog.Title>保存预设</Dialog.Title>
         <Dialog.Close asChild><IconButton className="save-preset-close" label="关闭保存预设"><X size={18} aria-hidden="true"/></IconButton></Dialog.Close>
       </header>
       <label><span>名称</span><input autoFocus aria-label="预设名称" value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>{
         if(e.key==='Enter'&&!e.nativeEvent.isComposing&&name.trim()){e.preventDefault();save();}
       }}/></label>
       <ActionButton disabled={!name.trim()} success="已保存" onAction={save}><FloppyDisk size={16} aria-hidden="true"/>保存预设</ActionButton>
     </Dialog.Content>
   </Dialog.Portal>
 </Dialog.Root>;
}
