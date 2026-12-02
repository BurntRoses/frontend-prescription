import {palettes,type RecipeV2} from './catalog';
export type PaletteRole='background'|'ink'|'accent'|'surface';
export type PaletteEdit=Partial<Record<PaletteRole,string>>;
export const paletteRoles=[{id:'background',label:'背景'},{id:'surface',label:'表面'},{id:'ink',label:'文字'},{id:'accent',label:'强调'}] as const;
const valid=(value:unknown):value is string=>typeof value==='string'&&/^#[\da-f]{6}$/i.test(value);
export function paletteFor(recipe:RecipeV2,id=recipe.visual.palette){
 const base=palettes.find(p=>p.id===id)??palettes[0],edit=recipe.visual.paletteEdits?.[base.id]??{};
 return {...base,colors:[valid(edit.ink)?edit.ink:base.colors[0],valid(edit.background)?edit.background:base.colors[1],valid(edit.accent)?edit.accent:base.colors[2]],surface:valid(edit.surface)?edit.surface:undefined};
}
export function selectedPalettes(recipe:RecipeV2){
 return [...new Set([recipe.visual.palette,...(recipe.visual.paletteSet??[])])].filter(id=>palettes.some(p=>p.id===id));
}
export function normalizePaletteSettings(visual:RecipeV2['visual']):RecipeV2['visual']{
 const palette=palettes.some(p=>p.id===visual.palette)?visual.palette:palettes[0].id;
 const edits=Object.fromEntries(Object.entries(visual.paletteEdits??{}).filter(([id])=>palettes.some(p=>p.id===id)).map(([id,edit])=>[id,Object.fromEntries(paletteRoles.flatMap(({id:role})=>valid(edit?.[role])?[[role,edit[role].toLowerCase()]]:[]))]));
 return {...visual,palette,...(visual.paletteSet?{paletteSet:[...new Set([palette,...visual.paletteSet])].filter(id=>palettes.some(p=>p.id===id))}:{}),...(visual.paletteEdits?{paletteEdits:edits}:{})};
}
/** Active scheme and retained alternatives are separate choices. */
export function choosePalette(recipe:RecipeV2,id:string,activate=true):RecipeV2{
 if(!palettes.some(p=>p.id===id))return recipe;
 const previous=selectedPalettes(recipe),selected=activate?[...new Set([...previous,id])]:previous.includes(id)?previous.filter(key=>key!==id):[...previous,id];
 if(!selected.length)return recipe;
 const palette=activate?id:selected.includes(recipe.visual.palette)?recipe.visual.palette:selected[0];
 return {...recipe,visual:{...recipe.visual,palette,paletteSet:selected},overrides:[...new Set([...(recipe.overrides??[]),'visual.palette','visual.paletteSet'])]};
}
export function editPalette(recipe:RecipeV2,role:PaletteRole,color:string):RecipeV2{
 if(!valid(color))return recipe;
 const id=recipe.visual.palette;
 return {...recipe,visual:{...recipe.visual,paletteEdits:{...recipe.visual.paletteEdits,[id]:{...recipe.visual.paletteEdits?.[id],[role]:color.toLowerCase()}}},overrides:[...new Set([...(recipe.overrides??[]),'visual.paletteEdits'])]};
}
