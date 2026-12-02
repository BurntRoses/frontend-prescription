import {useEffect,useState,type Dispatch,type SetStateAction} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {applyDesignChoice,axisValue,selectedDecision,stepAxes,stepDecisions,type DesignDecision,type RuleAxis} from '../../data/design-steps';
import {migrateDesignLanguage,setDesignValue} from '../../data/design-system';
import type {libraryRules} from '../../data/rule-library';
import {FoundationCheck} from './FoundationCheck';
import {availableTypographyFonts,loadTypographyAvailability,type TypographyAvailability} from '../../data/typography';
import {copyExamples,copyTones} from '../../data/copy-library';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import {SwitchControl} from '../studio/ControlPrimitives';
import {usePreviewValue} from '../preview/PreviewState';
import {EffectsComposer} from './EffectsComposer';
import {PaletteEditor} from './PaletteEditor';
import {RuleRange} from './RuleControls';
import '../../styles/design-builder.css';

type EditorProps = {recipe: RecipeV2; setRecipe: Dispatch<SetStateAction<RecipeV2>>};

const pressModes=[
  {id:'surface',label:'仅表面反馈',detail:'按住时改变表面，尺寸保持 100%。适合高频或需要位置稳定的操作。'},
  {id:'smooth',label:'压缩后平滑归位',detail:'按住时缩小，松手后直接回到原尺寸。适合节奏清楚的短操作。'},
  {id:'spring',label:'压缩后弹簧回弹',detail:'松手后略微越过原尺寸，再归位。适合收藏等可逆操作。'},
] as const;

function ReboundEditor({recipe,setRecipe}:EditorProps) {
  const interaction=migrateDesignLanguage(recipe).interaction!;
  const mode=interaction.press==='inset'?'surface':interaction.release??'spring';
  return <>
    <h2>松手后怎样归位</h2>
    <ChoiceGroup label="松手归位方式" className="rule-editor-modes" value={mode} options={pressModes} onChange={next=>{
      setRecipe(current=>{
        const value=setDesignValue(current,'designLanguage.interaction.press',next==='surface'?'inset':'compress');
        return next==='surface'?value:setDesignValue(value,'designLanguage.interaction.release',next);
      });
    }}/>
    <p className="rule-option-detail">{pressModes.find(item=>item.id===mode)?.detail}</p>
    {mode==='spring'&&<RuleRange label="回弹强度" value={recipe.motion.spring} onChange={value=>setRecipe(r=>setDesignValue(r,'motion.spring',value))}/>}
    <details className="rule-details"><summary>动态偏好</summary>
      <SwitchControl label="减少动态" checked={recipe.motion.reducedMotion} onChange={value=>setRecipe(r=>setDesignValue(r,'motion.reducedMotion',value))}/>
    </details>
  </>;
}

function Decision({decision,recipe,setRecipe}:EditorProps & {decision:DesignDecision}) {
  const value=selectedDecision(recipe,decision);
  return <section className="rule-field">
    <h2>{decision.label}</h2>
    <ChoiceGroup label={decision.label} options={decision.choices} value={value?.id??null} onChange={id=>{
      const choice=decision.choices.find(entry=>entry.id===id);
      if(choice)setRecipe(current=>applyDesignChoice(current,choice));
    }}/>
    {value&&<p className="rule-option-detail">{value.rule}</p>}
  </section>;
}

function Axis({axis,recipe,setRecipe}:EditorProps & {axis:RuleAxis}) {
  const [availability,setAvailability]=useState<TypographyAvailability[]>([]);
  useEffect(()=>{
    if(axis.path!=='foundations.fontFamily')return;
    let active=true;
    void loadTypographyAvailability().then(fonts=>{if(active)setAvailability(fonts);});
    return ()=>{active=false;};
  },[axis.path]);
  const current=String(axisValue(recipe,axis));
  const options=axis.path==='foundations.fontFamily'&&availability.length
    ? availableTypographyFonts(availability,current) : axis.options;
  return <section className="rule-field">
    <h2>{axis.label}</h2>
    <ChoiceGroup label={axis.label} options={options.map(option=>({
      id:String(option.id),label:option.label,style:'css' in option&&option.css?{fontFamily:option.css}:undefined,
    }))} value={current} onChange={id=>{
      const option=options.find(entry=>String(entry.id)===id);
      if(option)setRecipe(value=>setDesignValue(value,axis.path,option.id));
    }}/>
  </section>;
}

export function RuleDetail({rule,recipe,setRecipe}:EditorProps & {
  rule:typeof libraryRules[number];
}) {
  const [copyScenario,setCopyScenario]=usePreviewValue('system.copyScenario',copyExamples[0].id);
  const tone=copyTones.find(item=>item.id===recipe.content.toneId)??copyTones[0];
  const decisions=stepDecisions[rule.step].filter(item=>rule.decisions?.includes(item.id));
  const axes=stepAxes[rule.step].filter(item=>rule.axes?.includes(item.path));
  return <article className="rule-editor" data-rule={rule.id}>
    <header className="rule-editor-heading"><h1>{rule.title}</h1><p>{rule.purpose}</p></header>
    <div className="rule-editor-body">
      {rule.id==='rebound'&&<ReboundEditor recipe={recipe} setRecipe={setRecipe}/>}
      {rule.id==='effects'&&<EffectsComposer recipe={recipe} setRecipe={setRecipe}/>}
      {rule.id==='voice'&&<section className="rule-field"><h2>试用任务</h2><ChoiceGroup label="文案场景" value={copyScenario} options={copyExamples} onChange={setCopyScenario}/></section>}
      {decisions.map(item=><Decision key={item.id} decision={item} recipe={recipe} setRecipe={setRecipe}/>)}
      {axes.map(item=>item.path==='visual.palette'
        ? <details className="rule-details" key={item.path}><summary>参考色卡与颜色角色</summary><PaletteEditor recipe={recipe} setRecipe={setRecipe}/></details>
        : <Axis key={item.path} axis={item} recipe={recipe} setRecipe={setRecipe}/>)}
      {rule.id==='direction'&&<FoundationCheck recipe={recipe} setRecipe={setRecipe}/>}
      {rule.id==='voice'&&<ul className="rule-tone-notes">{tone.principles.map(item=><li key={item}>{item}</li>)}</ul>}
    </div>
    <section className="rule-editor-test"><h2>在样例中试一试</h2><p>{rule.verify}</p></section>
  </article>;
}
