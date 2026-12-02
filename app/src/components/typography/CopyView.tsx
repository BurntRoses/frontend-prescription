import {useMemo,type Dispatch,type SetStateAction} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {Copy,DownloadSimple} from '@phosphor-icons/react';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import {SelectControl,ActionButton} from '../StudioControls';
import {downloadFile as download} from '../../data/downloads';
import {copyExamples,copyTones,copyToneId,copyContext,copyForTone,selectCopy,createCopyPrescription,createCopyDocument} from '../../data/copy';
type Update=(path:string,value:string|number|boolean)=>void;
export function CopyView({recipe,update,setRecipe}:{recipe:RecipeV2;update:Update;setRecipe?:Dispatch<SetStateAction<RecipeV2>>;view:'draft'|'original';setView:(view:'draft'|'original')=>void}) {
 const toneId=copyToneId(recipe.content.toneId),copySetId=recipe.content.copySetId;
 const context=useMemo(()=>copyContext(recipe),[copySetId,toneId]);
 const tone=copyTones.find(item=>item.id===toneId)!;
 const toneOptions=useMemo(()=>copyTones.map(item=>({id:item.id,label:item.label,visual:<span className="copy-tone-headline">{copyForTone(recipe,item.id).title}</span>})),[copySetId]);
 const choose=(patch:{toneId?:string;copySetId?:string})=>{if(setRecipe)setRecipe(current=>selectCopy(current,patch));else for(const [key,value]of Object.entries(patch))update('content.'+key,value);};
 const examples=[...copyExamples.map(item=>({id:item.id,label:item.label})),...(!copyExamples.some(item=>item.id===context.id)?[{id:context.id,label:context.label}]:[])];
 return <div className="delivery-copy"><div className="delivery-copy-context"><SelectControl label="使用场景" value={context.id} onChange={id=>choose({copySetId:id})} options={examples}/></div><ChoiceGroup className="delivery-tone-choices copy-tone-samples" label="文案风格" value={toneId} variant="visual" onChange={id=>choose({toneId:id})} options={toneOptions}/><div className="copy-guidelines"><h3>表达准则</h3><ul>{tone.principles.map(rule=><li key={rule}>{rule}</li>)}</ul><p><strong>避免</strong>{tone.avoid}</p></div><div className="delivery-copy-actions"><ActionButton quiet onAction={()=>navigator.clipboard.writeText(createCopyDocument(recipe))} success="已复制"><Copy size={17}/>复制处方</ActionButton><ActionButton quiet onAction={()=>download('文案处方.json',JSON.stringify(createCopyPrescription(recipe),null,2))} success="已导出"><DownloadSimple size={17}/>导出处方</ActionButton></div></div>;
}
