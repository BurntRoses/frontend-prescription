import type {RecipeV2} from './catalog';

const keys:Record<string,string[]>={
 'liquid-glass-system':['prescription-landmarks-v2','prescription-glass-controls'],
 'upstream-tasks':['prescription-shadcn-tasks-v1','prescription-shadcn-sidebar'],
 'upstream-dashboard':['prescription-preset-shadcn-dashboard','prescription-dashboard-table','prescription-shadcn-sidebar'],
 'mantine-team':['prescription-mantine-team-members','prescription-mantine-team-notifications','prescription-mantine-team-profile'],
 'mantine-contact':['prescription-mantine-contact-draft','prescription-mantine-contact-inquiries'],
 'material-signin':['prescription-preset-material-signin'],
 'material-checkout':['prescription-preset-material-checkout'],
 'material-editorial':['prescription-preset-material-editorial-v1','prescription-preset-editorial-articles-v2'],
 'material-marketing':['prescription-preset-material-marketing-feature-v1','prescription-preset-material-marketing-project-v1'],
};
export function templateStateKeys(recipe:RecipeV2){
 return recipe.systemPresetId?keys[recipe.systemPresetId]??[]:recipe.artDirection?['prescription-art-v1-'+recipe.artDirection.id]:keys[recipe.visual.styleId??'upstream-tasks']??[];
}
export function captureTemplateState(recipe:RecipeV2):Record<string,string>{
 if(typeof window==='undefined')return {};
 window.dispatchEvent(new Event('prescription:flush-drafts'));
 return Object.fromEntries(templateStateKeys(recipe).flatMap(key=>{
  const value=localStorage.getItem(key);return value===null?[]:[[key,value]];
 }));
}
export function resetTemplateState(recipe:RecipeV2){
 window.dispatchEvent(new Event('prescription:flush-drafts'));
 templateStateKeys(recipe).forEach(key=>localStorage.removeItem(key));
}
/** Seed once; subsequent edits in the exported project remain local and persistent. */
export function templateStateScript(state:Record<string,string>){
 const json=JSON.stringify(state).replace(/</g,'\\u003c');
 return 'for(const [key,value] of Object.entries('+json+')){if(localStorage.getItem(key)===null)localStorage.setItem(key,value);}';
}
export function withTemplateState(recipe:RecipeV2,files:Record<string,string>){
 files['src/template-state.json']=JSON.stringify(captureTemplateState(recipe),null,2);
 files['src/data/template-state-seed.ts']='import state from "../template-state.json";\nfor(const [key,value] of Object.entries<string>(state)){if(localStorage.getItem(key)===null)localStorage.setItem(key,value);}\n';
 files['src/main.tsx']='import "./data/template-state-seed";\n'+files['src/main.tsx'];
 return files;
}
