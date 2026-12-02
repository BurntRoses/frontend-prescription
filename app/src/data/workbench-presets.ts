import type {RecipeV2} from './catalog';
import {applyDesignChoice,stepDecisions,type DesignStep} from './design-steps';
import {applyEffectCombination,designValue,setDesignValue} from './design-system';

export const workbenchPresets=[
  {
    id:'task',name:'图录校对工作台',use:'任务管理',
    action:'按高度排序、筛选待校对作品，用行菜单改状态。',
    description:'紧凑分区、界面字阶、精确轮廓。次要操作收进行菜单。',
    choices:['functional','work','major','sharp','clear','precise'],palette:'neutral',material:'matte',effect:'none',density:'compact',width:'auto',ratio:'two-one',
  },{
    id:'reading',name:'器物图录阅读',use:'长文阅读',
    action:'从目录切换作品章节，展开尺寸，把作品加入清单。',
    description:'单列版心、宽松行距、纸面纹理。正文和作品细节优先。',
    choices:['editorial','reading','minor','balanced','quiet','fluid'],palette:'paper',material:'paper',effect:'paper-reading',density:'relaxed',width:'narrow',ratio:'two-one',
  },{
    id:'collection',name:'中国器物展陈',use:'馆藏展示',
    action:'选中作品，切到观赏导览，展开馆藏详情。',
    description:'主视觉占据更多画幅，标题放大。光场用于主视觉，进入效果用于内容与导航。',
    choices:['showcase','editorial','fluid','soft','tactile','spring'],palette:'ink',material:'matte',effect:'soft-light',density:'relaxed',width:'wide',ratio:'golden',
  },
] as const;

export type WorkbenchPreset = typeof workbenchPresets[number];
const choiceLocations: [DesignStep,string][]=[
  ['intent','direction'],['structure','composition'],['visual','type'],['components','shape'],['interaction','states'],['interaction','timing'],
];

export function applyWorkbenchPreset(recipe:RecipeV2,preset:WorkbenchPreset,preserve:boolean) {
  const protectedPaths=new Set([
    ...(preserve?recipe.overrides??[]:[]),
    ...(recipe.designLanguage?.locks??[]),
  ]);
  const protectedPath=(path:string)=>[...protectedPaths].some(key=>key===path||key.startsWith(path+'.')||path.startsWith(key+'.'));
  const tuned=choiceLocations.reduce((value,[step,id],index)=>{
    const decision=stepDecisions[step].find(item=>item.id===id)!;
    const choice=decision.choices.find(item=>item.id===preset.choices[index])!;
    return applyDesignChoice(value,{...choice,values:Object.fromEntries(Object.entries(choice.values).filter(([path])=>!protectedPath(path)))});
  },recipe);
  const defaultAxes:Record<string,string>={
    'visual.density':preset.density,
    'foundations.contentWidth':preset.width,
    'foundations.columnRatio':preset.ratio,
    'foundations.spacingSystem':'carbon',
    'visual.palette':preset.palette,
    'visual.material':preset.material,
    'designLanguage.interaction.release':preset.id==='task'?'smooth':'spring',
  };
  const styled=Object.entries(defaultAxes).reduce((value,[path,setting])=>protectedPath(path)?value:setDesignValue(value,path,setting),tuned);
  const combined=applyEffectCombination(styled,preset.effect);
  const effects=Object.keys(combined.designLanguage?.effects??{}).reduce((value,id)=>{
    const path='designLanguage.effects.'+id;
    return protectedPath(path)?setDesignValue(value,path,designValue(recipe,path)):value;
  },combined);
  return {...effects,compositionId:preset.id,website:undefined,artDirection:undefined,systemPresetId:undefined,overrides:preserve?recipe.overrides:[]};
}
