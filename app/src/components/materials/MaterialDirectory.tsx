import type {Dispatch,SetStateAction} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {ComponentAtlas,type DirectoryCollection} from '../atlas/ComponentAtlas';
export const materialGroups:DirectoryCollection[]=[{id:'glass',label:'液态玻璃',ids:['rdev-glass/refraction-engine']},{id:'paper',label:'纸面',ids:['paper-shaders/paper-texture']},{id:'metal',label:'液态金属',ids:['paper-shaders/liquid-metal']},{id:'solid',label:'立体材质',ids:['drei/meshtransmissionmaterial']}];
export const lightGroups:DirectoryCollection[]=[{id:'light',label:'光束',ids:['paper-shaders/god-rays']},{id:'flow',label:'流体',ids:['paper-shaders/warp','paper-shaders/metaballs']},{id:'field',label:'色场',ids:['paper-shaders/mesh-gradient','paper-shaders/grain-gradient']}];
const materialIds=materialGroups.flatMap(group=>group.ids??[]);
const lightIds=lightGroups.flatMap(group=>group.ids??[]);
export function MaterialDirectory({recipe,setRecipe,mode='materials'}:{recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>;mode?:'materials'|'light'}){
 return <div className="material-directory"><ComponentAtlas recipe={recipe} setRecipe={setRecipe} scopeIds={mode==='light'?lightIds:materialIds} embedded flat autoSelect={false}/></div>;
}
