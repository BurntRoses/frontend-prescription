import {createCopyDocument,createCopyPrescription} from './copy';
import {strToU8} from 'fflate';
import {createArchive} from './archive';
import type {RecipeV2} from './catalog';
import {downloadFile,portableDocument} from './downloads';
import {withTemplateState} from './template-state';
export {downloadFile} from './downloads';

async function downloadArchive(name:string,files:Record<string,string|Uint8Array>){
 const archive=await createArchive(files);
 downloadFile(name,archive.slice().buffer as ArrayBuffer,'application/zip');
}

/** Load only the generator needed by this export. */
export async function exportProject(recipe:RecipeV2,mode:'scene'|'preset'='scene'){
 if(recipe.systemPresetId==='liquid-glass-system'){
  const {componentProjectFiles}=await import('./component-export');
  await downloadArchive('liquid-glass-system-react-vite.zip',withTemplateState(recipe,componentProjectFiles({...recipe,components:recipe.components?.filter(component=>component.id==='rdev-glass/refraction-engine')})));
  return;
 }
 if(recipe.website&&!recipe.artDirection){
  const {websiteProjectFiles}=await import('./website-project');
  const files=await websiteProjectFiles(recipe.website);
  files['COPY.md']=strToU8(createCopyDocument(recipe));
  files['copy.prescription.json']=strToU8(JSON.stringify(createCopyPrescription(recipe),null,2));
  await downloadArchive(recipe.website.presetId+'-'+recipe.website.variantId+'-website.zip',files);
  return;
 }
 const files=recipe.artDirection
  ?(await import('./art-direction-export')).artDirectionProjectFiles(recipe)
  :(await import('./preset-export')).presetTemplateFiles(recipe);
 const name=recipe.artDirection?recipe.artDirection.id:mode==='preset'?(recipe.visual.styleId??'upstream-tasks'):recipe.sceneId;
 await downloadArchive(name+'-react-vite.zip',withTemplateState(recipe,files));
}

export async function exportPortable(recipe:RecipeV2,templateOnly=true){
 if(templateOnly){
  const {standaloneTemplate}=await import('./standalone-export');
  const html=await standaloneTemplate(recipe);
  downloadFile((recipe.systemPresetId??recipe.artDirection?.id??recipe.website?.presetId??recipe.visual.styleId??recipe.sceneId)+'.html',html,'text/html;charset=utf-8');
  return;
 }
 const html=await portableDocument({__FRONTEND_RECIPE__:recipe,__FRONTEND_TEMPLATE_ONLY__:templateOnly},'前端处方');
 downloadFile(templateOnly?(recipe.artDirection?.id??recipe.visual.styleId??recipe.sceneId)+'.html':'前端处方.html',html,'text/html;charset=utf-8');
}
