import {componentRulesDocument, selectedComponentRules} from './component-prescription';
import {designSystemDocument,resolveDesignSystem,migrateDesignLanguage} from './design-system';
import {compositionPlan} from './composition-plan';
import {appliedButtonStyle,buttonStyleDocument,resolveButtonParameters,recipeWithButtonStyles} from '../components/atlas/buttons/project';
import {buttonSpecification} from '../components/atlas/buttons/model';
import designContract from './design-contract.json';
import {presetDesignBaseline} from './preset-design-baselines';
import {artDirectionSpecification,artDirectionSources} from './art-directions';
import {selectedDesignPrinciples,principleSources} from './design-principles';
import {createCopyPrescription} from './copy';
import {glassDesignSystem,glassOpticsSource} from './glass-settings';
import {websitePresetFor} from './website-presets';
import {atlasItems} from './atlas';
import {specimenAdapter} from './specimen-adapters';
import {curatedFor} from './curated';
import {gridSpecification} from './grid-system';
import {foundationPolicies,foundationSources,resolveFoundation,spacingSpecification} from './foundations';
import {blueprintFor} from './preset-blueprints';
import {aestheticRules} from './aesthetic';
import sourceAudit from './source-audit.json';
import notices from './package-metadata.json';
import {fonts,libraries,materials,palettes,scenes,tones,tracks,type RecipeV2} from './catalog';
import {referencesMarkdown, selectedReferenceSources} from './reference-sources';
import {normalizeDesignBrief} from './design-brief';
import {selectedVisualEffects,visualEffectsDocument} from './visual-presets';

/** Export metadata stays outside the live recipe editing path. */
export function createRecipePayload(recipe: RecipeV2, includeTemplate=false) {
  const scene = scenes.find(item => item.id === recipe.sceneId);
  return {...recipeWithButtonStyles(recipe),designLanguage:migrateDesignLanguage(recipe),sharedDesignSystem:resolveDesignSystem(recipe),compositionPlan:compositionPlan(recipe),buttonSystem:recipe.components?.find(item=>item.parameters?.buttonSystem)?buttonSpecification(resolveButtonParameters(recipe,recipe.components.find(item=>item.parameters?.buttonSystem)!.parameters!)):undefined,mandatoryDesignRules:designContract,designPrinciples:selectedDesignPrinciples(recipe),presetDesignBaseline:!recipe.systemPresetId&&!recipe.website&&!recipe.artDirection?presetDesignBaseline(recipe.visual.styleId??'upstream-tasks'):undefined,designPrincipleSources:principleSources,artDesignSystem:artDirectionSpecification(recipe),copyPrescription:createCopyPrescription(recipe),designSystem:recipe.components?.some(component=>component.id==='rdev-glass/refraction-engine')?glassDesignSystem:undefined, websiteOrigin:recipe.website?websitePresetFor(recipe.website.presetId):undefined, foundationSystem:{spacing:spacingSpecification(recipe),grid:gridSpecification(recipe.foundations),tokens:resolveFoundation(recipe),policies:foundationPolicies,sources:foundationSources}, presetBlueprint:!recipe.systemPresetId&&!recipe.artDirection&&!recipe.website&&recipe.visual.styleId?blueprintFor(recipe.visual.styleId):undefined, aestheticStandard:aestheticRules.map(({id,title,rule,check})=>({id,title,rule,check})),sourceInspection:[...sourceAudit.filter(x=>recipe.sources.includes(x.id)),...recipe.sources.flatMap(id=>curatedFor(id)?[curatedFor(id)!]:[])], ...(includeTemplate?{template:recipe.artDirection?{id:recipe.artDirection.id,track:"艺术方向"}:{id:recipe.templateId,track:tracks.find(item=>item.id===recipe.trackId)?.label,scene}}:{}), sourceMetadata: libraries.filter(item=>recipe.sources.includes(item.id)).map(item=>{const packageName=({'radix-themes':'@radix-ui/themes',daisyui:'daisyui','paper-shaders':'@paper-design/shaders-react',radix:'@radix-ui/react-select','react-aria':'react-aria-components',phosphor:'@phosphor-icons/react',motion:'motion',fflate:'fflate',mantine:'@mantine/core',antd:'antd',mui:'@mui/material',baseui:'@base-ui/react',headlessui:'@headlessui/react',ark:'@ark-ui/react',fluid:'@fluid-ds/components',tanstack:'@tanstack/react-table',codemirror:'@codemirror/view',tiptap:'@tiptap/react',xyflow:'@xyflow/react',r3f:'@react-three/fiber',drei:'@react-three/drei',three:'three',gsap:'gsap',recharts:'recharts',visx:'@visx/shape',lenis:'lenis',ogl:'ogl',cobe:'cobe',tabler:'@tabler/icons-react',lucide:'lucide-react',remix:'@remixicon/react'} as Record<string,string>)[item.id];const installed=notices.find(n=>n.name===packageName),artSource=artDirectionSources.find(source=>source.id===item.id),guideSource=principleSources.find(source=>source.id===item.id);return {name:item.name,url:item.url,repository:installed?.repository??item.repository??(item.url.includes('github.com')?item.url:null),version:installed?.version??(item.id==='rdev-glass'?glassOpticsSource.commit:null),license:installed?.license??item.license,capability:item.role,status:guideSource?'design-reference':artSource?'source-adaptation':websitePresetFor(item.id)?'native-project':atlasItems.some(component=>component.source===item.id&&specimenAdapter(component))?'runtime-component':curatedFor(item.id)?'source-archive':installed?'dependency':'reference',commit:guideSource?.commit??artSource?.commit??curatedFor(item.id)?.commit??(item.id==='rdev-glass'?glassOpticsSource.commit:null),archived:curatedFor(item.id)?.archived??false,registry:artSource?.registry,exported:!!guideSource||!!artSource||!!curatedFor(item.id)||!!recipe.components?.some(component=>component.source===item.id)};}),resolved:{font:fonts.find(item=>item.id===recipe.foundations.fontFamily)?.label,palette:palettes.find(item=>item.id===recipe.visual.palette)?.label,material:materials.find(item=>item.id===recipe.visual.material)?.label,tone:tones.find(item=>item.id===recipe.content.toneId)?.label}};
}
/** Primary prescription contains portable design intent. Preview content and reference assets stay separate. */
export function createDesignRecipePayload(recipe:RecipeV2){
 const spec=resolveDesignSystem(recipe),buttonStyle=appliedButtonStyle(recipe),visualEffects=selectedVisualEffects(recipe);
 const componentRules=selectedComponentRules(recipe,visualEffects);
 return {schema:recipe.schema,...(componentRules.length?{componentRules}:{}),...(buttonStyle?{buttonStyle}:{}),...(visualEffects.length?{visualEffects}:{}),designBrief:normalizeDesignBrief(recipe.designBrief),foundations:{...recipe.foundations,actionHierarchy:spec.rules.color.hierarchy,materialLayers:spec.rules.surface.layers,disabledStyle:spec.rules.interaction.disabled,boundary:spec.rules.edges.boundary},
  visual:Object.fromEntries(Object.entries(recipe.visual).filter(([key])=>['palette','paletteSet','paletteEdits','material','geometry','density','aspectRatio','iconLanguage','glassStrength','glassFrost'].includes(key))),
  motion:{profile:recipe.motion.profile,spring:recipe.motion.spring,scrollMode:recipe.motion.scrollMode,reducedMotion:recipe.motion.reducedMotion},
  content:{toneId:recipe.content.toneId},designLanguage:migrateDesignLanguage(recipe),
  overrides:recipe.overrides?.filter(path=>/^(foundations|visual|motion|content|designLanguage|designBrief)\./.test(path)&&!path.startsWith('content.overrides')&&!path.startsWith('content.drafts')),
  principles:recipe.principles?Object.fromEntries(Object.entries(recipe.principles).map(([id,value])=>[id,{enabled:value.enabled,origin:value.origin}])):undefined,designPrinciples:spec.principles,
  sources:[...new Set([...spec.sources.map(source=>source.id),...visualEffects.map(effect=>effect.source.id),...recipe.sources])],
  referenceSources:selectedReferenceSources(recipe),compliance:recipe.compliance,designSystem:spec};
}
export function createRecipeJson(recipe:RecipeV2,includeTemplate=false){return JSON.stringify(includeTemplate?createRecipePayload(recipe,true):createDesignRecipePayload(recipe),null,2);}
export function createPrescriptionDocument(recipe:RecipeV2){
 const document=designSystemDocument(recipe)+buttonStyleDocument(recipe)+componentRulesDocument(selectedComponentRules(recipe,selectedVisualEffects(recipe)))+visualEffectsDocument(recipe);
 const references=referencesMarkdown(selectedReferenceSources(recipe));
 return references?document+'\n\n'+references+'\n':document;
}
export function createImplementationPrompt(recipe:RecipeV2,includeTemplate=false){
 return [
  '在目标仓库中实现随附的业务需求。先读现有页面、组件和样式，用项目自己的内容跑通主要任务。',
  '按下列适用条件落实基础约束和已选方案。根据内容、设备和容器调整参考数值，精确执行锁定项。',
  normalizeDesignBrief(recipe.designBrief).colorPolicy==='project'?'沿用目标项目的品牌色，按处方分配正文、操作和状态色。':'采用参考色卡的角色关系，在目标界面检查正文、操作和状态的对比度。',
  '复用组件时核对源码、版本与许可。用同一份内容验证交互前后的位置、反馈与键盘焦点，按规则编号记录改动和验收结果。',
  '',createPrescriptionDocument(recipe),
  ...(includeTemplate?['','## 参考资产数据','',createRecipeJson(recipe,true)]:[]),
 ].join('\n');
}
