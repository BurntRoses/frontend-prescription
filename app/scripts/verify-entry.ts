import designContract from '../src/data/design-contract.json';
import {designPrinciples,designPrincipleState,designPrincipleLabel,setDesignPrinciple,selectedDesignPrinciples} from '../src/data/design-principles';
import {presetCapabilities} from '../src/data/preset-capabilities';
import {withTemplateState} from '../src/data/template-state';
import {adoptPresetDesignBaseline} from '../src/data/preset-design-baselines';
import {previewRecipe} from '../src/data/preview-environment';
import {combinationPresets,applyCombinationPreset} from '../src/data/combination-presets';
import {websitePresets,defaultWebsiteSettings} from '../src/data/website-presets';
import {pagePresetGroups} from '../src/data/preset-sections';
import {websiteProjectFiles} from '../src/data/website-project';
import {strFromU8,unzipSync} from 'fflate';
import {createArchive,decodeBase64,readArchive} from '../src/data/archive';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { scenes, families, initialRecipe, palettes } from '../src/data/catalog';
import { contrastRatio, foundationCss, foundationVariables, resolveFoundation, foundationMetrics, foundationOptions, spacingSystems, resolveSpacing, spacingSpecification, spacingCss } from '../src/data/foundations';
import { foundationProjectFiles } from '../src/data/foundation-export';
import {designSignature,designStages,nextDesignRoute} from '../src/data/design-workflow';
import {gridProfiles,resolveGrid,gridCss,gridSpecification,snapSpacing} from '../src/data/grid-system';
import packageMetadata from '../src/data/package-metadata.json';
import licenseNotices from '../src/data/notices.json';
assert.deepEqual(packageMetadata,licenseNotices.map(({text: _text,...metadata})=>metadata));
// The same track budget drives real layout, guides and exported container rules.
for(const profile of gridProfiles)for(const width of [320,390,640,672,720,768,960,1056,1280,1584]){
 const grid=resolveGrid({gridSystem:profile.id},width);
 assert(Math.abs(grid.columnWidth*grid.columns+grid.gutter*(grid.columns-1)+grid.margin*2-grid.width)<.001);
 assert(grid.columnWidth>=0);assert(Number.isInteger(grid.cardSpan));
 if(grid.split)assert.equal(grid.main+grid.aside,grid.columns);else assert.equal(grid.main,grid.columns);
}
assert.equal(resolveGrid({gridSystem:'carbon'},671).columns,4);
assert.equal(resolveGrid({gridSystem:'carbon'},672).columns,8);
assert.equal(resolveGrid({gridSystem:'carbon'},1056).columns,16);
assert.equal(resolveGrid({gridSystem:'carbon',contentWidth:'narrow'},1584).columns,4);
assert.equal(resolveGrid({gridSystem:'reading'}).maxWidth,1020);
for(const id of ['universal','carbon','reading','editorial']){
 const selected={gridSystem:id,gridGutter:'16',pageMargin:'40',verticalRhythm:'8',columnRatio:'golden',contentWidth:'wide'};
 const grid=resolveGrid(selected,1280);assert.equal(grid.gutter,16);assert.equal(grid.margin,40);assert.equal(grid.rhythm,8);assert.equal(grid.ratio,'golden');assert.equal(grid.maxWidth,1280);
 assert(gridCss(selected).includes('@container prescription-grid'));assert.equal(gridSpecification(selected).selection.columnRatio,'golden');
}
assert.equal(snapSpacing(18,{verticalRhythm:'8'}),16);assert.equal(snapSpacing(18,{verticalRhythm:'free'}),18);
// Foundation checks exercise resolved colors across every supported surface.
for(const palette of palettes)for(const contrast of foundationOptions.contrast)for(const mode of foundationOptions.colorMode)for(const systemMode of ['light','dark'] as const){const r={...initialRecipe,visual:{...initialRecipe.visual,palette:palette.id},foundations:{...initialRecipe.foundations,contrast:contrast.id,colorMode:mode.id}};const t=resolveFoundation(r,systemMode);for(const foreground of ['ink','muted','accent','success','danger'] as const)for(const background of ['background','surface'] as const)assert(contrastRatio(t.colors[foreground],t.colors[background])>=t.contrastMinimum,`${palette.id}/${contrast.id}/${mode.id}/${systemMode}/${foreground}/${background}`);assert(contrastRatio(t.colors.onAccent,t.colors.accent)>=t.contrastMinimum);assert(foundationMetrics(r).every(m=>m.value>=m.minimum));}
assert.notDeepEqual(foundationVariables(initialRecipe),foundationVariables({...initialRecipe,visual:{...initialRecipe.visual,density:'relaxed',geometry:'soft'},foundations:{...initialRecipe.foundations,typeScale:'fluid',controlSize:'large'}}));
assert.equal(resolveFoundation({...initialRecipe,foundations:{...initialRecipe.foundations,accessibility:'strict'}}).motion.duration,0);
assert.equal(resolveFoundation({...initialRecipe,foundations:{...initialRecipe.foundations,controlSize:'touch'}}).control.height,44);
const touchDefaults=resolveFoundation({...initialRecipe,foundations:{...initialRecipe.foundations,inputMode:'touch',orientation:'landscape',targetDevice:'tablet'}});assert.equal(touchDefaults.control.hitMinimum,44);assert.equal(touchDefaults.environment.orientation,'landscape');assert.equal(touchDefaults.environment.input,'touch');assert.equal(resolveFoundation({...initialRecipe,foundations:{...initialRecipe.foundations,buttonShape:'capsule'}}).control.radius,999);
assert.equal(spacingSystems.length,4);
for(const system of spacingSystems){const wide=resolveSpacing({...initialRecipe,foundations:{...initialRecipe.foundations,spacingSystem:system.id}},1200);const narrow=resolveSpacing({...initialRecipe,foundations:{...initialRecipe.foundations,spacingSystem:system.id}},390);assert(wide.inside>0&&wide.group>wide.inside&&wide.section>wide.group,system.id);assert(narrow.inside>0&&narrow.group>narrow.inside&&narrow.section>narrow.group,system.id);}
const govukSpacing=resolveSpacing({...initialRecipe,foundations:{...initialRecipe.foundations,spacingSystem:'govuk'}},1200);assert.equal(govukSpacing.section,50);assert.equal(resolveSpacing({...initialRecipe,foundations:{...initialRecipe.foundations,spacingSystem:'govuk'}},390).section,30);assert.equal(spacingSpecification({...initialRecipe,foundations:{...initialRecipe.foundations,spacingSystem:'spectrum'}}).references.length,1);
const responseRecipe={...initialRecipe,foundations:{...initialRecipe.foundations,spacingSystem:'govuk'}};
assert.equal(resolveSpacing(responseRecipe,639).section,30);assert.equal(resolveSpacing(responseRecipe,640).section,50);
assert.equal(resolveSpacing({...responseRecipe,foundations:{...responseRecipe.foundations,gridSystem:'carbon'}},640).section,50);
assert.equal(resolveSpacing({...responseRecipe,foundations:{...responseRecipe.foundations,verticalRhythm:'8'}},640).section,48);
assert(spacingCss(responseRecipe).includes('@container prescription-spacing (min-width:640px)'));
const portraitPointer=resolveFoundation({...initialRecipe,foundations:{...initialRecipe.foundations,targetDevice:'phone',orientation:'portrait',inputMode:'pointer'}});assert.equal(portraitPointer.control.height,36);assert.equal(portraitPointer.environment.input,'pointer');
assert(foundationVariables(initialRecipe)['--f-body'].endsWith('rem'));
assert(foundationCss({...initialRecipe,foundations:{...initialRecipe.foundations,colorMode:'system'}}).includes('@media (prefers-color-scheme: dark)'));
const darkSystem={...initialRecipe,foundations:{...initialRecipe.foundations,colorMode:'system'}};
assert.notEqual(resolveFoundation(darkSystem,'light').colors.background,resolveFoundation(darkSystem,'dark').colors.background);
assert.equal(resolveFoundation({...initialRecipe,visual:{...initialRecipe.visual,palette:'graphite'},foundations:{...initialRecipe.foundations,colorMode:'palette'}}).mode,'dark');
const changedStructure={...initialRecipe,foundations:{...initialRecipe.foundations,gridSystem:'editorial'}};
for(const stage of designStages){if(stage.id==='intent')assert.equal(designSignature(initialRecipe,stage.id),designSignature(changedStructure,stage.id));else assert.notEqual(designSignature(initialRecipe,stage.id),designSignature(changedStructure,stage.id));}
const changedMotion={...initialRecipe,motion:{...initialRecipe.motion,reducedMotion:!initialRecipe.motion.reducedMotion}};
assert.equal(designSignature(initialRecipe,'intent'),designSignature(changedMotion,'intent'));
assert.notEqual(designSignature(initialRecipe,'interaction'),designSignature(changedMotion,'interaction'));
assert.equal(nextDesignRoute('voice').mode,'review');
const foundationFiles=foundationProjectFiles(initialRecipe);
assert(foundationFiles['grid.json']);assert(foundationFiles['GRID.md']);assert(foundationFiles['spacing.json']);assert(foundationFiles['src/data/grid-system.ts']);assert(foundationFiles['src/components/foundations/FoundationGrid.tsx']);assert(foundationFiles['src/styles/foundation-grid.css']);assert(foundationFiles['DESIGN.md']);assert(foundationFiles['src/components/foundations/FoundationProcessCanvas.tsx']);assert(foundationFiles['src/styles/foundation-process.css']);
assert(foundationFiles['upstream/foundations/carbon-layout/LICENSE']);assert(foundationFiles['upstream/foundations/radix-ui-themes/LICENSE']);assert(foundationFiles['upstream/foundations/open-props/LICENSE']);
for(const [path,content]of Object.entries(foundationFiles)){await mkdir('.verify/foundations/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/foundations/'+path,content);}
console.log('PASS: foundation palettes meet selected contrast on all surfaces; dimension tokens change; reduced motion and complete source export.');

import { applyStyleRecipe, applyPreset, applyScene, mergeUnlocked, migrateRecipeV1, normalizeRecipe } from '../src/data/recipe';
import {createDesignRecipePayload,createImplementationPrompt,createPrescriptionDocument,createRecipePayload,createRecipeJson} from '../src/data/recipe-serialization';
const templateFiles=(recipe:typeof initialRecipe)=>recipe.artDirection?artDirectionProjectFiles(recipe):presetTemplateFiles(recipe);
import { presetTemplateFiles } from '../src/data/preset-export';
import { styleEntries, curatedStyleEntries, resourceEntries } from '../src/data/registry';
import { presetOrigins, presetOriginFor, matchesPresetCollection } from '../src/data/preset-origins';
import { sceneCopy } from '../src/data/copy';
import { defaultEditorWidth, splitWidth, previewViewport } from '../src/data/preview';
assert.equal(splitWidth(1200, .48),576);
assert.equal(splitWidth(1200, .01),316);
assert.equal(splitWidth(1200, .99),872);
assert(defaultEditorWidth(1200,624,'selection')>800);
assert(defaultEditorWidth(1200,624,'preview')<400);
const mobileViewport=previewViewport(320,550,'phone');
assert.equal(mobileViewport.width,390);assert.equal(mobileViewport.outerHeight,848);
assert(mobileViewport.scale*848<=518);
assert.equal(previewViewport(900,650,'desktop').outerHeight,800);
assert.equal(previewViewport(320,550,'phone',false).outerWidth,390);
assert.equal(previewViewport(900,650,'desktop',false).outerHeight,700);
assert.equal(scenes.length,120);
assert.equal(new Set(scenes.map(s=>s.id)).size,120);
assert.equal(new Set(scenes.map(s=>[s.audience,s.task,s.data,s.interaction,s.result].join('|'))).size,120);
assert.equal(families.length,12);
for(const family of families)assert.equal(scenes.filter(s=>s.family===family).length,10);
for(const scene of scenes){assert.equal(scene.fields.length,3);assert.equal(scene.items.length,3);assert(scene.task.length>6);assert(!scene.task.includes('中的一次核心操作'));assert(scene.components.length>=3);assert(scene.animation.length>=2);const r=applyScene(initialRecipe,scene.id);assert.equal(r.templateId,scene.template);assert.equal(sceneCopy(scene,r).cta,scene.interaction);}
const pinned={...initialRecipe,overrides:['visual.palette'],visual:{...initialRecipe.visual,palette:'paper'}};
const sharedRecipe={...initialRecipe,components:[{id:'shadcn/button'}] as typeof initialRecipe.components};
const sharedMerge=mergeUnlocked(sharedRecipe,{'visual.palette':'paper','visual.geometry':'soft'});
assert.equal(sharedMerge.components,sharedRecipe.components);
assert.equal(sharedMerge.foundations,sharedRecipe.foundations);
assert.equal(sharedMerge.motion,sharedRecipe.motion);
assert.equal(sharedMerge.sources,sharedRecipe.sources);
assert.notEqual(sharedMerge.visual,sharedRecipe.visual);
assert.equal(sharedRecipe.visual.palette,initialRecipe.visual.palette);
assert.equal(mergeUnlocked(pinned,{'visual.palette':'ink'}),pinned);
assert.equal(mergeUnlocked(sharedMerge,{'visual.palette':'paper','visual.geometry':'soft'}),sharedMerge);
const next=applyPreset(pinned,'ocean');assert.equal(next.visual.palette,'paper');assert.equal(next.visual.material,'glass');assert.equal(applyScene(pinned,'scene-091').visual.palette,'paper');
const migrated=migrateRecipeV1({track:'landing',font:'technical',material:'anodized',direction:'editorial'});assert.equal(migrated.trackId,'campaign');assert.equal(migrated.foundations.fontFamily,'mono');assert.equal(migrated.visual.material,'metal');assert.equal(migrated.visual.palette,'paper');
const roundtrip=normalizeRecipe(JSON.parse(JSON.stringify(createRecipePayload(pinned))));assert.equal(roundtrip.visual.palette,'paper');assert.equal(roundtrip.sceneId,pinned.sceneId);
const files=templateFiles(applyScene(initialRecipe,'scene-024'));
assert(files['src/components/upstream/shadcn/tasks/page.tsx']);assert(!Object.keys(files).some(path=>path.includes('SceneExperience')||path.includes('ArtCanvas')));
for(const [path,content]of Object.entries(files)){await mkdir('.verify/template/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/template/'+path,content);}
await writeFile('.verify/scenarios.json',JSON.stringify(scenes,null,2));
console.log('PASS: scene catalogue and recipe migration remain valid; project exports use official templates.');

assert.equal(new Set(styleEntries.map(s=>s.id)).size,styleEntries.length);
assert.equal(Object.keys(presetOrigins).length,styleEntries.length);
assert(styleEntries.every(s=>['upstream-template','upstream-composition'].includes(presetOriginFor(s.id).kind)));
assert(matchesPresetCollection('upstream-tasks','应用界面','开源模板'));
assert(!matchesPresetCollection('knowledge','内容','开源模板'));
const stale=normalizeRecipe({...pinned,visual:{...pinned.visual,styleId:'ocean'},components:[{id:'cobe/arcs'}]});
assert.equal(stale.visual.styleId,'upstream-tasks');assert.equal(stale.visual.palette,'paper');assert.equal(stale.components?.length,0);
for(const style of styleEntries){const combined=applyStyleRecipe(pinned,style);assert.equal(combined.visual.palette,'paper');assert.equal(combined.visual.material,style.material);assert.equal(combined.sceneId,pinned.sceneId);assert.equal(combined.trackId,pinned.trackId);assert.equal(combined.visual.styleId,style.id);for(const id of style.sources)assert(resourceEntries.some(r=>r.id===id));
 await rm('.verify/presets/'+style.id,{recursive:true,force:true});
 const presetFiles=presetTemplateFiles(applyStyleRecipe(initialRecipe,style));
 assert(presetFiles['src/components/presets/PresetExperience.tsx'].includes('const presetRenderers={'+JSON.stringify(style.id)+':'));
 assert(presetFiles['src/components/presets/PresetExperience.tsx'].includes("from '../../data/foundations'"));
 if(style.id.startsWith('upstream-'))assert(presetFiles['src/styles/presets.css'].includes('.upstream-shadcn'));
 assert(Object.keys(presetFiles).some(path=>path.includes('src/vendor/templates/')&&/LICENSE|LICENCE/.test(path)));
 assert(Object.values(JSON.parse(presetFiles['package.json']).dependencies).every(Boolean));
 assert.equal(JSON.parse(presetFiles['src/prescription.json']).visual.styleId,style.id);
 assert(JSON.parse(presetFiles['sources.json']).adopted.length>0);
 for(const [path,content] of Object.entries(presetFiles)){await mkdir('.verify/presets/'+style.id+'/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/presets/'+style.id+'/'+path,content);}
}
console.log('PASS: active presets are source ports; old selections migrate and manual axes survive.');

assert(!('template' in createRecipePayload(initialRecipe)));assert('template' in createRecipePayload(initialRecipe,true));

const {atlasItems,inferFamily}=await import('../src/data/atlas');
const {sourceAtlasItems,atlasSources}=await import('../src/data/atlas-archive');
for(const [name,family]of [['AutoComplete','combobox'],['TextArea','input'],['ComboBox','combobox'],['ListBox','select'],['TagGroup','tags']] as const)assert.equal(inferFamily(name,'antd'),family,name+' family');
const {aestheticRules,overlays}=await import('../src/data/aesthetic');
const vault=(await import('../src/data/source-vault.json')).default;
assert.equal(atlasSources.length,39);
assert.equal(new Set(atlasItems.map(x=>x.id)).size,atlasItems.length);
assert(sourceAtlasItems.length>1000);
const {specimenAdapter:liveAdapter}=await import('../src/data/specimen-adapters');
assert.deepEqual(atlasItems,sourceAtlasItems.filter(item=>liveAdapter(item)));
for(const source of atlasSources)assert(source.items.length>0,source.id);
for(const item of sourceAtlasItems){assert(item.name&&item.url&&item.license);if(item.localSource){assert((vault.sources as Record<string,string>)[item.id]?.length>10,item.id);assert((vault.licenses as Record<string,string>)[item.source]?.length>100,item.source);}}
assert.equal(inferFamily('TextInput','mantine'),'input');
assert.equal(inferFamily('NumberInput','mantine'),'number');
assert.equal(inferFamily('InputNumber','antd'),'number');
assert.equal(inferFamily('FileInput','mantine'),'upload');
assert.equal(inferFamily('TreeSelect','antd'),'combobox');
assert.equal(inferFamily('DatePicker','antd'),'date');
assert.equal(inferFamily('Dropdown Menu','radix'),'menu');
assert.equal(overlays.length,18);assert.equal(aestheticRules.length,designContract.length);
assert(createRecipePayload(initialRecipe).aestheticStandard.length===designContract.length);
console.log('PASS: 39 sources, unique component index, bundled source and licenses, component semantics, shared standards and 18 overlay patterns.');
const selectedComponent={id:'antd/select',source:'antd',name:'Select',family:'select',variant:'filled',state:'default',implementation:'原库组件',url:'https://ant.design/components/select',license:'MIT'};
const selectedRecipe={...initialRecipe,sources:[...initialRecipe.sources,'antd'],components:[selectedComponent]};
assert.equal(normalizeRecipe(JSON.parse(JSON.stringify(createRecipePayload(selectedRecipe)))).components?.[0].id,'antd/select');
const {readableAccent}=await import('../src/data/atlas');
for(const hex of ['#ee6a47','#d6eb62','#245cff','#ffffff','#111111']){const on=readableAccent(hex);const rgb=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);const l=(h:string)=>{const c=rgb(h);return .2126*c[0]+.7152*c[1]+.0722*c[2];};assert((Math.max(l(hex),l(on))+.05)/(Math.min(l(hex),l(on))+.05)>=4.5);}
console.log('PASS: selected components survive recipe export; accent foreground meets AA.');

const opticalRecipe={...initialRecipe,visual:{...initialRecipe.visual,glassStrength:42,artFinish:'glass',lightDirection:30},motion:{...initialRecipe.motion,artSpeed:.7}};
const opticalRoundtrip=normalizeRecipe(JSON.parse(JSON.stringify(createRecipePayload(opticalRecipe))));
assert.equal(opticalRoundtrip.visual.glassStrength,42);assert.equal(opticalRoundtrip.visual.lightDirection,30);assert.equal(opticalRoundtrip.motion.artSpeed,.7);
console.log('PASS: visual parameter persistence.');

const {composeSections,composeRoute,presetRoute,reviewRoute,resourceRoute,studioHash,parseStudioRoute,recipeRows}=await import('../src/data/studio');
for(const section of composeSections)for(const tab of section.tabs){const route=composeRoute(section.id,tab.id);assert.deepEqual(parseStudioRoute(studioHash(route)),route);}
for(const route of [presetRoute('网站预设'),presetRoute('我的预设'),reviewRoute(),reviewRoute('export'),resourceRoute('sources','selected'),resourceRoute('sources','radix'),resourceRoute('types','input'),resourceRoute('icons','remix'),resourceRoute('libraries','mantine')])assert.deepEqual(parseStudioRoute(studioHash(route)),route);
for(const hash of ['#/resources/sources/licenses','#/resources/sources/projects','#/resources/screenshots'])assert.deepEqual(parseStudioRoute(hash),resourceRoute('sources'));
assert.deepEqual(parseStudioRoute('#/resources/selected'),resourceRoute('sources','selected'));
assert.deepEqual(parseStudioRoute('#/compose/missing/missing'),composeRoute('foundations'));
assert.equal(new Set(composeSections.map(s=>s.id)).size,1);
assert.deepEqual(parseStudioRoute('#/compose/interaction/selection'),resourceRoute('types','input'));
assert.deepEqual(parseStudioRoute('#/compose/components/data'),resourceRoute('types','data'));
assert.deepEqual(parseStudioRoute('#/compose/expression/icons'),resourceRoute('icons'));
assert.deepEqual(parseStudioRoute('#/presets/'+encodeURIComponent('组合')),presetRoute('combinations'));
for(const phase of ['environment','conventions','structure','typography','surface','behavior'])assert.deepEqual(parseStudioRoute(studioHash(composeRoute('foundations',phase))),composeRoute('foundations',phase));
for(const row of recipeRows(initialRecipe)){assert(row.value);assert.deepEqual(parseStudioRoute(studioHash(row.route)),row.route);}
console.log('PASS: preset and rule entry paths, single-level design steps, compatible bookmarks, review and resource routes, editable summary destinations.');

assert.deepEqual(parseStudioRoute('#/template/scene-024'),presetRoute('网站预设'));
assert.deepEqual(parseStudioRoute('#/presets/'+encodeURIComponent('网站参考')),presetRoute('网站预设'));
assert.deepEqual(parseStudioRoute('#/resources/examples'),presetRoute('网站预设'));
assert.deepEqual(parseStudioRoute('#/presets/missing'),presetRoute());

{
// The picker uses distinct working renderers, while raw upstream APIs stay archived.
const {componentDesigns,designsFor,saveComponent}=await import('../src/data/component-designs');
const {specimenAdapter}=await import('../src/data/specimen-adapters');
assert(componentDesigns.length>0);
await writeFile('.verify/active-designs.json',JSON.stringify(componentDesigns.map(item=>({id:item.id,name:item.name,source:item.source,family:item.family,adapter:specimenAdapter(item)})),null,2));
assert.equal(new Set(componentDesigns.map(item=>item.family+':'+specimenAdapter(item)!.signature)).size,componentDesigns.length);
assert(componentDesigns.every(item=>specimenAdapter(item)));
assert(designsFor(['button']).every(item=>item.family==='button'));
assert(!componentDesigns.some(item=>item.id==='radix/menubar'));
assert.equal(atlasItems.find(item=>item.id==='mantine/actionicon')?.family,'button');
assert(!componentDesigns.some(item=>['baseui','headlessui','react-aria','radix','ark'].includes(item.source)));
for(const id of ['cobe/arcs','ogl/renderer','mui/transfer-list','mantine/input','magic/aurora-text']){const item=sourceAtlasItems.find(item=>item.id===id);if(item)assert.equal(specimenAdapter(item),null,id);}
const buttonA=atlasItems.find(item=>item.id==='shadcn/button')!;
const buttonB=atlasItems.find(item=>item.id==='mantine/button')!;
const switchItem=atlasItems.find(item=>item.id==='mantine/switch')!;
const materialIds=['paper-shaders/god-rays','paper-shaders/liquid-metal','paper-shaders/mesh-gradient','paper-shaders/grain-gradient','paper-shaders/warp','paper-shaders/metaballs','paper-shaders/paper-texture','codemirror/editorview','tiptap/editor-content','xyflow/reactflow','recharts/areachart','recharts/barchart','recharts/linechart','recharts/piechart','motion/scroll-animation'];
for(const id of materialIds)assert(componentDesigns.some(item=>item.id===id),id);
let materialRecipe=initialRecipe;
for(const id of materialIds.filter(id=>id.startsWith('paper-shaders/')))materialRecipe=saveComponent(materialRecipe,atlasItems.find(item=>item.id===id)!,'default','default','original',{strength:47,running:false});
assert.equal(materialRecipe.components?.length,7);
const restoredMaterials=normalizeRecipe(JSON.parse(JSON.stringify(createRecipePayload(materialRecipe))));
assert.equal(restoredMaterials.components?.length,7);assert(restoredMaterials.components?.every(item=>item.parameters?.strength===47));
const adoptedA=saveComponent(initialRecipe,buttonA,'outline','default','project');
assert.equal(adoptedA.components?.[0].theme,'project');
const adoptedB=saveComponent(saveComponent(adoptedA,switchItem,'filled','default'),buttonB,'filled','disabled');
assert.equal(adoptedB.components?.length,2);
assert(!adoptedB.components?.some(item=>item.id===buttonA.id));
assert(adoptedB.components?.some(item=>item.id===switchItem.id));
const representative=new Map<string,typeof atlasItems[number]>();
for(const item of componentDesigns){const adapter=specimenAdapter(item)!;if(!representative.has(adapter.id))representative.set(adapter.id,item);}
const selectedRecipe={...initialRecipe,sources:[...new Set([...initialRecipe.sources,'shadcn','park'])],components:[...new Map([...representative.values(),...materialIds.map(id=>atlasItems.find(item=>item.id===id)!)].map(item=>[item.id,item])).values()].map(item=>({id:item.id,name:item.name,source:item.source,family:item.family,state:'default',variant:'filled',implementation:specimenAdapter(item)!.kind,url:item.url,license:item.license}))};
for(const [name,generate] of [['component-scene',templateFiles],['component-preset',presetTemplateFiles]] as const){
 await rm('.verify/'+name,{recursive:true,force:true});
 const output=generate(selectedRecipe);
 assert(output['components.html']);assert(output['src/components/SelectedComponents.tsx']);
 assert(output['components.sources.json']);assert(output['upstream/shadcn/LICENSE']);assert(output['upstream/park/LICENSE']);
 assert(output['src/components/atlas/RegistrySpecimen.tsx']);
 assert(output['src/components/atlas/MantineSpecimen.tsx']);
 for(const library of ['ant','mantine','material'])for(const pool of ['Actions','Fields','Selection','Navigation','Display','Overlays','Feedback'])assert(output['src/components/atlas/'+library+'/'+pool+'.tsx']);
 for(const library of ['mantine','material'])assert(output['src/components/atlas/'+library+'/model.ts']);
 assert(output['src/components/atlas/ant/model.tsx']);
 for(const engine of ['phosphor','lucide','tabler','remix'])assert(output['src/components/atlas/icons/engines/'+engine+'.tsx']);
 for(const file of ['IconPlayground.tsx','IconControls.tsx','IconGlyph.tsx','model.ts','catalog.json'])assert(output['src/components/atlas/icons/'+file]);
 assert(!Object.keys(output).some(path=>path.includes('SourceViewer')));
 assert(JSON.parse(output['package.json']).dependencies['@mantine/core']);
 for(const name of ['themes','daisy']){
  const runtime='src/components/atlas/system-runtime/'+name;
  assert(output[runtime+'-entry.tsx']);assert(output[runtime+'-runtime.js']);
  assert(output['src/components/atlas/system-runtime/mount.tsx']);
  assert(output['scripts/build-system-runtime.mjs']);assert(output['scripts/system-runtime-licenses.json']);
  assert(!output[runtime+'-runtime.js'].includes('process.env.NODE_ENV'));
  const licenses=JSON.parse(output[runtime+'-notices.json']) as {name:string;text:string}[];
  assert(licenses.some(license=>license.name==='react-dom'));
  assert(licenses.every(license=>license.text.trim()&&output['COMPONENT_LICENSES.md'].includes(license.text)));
 }
 for(const [path,content] of Object.entries(output)){await mkdir('.verify/'+name+'/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/'+name+'/'+path,content);}
}
console.log('PASS: working design directory deduplicates renderer aliases; one design per role; selected adapters, dependencies, upstream sources and licenses export together.');

}

// Curated source selection must preserve provenance and licenses without a runtime claim.
const {curatedResources}=await import('../src/data/curated');
assert.equal(curatedResources.length,9);
assert.equal(new Set(curatedResources.map(source=>source.id)).size,9);
assert.equal(new Set(resourceEntries.map(entry=>entry.id)).size,resourceEntries.length);
assert(resourceEntries.some(entry=>entry.id==='anti-slop'));assert(resourceEntries.some(entry=>entry.id==='huashu-design'));
await writeFile('.verify/resource-inventory.json',JSON.stringify(resourceEntries,null,2));
for(const source of curatedResources){
 assert.equal(source.integration,'source-archive');assert(/^[0-9a-f]{40}$/.test(source.commit));assert(source.files.length>=3);
 for(const file of source.files)assert((await readFile(file.path,'utf8')).length>100);
 const entry=resourceEntries.find(entry=>entry.id===source.id)!;const site=websitePresets.find(preset=>preset.id===source.id);assert.equal(entry.integrated,!!site||source.id==='daisyui');assert.equal(entry.status,site?'网站模板':source.id==='daisyui'?'原库组件':'源码收录');
}
const archiveRecipe={...initialRecipe,sources:['starlight']};
const archiveOutput=presetTemplateFiles(archiveRecipe);
const attribution=JSON.parse(archiveOutput['curated.sources.json']).find((item:{id:string})=>item.id==='starlight');
assert(archiveOutput[attribution.licensePath]);assert(archiveOutput[attribution.provenancePath]);
assert(!Object.keys(archiveOutput).some(path=>path.includes('KnowledgePreset')||path.includes('CommercePreset')||path.includes('ImmersivePresets')));
console.log('PASS: archives preserve attribution and retired compositions are excluded from project export.');

// A complete source port has original bytes, a fixed commit, mapped runtime and a self-contained export.
import {createHash} from 'node:crypto';
for(const family of ['tasks','dashboard']){
 const id='upstream-'+family,recipe=applyStyleRecipe(initialRecipe,styleEntries.find(s=>s.id===id)!);
 const output=withTemplateState(recipe,presetTemplateFiles(recipe)),origin=JSON.parse(output['sources.json']).templateOrigin;
 assert.equal(origin.kind,'upstream-template');assert.match(origin.commit,/^[a-f0-9]{40}$/);
 assert(output['src/components/upstream/shadcn/'+family+'/page.tsx']);
 assert(output['src/vendor/templates/shadcn-'+family+'/LICENSE.md'].includes('MIT License'));
 assert(output['src/vendor/templates/shadcn-shared/LICENSE.md'].includes('MIT License'));
 assert(!Object.keys(output).some(path=>path.includes('/shadcn/'+(family==='tasks'?'dashboard':'tasks')+'/')));
 const port=JSON.parse(output['src/vendor/templates/shadcn-'+family+'/manifest.json']);
 for(const file of port.files){
  const original=file.original.startsWith('src/')?file.original:'src/vendor/templates/shadcn-'+family+'/'+file.original;
  const runtime=file.runtime;
  assert(output[original],original);if(runtime)assert(output[runtime],runtime);
  const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
  assert.equal(digest(output[original]),file.originalSha256??file.sha256);
  if(runtime)assert.equal(digest(output[runtime]),file.runtimeSha256);
 }
 const pkg=JSON.parse(output['package.json']);for(const dependency of ['radix-ui','@tanstack/react-table','cmdk','zod','clsx'])assert(pkg.dependencies[dependency]);
}
const upstreamCSS=await readFile('src/styles/upstream-shadcn.css','utf8');
assert(upstreamCSS.includes('.upstream-shadcn'));assert(!upstreamCSS.includes('@layer '));
console.log('PASS: fixed-commit official templates export mapped original/runtime sources, licenses and dependencies without the other template.');


// Every newly adopted control preserves original bytes and maps to a real runtime file.
const shared=JSON.parse(await readFile('src/vendor/templates/shadcn-shared/provenance.json','utf8'));
for(const file of shared.files){assert.equal(createHash('sha256').update(await readFile(file.archivePath)).digest('hex'),file.originalSha256);assert(await readFile(file.runtimePath,'utf8'));}
const {createElement}=await import('react');const {renderToReadableStream}=await import('react-dom/server');
const Registry=(await import('../src/components/atlas/RegistrySpecimen')).default;
for(const name of ['Button','Input','Textarea','Checkbox','Switch','Tabs','Select','Accordion','Radio Group','Slider','Progress']){
 const stream=await renderToReadableStream(createElement(Registry,{name}));await stream.allReady;
 const html=await new Response(stream).text();assert(html.includes('data-slot='),name);assert(!html.includes('registry-button')&&!html.includes('registry-field'),name);
}
const {websiteReferences}=await import('../src/data/website-references');
assert(websiteReferences.some(item=>item.url==='https://www.apple.com/macbook-pro/'));
assert.equal(new Set(websiteReferences.map(item=>item.url)).size,websiteReferences.length);
console.log('PASS: source controls render native upstream slots; website references use distinct original destinations.');

// Full upstream websites are generated independently from the React specimen app.
assert.equal(new Set(websitePresets.map(p=>p.repository)).size,websitePresets.length);
assert.equal(websitePresets.flatMap(p=>p.variants).length,6);
for(const preset of websitePresets){
 const variants=preset.id==='astrowind'?preset.variants:[preset.variants[0]];
 for(const variant of variants){
  const settings={...defaultWebsiteSettings(preset),variantId:variant.id,name:'北岸 "研究"',description:'设计与开发。',url:'https://example.com/'};
  const files=await websiteProjectFiles(settings);
  const text=(path:string)=>strFromU8(files[path]);
  assert(text('UPSTREAM.json').includes(preset.commit));
  assert.equal(JSON.parse(text('src/prescription.config.ts').slice('export default '.length).replace(/;\s*$/,'')).name,settings.name);
  assert(text('website.config.json').includes(settings.url));
  assert(text('package.json').includes('astro'));
  assert(text('README.前端处方.md').includes('pnpm build'));
  assert(Object.keys(files).some(path=>path.startsWith('src/')&&/\.(astro|mdx)$/.test(path)));
  assert(Object.keys(files).some(path=>/^LICENSE/.test(path)));
  const origin=JSON.parse(text('UPSTREAM.json'));assert(origin.files.some((f:{originalSha256?:string})=>f.originalSha256));
  if(preset.id==='astrowind'){
   assert(text('src/pages/index.astro').includes('prescription.name'));
   assert(files['generation-originals/src/pages/index.astro.source']);
   if(variant.id==='app')assert(text('src/pages/index.astro').includes('appStoreDownloadLink'));
   if(variant.id==='saas')assert(text('src/pages/index.astro').includes('Hero2'));
   if(variant.id==='startup')assert(text('src/pages/index.astro').includes('YouTube'));
  }
  const dir='.verify/websites/'+preset.id+'-'+variant.id;
  await rm(dir,{recursive:true,force:true});
  for(const [path,content]of Object.entries(files)){await mkdir(dir+'/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile(dir+'/'+path,content);}
 }
}
const roundtripWebsite=normalizeRecipe({...initialRecipe,website:defaultWebsiteSettings(websitePresets[1])});assert.equal(roundtripWebsite.website?.presetId,'astro-paper');
assert.equal(applyStyleRecipe(roundtripWebsite,styleEntries[0]).website,undefined);
await assert.rejects(websiteProjectFiles({...defaultWebsiteSettings(websitePresets[0]),url:'javascript:alert(1)'}));
console.log('PASS: 3 complete upstream website families, 6 genuine layouts, personalized source, binary assets, original licenses and recipe persistence.');

// A visual preset must resolve to a runnable implementation and preserve unrelated axes.
// The typed adaptation must retain the fixed upstream optical model.
const optics=await import('../src/components/materials/glass/optics');
const upstreamOptics=await import('data:text/javascript;base64,'+Buffer.from(await readFile('src/vendor/optics/sohum/glass-optics.mjs.source','utf8')).toString('base64'));
for(const samples of [32,255,512]){
 const local=optics.buildDisplacementLUT(samples),original=upstreamOptics.buildDisplacementLUT(samples);
 assert.equal(local.peak,original.peak);assert.deepEqual(local.lut,original.lut);
 assert(local.peak>0&&Number.isFinite(local.peak));
 for(const [width,height,radius,bezel]of [[80,40,20,12],[326,270,34,20],[970,54,27,20]]){
  const a=new Uint8ClampedArray(width*height*4),b=new Uint8ClampedArray(a.length);
  const options={width,height,radius,bezel,lut:local.lut};
  optics.renderDisplacementMap(a,options);upstreamOptics.renderDisplacementMap(b,options);assert.deepEqual(a,b);
  const center=(Math.floor(height/2)*width+Math.floor(width/2))*4;assert.equal(a[center],128);assert.equal(a[center+1],128);
 }
}
assert(Math.abs(optics.fresnelReflectance(0)-((optics.N_D-1)/(optics.N_D+1))**2)<1e-12);
assert(optics.fresnelReflectance(Math.PI/2)>.999);
const channels=optics.dispersionScales(1);assert(channels.red<channels.green&&channels.green<channels.blue);
console.log('PASS: fixed-source Snell/Fresnel optics, unchanged upstream maps, neutral centers and BK7 dispersion.');

const {visualPresets,visualPresetFor,applyVisualPreset,isVisualPresetSelected}=await import('../src/data/visual-presets');
const {effectDirectory,findEffects}=await import('../src/data/visual-effects-directory');
assert.equal(visualPresets.filter(preset=>preset.source.kind==='upstream-preset').length,32);
assert.equal(visualPresets.filter(preset=>preset.source.kind==='adapted-composition').length,4);
assert.deepEqual(visualPresets.filter(preset=>preset.source.kind==='upstream-source').map(preset=>preset.id),['micro-blur-fade','micro-number-ticker','micro-magnetic']);
assert.equal(visualPresets.length,39);
assert.equal(new Set(visualPresets.map(preset=>preset.id)).size,visualPresets.length);
assert.equal(new Set(visualPresets.map(preset=>preset.name)).size,visualPresets.length);
assert.equal(effectDirectory.length,52);
assert.equal(new Set(effectDirectory.map(entry=>entry.id)).size,effectDirectory.length);
assert.deepEqual(findEffects('motion','余额').map(entry=>entry.id),['micro-number-ticker']);
assert.deepEqual(findEffects('motion','长文阅读').map(entry=>entry.id),['scroll-reading']);
assert.equal(visualPresets.filter(preset=>preset.componentId==='rdev-glass/refraction-engine').length,0);
for(const preset of visualPresets){
 const item=atlasItems.find(item=>item.id===preset.componentId);assert(item,preset.id);
 assert(preset.source.repository.startsWith('https://')&&preset.source.license,preset.id);
 assert((await readFile('src/assets/visual-presets/'+preset.id+'.jpg')).length>1000,preset.id);
 const selected=applyVisualPreset(pinned,preset);assert(isVisualPresetSelected(selected,preset));
 assert.deepEqual(selected.foundations,pinned.foundations);assert.deepEqual(selected.visual,pinned.visual);assert.deepEqual(selected.content,pinned.content);
 const restored=normalizeRecipe(JSON.parse(JSON.stringify(createRecipePayload(selected))));assert(isVisualPresetSelected(restored,preset));
}
{
 const paper=visualPresetFor('paper-texture-spread')!,light=visualPresetFor('mesh-gradient-beach')!,reading=visualPresetFor('scroll-reading')!;
 const button=saveIntegratedComponent(pinned,atlasItems.find(item=>item.id==='shadcn/button')!,'filled','default','project',buttonParameters({...defaultButtonConfig,light:'pointer'}));
 const textured=applyVisualPreset(button,{...paper,parameters:{roughness:.82,followPointer:false,placement:'container',frame:88,targetDevice:'phone'}});
 const coloured=applyVisualPreset(textured,{...light,parameters:{color1:'#241146',running:false}});
 const chosen=applyVisualPreset(coloured,{...reading,parameters:{appearance:'ink',length:'extended',text:'仅供本机阅读的样例',speed:19}});
 const payload=createDesignRecipePayload(chosen),[folds,palette,scroll]=payload.visualEffects!;
 assert.equal(folds.name,'方格折纸');assert.equal(folds.groupLabel,'纸张纹理');assert.equal(folds.variant,'spread');
 assert.equal(folds.source.version,'0.0.82');assert.equal(folds.source.license,'Apache-2.0');
 assert.deepEqual(folds.parameters,{roughness:.82,followPointer:false,placement:'container'});
 const original=(light.upstreamParameters!.colors as string[]).slice();original[1]='#241146';assert.deepEqual(palette.parameters,{colors:original});
 assert.deepEqual(scroll.parameters,{appearance:'ink',length:'extended'});assert.equal(scroll.source.id,'animata');assert(scroll.source.version);
 assert(payload.sources.includes('animata'));assert(payload.buttonStyle);
 for(const text of [createRecipeJson(chosen),createPrescriptionDocument(chosen),createImplementationPrompt(chosen)]){
  for(const {id,name} of [paper,light,reading]){assert(text.includes(id));assert(text.includes(name));}
  assert(text.includes('0.82'));assert(text.includes('#241146'));assert(!text.includes('仅供本机阅读的样例'));
 }
 const restored=createDesignRecipePayload(normalizeRecipe(JSON.parse(createRecipeJson(chosen))));
 assert.deepEqual(restored.visualEffects,payload.visualEffects);assert.deepEqual(restored.buttonStyle,payload.buttonStyle);
 assert.equal(createDesignRecipePayload(normalizeRecipe({...payload,components:[]})).visualEffects,undefined);
 assert.deepEqual(createDesignRecipePayload(normalizeRecipe(createRecipePayload(chosen))).visualEffects,payload.visualEffects);
}
{
 const ticker=visualPresetFor('micro-number-ticker')!;
 const choice=applyVisualPreset(pinned,{...ticker,parameters:{delay:.3,decimalPlaces:0}});
 const payload=createDesignRecipePayload(choice);
 const selected=payload.visualEffects!.find(item=>item.id===ticker.id)!;
 assert.equal(selected.use,'余额变化');assert.equal(selected.source.originalName,'Number Ticker');
 assert.deepEqual(selected.parameters,{decimalPlaces:0,delay:.3});
 assert.deepEqual(createDesignRecipePayload(normalizeRecipe(JSON.parse(createRecipeJson(choice)))).visualEffects,payload.visualEffects);
 assert(createPrescriptionDocument(choice).includes('余额变化'));
}
await writeFile('.verify/visual-presets.json',JSON.stringify(visualPresets,null,2));
// The unrelated spatial study stays retired; the glass system has an active adapter.
for(const id of ['drei/meshtransmissionmaterial']){
 assert(!atlasItems.some(item=>item.id===id),id);
 assert(!visualPresets.some(preset=>preset.componentId===id),id);
 const legacy=normalizeRecipe({...initialRecipe,components:[{id,variant:'system',theme:'original'}]});
 assert(!legacy.components?.some(component=>component.id===id),id);
}
const {systemPresets,applySystemPreset}=await import('../src/data/system-presets');
assert.equal(systemPresets.length,1);
for(const preset of systemPresets){
 const applied=applySystemPreset(pinned,preset);
 assert.equal(applied.visual.palette,pinned.visual.palette);
 assert.equal(normalizeRecipe(applied).systemPresetId,preset.id);
 assert.equal(applyStyleRecipe(applied,curatedStyleEntries[0]).systemPresetId,undefined);
 assert.equal(applied.components?.find(component=>component.id===preset.componentId)?.variant,'system');
 assert.deepEqual(applied.foundations.targetDevice,pinned.foundations.targetDevice);
 const restored=normalizeRecipe(JSON.parse(JSON.stringify(createRecipePayload(applied))));
 assert(restored.components?.some(component=>component.id===preset.componentId));
 assert.equal(createRecipePayload(restored).designSystem?.id,preset.system.id);
 assert(preset.system.components.length>=7&&preset.system.flows.length>=6);
}
const appleOrigin=JSON.parse(await readFile('src/vendor/optics/apple-landmarks/provenance.json','utf8'));
assert.equal(appleOrigin.photographsIncluded,false);
assert((await readFile('src/vendor/optics/apple-landmarks/LICENSE.txt','utf8')).includes('does not include any accompanying photographs'));
const {glassVariants,glassOpticalPresets}=await import('../src/data/glass-settings');
for(const variant of glassVariants){
 const applied=applySystemPreset({...initialRecipe,components:[]},systemPresets[0]);
 const configured={...applied,components:applied.components?.map(component=>({...component,variant:variant.id}))};
 assert.equal(normalizeRecipe(JSON.parse(JSON.stringify(createRecipePayload(configured)))).components?.[0].variant,variant.id);
}
assert.equal(new Set(glassOpticalPresets.map(preset=>JSON.stringify(preset.parameters))).size,glassOpticalPresets.length);
const {focusSeconds,startFocus,pauseFocus}=await import('../src/components/materials/glass/focus-model');
const clock=startFocus({duration:25,remaining:1500,deadline:null},1000);
assert.equal(focusSeconds(clock,61000),1440);
const paused=pauseFocus(clock,61250);assert.equal(paused.remaining,1440);assert.equal(focusSeconds(paused,9e6),1440);
assert.equal(focusSeconds(startFocus(paused,100000),101000),1439);
assert.equal(focusSeconds(clock,2e6),0);
assert.equal(focusSeconds(startFocus({...clock,deadline:null,remaining:0},2000),2000),1500);

assert.equal(styleEntries.length,8);assert.equal(websitePresets.reduce((count,preset)=>count+preset.variants.length,0),6);
// Every template has one use group; regrouping must neither hide nor duplicate assets.
assert.deepEqual(pagePresetGroups.flatMap(group=>[...group.websites]).sort(),websitePresets.map(preset=>preset.id).sort());
assert.equal(curatedStyleEntries.length,6);assert(curatedStyleEntries.every(entry=>presetOriginFor(entry.id).kind==='upstream-template'));
assert.deepEqual(pagePresetGroups.flatMap(group=>[...group.templates]).sort(),styleEntries.map(entry=>entry.id).sort());
for(const preset of websitePresets)for(const variant of preset.variants)assert((await readFile('src/assets/sites/'+preset.id+'-'+variant.id+'.jpg')).length>1000);
console.log(`PASS: ${curatedStyleEntries.length} recommended official application entries, ${systemPresets.length} complete design system, ${visualPresets.length} separate composition assets, ${websitePresets.reduce((count,preset)=>count+preset.variants.length,0)} website layouts, all thumbnails and source records, independent axes and JSON roundtrip.`);

// Copy changes preserve business semantics and keep drafts separate across both axes.
const {copyExamples,copyTones,copySample,copyContext,selectCopy,createCopyPrescription,createCopyText,copyForTone}=await import('../src/data/copy');
for(const context of copyExamples){
 const contextRecipe={...initialRecipe,content:{toneId:'direct',copySetId:context.id}};
 const expected=copySample(contextRecipe);
 for(const tone of copyTones){const sample=copyForTone(contextRecipe,tone.id);for(const key of ['cta','error','success','loading','undo','restored'] as const)assert.equal(sample[key],expected[key],context.id+'/'+tone.id+'/'+key);assert(sample.title&&sample.value);assert(!/(由此展开|下一段旅程|不是.*而是|智能赋能|无缝体验)/.test(sample.title+sample.value));}
}
let copyDraft=selectCopy({...initialRecipe,content:{toneId:'direct',copySetId:'copy-project',overrides:{title:'秋季发布计划'}}},{toneId:'technical'});
assert.equal(copySample(copyDraft).title,'创建项目');
copyDraft={...copyDraft,content:{...copyDraft.content,overrides:{title:'发布配置核对'}}};
copyDraft=selectCopy(copyDraft,{copySetId:'copy-release'});assert.equal(copyContext(copyDraft).id,'copy-release');
copyDraft=selectCopy(copyDraft,{copySetId:'copy-project'});assert.equal(copySample(copyDraft).title,'发布配置核对');
copyDraft=selectCopy(copyDraft,{toneId:'direct'});assert.equal(copySample(copyDraft).title,'秋季发布计划');
const copyPayload=createCopyPrescription(copyDraft);assert.equal(copyPayload.copy.title,'秋季发布计划');assert.equal(copyPayload.overrides.title,'秋季发布计划');assert(copyPayload.writingRules.length>0);assert(copyPayload.context.facts.length>0);
assert.deepEqual(createCopyPrescription(copyDraft,copyForTone(copyDraft,'direct')).overrides,{});
assert(createCopyText(copyPayload.copy).includes('标题\n秋季发布计划'));assert(!createCopyText(copyPayload.copy).startsWith('{'));
for(const [old,id]of [['commercial','precise'],['teaching','direct'],['service','warm']])assert.equal(normalizeRecipe({...initialRecipe,content:{toneId:old,copySetId:'default'}}).content.toneId,id);
for(const files of [foundationFiles,presetTemplateFiles(copyDraft)]){assert(files['COPY.md']);assert(files['copy.prescription.json']);assert(JSON.parse(files['copy.prescription.json']).schema==='frontend-copy/v2');}
await writeFile('.verify/copy-examples.json',JSON.stringify(copyExamples,null,2));
console.log('PASS: 36 copy variants retain operation semantics; per-scene and per-tone drafts restore; aliases migrate; copy rules, facts and finished text export together.');

// Art directions are composition rules, separate from website and application skins.
const {artDirections,applyArtDirection,artDirectionSpecification}=await import('../src/data/art-directions');
import {artDirectionProjectFiles} from '../src/data/art-direction-export';
const {normaliseProgrammeState,visibleProgramme,programmeCalendar}=await import('../src/data/swiss-programme');
// Preserve legacy reservations while dropping unknown IDs; filters remain date-scoped.
const programme=normaliseProgrammeState({day:'sun',filter:'booked',booked:['01','03','03','missing']});
assert.deepEqual(programme.booked,['01','03']);assert.deepEqual(visibleProgramme(programme).map(item=>item.id),['03']);
assert.equal(normaliseProgrammeState(null).filter,'all');
const calendar=programmeCalendar(programme.booked,new Date('2026-11-07T12:00:00Z'));
assert.equal((calendar.match(/BEGIN:VEVENT/g)??[]).length,2);
assert(calendar.includes('DTSTART:20261121T023000Z'));assert(calendar.includes('DTEND:20261122T090000Z'));
for(const line of calendar.split('\r\n'))assert(new TextEncoder().encode(line).length<=75);
assert(calendar.includes('SUMMARY:独立出版实践'));
assert.equal(artDirections.length,7);assert.equal(new Set(artDirections.map(direction=>direction.id)).size,7);
for(const direction of artDirections){
 const custom={...initialRecipe,website:{presetId:'astrowind',variantId:'startup',name:'保留标题',description:'保留内容',url:'https://example.com'},overrides:['visual.palette','foundations.fontFamily'],visual:{...initialRecipe.visual,palette:'ocean'},foundations:{...initialRecipe.foundations,fontFamily:'mono'}};
 const recipe=applyArtDirection(custom,direction.id);
 assert.equal(recipe.artDirection?.id,direction.id);assert.equal(recipe.website,undefined);assert.equal(recipe.visual.palette,'ocean');assert.equal(recipe.foundations.fontFamily,'mono');assert.deepEqual(recipe.content,custom.content);
 assert.equal(normalizeRecipe(JSON.parse(JSON.stringify(createRecipePayload(recipe)))).artDirection?.id,direction.id);
 for(const key of ['layout','type','shape','surface','motion','interaction'] as const)assert(direction[key],direction.id+'/'+key);
 assert(direction.references.length&&direction.use.length&&direction.avoid.length);
 assert((await readFile('src/assets/art/'+direction.id+'.jpg')).length>1000);
 const selected=applyArtDirection(initialRecipe,direction.id,false),files=artDirectionProjectFiles(selected);
 assert.equal(JSON.parse(files['art-direction.json']).id,direction.id);
 assert(files['DESIGN.md'].includes('艺术方向：'+direction.name));assert(files['src/components/art/ArtDirectionCanvas.tsx']);
 assert(files['src/components/art/SwissProgramme.tsx']);assert(files['src/components/foundations/FoundationGrid.tsx']);assert(files['src/data/swiss-programme.ts']);assert(files['src/styles/swiss-programme.css']);
 assert(files['src/hooks/useStoredJson.ts']);
 assert(JSON.parse(files['package.json']).dependencies['@radix-ui/react-dialog']);
 assert(JSON.parse(files['package.json']).dependencies['motion']);assert(JSON.parse(files['package.json']).dependencies['@radix-ui/react-toggle']);
 assert(files['src/vendor/art-directions/neobrutalism-components/LICENSE']);assert(files['src/vendor/art-directions/terminal.css/LICENSE']);
 if(direction.id==='neobrutalism'||direction.id==='cassette'){
  const target='.verify/art/'+direction.id;await rm(target,{recursive:true,force:true});
  for(const [path,content] of Object.entries(files)){await mkdir(target+'/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile(target+'/'+path,content);}
 }
 assert.equal(artDirectionSpecification(selected)?.schema,'frontend-art-direction/v1');
}
assert.equal(normalizeRecipe({...initialRecipe,artDirection:{id:'unknown'}}).artDirection,undefined);
console.log('PASS: 7 independent art directions, rule sets, source provenance, preserved manual axes, JSON roundtrip and complete source exports.');

// Exercise worker compression and preserve both Unicode paths and original binary bytes.
const archiveBytes=new Uint8Array(420_000).map((_,index)=>index%251);
const archiveData=await createArchive({'文案/标题.txt':'保留原有内容','assets/data.bin':archiveBytes});
const archiveRoundtrip=await readArchive(decodeBase64(Buffer.from(archiveData).toString('base64')));
assert.equal(strFromU8(archiveRoundtrip['文案/标题.txt']),'保留原有内容');
assert.deepEqual(archiveRoundtrip['assets/data.bin'],archiveBytes);
assert.equal(archiveBytes[1000],1000%251);
assert.deepEqual(archiveRoundtrip,unzipSync(archiveData));
assert.deepEqual(decodeBase64('  AAEC/f7/\n'),new Uint8Array([0,1,2,253,254,255]));
await assert.rejects(readArchive(new Uint8Array([1,2,3])));
console.log('PASS: asynchronous archive preserves Unicode paths, text, binary assets and input buffers.');


// Preview parameters notify their own panel without refreshing the workspace.
import {createPreviewState,mergeComponentPreviewState} from '../src/data/preview-state';
const localWindowState={'project.device':'phone','project.frames':{phone:false,desktop:true},'demo.favorite':true,'component.buttonFlow':{view:'catalog',step:'light'},'component.assetFlow':{view:'catalog',poolId:'',collection:'input',steps:{}}};
const emptyComponentSnapshot=mergeComponentPreviewState(localWindowState,{});
assert.deepEqual(emptyComponentSnapshot,{...localWindowState,'component.settings':{},'component.variants':{}});
assert.equal((emptyComponentSnapshot['component.variants'] as Record<string,string>)['shadcn/button'],undefined);
const sharedSettings={'shadcn/button:light':{state:'disabled',variant:'light'}};
const updatedComponentSnapshot=mergeComponentPreviewState(emptyComponentSnapshot,{'project.device':'desktop','component.settings':sharedSettings,'component.variants':{'shadcn/button':'light'},'component.buttonFlow':{view:'editor',step:'style'},'component.assetFlow':{view:'editor',poolId:'input:单行文本',collection:'input',steps:{}}});
assert.equal(updatedComponentSnapshot['component.settings'],sharedSettings);
assert.equal(updatedComponentSnapshot['project.device'],'phone');
assert.equal(updatedComponentSnapshot['project.frames'],localWindowState['project.frames']);
assert.equal(updatedComponentSnapshot['demo.favorite'],true);
assert.equal(updatedComponentSnapshot['component.buttonFlow'],localWindowState['component.buttonFlow']);
assert.equal(updatedComponentSnapshot['component.assetFlow'],localWindowState['component.assetFlow']);
const previewStore=createPreviewState({'project.device':'phone','component.settings':{}});
let deviceNotifications=0,componentNotifications=0,allNotifications=0;
const stopDevice=previewStore.subscribeKey('project.device',()=>deviceNotifications++);
const stopComponent=previewStore.subscribeKey('component.settings',()=>componentNotifications++);
const stopAll=previewStore.subscribe(()=>allNotifications++);
const initialPreview=previewStore.getSnapshot();
previewStore.setState(state=>state);
assert.equal(previewStore.getSnapshot(),initialPreview);assert.equal(allNotifications,0);
previewStore.setState(state=>({...state,'project.device':'desktop'}));
assert.equal(deviceNotifications,1);assert.equal(componentNotifications,0);assert.equal(allNotifications,1);
previewStore.setState(state=>({...state}));
assert.equal(deviceNotifications,1);assert.equal(componentNotifications,0);assert.equal(allNotifications,1);
previewStore.setState(state=>({...state,'component.settings':{input:{state:'error'}}}));
assert.equal(deviceNotifications,1);assert.equal(componentNotifications,1);
previewStore.setState(state=>{const next={...state};delete next['project.device'];return next;});
assert.equal(deviceNotifications,2);assert.equal(componentNotifications,1);
previewStore.setState(state=>({...state,'project.device':undefined}));
assert.equal(deviceNotifications,3);
stopDevice();stopDevice();stopComponent();stopAll();
previewStore.setState({'project.device':'phone'});
assert.equal(deviceNotifications,3);assert.equal(componentNotifications,1);
let remountedNotifications=0;
const stopRemounted=previewStore.subscribeKey('project.device',()=>remountedNotifications++);
stopDevice();previewStore.setState({'project.device':'desktop'});assert.equal(remountedNotifications,1);stopRemounted();
console.log('PASS: preview state isolates keys, handles removal and unchanged values, and releases subscriptions.');

import {componentProjectFiles} from '../src/data/component-export';
const glassRecipe=applySystemPreset({...initialRecipe,components:[]},systemPresets[0]);
const glassFiles=componentProjectFiles({...glassRecipe,components:glassRecipe.components?.map(component=>({...component,variant:'gallery'}))});
assert(glassFiles['src/components/SelectedComponents.tsx'].includes('variant="gallery"'));
assert(glassFiles['src/components/SelectedComponents.tsx'].includes('data-system={true}'));
for(const path of ['glass.system.json','src/components/materials/glass/GlassPrimitives.tsx','src/components/materials/glass/GlassComponents.tsx','src/components/materials/glass/GlassGallery.tsx','src/components/materials/glass/GlassFocus.tsx','src/components/materials/glass/GlassScene.tsx','src/components/materials/glass/focus-model.ts','src/vendor/optics/sohum/LICENSE','src/vendor/optics/apple-landmarks/LICENSE.txt','src/vendor/optics/oxysh/LICENSE','src/components/studio/usePressFeedback.ts','src/components/studio/SelectionPill.tsx','src/components/materials/glass/liquid-spring.ts'])assert(glassFiles[path],path);
assert.equal(JSON.parse(glassFiles['glass.system.json']).tokens.hit.pointer,44);
for(const dependency of ['@radix-ui/react-switch','@radix-ui/react-slider','@radix-ui/react-radio-group','motion'])assert(JSON.parse(glassFiles['package.json']).dependencies[dependency],dependency);
await mkdir('.verify/glass-system',{recursive:true});
for(const [path,code]of Object.entries(glassFiles)){await mkdir('.verify/glass-system/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/glass-system/'+path,code);}

import {resolveSpatialParameters,spatialPresets,spatialLimits} from '../src/data/spatial-presets';
import {spatialControls} from '../src/data/material-controls';
for(const preset of spatialPresets){const resolved=resolveSpatialParameters(preset.id);for(const key of ['shape','environment','backdrop','color','roughness','thickness','ior','speed'] as const)assert.equal(resolved[key],preset[key]);assert.equal(resolved.running,true);}
assert.equal(resolveSpatialParameters('glass',{ior:NaN}).ior,spatialPresets[0].ior);
assert.equal(resolveSpatialParameters('glass',{ior:5,thickness:-1,speed:Infinity}).ior,2.4);
assert.equal(resolveSpatialParameters('glass',{ior:5,thickness:-1,speed:Infinity}).thickness,.1);
assert.equal(resolveSpatialParameters('glass',{speed:0,running:false}).speed,0);
assert.equal(resolveSpatialParameters('glass',{speed:0,running:false}).running,false);
assert.equal(resolveSpatialParameters('ceramic',{color:'#C0B0A0',shape:'ring',environment:'studio'}).color,'#C0B0A0');
assert.equal(resolveSpatialParameters('chrome',{roughness:.4,backdrop:'grid'}).roughness,.4);
for(const [key,range]of Object.entries(spatialLimits)){const control=spatialControls.find(c=>c.key===key);assert(control?.type==='range');assert.deepEqual([control.min,control.max,control.step],[...range]);}
assert((await readFile('src/vendor/spatial/LICENSE','utf8')).length>100);
console.log('PASS: retired spatial study retains its source license and parameter resolver; no recommendation adapter.');

import shaderSnapshots from '../src/data/shader-presets.json';
import {opticalColorSlots,opticalControls,opticalQuality,opticalSpeed,opticalSpeedFor,resolveOpticalParameters,splitOpticalColor,joinOpticalColor} from '../src/data/optical-presets';
import paperProvenance from '../src/vendor/optical/paper/provenance.json';
let opticalPresetCount=0;
for(const [name,presets]of Object.entries(shaderSnapshots))for(const preset of presets){
 opticalPresetCount++;
 const defaults=resolveOpticalParameters(name,preset.id);
 assert.deepEqual(defaults.uniforms,preset.params,name+':'+preset.id);
 assert.deepEqual(resolveOpticalParameters(name,preset.id,Object.fromEntries(Object.entries(preset.params).filter(([,value])=>!Array.isArray(value)))).uniforms,preset.params,name+':'+preset.id+' scalar overrides');
 assert.equal(defaults.speed,preset.params.speed);assert.equal(defaults.quality.id,'economy');
 assert(opticalSpeedFor(name).max>=preset.params.speed);
 const slots=opticalColorSlots(name,preset.id);
 assert.equal(slots.length,Object.entries(preset.params).reduce((total,[key,value])=>total+(Array.isArray(value)?value.length:key.startsWith('color')?1:0),0));
 for(const slot of slots){const {rgb,alpha}=splitOpticalColor(slot.value);assert.equal(joinOpticalColor(rgb,alpha),slot.value.toLowerCase());}
 for(const control of opticalControls(name))if(control.type==='range'){
  const resolved=resolveOpticalParameters(name,preset.id,{[control.key]:Infinity});
  assert.equal(resolved.uniforms[control.key],defaults.uniforms[control.key]);
 }
}
assert.equal(opticalPresetCount,32);
assert.equal(resolveOpticalParameters('Warp','kelp',{speed:20}).speed,20);
assert.equal(resolveOpticalParameters('Warp','kelp',{speed:100}).speed,opticalSpeed.max);
assert.equal(resolveOpticalParameters('Warp','default',{softness:1.5}).uniforms.softness,1.5);
assert.equal(resolveOpticalParameters('Grain Gradient','default',{shape:'sphere'}).uniforms.shape,'sphere');
assert.equal(resolveOpticalParameters('Liquid Metal','default',{shape:'daisy'}).uniforms.shape,'daisy');
const editedOptical=resolveOpticalParameters('God Rays','default',{color0:'#12345678',colorBack:'#aabbcc00',offsetX:.3,thumbnail:true,quality:'high',followPointer:false,running:false});
assert.equal((editedOptical.uniforms.colors as string[])[0],'#12345678');assert.equal(editedOptical.uniforms.colorBack,'#aabbcc00');
assert.equal(editedOptical.uniforms.offsetX,.3);assert(!('thumbnail'in editedOptical.uniforms));assert(!('quality'in editedOptical.uniforms));assert(!('running'in editedOptical.uniforms));
assert.equal(editedOptical.quality.pixels,opticalQuality[2].pixels);assert.equal(editedOptical.followPointer,false);assert.equal(editedOptical.running,false);
assert.equal(resolveOpticalParameters('God Rays','default',{colorBack:'invalid'}).uniforms.colorBack,'#000000');
const opticalItem=atlasItems.find(item=>item.id==='paper-shaders/warp')!;
const opticalFiles=componentProjectFiles((await import('../src/data/component-designs')).saveComponent({...initialRecipe,components:[]},opticalItem,'kelp','default','original',{color0:'#12345678',speed:20,quality:'balanced',running:false}));
for(const file of ['src/components/materials/OpticalPlayground.tsx','src/components/materials/OpticalControls.tsx','src/components/atlas/OpticalSpecimen.tsx','src/data/optical-presets.ts','src/styles/optical-controls.css','src/styles/optical-playground.css','src/hooks/useStoredJson.ts','src/vendor/optical/paper/react/LICENSE','src/vendor/optical/paper/react/NOTICE','src/vendor/optical/paper/core/LICENSE','src/vendor/optical/paper/core/NOTICE','src/vendor/optical/paper/provenance.json'])assert(opticalFiles[file],file);
const opticalPackage=JSON.parse(opticalFiles['package.json']);assert.equal(opticalPackage.dependencies['@paper-design/shaders-react'],'0.0.82');assert(opticalPackage.dependencies['react-aria-components']);assert(opticalPackage.dependencies.motion);
assert(opticalFiles['src/components/SelectedComponents.tsx'].includes('OpticalPlayground'));assert(opticalFiles['src/components/SelectedComponents.tsx'].includes('"speed":20'));
assert(opticalFiles['src/components/SelectedComponents.tsx'].includes('data-system={true}'));
for(const file of paperProvenance.files){const text=opticalFiles['src/vendor/optical/paper/'+file.path];assert(text,file.path);assert.equal(createHash('sha256').update(text).digest('hex'),file.sha256);}
console.log('PASS: 32 published optical presets roundtrip; colour alpha, finite bounds, shape enums, speed 20 and workbench flag isolation; editable exports retain pinned libraries and hashed Apache sources.');

import {iconCatalog,iconGridTarget,iconReactCode,iconUsage,normalizeIconDraft,filterIcons,resolveIconParameters} from '../src/components/atlas/icons/model';
import iconProvenance from '../src/vendor/icons/provenance.json';
import {saveComponent as saveIconComponent} from '../src/data/component-designs';
assert.equal(iconCatalog.length,36);assert.equal(new Set(iconCatalog.map(icon=>icon.id)).size,36);
assert.deepEqual(normalizeIconDraft({selected:[0,2,2,11,99,-1,1.5],weight:'duotone'}).selected,['heart','bookmark','download']);
assert.equal(normalizeIconDraft({selected:[0],weight:'duotone'}).weight,'duotone');
assert.deepEqual(normalizeIconDraft({selected:['heart','missing','heart'],current:'bell',group:'交易'}).selected,['heart']);
assert.deepEqual(filterIcons('shopping 购买','交易').map(icon=>icon.id),['cart']);
assert.equal(filterIcons('不存在的图标','全部').length,0);
assert.equal(iconGridTarget(0,'ArrowLeft',6,36),35);assert.equal(iconGridTarget(0,'ArrowRight',6,36,true),35);
assert.equal(iconGridTarget(34,'ArrowDown',6,36),35);assert.equal(iconGridTarget(3,'ArrowUp',6,36),0);
assert.equal(iconGridTarget(7,'Home',6,36),0);assert.equal(iconGridTarget(7,'End',6,36),35);
for(const entry of iconCatalog){
 assert.equal(iconUsage('lucide',entry,{selection:'native',appearance:'fill'},true).props.fill,'none');
 assert.equal(iconUsage('lucide',entry,{},true).name,entry.names.lucide[0]);
 assert.equal(iconUsage('remix',entry,{},true).name,entry.names.remix[1]);
 assert.equal(iconUsage('tabler',entry,{},true).name,entry.names.tabler[1]);
 assert.equal(iconUsage('phosphor',entry,{weight:'duotone',selection:'color'},true).props.weight,'duotone');
 assert.equal(iconUsage('phosphor',entry,{weight:'duotone'},true).props.weight,'fill');
}
assert.equal(resolveIconParameters('lucide',{size:Infinity,strokeWidth:0}).size,24);
assert.equal(resolveIconParameters('lucide',{size:Infinity,strokeWidth:0}).strokeWidth,2);
assert.equal(iconUsage('tabler',iconCatalog.find(icon=>icon.id==='wallet')!,{},true).filled,false);
const nativeHeart=iconReactCode('tabler',['heart'],{size:32,strokeWidth:1.5});
assert(nativeHeart.includes('IconHeartFilled'));assert(nativeHeart.includes('size={32}'));assert(!nativeHeart.includes('stroke={1.5}'));
const iconItem=atlasItems.find(item=>item.id==='lucide/stroke-width')!;
const iconFiles=componentProjectFiles(saveIconComponent({...initialRecipe,components:[]},iconItem,'default','default','original',{size:32,strokeWidth:1.5,fixedStroke:true}));
for(const file of ['src/components/atlas/icons/catalog.json','src/components/atlas/icons/IconPlayground.tsx','src/components/atlas/icons/IconControls.tsx','src/components/studio/StudioSearch.tsx','src/styles/icon-lab.css','src/styles/icon-controls.css','src/styles/icon-playground.css','src/vendor/icons/provenance.json'])assert(iconFiles[file],file);
const iconPackage=JSON.parse(iconFiles['package.json']);
for(const source of iconProvenance.sources){
 assert.equal(iconPackage.dependencies[source.package],source.version);
 for(const license of source.licenses){const text=iconFiles['src/vendor/icons/'+license.path];assert(text,license.path);assert.equal(createHash('sha256').update(text).digest('hex'),license.sha256);assert(iconFiles['COMPONENT_LICENSES.md'].includes(text));}
}
assert(iconFiles['src/components/SelectedComponents.tsx'].includes('"strokeWidth":1.5'));
assert(iconFiles['src/components/SelectedComponents.tsx'].includes('data-system={true}'));
await mkdir('.verify/icon-project',{recursive:true});
for(const [path,content]of Object.entries(iconFiles)){await mkdir('.verify/icon-project/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/icon-project/'+path,content);}
console.log('PASS: native icon states, legacy selection migration, semantic search and grid navigation; all four fixed-version families and complete licenses export in the editable icon workbench.');

import {scrollVariants,resolveScrollParameters,resolveScrollVariant} from '../src/data/scroll-presets';
import scrollProvenance from '../src/vendor/scroll/provenance.json';
import scrollMedia from '../src/vendor/scroll/media.json';
assert.equal(scrollVariants.length,4);
assert.equal(resolveScrollVariant('parallax'),'parallax');assert.equal(resolveScrollVariant('old'),'reveal');
assert.equal(resolveScrollParameters({intensity:Infinity}).intensity,1);
assert.equal(resolveScrollParameters({speed:100}).speed,20);
assert.equal(resolveScrollParameters({text:'文字',appearance:'ink',length:'extended',running:false}).text,'文字');
const scrollItem=atlasItems.find(item=>item.id==='motion/scroll-animation')!;
assert.deepEqual((await import('../src/data/component-designs')).componentOptions(scrollItem).variantOptions,scrollVariants);
const scrollFiles=componentProjectFiles((await import('../src/data/component-designs')).saveComponent({...initialRecipe,components:[]},scrollItem,'reading','default','original',{text:'建筑与光线',appearance:'ink'}));
for(const file of ['src/components/atlas/scroll/ScrollPlayground.tsx','src/components/atlas/scroll/ScrollControls.tsx','src/components/atlas/scroll/ScrollStage.tsx','src/components/atlas/scroll/media.json','src/data/scroll-presets.ts','src/hooks/useStoredJson.ts','src/hooks/useStoredDraft.ts','src/vendor/scroll/provenance.json','src/vendor/scroll/media.json'])assert(scrollFiles[file],file);
assert(scrollFiles['src/components/SelectedComponents.tsx'].includes('ScrollPlayground'));assert(scrollFiles['src/components/SelectedComponents.tsx'].includes('data-system={true}'));
for(const source of scrollProvenance.sources){
 assert(scrollFiles['src/vendor/scroll/'+source.id+'/LICENSE'].includes('MIT'));
 for(const file of source.files){const text=scrollFiles['src/vendor/scroll/'+file.local];assert(text,file.local);assert.equal(createHash('sha256').update(text).digest('hex'),file.sha256);}
}
const scrollAssets=JSON.parse(scrollFiles['src/components/atlas/scroll/media.json']);
for(const asset of scrollMedia){const encoded=scrollAssets[asset.id].split(',')[1];assert.equal(createHash('sha256').update(Buffer.from(encoded,'base64')).digest('hex'),asset.runtime.sha256);}
for(const variant of scrollVariants){const preset=(await import('../src/data/visual-presets')).visualPresets.find(preset=>preset.id==='scroll-'+variant.id);assert(preset,variant.id);assert.equal(preset.source.kind,'adapted-composition');}
console.log('PASS: four distinct scroll variants, parameter bounds, original source hashes, media hashes and editable project export.');

await import("./verify-tables");
await import("./verify-charts");

for(const preset of combinationPresets){
 const recipe=applyCombinationPreset(initialRecipe,preset.id);
 assert.equal(recipe.compositionId,preset.id);
 assert.equal(recipe.visual.styleId,preset.baseId);
 assert.equal(recipe.components?.length,preset.components.length);
 const files=presetTemplateFiles(recipe);
 assert(files['src/data/focus-policy.ts']);assert(files['src/styles/focus-policy.css']);
 assert(files['src/main.tsx'].includes("import './data/focus-policy'"));
 assert(files['src/component-main.tsx'].includes("import './data/focus-policy'"));
 for(const resource of preset.components)assert(files['components.sources.json'].includes(resource.id));
 const pinned=applyCombinationPreset({...initialRecipe,visual:{...initialRecipe.visual,palette:'paper'},overrides:['visual.palette']},preset.id);
 assert.equal(pinned.visual.palette,'paper');
 for(const [path,content]of Object.entries(files)){await mkdir('.verify/'+preset.id+'/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/'+preset.id+'/'+path,content);}
}
assert(!foundationOptions.focusStyle.some(item=>String(item.id)==='ring'));
assert.equal(resolveFoundation({...initialRecipe,foundations:{...initialRecipe.foundations,focusStyle:'ring'}}).focus,'surface');
console.log('PASS: three complementary resource combinations preserve manual axes and export working source with the shared no-extra-ring focus policy.');

// Principles survive shared-field rollback, manual edits, normalization and export.
const customPrinciples={...initialRecipe,foundations:{...initialRecipe.foundations,boundary:'line',lineHeight:'reading'}};
let principleRecipe=setDesignPrinciple(customPrinciples,'boundaries',true);
principleRecipe=setDesignPrinciple(principleRecipe,'materials',true);
principleRecipe=setDesignPrinciple(principleRecipe,'boundaries',false);
assert.equal(principleRecipe.foundations.boundary,'space');
principleRecipe=setDesignPrinciple(principleRecipe,'materials',false);
assert.equal(principleRecipe.foundations.boundary,'line');
const manualReading=setDesignPrinciple({...setDesignPrinciple(customPrinciples,'reading',true),foundations:{...customPrinciples.foundations,lineHeight:'compact'}},'reading',false);
assert.equal(manualReading.foundations.lineHeight,'compact');
const baselineRecipe=adoptPresetDesignBaseline({...customPrinciples,overrides:['foundations.lineHeight'],principles:{motion:{enabled:false}}},'material-editorial');
assert.equal(baselineRecipe.foundations.lineHeight,'reading');assert.equal(baselineRecipe.principles?.motion.enabled,false);
assert(selectedDesignPrinciples(baselineRecipe).some(rule=>rule.id==='reading'));
assert.deepEqual(normalizeRecipe(JSON.parse(JSON.stringify(baselineRecipe))).principles,baselineRecipe.principles);
assert.equal(designPrincipleState(baselineRecipe,'reading'),'modified');
assert.equal(designPrincipleState(setDesignPrinciple(initialRecipe,'hierarchy',true),'hierarchy'),'applied');
const specifiedPrinciple={...setDesignPrinciple(initialRecipe,'hierarchy',true),artDirection:{id:'swiss' as const}};
assert.equal(designPrincipleLabel(specifiedPrinciple,'hierarchy'),'已选规范');
assert.equal(selectedDesignPrinciples(specifiedPrinciple)[0].state,'specified');
assert.equal(presetCapabilities(specifiedPrinciple).principles[0].implementation,'specification');
const restoredReading=setDesignPrinciple(normalizeRecipe(JSON.parse(JSON.stringify(setDesignPrinciple(customPrinciples,'reading',true)))),'reading',false);
assert.equal(restoredReading.foundations.lineHeight,'reading');
assert.equal(restoredReading.foundations.lineLength,undefined);
assert(designPrinciples.every(rule=>rule.references.length&&Object.keys(rule.patch).length));
const mobileRecipe=previewRecipe(initialRecipe,'phone');assert.equal(mobileRecipe.foundations.inputMode,'touch');assert.equal(initialRecipe.foundations.inputMode,undefined);assert.equal(resolveFoundation(mobileRecipe).control.hitArea>=44,true);
assert.equal(previewRecipe({...initialRecipe,foundations:{...initialRecipe.foundations,inputMode:'pointer'}},'phone').foundations.inputMode,'pointer');
assert.equal(previewRecipe(initialRecipe,'desktop','portrait','touch').foundations.inputMode,'touch');
assert.equal(previewRecipe(initialRecipe,'phone','landscape','hybrid').foundations.orientation,'landscape');
const switchedBaseline=adoptPresetDesignBaseline(adoptPresetDesignBaseline(initialRecipe,'upstream-tasks'),'material-editorial');
assert.equal(switchedBaseline.principles?.hierarchy.enabled,false);
assert.equal(switchedBaseline.principles?.reading.enabled,true);
const strictGlass={...initialRecipe,visual:{...initialRecipe.visual,material:'glass'},foundations:{...initialRecipe.foundations,accessibility:'strict'}};
assert.equal(setDesignPrinciple(strictGlass,'materials',true).visual.material,'glass');
assert.equal(setDesignPrinciple(strictGlass,'motion',true).foundations.accessibility,'strict');
const exportedPrinciples=JSON.parse(createRecipeJson(baselineRecipe));assert(exportedPrinciples.designPrinciples.some((rule:{id:string})=>rule.id==='reading'));
console.log('PASS: principle selection, overlapping undo, manual preferences, source export and device-specific input.');

// Mandatory quality rules travel with JSON and implementation specifications.
assert.deepEqual(designContract.map(rule=>rule.id),'L01 L02 L03 L04 C01 C02 C03 F01 F02 F03 T01 T02 R01'.split(' '));
assert(designContract.every(rule=>rule.version==='1.2'&&rule.when&&rule.rule&&rule.acceptance));
assert.deepEqual(designStages.map(stage=>stage.id),['intent','structure','visual','components','interaction','effects','voice']);
assert.equal(resolveFoundation({...initialRecipe,foundations:{...initialRecipe.foundations,navigationStyle:'underline'}}).control.navigation,'icon');
const contractPayload=JSON.parse(createRecipeJson(initialRecipe));
assert.deepEqual(contractPayload.designSystem.mandatory,designContract.map(({id,title,when,rule,acceptance,version})=>({id,title,when,rule,acceptance,version})));

// Detached edits merge changed fields while retaining concurrent workbench edits.
const {recipeDelta,applyRecipeDelta,previewProtocol}=await import('../src/data/preview-window');
assert.equal(previewProtocol,'frontend-prescription-preview/v2');
const remoteBase={...initialRecipe,systemPresetId:'liquid-glass-system'};
const remoteEdit={...remoteBase,systemPresetId:undefined,visual:{...remoteBase.visual,geometry:'soft'}};
const localEdit={...remoteBase,content:{...remoteBase.content,toneId:'technical'}};
const mergedRemote=applyRecipeDelta(localEdit,recipeDelta(remoteBase,remoteEdit));
assert.equal(mergedRemote.content.toneId,'technical');
assert.equal(mergedRemote.visual.geometry,'soft');
assert.equal(mergedRemote.systemPresetId,undefined);

// A visit owns only its edits. Later edits from another window also update the comparison.
{
  const {reduceRecipeHistory: step} = await import('../src/hooks/useRecipeTrial');
  const {setDesignValue} = await import('../src/data/design-system');
  const edit = (path: string, value: string | number) => (r: typeof initialRecipe) => setDesignValue(r, path, value);
  const base = {...initialRecipe, components: [], overrides: []};
  const width = 'foundations.contentWidth';
  let history = step({recipe:base}, {type:'edit', section:'structure', update:edit(width,'narrow')});
  assert.equal(history.visit?.before, base);
  assert.equal(step(history, {type:'enter',section:'structure'}), history);
  history = step(history, {type:'edit',section:'structure',update:edit('visual.density','compact')});
  history = step(history, {type:'external',update:edit(width,'wide')});
  history = step(history, {type:'external',update:edit('motion.spring',79)});
  history = step(history, {type:'edit',section:'structure',update:edit('foundations.spacingSystem','govuk')});
  assert.equal(history.visit?.before.foundations.contentWidth, 'wide');
  assert.equal(history.visit?.before.visual.density, base.visual.density);
  const canceled = step(history, {type:'cancel',section:'structure'});
  assert.equal(canceled.recipe.motion.spring,79);
  assert.equal(canceled.recipe.foundations.contentWidth,'wide');
  assert.deepEqual([...(canceled.recipe.overrides ?? [])].sort(), ['foundations.contentWidth','motion.spring']);
  assert.equal(canceled.recipe.foundations.spacingSystem,base.foundations.spacingSystem);
  assert.equal(canceled.visit,undefined);
  const revisited = step(step(history,{type:'enter',section:'visual'}),{type:'enter',section:'structure'});
  assert.equal(revisited.visit,undefined);
  assert.equal(step(revisited,{type:'edit',section:'structure',update:edit(width,'narrow')}).visit?.before,revisited.recipe);
  assert.deepEqual(step(history,{type:'replace',update:base}),{recipe:base});

  const {saveComponent} = await import('../src/data/component-designs');
  const shadcn = atlasItems.find(item=>item.id==='shadcn/button')!;
  const mantine = atlasItems.find(item=>item.source==='mantine'&&item.name==='Button')!;
  const saveButton = (r: typeof initialRecipe, item: typeof shadcn, radius: number, height: number) =>
    saveComponent(r,item,'filled','default','project',{radius,height});
  const previous = saveButton(base, shadcn, 10, 36);
  let selection = step({recipe:previous},{type:'edit',section:'catalog',update:r=>saveButton(r,mantine,6,36)});
  selection = step(selection,{type:'external',update:r=>saveButton(r,mantine,6,44)});
  assert.deepEqual(selection.recipe.components?.map(item=>item.id), [mantine.id]);
  assert.equal(selection.visit,undefined);
  selection = step(selection,{type:'edit',section:'catalog',update:r=>saveButton(r,mantine,12,44)});
  selection = step(selection,{type:'external',update:r=>saveButton(r,mantine,12,48)});
  const restored = step(selection,{type:'cancel',section:'catalog'}).recipe;
  assert.deepEqual(restored.components?.map(item=>item.parameters), [{radius:6,height:48}]);
  assert.equal(restored.sources.includes(mantine.source),true);
}

// Button axes survive recipe roundtrip and carry their real implementation into exports.
import {buttonParameters,buttonStyleParameters,buttonStyleAxes,buttonAssets,buttonAssetConfig,buttonStyleChange,readButtonConfig,buttonPresets,defaultButtonConfig} from '../src/components/atlas/buttons/model';
const customButton={...defaultButtonConfig,radius:'pill' as const,light:'pointer' as const,shadow:'raised' as const,feedback:'progress' as const};
assert.deepEqual(readButtonConfig(buttonParameters(customButton)),customButton);
assert.equal(readButtonConfig({...buttonParameters(customButton),button_color:'red'}).radius,'pill');
assert.equal(readButtonConfig({...buttonParameters(customButton),button_color:'red'}).light,'pointer');
assert.equal(new Set(buttonPresets.map(preset=>JSON.stringify(preset.config))).size,buttonPresets.length);
// Editor progress is independent from style; identical surfaces share one start.
import {normalizeButtonFlow,buttonStyleStarts,buttonVisualSignature} from '../src/components/atlas/buttons/flow';
assert.deepEqual(normalizeButtonFlow(null),{view:'catalog',step:'style'});
assert.deepEqual(normalizeButtonFlow({view:'unknown',step:'missing'}),{view:'catalog',step:'style'});
assert.deepEqual(normalizeButtonFlow(JSON.parse(JSON.stringify({view:'catalog',step:'light'}))),{view:'catalog',step:'light'});
assert.equal(buttonVisualSignature({...defaultButtonConfig,motion:'spring',feedback:'progress'}),buttonVisualSignature(defaultButtonConfig));
assert.equal(buttonVisualSignature({...defaultButtonConfig,emphasis:'outline'}),buttonVisualSignature({...defaultButtonConfig,emphasis:'outline',border:'fine'}));
assert.notEqual(buttonVisualSignature({...defaultButtonConfig,emphasis:'outline',borderColor:'accent',color:'accent'}),buttonVisualSignature({...defaultButtonConfig,emphasis:'outline',color:'accent'}));
assert.notEqual(buttonVisualSignature({...defaultButtonConfig,radius:'pill'}),buttonVisualSignature(defaultButtonConfig));
const styleStarts=buttonStyleStarts({...defaultButtonConfig,radiusPx:17,heightPx:48,accent:'#b85632'});
assert.equal(new Set(styleStarts.map(item=>buttonVisualSignature(item.config))).size,styleStarts.length);
for(const start of styleStarts){assert.equal(start.config.radiusPx,17);assert.equal(start.config.heightPx,48);assert.equal(start.config.accent,'#b85632');}
const buttonRecipe=(await import('../src/data/component-designs')).saveComponent({...initialRecipe,components:[]},atlasItems.find(item=>item.id==='shadcn/button')!,'filled','default','original',buttonParameters(customButton));
const outlinedButton={...defaultButtonConfig,emphasis:'outline',border:'dashed'} as const;
assert.deepEqual(buttonStyleChange(outlinedButton,'emphasis','ghost'),{emphasis:'ghost',border:'auto'});
assert.deepEqual(buttonStyleChange(outlinedButton,'border','none'),{border:'none',emphasis:'ghost'});
assert.deepEqual(buttonStyleChange({...defaultButtonConfig,emphasis:'ghost'},'border','strong'),{border:'strong',emphasis:'outline'});
assert.equal(readButtonConfig(buttonParameters({...outlinedButton,emphasis:'ghost'})).emphasis,'outline');
const buttonPayload=createRecipePayload(buttonRecipe);
assert.equal(buttonPayload.buttonSystem?.schema,'frontend-button/v2');
assert.equal(buttonPayload.buttonSystem?.resolved.radius,999);
assert.deepEqual(Object.keys(buttonPayload.buttonSystem!.axes),[...buttonStyleAxes]);
const otherUsage={...buttonRecipe,components:buttonRecipe.components?.map(item=>({...item,parameters:{...item.parameters,button_role:'copy',button_content:'icon',button_shape:'tile'}}))};
assert.deepEqual(createRecipePayload(otherUsage).buttonSystem,buttonPayload.buttonSystem);
assert.deepEqual(createRecipePayload(otherUsage).components?.[0].parameters,buttonPayload.components?.[0].parameters);
for(const key of ['button_role','button_content','button_shape'])assert(!Object.hasOwn(buttonPayload.components![0].parameters!,key));
assert.deepEqual(readButtonConfig(buttonStyleParameters(buttonParameters(customButton))).light,customButton.light);
for(const asset of buttonAssets){const config=buttonAssetConfig(customButton,asset);assert.equal(config.radius,customButton.radius);assert.equal(config.surface,customButton.surface);assert.equal(config.light,customButton.light);assert.equal(config.motion,customButton.motion);assert.equal(config.role,asset.role);}
assert.equal(normalizeRecipe(JSON.parse(JSON.stringify(buttonPayload))).components?.[0].parameters?.button_light,'pointer');
const buttonFiles=componentProjectFiles(buttonRecipe);
for(const files of [foundationProjectFiles(otherUsage),presetTemplateFiles(otherUsage),buttonFiles]){
 assert.deepEqual(JSON.parse(files['src/prescription.json']).components?.[0].parameters,buttonPayload.components?.[0].parameters);
 assert.deepEqual(JSON.parse(files['button.system.json']),buttonPayload.buttonSystem);
}
assert(buttonFiles['DESIGN.md'].includes('## 按钮风格'));
const otherButtonFiles=componentProjectFiles(otherUsage);
assert.equal(otherButtonFiles['src/components/SelectedComponents.tsx'],buttonFiles['src/components/SelectedComponents.tsx']);
for(const path of ['src/components/atlas/buttons/DesignedButton.tsx','src/components/atlas/buttons/ButtonSystemPreview.tsx','src/components/atlas/buttons/button-system.css','src/components/atlas/buttons/model.ts','src/components/studio/SegmentedControl.tsx','src/components/studio/SelectionPill.tsx','src/data/studio-motion.ts','src/components/upstream/shadcn/ui/button.tsx'])assert(buttonFiles[path],path);
for(const name of ['motion','radix-ui','@phosphor-icons/react'])assert(JSON.parse(buttonFiles['package.json']).dependencies[name],name);
await mkdir('.verify/button-system',{recursive:true});
for(const [path,code]of Object.entries(buttonFiles)){await mkdir('.verify/button-system/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/button-system/'+path,code);}
console.log('PASS: independent button axes, distinct combinations, recipe roundtrip, rule export and complete primitive/motion/style source.');

// Integration preserves distinct tasks and maps each native alternative to one role.
import {componentDesigns as integratedDesigns,saveComponent as saveIntegratedComponent} from '../src/data/component-designs';
import {componentPools,componentPoolKey} from '../src/data/component-pools';
import {controlTokens} from '../src/data/control-tokens';
import {designFor,specimenTokens} from '../src/data/atlas';
import {projectButtonParameters,resolveButtonParameters,patchButtonParameters} from '../src/components/atlas/buttons/project';
import {compositionPlan} from '../src/data/composition-plan';
const pools=componentPools(integratedDesigns);
assert.equal(pools.flatMap(pool=>pool.items).length,integratedDesigns.length);
assert.equal(new Set(pools.map(pool=>pool.id)).size,pools.length);
for(const pool of pools)assert(pool.items.every(item=>componentPoolKey(item)===pool.id));
assert.equal(pools.filter(pool=>pool.id==='input:单行文本').length,1);
assert(pools.find(pool=>pool.id==='input:单行文本')!.items.length>=4);
assert.notEqual(componentPoolKey(atlasItems.find(item=>item.id==='mantine/table')!),componentPoolKey(atlasItems.find(item=>item.id==='antd/table')!));
assert.notEqual(componentPoolKey(atlasItems.find(item=>item.id==='mantine/breadcrumbs')!),componentPoolKey(atlasItems.find(item=>item.id==='mantine/navlink')!));
assert.notEqual(componentPoolKey(atlasItems.find(item=>item.id==='mantine/rangeslider')!),componentPoolKey(atlasItems.find(item=>item.id==='mantine/slider')!));
const baseButton=projectButtonParameters(initialRecipe);
const manualButton=patchButtonParameters(initialRecipe,baseButton,{radius:'pill',border:'fine',borderColor:'accent',surface:'gloss'});
const changedBase={...initialRecipe,visual:{...initialRecipe.visual,geometry:'soft',palette:'signal'},foundations:{...initialRecipe.foundations,inputMode:'touch',controlSize:'auto'},motion:{...initialRecipe.motion,profile:'spring'}};
const linked=readButtonConfig(resolveButtonParameters(changedBase,manualButton));
assert.equal(linked.radius,'pill');assert.equal(linked.radiusPx,undefined);assert.equal(linked.border,'fine');assert.equal(linked.borderColor,'accent');assert.equal(linked.surface,'gloss');assert.equal(linked.heightPx,36);assert.equal(linked.motion,'spring');assert.equal(linked.inputMode,'touch');
const inherited=readButtonConfig(resolveButtonParameters(changedBase,baseButton));
assert.equal(inherited.radiusPx,controlTokens(changedBase).radius);
assert.equal(inherited.heightPx,resolveFoundation(changedBase).control.height);
const presetButton=patchButtonParameters(changedBase,baseButton,buttonPresets.find(preset=>preset.id==='surface')!.config,true);
const resizedButton=readButtonConfig(resolveButtonParameters(changedBase,presetButton));
assert.equal(resizedButton.radiusPx,controlTokens(changedBase).radius);
assert.equal(resizedButton.heightPx,controlTokens(changedBase).height);
assert.equal(resizedButton.surface,'gloss');
assert.equal(designFor(changedBase).radius,resolveFoundation(changedBase).shape.radius);
assert.equal(specimenTokens('mantine',changedBase,true).fontFamily,resolveFoundation(changedBase).font);
const composedRecipe=saveIntegratedComponent(changedBase,atlasItems.find(item=>item.id==='shadcn/button')!,'filled','default','project',manualButton);
const composition=createRecipePayload(composedRecipe);
assert.equal(composition.compositionPlan.entries.find(entry=>entry.id==='shadcn/button')?.buttonSystem?.resolved.height,36);
assert.equal(composition.buttonSystem?.axes.border.value,'fine');
assert.equal(composition.buttonSystem?.axes.surface.value,'gloss');
assert.equal(compositionPlan(composedRecipe).sequence.join('/'),'基础规范/配色与材质/文字与图标/组件与状态/动态与空间/处方与导出');
const composedFiles=componentProjectFiles(composedRecipe);
assert(composedFiles['COMPOSITION.md']);assert(composedFiles['composition.plan.json']);assert(composedFiles['src/components/atlas/buttons/project.ts']);assert(composedFiles['src/data/control-tokens.ts']);
assert(composedFiles['src/components/SelectedComponents.tsx'].includes('resolveButtonParameters(recipe,'));
await mkdir('.verify/integrated-components',{recursive:true});
for(const [path,code]of Object.entries(composedFiles)){await mkdir('.verify/integrated-components/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/integrated-components/'+path,code);}
console.log(`PASS: ${integratedDesigns.length} assets in ${pools.length} task pools; native alternatives, project inheritance, manual overrides, input modes, shared tokens and integrated exports.`);

// Asset progress follows real capabilities; per-variant drafts retain their own parameters.
import {normalizeAssetFlow,assetFlowSteps,assetSettingsKind,activeAssetStep} from '../src/components/atlas/asset-flow';
import {resolveComponentState,componentStates} from '../src/components/atlas/component-state';
import {componentOptions} from '../src/data/component-designs';
assert.deepEqual(normalizeAssetFlow(null),{view:'catalog',collection:'',poolId:'',steps:{}});
assert.deepEqual(normalizeAssetFlow({view:'editor',collection:'input',poolId:'input:单行文本',steps:{text:'appearance',old:'removed'}}).steps,{text:'appearance'});
for(const pool of pools)for(const item of pool.items){
 const steps=assetFlowSteps(pool,item),ids=steps.map(step=>step.id),capabilities=componentOptions(item);
 assert.equal(new Set(ids).size,ids.length,item.id);
 assert.equal(ids.includes('style'),pool.items.length>1,item.id);
 assert.equal(ids.includes('appearance'),capabilities.variants,item.id);
 assert.equal(ids.includes('settings'),!!assetSettingsKind(item),item.id);
 assert.equal(ids.includes('states'),componentStates(item).length>1||capabilities.themable,item.id);
 assert.equal(activeAssetStep(steps,'settings'),ids.includes('settings')?'settings':ids[0],item.id);
}
const draftInput=atlasItems.find(item=>item.source==='mantine'&&item.name==='TextInput')!;
const draftRecipe=saveIntegratedComponent({...initialRecipe,components:[]},draftInput,'default','error','original',{sampleValue:12});
const draftSettings={
 [draftInput.id+':default']:{state:'disabled',variant:'default',prescription:true,reset:3,parameters:{sampleValue:24}},
 [draftInput.id+':filled']:{state:'error',variant:'filled',prescription:false,reset:1,parameters:{sampleValue:48}},
};
assert.equal(resolveComponentState(draftRecipe,draftInput,{variant:'default',settings:draftSettings}).current.parameters.sampleValue,24);
assert.equal(resolveComponentState(draftRecipe,draftInput,{variant:'filled',settings:draftSettings}).current.parameters.sampleValue,48);
assert.deepEqual(resolveComponentState(draftRecipe,draftInput,{variant:'unstyled',settings:draftSettings}).current.parameters,{});
const pendingSelection={token:8,id:draftInput.id,variant:'default',parameters:{sampleValue:64}};
const pendingDraft=resolveComponentState(draftRecipe,draftInput,{variant:'default',settings:draftSettings,selection:pendingSelection}).current;
assert.equal(pendingDraft.parameters.sampleValue,64);assert.equal(pendingDraft.reset,3);assert.equal(pendingDraft.prescription,false);
const acceptedDraft={...pendingDraft,state:'error',parameters:{sampleValue:72}};
assert.equal(resolveComponentState(draftRecipe,draftInput,{variant:'default',settings:{...draftSettings,[draftInput.id+':default']:acceptedDraft},selection:pendingSelection}).current,acceptedDraft);
assert.equal(resolveComponentState(draftRecipe,draftInput).current.prescription,false);
assert.equal(resolveComponentState({...initialRecipe,components:[]},draftInput).current.prescription,true);
const legacyDraft=resolveComponentState(saveIntegratedComponent({...initialRecipe,components:[]},draftInput,'outline','default','project',{legacyValue:16}),draftInput);
assert.equal(legacyDraft.variant,'default');assert.equal(legacyDraft.current.variant,'default');assert.equal(legacyDraft.current.parameters.legacyValue,16);
let assetRecipe={...initialRecipe,components:[] as NonNullable<typeof initialRecipe.components>};
for(const [source,name,variant,parameters] of [
 ['shadcn','Tabs','filled',{}],['mantine','TextInput','filled',{}],['mantine','Modal','filled',{}],['mantine','Card','filled',{}],
 ['mantine','Table','filled',{density:'compact',selection:'single'}],['recharts','AreaChart','filled',{palette:'ink',curve:'linear'}],
] as const){
 const item=atlasItems.find(item=>item.source===source&&item.name===name)!;assert(item,source+'/'+name);
 assetRecipe=saveIntegratedComponent(assetRecipe,item,variant,'default','project',parameters) as typeof assetRecipe;
}
const assetFiles=componentProjectFiles(assetRecipe),assetPayload=JSON.parse(assetFiles['src/prescription.json']);
assert.equal(assetPayload.components.length,6);assert(assetPayload.components.every((item:{theme:string})=>item.theme==='project'));
assert(assetFiles['composition.plan.json']);assert(assetFiles['components.sources.json']);
assert(!JSON.stringify(assetPayload).includes('component.assetFlow'));
await mkdir('.verify/asset-workbench',{recursive:true});
for(const [path,code]of Object.entries(assetFiles)){await mkdir('.verify/asset-workbench/'+path.split('/').slice(0,-1).join('/'),{recursive:true});await writeFile('.verify/asset-workbench/'+path,code);}
console.log('PASS: capability-based asset steps, draft restoration, selection snapshots, project themes, local progress and six-asset source export.');

await import('./verify-design-system');
await import('./verify-resource-frameworks');
