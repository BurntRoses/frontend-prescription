import type { RecipeV2 } from './catalog';
import { curatedResources } from './curated';
const upstream=import.meta.glob('../vendor/curated/**/*',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
/** Source archives accompany only the resources selected by this recipe. */
export function withCuratedSources(recipe:RecipeV2,files:Record<string,string>):Record<string,string>{
 const selected=curatedResources.filter(resource=>recipe.sources.includes(resource.id));
 if(!selected.length)return files;
 const exportPath=(path:string)=>path.replace(/^src\/vendor\//,'upstream/');
 const metadata=selected.map(resource=>({...resource,licensePath:exportPath(resource.licensePath),provenancePath:exportPath(resource.provenancePath),files:resource.files.map(file=>({...file,path:exportPath(file.path)}))}));
 const result:Record<string,string>={...files,'curated.sources.json':JSON.stringify(metadata,null,2)};
 for(const resource of selected)for(const [path,content]of Object.entries(upstream)){
  if(path.startsWith('../vendor/curated/'+resource.id+'/'))result[path.replace('../vendor/','upstream/')]=content;
 }
 return result;
}
