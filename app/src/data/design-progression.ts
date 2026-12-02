import type {RecipeV2} from './catalog';
import {designSteps} from './design-brief';
import {foundationDefaults} from './foundations';
import {migrateDesignLanguage,resolveDesignSystem,type DesignSystemSpec} from './design-system';
import {foundationPassesForStage,type FoundationPass} from './foundation-process';

export type ConstructionStage=typeof designSteps[number]['id']|'complete';
export function constructionLevel(stage:ConstructionStage){return stage==='complete'?designSteps.length:designSteps.findIndex(step=>step.id===stage);}
/** A reversible preview projection. Stored choices and exported rules remain intact. */
export function resolveConstructionSystem(recipe:RecipeV2,stage:ConstructionStage,mode:'light'|'dark',width:number,applied?:FoundationPass[]){
 const active=applied??foundationPassesForStage(recipe,stage);
 const level=constructionLevel(stage);
 if(stage==='complete')return resolveDesignSystem(recipe,mode,width);
 const language=migrateDesignLanguage(recipe);
 const foundations={...recipe.foundations};
 if(level<1)Object.assign(foundations,{...foundationDefaults,grid:'12',alignment:'baseline',targetDevice:recipe.foundations.targetDevice,orientation:recipe.foundations.orientation,inputMode:recipe.foundations.inputMode});
 if(level<2)Object.assign(foundations,{fontFamily:'system',typeScale:'major',lineHeight:'standard',actionHierarchy:'neutral',colorMode:'light'});
 if(level<3)Object.assign(foundations,{buttonShape:active.includes('controls')?'rounded':'square',boundary:'line'});
 const projected:RecipeV2={...recipe,foundations,
  visual:{...recipe.visual,...(level<1?{density:'balanced'}:{}),...(level<3?{geometry:active.includes('controls')?'balanced':'sharp',material:'matte',iconLanguage:'weight'}:{})},
  motion:level<4?{...recipe.motion,profile:'precise',spring:0,scrollMode:'native'}:recipe.motion,
  designLanguage:{...language,...(level<3?{edges:{shadow:'none',highlight:'none'}}:{}),...(level<4?{interaction:{selection:'mark',hover:'surface',press:'inset',feedback:'inline'}}:{}),effects:Object.fromEntries(Object.entries(language.effects??{}).map(([id,effect])=>[id,{...effect,enabled:level>=5&&effect?.enabled===true}]))},
 };
 const spec=resolveDesignSystem(projected,mode,width);
 if(level>=2)return applyFoundationPasses(spec,active);
 const colors={...spec.tokens.colors,background:'#ffffff',surface:'#f6f7f8',ink:'#202326',muted:'#62676d',accent:'#25292e',onAccent:'#ffffff',line:'#dfe2e5',surfaceInk:'#202326',surfaceMuted:'#62676d',surfaceAccent:'#25292e',surfaceOnAccent:'#ffffff',surfaceLine:'#dfe2e5'};
 return applyFoundationPasses({...spec,tokens:{...spec.tokens,colors},rules:{...spec.rules,color:{...spec.rules.color,...colors}}},active);
}

/** Only the unprocessed dimensions retain the native starting values. */
function applyFoundationPasses(spec:DesignSystemSpec,active:FoundationPass[]):DesignSystemSpec{
 const t=spec.tokens;
 const font=active.includes('typography')?t.font:'"Segoe UI", "Microsoft YaHei", system-ui, sans-serif';
 const type=active.includes('typography')?t.type:{...t.type,title:16,heading:14,body:13,label:13,lineHeight:1.4};
 const colors=active.includes('contrast')?t.colors:{...t.colors,background:'#f0f0f0',surface:'#f0f0f0',ink:'#101010',muted:'#595959',accent:'#0067c0',onAccent:'#ffffff',line:'#999999',surfaceInk:'#101010',surfaceMuted:'#595959',surfaceAccent:'#0067c0',surfaceOnAccent:'#ffffff',surfaceLine:'#999999'};
 const spacing=active.includes('spacing')?t.spacing:{...t.spacing,inside:6,group:8,section:12};
 const control=active.includes('controls')?t.control:{...t.control,height:24,field:24,tab:24,choice:24,iconButton:24,mark:13,switchHeight:20,switchWidth:36,switchThumb:14,font:13,icon:14,padding:6,gap:6,radius:0,containerRadius:0,hitArea:Math.max(24,t.control.hitMinimum)};
 const shape=active.includes('controls')?t.shape:{...t.shape,radius:0,outerRadius:0};
 return {...spec,basics:{...spec.basics,active},tokens:{...t,font,type,colors,spacing,control,shape},
  rules:{...spec.rules,type:{...spec.rules.type,family:font,...type},color:{...spec.rules.color,...colors},layout:{...spec.rules.layout,spacing}}};
}
