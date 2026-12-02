import {useEffect,useId,useState,type Dispatch,type SetStateAction} from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as Popover from '@radix-ui/react-popover';
import {useControlPortal} from '../studio/useControlPortal';
import {Check,CaretDown} from '@phosphor-icons/react';
import {palettes,type RecipeV2} from '../../data/catalog';
import {choosePalette,editPalette,paletteFor,paletteRoles,selectedPalettes,type PaletteRole} from '../../data/palette-system';
import {resolveFoundation} from '../../data/foundations';
function ColorField({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}){
 const [draft,setDraft]=useState(value),valid=/^#[\da-f]{6}$/i.test(draft);
 useEffect(()=>setDraft(value),[value]);
 const id = useId();
 return <div className="palette-role"><label htmlFor={id}>{label}</label><span className="palette-color-field">
   <input aria-label={label+'色值选择'} type="color" value={value} onChange={e=>onChange(e.target.value)}/>
   <input id={id} type="text" aria-label={label+'色值'} spellCheck={false} value={draft} maxLength={7} aria-invalid={!valid} onChange={e=>{setDraft(e.target.value);if(/^#[\da-f]{6}$/i.test(e.target.value))onChange(e.target.value);}} onBlur={()=>{if(!valid)setDraft(value);}}/>
 </span></div>;
}
export function PaletteEditor({recipe,setRecipe}:{recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>}){
 const selected=selectedPalettes(recipe),active=paletteFor(recipe),colors=resolveFoundation(recipe).colors;
 const raw={background:active.colors[1],ink:active.colors[0],accent:active.colors[2],surface:active.surface??colors.surface};
 const {container,attachTrigger}=useControlPortal();
 return <section className="direct-field palette-editor" data-axis="visual.palette"><h2>参考色卡</h2>
  <div className="direct-palette-line"><Popover.Root><Popover.Trigger asChild>
   <button ref={attachTrigger} type="button" className="palette-pick" aria-label={'选择色卡，当前'+active.label}>
    <span className="palette-chips" aria-hidden="true">{active.colors.map((c,i)=><i key={i} style={{background:c}}/>)}</span>{active.label}<CaretDown size={14}/>
   </button></Popover.Trigger><Popover.Portal container={container}><Popover.Content className="palette-choices-popup" align="start" sideOffset={4} collisionPadding={8} aria-label="选择或保留色卡">
    <div className="palette-menu-head" aria-hidden="true"><span>当前配色</span><span>保留</span></div>
    {palettes.map(p=>{const palette=paletteFor(recipe,p.id),current=p.id===recipe.visual.palette;return <div key={p.id} className="palette-menu-item">
     <Popover.Close asChild><button type="button" aria-label={'选用'+p.label+'色卡'} aria-pressed={current} onClick={()=>setRecipe(r=>choosePalette(r,p.id))}><span className="palette-chips" aria-hidden="true">{palette.colors.map((c,i)=><i key={i} style={{background:c}}/>)}</span>{palette.label}<Check className="palette-active-mark" size={14} weight="bold" aria-hidden="true"/></button></Popover.Close>
     <Checkbox.Root aria-label={'保留配色：'+p.label} title={selected.length===1&&current?'至少保留一套配色':selected.includes(p.id)?'从备选移除':'保留为备选'} checked={selected.includes(p.id)} disabled={selected.length===1&&current} onCheckedChange={()=>setRecipe(r=>choosePalette(r,p.id,false))}><Checkbox.Indicator><Check size={15}/></Checkbox.Indicator></Checkbox.Root>
    </div>;})}
   </Popover.Content></Popover.Portal></Popover.Root>
   <small>已选 {selected.length} 套</small>
  </div>
  <div className="direct-palette-colors">{paletteRoles.map(role=><ColorField key={role.id} label={role.label} value={raw[role.id]} onChange={value=>setRecipe(r=>editPalette(r,role.id as PaletteRole,value))}/>)}</div>
 </section>;
}
