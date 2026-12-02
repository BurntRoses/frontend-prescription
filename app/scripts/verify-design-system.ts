import {contrastRatio,foundationMetrics,foundationVariables,readableColor,resolveFoundation} from '../src/data/foundations';
import assert from 'node:assert/strict';
import {mkdir,writeFile,rm} from 'node:fs/promises';
import {initialRecipe,type RecipeV2} from '../src/data/catalog';
import {applyEffectCombination,effectCombinationMatches,resolveDesignSystem,setDesignValue,toggleDesignLock,migrateDesignLanguage,designSystemDocument,designSystemVariables} from '../src/data/design-system';
import {normalizeRecipe,applyStyleRecipe,readRecipeFile} from '../src/data/recipe';
import {styleEntries} from '../src/data/registry';
import {createDesignRecipePayload,createRecipeJson,createImplementationPrompt} from '../src/data/recipe-serialization';
import {designSystemProjectFiles} from '../src/data/design-system-export';
import {recipeDelta,applyRecipeDelta,hasRecipeDelta} from '../src/data/preview-window';
import {previewViewport} from '../src/data/preview';
import {resolveConstructionSystem} from '../src/data/design-progression';
import {designSteps,stepAxes,restoreDesignStep} from '../src/data/design-steps';
const base=normalizeRecipe({...initialRecipe,components:[],content:{toneId:'direct',copySetId:'default'},overrides:[]});
assert.equal(resolveDesignSystem(base).families.length,7);
assert.equal(resolveDesignSystem(base).effects.length,0);
assert.equal(new Set(designSteps.flatMap(step=>stepAxes[step.id].map(axis=>axis.path))).size,designSteps.flatMap(step=>stepAxes[step.id]).length);
let recipe=setDesignValue(base,'visual.palette','paper');
recipe=setDesignValue(recipe,'visual.geometry','soft');
recipe=setDesignValue(recipe,'designLanguage.effects.liquidGlass.enabled',true);
recipe=setDesignValue(recipe,'designLanguage.effects.grain.enabled',true);
recipe=setDesignValue(recipe,'designLanguage.effects.grain.amount',65);
recipe=setDesignValue(recipe,'designLanguage.interaction.selection','fill');
const savedChoices=JSON.stringify(recipe);
const first=resolveConstructionSystem(recipe,'intent','light',390);
assert.equal(first.effects.length,0);assert.equal(first.rules.surface.material,'matte');assert.equal(first.rules.edges.shadow,'none');assert.equal(first.tokens.colors.background,'#f0f0f0');
assert.equal(resolveConstructionSystem(recipe,'structure','light',390).tokens.colors.background,'#f0f0f0');
const styled=resolveConstructionSystem(recipe,'visual','light',390);
assert.notEqual(styled.tokens.colors.background,first.tokens.colors.background);assert.equal(styled.effects.length,0);assert.equal(styled.rules.edges.shadow,'none');
assert.equal(resolveConstructionSystem(recipe,'components','light',390).rules.surface.geometry,'soft');
assert.equal(resolveConstructionSystem(recipe,'interaction','light',390).effects.length,0);
assert(resolveConstructionSystem(recipe,'effects','light',390).effects.some(effect=>effect.id==='liquidGlass'));
assert.deepEqual(resolveConstructionSystem(recipe,'complete','light',390),resolveDesignSystem(recipe,'light',390));
assert.equal(JSON.stringify(recipe),savedChoices);
const resolved=resolveDesignSystem(recipe);
assert.equal(resolved.rules.color.background,resolveDesignSystem({...base,visual:{...base.visual,palette:'paper'}}).rules.color.background);
assert.equal(resolved.rules.interaction.selection,'fill');
assert.equal(resolved.effects.length,2);
assert.deepEqual(resolved.effects.find(e=>e.id==='liquidGlass')?.scopes,['navigation','overlay']);
assert.equal(resolved.effects.find(e=>e.id==='grain')?.amount,65);
assert.equal(recipe.foundations,base.foundations);
const withoutGlass=setDesignValue(recipe,'designLanguage.effects.liquidGlass.enabled',false);
assert.deepEqual(resolveDesignSystem(withoutGlass).effects.map(e=>e.id),['grain']);
assert.equal(withoutGlass.visual.palette,'paper');
assert.equal(withoutGlass.designLanguage?.interaction?.selection,'fill');
const locked=toggleDesignLock(recipe,'visual.palette');
const preset=applyStyleRecipe(locked,styleEntries.find(entry=>entry.id==='upstream-dashboard')!);
assert.equal(preset.visual.palette,'paper');
assert.deepEqual(preset.designLanguage,locked.designLanguage);
assert.equal(resolveDesignSystem(locked).locks.find(item=>item.path==='visual.palette')?.value,'paper');
assert.equal(resolveDesignSystem(toggleDesignLock(locked,'visual.palette')).locks.length,0);
const changedContent:RecipeV2={...recipe,sceneId:'private-scene',content:{...recipe.content,overrides:{title:'PRIVATE_DEMO_TITLE'},drafts:{example:{name:'PRIVATE_DEMO_NAME'}}},components:[{id:'shadcn/button',name:'PRIVATE_ACTION',family:'button',state:'error',variant:'filled',source:'shadcn',url:'https://ui.shadcn.com',implementation:'source',license:'MIT',parameters:{value:'PRIVATE_VALUE'}}]};
assert.deepEqual(resolveDesignSystem(changedContent),resolveDesignSystem(recipe));
const payload=createDesignRecipePayload(changedContent),json=createRecipeJson(changedContent),prompt=createImplementationPrompt(changedContent);
assert(!json.includes('PRIVATE_'));assert(!json.includes('private-scene'));assert(!('components' in payload));assert(!('sceneId' in payload));assert(!('copySetId' in payload.content));
assert.equal(prompt.includes('PRIVATE_'),false);
// A real component choice travels through the general handoff without specimen data.
const formComponent={...changedContent.components![0],id:'mantine/textinput',variant:'filled',state:'error',theme:'project' as const};
const fieldRecipe={...base,components:[formComponent]};
const fieldSpec=createDesignRecipePayload(fieldRecipe).componentRules![0];
assert.equal(fieldSpec.role,'单行文本');assert.deepEqual(fieldSpec.parameters,{});
const reopenedField=normalizeRecipe(JSON.parse(createRecipeJson(fieldRecipe))).components![0];
assert.deepEqual([reopenedField.id,reopenedField.variant,reopenedField.state,reopenedField.theme],['mantine/textinput','filled','error','project']);
assert(createImplementationPrompt(fieldRecipe).includes(fieldSpec.url));assert(!createImplementationPrompt(fieldRecipe).includes('PRIVATE_'));
assert.throws(()=>readRecipeFile({schema:base.schema}));
assert.throws(()=>readRecipeFile({schema:'frontend-prescription/v3',motion:'spring'}));
assert.throws(()=>readRecipeFile({schema:base.schema,foundations:[]}));
assert.throws(()=>readRecipeFile({schema:base.schema,visual:{notes:'样例'}}));
assert.equal(readRecipeFile({direction:'editorial'}).visual.palette,'paper');
const restored=readRecipeFile(JSON.parse(json));
assert.deepEqual(resolveDesignSystem(restored),resolved);
const stateOnly=normalizeRecipe({...base,components:changedContent.components});
assert.deepEqual(resolveDesignSystem(stateOnly).rules.interaction,resolveDesignSystem(base).rules.interaction);
const legacy=normalizeRecipe({...base,designLanguage:undefined,components:[{...changedContent.components![0],parameters:{buttonSystem:true,button_shadow:'raised',button_light:'pointer'}}]});
assert.equal(migrateDesignLanguage(legacy).edges?.shadow,'lifted');
assert.equal(migrateDesignLanguage(legacy).edges?.highlight,'directional');
const glassLegacy=normalizeRecipe({...base,designLanguage:undefined,systemPresetId:'liquid-glass-system',components:[{...changedContent.components![0],id:'rdev-glass/refraction-engine',parameters:{}}]});
assert(resolveDesignSystem(glassLegacy).effects.some(effect=>effect.id==='liquidGlass'));
const remote=setDesignValue(recipe,'designLanguage.edges.shadow','lifted');
const concurrent=setDesignValue(recipe,'designLanguage.interaction.hover','light');
const merged=applyRecipeDelta(concurrent,recipeDelta(recipe,remote));
assert.equal(merged.designLanguage?.edges?.shadow,'lifted');assert.equal(merged.designLanguage?.interaction?.hover,'light');
const resetSurface=restoreDesignStep(recipe,'surface');
assert.equal(resolveDesignSystem(resetSurface).effects.length,0);assert.equal(resetSurface.visual.palette,recipe.visual.palette);assert.equal(resetSurface.designLanguage?.interaction?.selection,'fill');
const reduced=resolveDesignSystem({...recipe,motion:{...recipe.motion,reducedMotion:true}});
assert.equal(reduced.rules.motion.duration,0);assert.equal(reduced.rules.motion.reduced,true);
const vars=designSystemVariables(resolved);assert.equal(vars['--ds-radius'],resolved.tokens.shape.radius+'px');assert.equal(vars['--ds-accent'],resolved.tokens.colors.accent);
assert(designSystemDocument(locked).includes('visual.palette = "paper"'));
assert.deepEqual([previewViewport(800,900,'phone',true,'landscape').width,previewViewport(800,900,'phone',true,'landscape').height],[780,390]);
assert.deepEqual([previewViewport(800,900,'desktop',true,'portrait').width,previewViewport(800,900,'desktop',true,'portrait').height],[700,1120]);
assert.equal(previewViewport(420,850,'desktop',true,'landscape',true).width,680);
assert.equal(previewViewport(1400,850,'desktop',true,'landscape',true).width,1120);
assert(resolveDesignSystem(recipe).rules.copy.principles.length>0);
assert(designSystemDocument(recipe).includes(resolveDesignSystem(recipe).rules.copy.avoid));
const files=designSystemProjectFiles(recipe);
assert(files['src/components/design-system/SystemCanvas.tsx']);assert(files['src/components/design-system/SystemPages.tsx']);assert(files['src/data/design-progression.ts']);assert(files['src/components/materials/glass/optics.ts']);assert(files['LICENSES/liquid-glass-MIT.txt']);
assert.equal(JSON.parse(files['prescription.json']).designSystem.schema,'frontend-design-system/v1');
assert.equal(files['src/prescription.json'].includes('PRIVATE_'),false);
for(const [path,code]of Object.entries(files)){await mkdir('.verify/shared-design-system/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/shared-design-system/'+path,code);}
console.log('PASS: portable shared design rules, independent effects, locks, clean prescription, legacy migration, concurrent window edits and real source project.');

// A prescription transfers intent to different project content and keeps asset trials separate.
import {designDirections,normalizeDesignBrief} from '../src/data/design-brief';
import {applyDesignChoice,stepDecisions,selectedDecision,stepSignature} from '../src/data/design-steps';
import {composeRoute,directoryDestination,homeRoute,parseStudioRoute,presetRoute,resourceRoute,routeTitle,studioHash} from '../src/data/studio';
const showcase=applyDesignChoice(base,stepDecisions.intent[0].choices.find(choice=>choice.id==='showcase')!);
assert.equal(showcase.designBrief?.emphasis,'showcase');assert.equal(showcase.visual,base.visual);
const outline=applyDesignChoice(showcase,stepDecisions.components[0].choices.find(choice=>choice.id==='soft')!);
assert.equal(outline.designBrief,showcase.designBrief);assert.equal(outline.visual.palette,base.visual.palette);
assert.equal(outline.foundations.buttonShape,'capsule');assert.equal(outline.visual.geometry,'soft');
assert.equal(selectedDecision(outline,stepDecisions.components[0])?.id,'soft');
const layoutChoice = stepDecisions.structure[0];
const personalSpacing = setDesignValue(setDesignValue(base,'foundations.contentWidth','standard'),'visual.density','relaxed');
for (const choice of layoutChoice.choices) {
  const applied = applyDesignChoice(personalSpacing,choice);
  assert.equal(selectedDecision(applied,layoutChoice)?.id,choice.id);
  assert.equal(resolveDesignSystem(applied).rules.layout.organization,choice.id);
  assert.equal(applied.visual.density,'relaxed');
  assert.equal(applied.foundations.contentWidth,'standard');
  assert(designSystemDocument(applied).includes(choice.label));
}
assert.equal(normalizeDesignBrief(undefined).colorPolicy,'project');
assert(designDirections.every(direction=>direction.rule.length>20));
const briefPrompt=createImplementationPrompt(outline);
assert(briefPrompt.includes('沿用目标项目的品牌色'));
assert(briefPrompt.includes('## 实施顺序'));assert.equal(resolveDesignSystem(outline).construction.length,7);
assert(!briefPrompt.includes('PRIVATE_'));
const withTrials={...outline,resourcePlan:{version:1 as const,frameworks:['form'],omitted:[],branches:[],decisions:{}}};
assert.equal(createRecipeJson(withTrials),createRecipeJson(outline));
assert.equal(stepSignature(outline,'intent'),stepSignature({...outline,visual:{...outline.visual,palette:'ocean'}},'intent'));
assert.notEqual(stepSignature(outline,'effects'),stepSignature(setDesignValue(outline,'designLanguage.effects.lightField.enabled',true),'effects'));
assert.deepEqual(parseStudioRoute(''),homeRoute());
assert.deepEqual(homeRoute(),composeRoute('language','intent'));
for (const [bookmark, destination] of [
 ['#/presets/effects', resourceRoute('visuals')],
 ['#/presets/scroll', resourceRoute('visuals','motion')],
 ['#/presets/workbench', presetRoute('combinations')],
 ['#/resources/examples', presetRoute('websites')],
 ['#/compose/components/action', resourceRoute('types','action')],
] as const) {
 assert.deepEqual(parseStudioRoute(bookmark),destination);
 assert.deepEqual(parseStudioRoute(studioHash(destination)),destination);
}
for (const [hash, group, title] of [
 ['#/resources/icons','catalog','组件与图标'], ['#/resources/libraries','catalog','组件与图标'],
 ['#/resources/selected','sources','参考来源'], ['#/resources/screenshots','sources','参考来源'],
 ['#/compose/language/effects','effects','视觉效果'], ['#/resources/visuals/light','effects','视觉效果'],
 ['#/presets/combinations','presets','设计预设'], ['#/review/export','review','当前处方'],
]) {
 const route = parseStudioRoute(hash);
 assert.equal(directoryDestination(route),group);
 assert.equal(routeTitle(route),title);
}
assert.equal(parseStudioRoute('#/compose/language/color').tab,'visual');
assert.equal(parseStudioRoute('#/compose/language/states').tab,'interaction');
assert.equal(parseStudioRoute('#/compose/language/copy').tab,'voice');
const remoteBrief=setDesignValue(base,'designBrief.emphasis','immersive');
const localBrief=setDesignValue(base,'designBrief.colorPolicy','reference');
const mergedBrief=applyRecipeDelta(localBrief,recipeDelta(base,remoteBrief));
assert.equal(mergedBrief.designBrief?.emphasis,'immersive');assert.equal(mergedBrief.designBrief?.colorPolicy,'reference');
assert(files['src/components/design-system/DesignGrammar.tsx']);assert(files['src/data/design-brief.ts']);
console.log('PASS: transferable intent, grouped construction, independent layers, project color policy, content-free output, old routes and concurrent brief edits.');

// Density and input resolve every control family, including compact marks and touch labels.
import {controlScale} from '../src/data/control-tokens';
for(const density of ['compact','balanced','relaxed']){
 const pointer=controlScale({density}),touch=controlScale({density,input:'touch'});
 assert(pointer.tab<=pointer.height);assert(pointer.choice<=pointer.field);assert(pointer.iconButton<=pointer.height);
 assert(pointer.mark<pointer.choice);assert(pointer.switchHeight<pointer.field);
 assert.deepEqual({...touch,hitArea:pointer.hitArea,hitMinimum:pointer.hitMinimum,gap:pointer.gap},pointer);
 assert.equal(touch.hitMinimum,44);assert.equal(pointer.hitMinimum,24);
 assert(touch.hitArea>=44);
}
assert(controlScale({density:'compact'}).height<controlScale({density:'relaxed'}).height);
assert.equal(controlScale({size:'standard',density:'compact'}).height,40);
assert.equal(controlScale({size:'large',input:'touch'}).height,48);
assert.equal(vars['--ds-tab'],resolved.tokens.control.tab+'px');
assert.equal(vars['--ds-field'],resolved.tokens.control.field+'px');
console.log('PASS: family sizing, density hierarchy, explicit size and independent touch hit targets.');

// Foundation selection changes only the chosen preview dimensions and survives transfer.
import {foundationPassIds,foundationPassesForStage,normalizeFoundationPasses} from '../src/data/foundation-process';
assert.deepEqual(normalizeFoundationPasses(['invalid','contrast','contrast','alignment']),['alignment','contrast']);
const starting=resolveConstructionSystem(base,'intent','light',390);
assert.deepEqual(starting.basics.active,[]);assert.equal(starting.tokens.type.title,16);assert.equal(starting.tokens.control.radius,0);
for(const pass of foundationPassIds){
 const chosen=setDesignValue(base,'designBrief.foundationRules',[pass]);
 const preview=resolveConstructionSystem(chosen,'intent','light',390);
 assert.deepEqual(preview.basics.active,[pass]);
 if(pass==='typography')assert.notEqual(preview.tokens.type.title,starting.tokens.type.title);
 if(pass==='spacing')assert.notEqual(preview.tokens.spacing.group,starting.tokens.spacing.group);
 if(pass==='contrast')assert.notEqual(preview.tokens.colors.background,starting.tokens.colors.background);
 if(pass==='controls')assert.notEqual(preview.tokens.control.radius,starting.tokens.control.radius);
 assert.deepEqual(normalizeRecipe(JSON.parse(createRecipeJson(chosen))).designBrief?.foundationRules,[pass]);
}
const foundationRecipe=setDesignValue(base,'designBrief.foundationRules',foundationPassIds);
assert.deepEqual(foundationPassesForStage(foundationRecipe,'intent'),foundationPassIds);
assert.equal(resolveConstructionSystem(foundationRecipe,'intent','light',390).effects.length,0);
assert.notEqual(stepSignature(foundationRecipe,'intent'),stepSignature(base,'intent'));
assert.deepEqual(restoreDesignStep(foundationRecipe,'intent').designBrief?.foundationRules,[]);
console.log('PASS: native starting point, independent foundation application, transfer, reset and progressive layer ownership.');

// Multiple editable schemes remain design intent, independent of the active preview.
import {choosePalette,editPalette,paletteFor,selectedPalettes} from '../src/data/palette-system';
import {normalizeEffect} from '../src/data/effect-presets';
let schemes=choosePalette(base,'ocean');schemes=choosePalette(schemes,'paper',false);schemes=editPalette(schemes,'accent','#c34721');schemes=editPalette(schemes,'background','#f5eee5');
assert.deepEqual(new Set(selectedPalettes(schemes)),new Set([base.visual.palette,'ocean','paper']));
const switched=choosePalette(choosePalette(schemes,'paper'),'ocean');
assert.equal(paletteFor(switched).colors[2],'#c34721');assert.equal(switched.visual.geometry,base.visual.geometry);
assert.equal(resolveFoundation(switched).colors.background,'#f5eee5');
assert.equal(editPalette(switched,'accent','invalid'),switched);
const schemeRestored=normalizeRecipe(JSON.parse(createRecipeJson(switched)));
assert.deepEqual(schemeRestored.visual.paletteEdits,switched.visual.paletteEdits);
assert.deepEqual(new Set(resolveDesignSystem(schemeRestored).colorSchemes.map(p=>p.id)),new Set(selectedPalettes(switched)));
const last=choosePalette({...base,visual:{...base.visual,paletteSet:[base.visual.palette]}},base.visual.palette,false);assert.equal(last.visual.palette,base.visual.palette);
const customEffects=setDesignValue(setDesignValue(setDesignValue(switched,'designLanguage.effects.lightField',{enabled:true,variant:'mesh',amount:65,speed:0,scale:80,scopes:['visual']}),'designLanguage.effects.spatial',{enabled:true,variant:'chrome',shape:'knot',amount:55,speed:15,scopes:['visual']}),'designLanguage.effects.grain',{enabled:true,variant:'fiber',amount:18,scale:70,scopes:['container']});
const effectsRestored=resolveDesignSystem(normalizeRecipe(JSON.parse(createRecipeJson(customEffects))));
assert.equal(effectsRestored.effects.find(e=>e.id==='lightField')?.variant,'mesh');assert.equal(effectsRestored.effects.find(e=>e.id==='spatial')?.shape,'knot');assert.equal(effectsRestored.effects.find(e=>e.id==='lightField')?.speed,0);
assert.deepEqual(normalizeEffect('spatial',{enabled:true,scopes:['container']}).scopes,['visual']);
assert.deepEqual(normalizeEffect('grain',{enabled:true,scopes:['control']}).scopes,['background']);
assert.equal(normalizeEffect('lightField',{enabled:true,amount:Infinity,variant:'unknown'}).variant,'rays');
const extra=designSystemProjectFiles(customEffects);assert(extra['src/data/palette-system.ts']);assert(extra['src/data/effect-presets.ts']);assert(extra['src/components/design-system/GrainTexture.tsx']);assert(extra['src/components/design-system/SpatialLayer.tsx']);assert(extra['src/components/design-system/LightFieldLayer.tsx']);
const minimal=designSystemProjectFiles(base);assert(!minimal['src/components/design-system/SpatialLayer.tsx']);assert(!JSON.parse(minimal['package.json']).dependencies.three);
for(const [path,code]of Object.entries(extra)){await mkdir('.verify/shared-design-system/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/shared-design-system/'+path,code);}
console.log('PASS: editable retained palettes, active preview, clean roundtrip, effect-specific variants/scopes, bounded values and on-demand exported renderers.');

const opposite=resolveFoundation(editPalette(editPalette(switched,'background','#ffffff'),'surface','#111111'));assert(contrastRatio(opposite.colors.ink,opposite.colors.background)>=4.5);assert(contrastRatio(opposite.colors.surfaceInk,opposite.colors.surface)>=4.5);assert(contrastRatio(opposite.colors.surfaceOnAccent,opposite.colors.surfaceAccent)>=4.5);

// Project the full motion envelope, including depth, into wide and narrow camera frames.
import {PerspectiveCamera,Vector3} from 'three';
import {spatialCamera,spatialFitDistance,spatialFrameRadius} from '../src/data/spatial-presets';
for(const aspect of [.15,.4,.85,1,2.6,6])for(const occupancy of [.45,.59,.8]){
 const camera=new PerspectiveCamera(spatialCamera.fov,aspect,.1,1000);
 camera.position.set(0,0,spatialFitDistance(aspect,spatialCamera.fov,occupancy));camera.updateMatrixWorld();
 let extent=0;
 for(let latitude=0;latitude<=24;latitude++)for(let longitude=0;longitude<48;longitude++){
  const phi=latitude*Math.PI/24,theta=longitude*Math.PI/24;
  const projected=new Vector3(spatialFrameRadius*Math.sin(phi)*Math.cos(theta),spatialFrameRadius*Math.cos(phi),spatialFrameRadius*Math.sin(phi)*Math.sin(theta)).project(camera);
  extent=Math.max(extent,Math.abs(projected.x),Math.abs(projected.y));
  assert(Math.abs(projected.x)<1&&Math.abs(projected.y)<1&&Math.abs(projected.z)<1,'Clipped motion envelope at aspect '+aspect);
 }
 assert(extent>occupancy*.9&&extent<=occupancy+.001,'Subject scale does not match the requested occupancy');
}
console.log('PASS: full three-dimensional motion envelope fits 18 aspect/size combinations with visible margins.');

const paper=applyEffectCombination(switched,'paper-reading');
const combined=applyEffectCombination(paper,'clear-navigation');
assert(!effectCombinationMatches(combined,'paper-reading'));assert(effectCombinationMatches(combined,'clear-navigation'));
assert.deepEqual(resolveDesignSystem(combined).effects.map(effect=>effect.id),['liquidGlass','lightField']);
assert.equal(combined.designLanguage?.effects?.grain?.amount,46);
assert.deepEqual(combined.visual,switched.visual);assert.deepEqual(combined.foundations,switched.foundations);
const custom=setDesignValue(combined,'designLanguage.effects.grain.enabled',true);
assert(!effectCombinationMatches(custom,'clear-navigation'));
assert(!effectCombinationMatches(setDesignValue(paper,'designLanguage.effects.grain.amount',80),'paper-reading'));
assert(!effectCombinationMatches(setDesignValue(combined,'designLanguage.effects.lightField.scale',80),'clear-navigation'));
const cleared=applyEffectCombination(custom,'none');
assert(effectCombinationMatches(cleared,'none'));
assert.equal(resolveDesignSystem(cleared).effects.length,0);
assert.equal(cleared.designLanguage?.effects?.grain?.amount,46);
assert.equal(applyEffectCombination(combined,'clear-navigation'),combined);
assert.deepEqual(resolveDesignSystem(normalizeRecipe(JSON.parse(createRecipeJson(combined)))).effects,resolveDesignSystem(combined).effects);
const fills=['matte','paper','glass','metal','ink'].map(material=>designSystemVariables(resolveDesignSystem({...base,visual:{...base.visual,material}}))['--ds-material-fill']);
assert.equal(new Set(fills).size,5);
const darkInk=editPalette(editPalette(base,'background','#101010'),'ink','#f1dfbb');
assert.equal(resolveFoundation({...darkInk,foundations:{...darkInk.foundations,colorMode:'palette'}}).colors.ink,'#f1dfbb');
assert(contrastRatio(opposite.colors.surfaceOnAccent,opposite.colors.surfaceAccent)>=4.5);
console.log('PASS: effect presets replace only active effects, custom layers stay editable, surfaces have distinct rendering and editable dark foregrounds remain effective.');

// Published uniforms and physical controls must survive preview, persistence and source export.
import {effectCatalog,effectCombinations,effectParameters,effectVariantDefaults} from '../src/data/effect-presets';
import {combinationScenes,effectPreview,effectScenes} from '../src/data/effect-preview';
assert.deepEqual(Object.keys(effectPreview).sort(),Object.keys(effectCatalog).sort());
assert.deepEqual(Object.keys(combinationScenes).sort(),effectCombinations.map(preset=>preset.id).sort());
for(const [id,preview] of Object.entries(effectPreview)){
 assert(effectScenes.some(scene=>scene.id===preview.scene));
 assert.deepEqual(Object.keys(preview.variants).sort(),effectCatalog[id as keyof typeof effectCatalog].variants.map(variant=>variant.id).sort());
}
for(const preset of effectCombinations.filter(preset=>Object.keys(preset.effects).length)){
 assert(Object.keys(preset.effects).some(id=>effectPreview[id as keyof typeof effectPreview].scene===combinationScenes[preset.id]));
}
import {opticalGeometry} from '../src/components/materials/glass/optical-maps';
import {lightFieldSettings,glassEffectSettings,revealSettings} from '../src/data/effect-runtime';
import {opticalPreset,resolveOpticalParameters} from '../src/data/optical-presets';
for(const variant of effectCatalog.lightField.variants){
 const settings=lightFieldSettings({enabled:true,variant:variant.id,speed:0,scale:50},{background:'#111111',surface:'#eeeeee',accent:'#b27242'});
 const original=opticalPreset(settings.name,settings.preset)!;
 const actual=resolveOpticalParameters(settings.name,settings.preset,settings.parameters);
 assert.equal(actual.speed,0);
 assert.equal(actual.uniforms.scale,original.params.scale);
 const colors=actual.uniforms.colors as string[];
 assert(colors.some(color=>color.startsWith('#b27242')));
 for(const key of Object.keys(settings.parameters).filter(key=>!/^color\d$/.test(key)&&!['running','quality','followPointer','speed'].includes(key)))assert(key in original.params,settings.name+' ignores '+key);
}
let detailed=setDesignValue(base,'designLanguage.effects.liquidGlass',{enabled:true,variant:'lens',amount:48,frost:.75,thickness:30,dispersion:.2,scopes:['navigation']});
const glassSettings=glassEffectSettings(migrateDesignLanguage(detailed).effects!.liquidGlass!);
const clearSettings=glassEffectSettings({enabled:true,variant:'clear',thickness:18});
for(const [width,height] of [[120,34],[34,180],[600,280]]){
 const clear=opticalGeometry(width,height,16,clearSettings.thickness,clearSettings.thicknessMode);
 const lens=opticalGeometry(width,height,16,glassSettings.thickness,glassSettings.thicknessMode);
 assert(lens.scale>clear.scale*1.5);
 const bevels=Array.from({length:33},(_,i)=>opticalGeometry(width,height,16,8+i,'relative').bezel);
 assert(bevels.every((width,i)=>i===0||width>bevels[i-1]));
}
const largeGlass=opticalGeometry(1800,1000,32,18);
assert(largeGlass.mw*largeGlass.mh<=385_000);assert.equal(largeGlass.bezel,18);
const suite=applyEffectCombination(base,'clear-navigation');
const reordered=setDesignValue(suite,'designLanguage.effects.liquidGlass.scopes',['overlay','navigation']);
assert(effectCombinationMatches(reordered,'clear-navigation'));
assert(!effectCombinationMatches(setDesignValue(reordered,'designLanguage.effects.liquidGlass.enabled',false),'clear-navigation'));
assert.equal(glassSettings.frost,.75);
detailed=setDesignValue(detailed,'designLanguage.effects.spatial',{enabled:true,variant:'ceramic',roughness:.4,ior:1.8,environment:'warm',shape:'pebble',scopes:['visual']});
detailed=setDesignValue(detailed,'designLanguage.effects.reveal',{enabled:true,variant:'scale',duration:620,stagger:90,amount:70,scopes:['container']});
const roundtrip=resolveDesignSystem(normalizeRecipe(JSON.parse(createRecipeJson(detailed))));
assert.equal(roundtrip.effects.find(effect=>effect.id==='liquidGlass')?.thickness,30);
assert.equal(roundtrip.effects.find(effect=>effect.id==='spatial')?.roughness,.4);
assert.equal(roundtrip.effects.find(effect=>effect.id==='spatial')?.environment,'warm');
assert.equal(roundtrip.effects.find(effect=>effect.id==='reveal')?.stagger,90);
assert(designSystemDocument(detailed).includes('持续时间 620ms'));
const entrance=revealSettings({enabled:true,variant:'scale',duration:620,stagger:90},false,2);
assert.equal(entrance.from.y,0);assert(entrance.from.scale<1);assert.equal(entrance.transition.duration,.62);assert.equal(entrance.transition.delay,.18);
assert.equal(revealSettings({enabled:true,duration:620,stagger:90},true,2).transition.duration,0);
assert.equal(revealSettings({enabled:true,duration:620,stagger:90},true,2).transition.delay,0);
assert(!effectParameters('reveal',{enabled:true,variant:'fade'}).some(parameter=>parameter.key==='amount'));
assert(!effectParameters('spatial',{enabled:true,variant:'chrome'}).some(parameter=>parameter.key==='ior'));
assert.equal(effectVariantDefaults('spatial','chrome').environment,'contrast');
assert.equal(normalizeEffect('liquidGlass',{enabled:true,thickness:999,frost:-1}).thickness,40);
assert.deepEqual(normalizeEffect('grain',{enabled:true,scopes:'invalid' as never}).scopes,['background']);
const detailedFiles=designSystemProjectFiles(detailed);
assert(detailedFiles['src/data/effect-types.ts']);assert(detailedFiles['src/data/effect-runtime.ts']);
assert.equal(detailedFiles['src/components/design-system/SystemBackdropLayers.tsx'].includes('./LightFieldLayer'),false);
assert.equal(detailedFiles['src/components/design-system/SystemBackdropLayers.tsx'].includes('./SpatialLayer'),true);
const completeFiles=designSystemProjectFiles(setDesignValue(setDesignValue(detailed,'designLanguage.effects.lightField',{enabled:true,variant:'scatter',speed:0,scopes:['visual']}),'designLanguage.effects.grain',{enabled:true,variant:'fine',scopes:['container']}));
await rm('.verify/shared-design-system',{recursive:true,force:true});
for(const [path,code]of Object.entries(completeFiles)){await mkdir('.verify/shared-design-system/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/shared-design-system/'+path,code);}
console.log('PASS: published shader uniforms, distinct optical thickness, material/lighting/entrance roundtrip, reduced-motion timing and shared source types.');

// The solver preserves valid authored colors and compares both contrast directions.
assert.equal(readableColor('#202020','#ffffff'),'#202020');
const lifted=readableColor('#eeeeee','#767676');
assert(lifted>'#eeeeee'&&contrastRatio(lifted,'#767676')>=4.5);
assert.equal(readableColor('#888888','#767676',7),'#000000');
const mixedContrast=resolveFoundation(editPalette(editPalette({...base,foundations:{...base.foundations,contrast:'aaa'}},'background','#ffffff'),'accent','#868686'));
assert(contrastRatio(mixedContrast.colors.onAccent,mixedContrast.colors.accent)>=7);
const surfaceOnly=foundationMetrics(editPalette(recipe,'surface','#111111')).find(metric=>metric.label==='次级文字')!;
const mixed=resolveFoundation(editPalette(recipe,'surface','#111111')).colors;
assert.equal(surfaceOnly.value,contrastRatio(mixed.surfaceMuted,mixed.surface));
const narrow=foundationVariables(base,'light',200),wide=foundationVariables(base,'light',1200);
assert.notEqual(narrow['--g-columns'],wide['--g-columns']);
assert.equal(narrow['--f-page-inset'],narrow['--g-margin']);

// Different windows can patch different roles/parameters without losing siblings or moving a component.
const a={...changedContent.components![0],parameters:{size:16,density:'roomy'}},b={...a,id:'radix/select'};
const concurrentBase={...base,components:[a,b],visual:{...base.visual,paletteEdits:{paper:{ink:'#111111',accent:'#ff0000'}}},content:{...base.content,overrides:{title:'旧标题',caption:'旧图注'}},overrides:['visual.palette','content.overrides.caption']};
const remoteDraft={...concurrentBase,components:[{...a,parameters:{size:20,density:'roomy'}},b],visual:{...concurrentBase.visual,paletteEdits:{paper:{ink:'#111111',accent:'#0000ff'}}},content:{...concurrentBase.content,overrides:{title:'旧标题'}},overrides:['visual.palette','visual.paletteEdits.paper.accent']};
const ownerDraft={...concurrentBase,components:[{...a,parameters:{size:16,density:'compact'}},b],visual:{...concurrentBase.visual,paletteEdits:{paper:{ink:'#222222',accent:'#ff0000'}}},content:{...concurrentBase.content,overrides:{title:'新标题',caption:'旧图注'}},overrides:[...concurrentBase.overrides,'visual.paletteEdits.paper.ink']};
const patch=structuredClone(recipeDelta(concurrentBase,remoteDraft)),reconciled=applyRecipeDelta(ownerDraft,patch);
assert.deepEqual(reconciled.components?.map(c=>c.id),[a.id,b.id]);
assert.deepEqual(reconciled.components?.[0].parameters,{size:20,density:'compact'});
assert.deepEqual(reconciled.visual.paletteEdits?.paper,{ink:'#222222',accent:'#0000ff'});
assert.deepEqual(reconciled.content.overrides,{title:'新标题'});
assert.deepEqual(reconciled.overrides,['visual.palette','visual.paletteEdits.paper.ink','visual.paletteEdits.paper.accent']);
assert.equal(hasRecipeDelta(recipeDelta(reconciled,structuredClone(reconciled))),false);
assert.deepEqual(applyRecipeDelta({...ownerDraft,components:[b]},patch).components,[b]);
console.log('PASS: contrast bands, narrow grid tokens, concurrent leaf edits and stable component order.');

const website={presetId:'astrowind',variantId:'brand',name:'项目',description:'旧简介',url:'https://example.com'};
const websiteBase={...base,website},websiteEdit=recipeDelta(websiteBase,{...base,website:{...website,name:'新名称'}});
const websiteOwner={...base,website:{...website,description:'新简介',variantId:'saas'}};
assert.deepEqual(applyRecipeDelta(websiteOwner,websiteEdit).website,{...websiteOwner.website,name:'新名称'});
const newSite={...base,website:{...website,presetId:'astro-paper',variantId:'blog'}};
assert.equal(applyRecipeDelta(newSite,websiteEdit).website,newSite.website);

import {buttonReleaseCurve} from '../src/data/button-motion';
import {libraryRules} from '../src/data/rule-library';
import {screenshotRules} from '../src/data/screenshot-rules';

const compressed=setDesignValue(base,'designLanguage.interaction.press','compress');
const legacyButton=resolveDesignSystem(compressed).rules.motion.button;
assert.equal(legacyButton.mode,'spring');
const springCurve=buttonReleaseCurve(legacyButton);
assert.equal(springCurve.points[0].scale,.97);
assert(springCurve.peak.scale>1);
assert.equal(springCurve.end.scale,1);
const smoothRecipe=setDesignValue(compressed,'designLanguage.interaction.release','smooth');
const smooth=resolveDesignSystem(smoothRecipe).rules.motion.button;
assert.equal(buttonReleaseCurve(smooth).end.ms,140);
assert.equal(buttonReleaseCurve(smooth).peak.scale,1);
assert.match(designSystemDocument(smoothRecipe),/140 ms 内平滑归位/);
assert.equal(parseStudioRoute('#/compose/language/interaction/rebound').rule,'rebound');
assert.equal(composeRoute('language','interaction','rebound').rule,'rebound');
assert.equal(parseStudioRoute('#/compose/language/surface').rule,'surface');
assert.deepEqual(screenshotRules.map(item=>item.number),Array.from({length:27},(_,i)=>640+i));
assert(screenshotRules.every(item=>libraryRules.some(rule=>rule.id===item.rule)));
console.log('PASS: legacy spring, measured smooth and spring curves, rule routes and screenshot adoption.');
