import {restoreComponentRules} from './component-prescription';
import {normalizePaletteSettings} from './palette-system';
import {normalizeDesignBrief} from './design-brief';
import {migrateDesignLanguage} from './design-system';
import {normalizeResourcePlan} from './resource-plan-state';
import {adoptPresetDesignBaseline} from './preset-design-baselines';
import {artDirectionFor} from './art-directions';
import {copyToneId} from './copy-library';
import {styleEntries,type StyleEntry} from './registry';
import {normalizeWebsiteSettings} from './website-presets';
import {atlasItemFor} from './atlas';
import {saveComponent} from './component-designs';
import {restoreVisualEffects} from './visual-presets';
import {buttonItemId,buttonStyleParameters} from '../components/atlas/buttons/model';
import {specimenAdapter} from './specimen-adapters';
import {foundationDefaults} from './foundations';
import {libraries,scenes,type RecipeV2,initialRecipe,presets} from './catalog';

export type LegacyRecipe = { direction?: string; material?: string; density?: string; radius?: string; font?: string; icon?: string; motion?: string; track?: string; copyTone?: string; spring?: number; accent?: string; references?: string[] };

/** A missing saved recipe can start from defaults. A file import must carry a real selection. */
export function readRecipeFile(value: unknown): RecipeV2 {
 const record = (entry: unknown): entry is Record<string, unknown> =>
  !!entry && typeof entry === 'object' && !Array.isArray(entry);
 if (!record(value)) throw new Error('invalid-recipe');
 if (value.schema === initialRecipe.schema) {
  const fields: Record<string, string[]> = {
   foundations: [...Object.keys(initialRecipe.foundations), ...Object.keys(foundationDefaults), 'actionHierarchy', 'materialLayers'],
   visual: [...Object.keys(initialRecipe.visual), 'paletteSet', 'paletteEdits', 'glassStrength', 'glassFrost', 'styleId'],
   motion: [...Object.keys(initialRecipe.motion), 'artSpeed'],
   content: ['toneId', 'copySetId'], designBrief: ['emphasis', 'colorPolicy', 'foundationRules'],
   designLanguage: ['interaction', 'edges', 'effects', 'locks'], buttonStyle: ['buttonSystem'],
  };
  const lists = ['components', 'componentRules', 'visualEffects', 'referenceSources', 'referenceIds', 'sources'];
  const validShapes = Object.keys(fields).every(key => value[key] === undefined || record(value[key]))
   && lists.every(key => value[key] === undefined || Array.isArray(value[key]));
  const hasChoice = Object.entries(fields).some(([group, keys]) => {
   const settings = value[group];
   return record(settings) && keys.some(key => Object.hasOwn(settings, key));
  }) || lists.some(key => Array.isArray(value[key]) && value[key].length > 0);
  if (validShapes && hasChoice) return normalizeRecipe(value);
 } else if (value.schema === undefined || value.schema === 'frontend-prescription/v1') {
  const keys = ['direction', 'material', 'density', 'radius', 'font', 'icon', 'motion', 'track', 'copyTone'];
  const stringsValid = keys.every(key => value[key] === undefined || typeof value[key] === 'string');
  const refs = value.references;
  if (stringsValid && (refs === undefined || (Array.isArray(refs) && refs.every(id => typeof id === 'string')))
   && (value.spring === undefined || typeof value.spring === 'number')
   && (keys.some(key => typeof value[key] === 'string' && value[key] !== '') || typeof value.spring === 'number' || Array.isArray(refs))) {
   return migrateRecipeV1(value);
  }
 }
 throw new Error('invalid-recipe');
}

export function migrateRecipeV1(value: LegacyRecipe): RecipeV2 {
  const mappedTrack:Record<string,string>={landing:'campaign',product:'product',editorial:'editorial',commerce:'commerce',immersive:'immersive'};
  const scene = scenes.find(s=>s.track===(mappedTrack[value.track??'product']??'product'))??scenes[0];
  return { schema: "frontend-prescription/v2", foundations: { ...foundationDefaults, grid: "12", alignment: "baseline", typeScale: "major", fontFamily: value.font === "technical" ? "mono" : value.font === "editorial" ? "editorial" : value.font === "humanist" ? "humanist" : "system", contrast: "aa", accessibility: "ready", status: "full", reuse: "shared" }, visual: { palette: value.direction === "editorial" ? "paper" : value.direction === "signal" ? "signal" : "ink", material: ({anodized:"metal",enamel:"ink",pixel:"matte"} as Record<string,string>)[value.material??""]??value.material??"matte", geometry: value.radius ?? "balanced", density: value.density ?? "balanced", aspectRatio: "16:10", iconLanguage: value.icon ?? "weight" }, motion: { profile: value.motion ?? "spring", spring: value.spring ?? 62, scrollMode: "section", reducedMotion: false }, content: { toneId: copyToneId(value.copyTone??"direct"), copySetId: "default" }, trackId: mappedTrack[value.track??"product"]??"product", templateId: scene.template, sceneId: scene.id, sources: (value.references??[]).filter(id=>libraries.some(l=>l.id===id)), referenceIds: (value.references??[]).filter(id=>typeof id==='string'), compliance: {} };
}

export function normalizeRecipe(value:unknown):RecipeV2 {
 if(!value||typeof value!=='object')return structuredClone(initialRecipe);
 const {buttonStyle,componentRules,visualEffects,referenceSources,...v}=value as Partial<RecipeV2>&{buttonStyle?:unknown;componentRules?:unknown;visualEffects?:unknown;referenceSources?:unknown};
 if(v.schema!=='frontend-prescription/v2')return migrateRecipeV1(value as LegacyRecipe);
 // Old workbenches kept manual references and dependency credits in one list.
 const credits = Array.isArray(v.sources) ? v.sources.filter(id=>typeof id==='string') : initialRecipe.sources;
 const referenceIds = Array.isArray(referenceSources)
  ? referenceSources.flatMap(entry=>typeof entry?.id==='string'?[entry.id]:[])
  : Array.isArray(v.referenceIds) ? v.referenceIds.filter(id=>typeof id==='string') : Array.isArray(v.sources) ? credits : [];
 const scene=scenes.find(s=>s.id===v.sceneId)??scenes[0];
 const normalized:RecipeV2={...initialRecipe,...v,sources:credits,referenceIds:[...new Set(referenceIds)],systemPresetId:v.systemPresetId==='liquid-glass-system'&&!v.website&&!v.artDirection&&v.components?.some(component=>component.id==='rdev-glass/refraction-engine')?v.systemPresetId:undefined,artDirection:artDirectionFor(v.artDirection?.id)?{id:v.artDirection!.id}:undefined,website:normalizeWebsiteSettings(v.website),foundations:{...foundationDefaults,...initialRecipe.foundations,...v.foundations,focusStyle:v.foundations?.focusStyle==='text'?'text':'surface'},visual:{...initialRecipe.visual,...v.visual,styleId:styleEntries.some(e=>e.id===v.visual?.styleId)?v.visual!.styleId:'upstream-tasks'},components:(v.components??[]).filter(c=>{const item=atlasItemFor(c.id);return item&&specimenAdapter(item);}),motion:{...initialRecipe.motion,...v.motion},content:{...initialRecipe.content,...v.content,toneId:copyToneId(v.content?.toneId??initialRecipe.content.toneId)},compliance:v.compliance??{},sceneId:scene.id,templateId:scene.template};
 let result=normalized;
 if(!v.components&&buttonStyle&&typeof buttonStyle==='object'&&'buttonSystem' in buttonStyle&&buttonStyle.buttonSystem===true){
  const item=atlasItemFor(buttonItemId);
  if(item)result=saveComponent(normalized,item,'filled','default','project',buttonStyleParameters(buttonStyle as Record<string,string|number|boolean>));
 }
 if(!v.components)result=restoreComponentRules(restoreVisualEffects(result,visualEffects),componentRules);
 return {...result,visual:normalizePaletteSettings(result.visual),designBrief:normalizeDesignBrief(v.designBrief),designLanguage:migrateDesignLanguage(result),resourcePlan:v.resourcePlan?normalizeResourcePlan(v.resourcePlan):undefined};
}
export function defaultRecipe(): RecipeV2 {
 return normalizeRecipe(applyScene(structuredClone(initialRecipe),'scene-001'));
}
export function loadRecipe():RecipeV2 {
 const injected=(window as Window & {__FRONTEND_RECIPE__?:RecipeV2}).__FRONTEND_RECIPE__;
 if(injected)return normalizeRecipe(injected);
 try {const saved=localStorage.getItem('frontend-prescription-v2')??localStorage.getItem('frontend-prescription');const r=saved?normalizeRecipe(JSON.parse(saved)):defaultRecipe();const id=location.hash.startsWith('#/template/')?location.hash.split('/')[2]:undefined;return id?applyScene(r,id):r;}catch{return defaultRecipe();}
}
/** Copy only edited groups; component drafts and untouched axes keep their identity. */
export function mergeUnlocked(recipe:RecipeV2,values:Record<string,string>):RecipeV2 {
 let result = recipe;
 for (const [path, value] of Object.entries(values)) {
  if (recipe.overrides?.includes(path)||recipe.designLanguage?.locks?.includes(path)) continue;
  const [group, key] = path.split('.');
  const current = result[group as keyof RecipeV2];
  if (key) {
   const fields = current as unknown as Record<string, unknown>;
   if (fields[key] === value) continue;
   result = { ...result, [group]: { ...fields, [key]: value } };
  } else if (current !== value) result = { ...result, [group]: value };
 }
 return result;
}
export function applyScene(recipe:RecipeV2,id:string):RecipeV2 {
 const scene=scenes.find(s=>s.id===id);if(!scene)return recipe;
 const next=mergeUnlocked(recipe,{'visual.palette':scene.palette,'visual.material':scene.material,'visual.art':scene.art,'content.toneId':copyToneId(scene.tone),trackId:scene.track});return {...next,sceneId:id,templateId:scene.template};
}
export function applyPreset(recipe:RecipeV2,id:string):RecipeV2 {
 const p=presets.find(p=>p.id===id);if(!p)return recipe;return mergeUnlocked(recipe,{'visual.palette':p.palette,'visual.material':p.material,'visual.geometry':p.geometry,'visual.density':p.density,'visual.art':p.art,'foundations.fontFamily':p.font,'motion.profile':p.motion});
}

export function applyStyleRecipe(recipe:RecipeV2,e:StyleEntry):RecipeV2 {
 const next=mergeUnlocked(recipe,{'visual.palette':e.palette,'visual.material':e.material,'visual.geometry':e.geometry,'visual.density':e.density,'visual.art':e.art,'foundations.fontFamily':e.font,'motion.profile':e.motion});
 return adoptPresetDesignBaseline({...next,compositionId:undefined,systemPresetId:undefined,website:undefined,artDirection:undefined,visual:{...next.visual,styleId:e.id},sources:[...new Set([...recipe.sources,...e.sources])]},e.id);
}
