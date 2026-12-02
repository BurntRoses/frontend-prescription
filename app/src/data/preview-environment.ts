import type {RecipeV2} from './catalog';
/** A viewport describes the inspected device, independently of the project's target. */
export function previewRecipe(recipe:RecipeV2,device:string,orientation?:string,inputMode?:string):RecipeV2{
 const touch=device==='phone'||device==='tablet';
 return {...recipe,foundations:{...recipe.foundations,targetDevice:device,inputMode:inputMode??recipe.foundations.inputMode??(touch?'touch':'pointer'),orientation:orientation??(touch?'portrait':'landscape')}};
}
