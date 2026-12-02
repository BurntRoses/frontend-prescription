import {useEffect, useState, type CSSProperties, type Dispatch, type ReactNode, type SetStateAction} from 'react';
import {BookmarkSimple, NotePencil} from '@phosphor-icons/react';
import {type RecipeV2} from '../../data/catalog';
import {buttonPressLabels, buttonPressMode} from '../../data/button-motion';
import {applyDesignChoice, axisValue, designSteps, normalizeDesignStep, selectedDecision, stepAxes, stepDecisions, type DesignDecision, type RuleAxis} from '../../data/design-steps';
import {designSystemVariables, migrateDesignLanguage, resolveDesignSystem, setDesignValue} from '../../data/design-system';
import {type StudioRoute} from '../../data/studio';
import {availableTypographyFonts, getTypographyFont, loadTypographyAvailability, type TypographyAvailability} from '../../data/typography';
import {copyExamples, copyToneId, copyTones} from '../../data/copy-library';
import {spacingSpecification} from '../../data/foundations';
import {resolveGrid} from '../../data/grid-system';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import {SwitchControl} from '../studio/ControlPrimitives';
import {SelectControl} from '../StudioControls';
import {usePreviewValue} from '../preview/PreviewState';
import {OrganizationDiagram} from './OrganizationLayout';
import {PaletteEditor} from './PaletteEditor';
import {RuleRange} from './RuleControls';
import {DirectionEditor} from './DirectionEditor';
import '../../styles/design-builder.css';
import '../../styles/direct-settings.css';

type EditorProps = {recipe: RecipeV2; setRecipe: Dispatch<SetStateAction<RecipeV2>>};
type Fields = EditorProps & {onInspect: (rule: string) => void};
const axisRule: Record<string, string> = {
  'visual.density': 'density', 'foundations.spacingSystem': 'density', 'foundations.contentWidth': 'density', 'foundations.fontFamily': 'typography',
  'designBrief.colorPolicy': 'color', 'foundations.colorMode': 'color', 'visual.material': 'surface',
  'designLanguage.edges.highlight': 'surface', 'designLanguage.edges.shadow': 'surface', 'visual.iconLanguage': 'shape',
  'designLanguage.interaction.selection': 'commands', 'designLanguage.interaction.hover': 'commands',
  'designLanguage.interaction.feedback': 'feedback',
};
const decisionRule: Record<string, string> = {composition:'organization', type:'typography', emphasis:'color', shape:'shape', partition:'surface', timing:'rhythm'};

function Field({label, rule, onInspect, compact = false, children}: {label: string; rule: string; onInspect: Fields['onInspect']; compact?: boolean; children: ReactNode}) {
  const focus = () => onInspect(rule);
  return <section className={compact ? 'direct-field direct-field-inline' : 'direct-field'} data-inspect={rule} onFocusCapture={focus} onPointerDownCapture={focus}>
    <h2>{label}</h2>{children}
  </section>;
}

function DecisionField({decision, recipe, setRecipe, onInspect}: Fields & {decision: DesignDecision}) {
  const selected = selectedDecision(recipe, decision);
  const isLayout = decision.id === 'composition';
  const hasVisual = isLayout || decision.id === 'shape';
  const options = decision.choices.map(choice => {
    let visual: ReactNode;
    if (hasVisual) {
      const spec = resolveDesignSystem(applyDesignChoice(recipe, choice));
      visual = isLayout ? <OrganizationDiagram organization={spec.rules.layout.organization}/> :
        <span className="direct-button-shape" style={designSystemVariables(spec) as CSSProperties} aria-hidden="true">保存</span>;
    }
    return {id: choice.id, label: choice.label, visual};
  });
  return <Field label={decision.label} rule={decisionRule[decision.id]} onInspect={onInspect}>
    <ChoiceGroup className={'direct-choices ' + (hasVisual ? 'direct-visual-choices' : '')} label={decision.label} value={selected?.id ?? null} options={options} onChange={id => {
      const choice = decision.choices.find(item => item.id === id);
      if (choice) setRecipe(current => applyDesignChoice(current, choice));
    }}/>
    {isLayout && selected && <p className="direct-note">{selected.rule}</p>}
  </Field>;
}

function FontField({axis, recipe, setRecipe, onInspect}: Fields & {axis: RuleAxis}) {
  const current = String(axisValue(recipe, axis));
  const [availability, setAvailability] = useState<TypographyAvailability[]>([]);
  useEffect(() => {let mounted = true; void loadTypographyAvailability().then(list => {if (mounted) setAvailability(list);}); return () => {mounted = false;};}, []);
  const available = availability.length ? availableTypographyFonts(availability, current) : axis.options;
  const fallback = getTypographyFont(current);
  const fonts = available.some(item => item.id === current) ? available : [{id: current, label: fallback.label + '（系统回退）'}, ...available];
  return <Field label={axis.label} rule="typography" onInspect={onInspect}>
    <div className="direct-font"><SelectControl label={axis.label} value={current} options={fonts.map(item => ({id: String(item.id), label: item.label}))} onChange={id => setRecipe(r => setDesignValue(r, axis.path, id))}/><span style={{fontFamily: fallback.css}} aria-hidden="true">排期确认 Aa 09</span></div>
  </Field>;
}

function AxisField({axis, recipe, setRecipe, onInspect}: Fields & {axis: RuleAxis}) {
  const current = String(axisValue(recipe, axis));
  const isIcon = axis.path === 'visual.iconLanguage';
  const isWidth = axis.path === 'foundations.contentWidth';
  const isMaterial = axis.path === 'visual.material';
  const spacing = axis.path === 'foundations.spacingSystem' ? spacingSpecification(recipe).resolved : null;
  return <Field label={axis.label} rule={axisRule[axis.path]} onInspect={onInspect} compact={axis.path.startsWith('designLanguage.edges.')}>
    <ChoiceGroup className={['direct-choices', isIcon && 'direct-visual-choices', spacing && 'direct-spacing-choices', isWidth && 'direct-width-choices', isMaterial && 'direct-material-choices'].filter(Boolean).join(' ')} label={axis.label} value={current} options={axis.options.map(option => {
      const id = String(option.id);
      const detail = isWidth ? `≤ ${resolveGrid({...recipe.foundations, contentWidth: id}).maxWidth} px` : undefined;
      let visual: ReactNode;
      if (isIcon) {
        const weight = id === 'signal' ? 'bold' : id === 'character' ? 'duotone' : 'regular';
        visual = <span className="direct-icon-sample"><NotePencil weight={weight}/><BookmarkSimple weight={id === 'weight' ? 'fill' : weight}/></span>;
      } else if (isMaterial) {
        const system = resolveDesignSystem(setDesignValue(recipe, axis.path, id));
        visual = <span className="direct-material-sample" data-material={id} style={designSystemVariables(system) as CSSProperties}/>;
      }
      return {id, label: option.label, detail, visual};
    })} onChange={id => {
      const choice = axis.options.find(item => String(item.id) === id);
      if (choice) setRecipe(current => setDesignValue(current, axis.path, choice.id));
    }}/>
    {spacing && <div className="direct-spacing-values">
      <span>{spacing.wide.name}{spacing.wide.responsive && ' · 可用宽度达到 640 px 时切换'}</span>
      <dl aria-label="间距数值，单位为像素">{([['组内','inside'],['组间','group'],['章节','section']] as const).map(([label,role]) => {
        const narrow = spacing.narrow[role], wide = spacing.wide[role];
        return <div key={role}><dt>{label}</dt><dd>{narrow === wide ? wide : `${narrow} → ${wide}`} px</dd></div>;
      })}</dl>
    </div>}
  </Field>;
}

const pressModes = Object.entries(buttonPressLabels).map(([id, label]) => ({id, label}));
function PressField({recipe, setRecipe, onInspect}: Fields) {
  const interaction = migrateDesignLanguage(recipe).interaction!;
  const mode = buttonPressMode(interaction.press, interaction.release);
  return <Field label="按钮按压" rule="rebound" onInspect={onInspect}>
    <ChoiceGroup className="direct-choices" label="按钮按压" value={mode} options={pressModes} onChange={id => setRecipe(current => {
      const next = setDesignValue(current, 'designLanguage.interaction.press', id === 'surface' ? 'inset' : 'compress');
      return id === 'surface' ? next : setDesignValue(next, 'designLanguage.interaction.release', id);
    })}/>
    {mode === 'spring' && <RuleRange label="回弹强度" value={recipe.motion.spring} onChange={strength => setRecipe(r => setDesignValue(r, 'motion.spring', strength))}/>}
  </Field>;
}

function WritingFields({recipe, setRecipe, onInspect}: Fields) {
  const [scenario, setScenario] = usePreviewValue('system.copyScenario', copyExamples[0].id);
  const example = copyExamples.find(item => item.id === scenario) ?? copyExamples[0];
  const tone = copyTones.find(item => item.id === copyToneId(recipe.content.toneId))!;
  const text = example.voices[tone.id];
  return <>
    <Field label="表达语气" rule="voice" onInspect={onInspect}>
      <ChoiceGroup className="direct-choices writing-tones" label="表达语气" value={tone.id} options={copyTones} onChange={value => setRecipe(r => setDesignValue(r,'content.toneId',value))}/>
      <p className="direct-note">{tone.principles.join('，')}。</p>
    </Field>
    <Field label="试读场景" rule="voice" onInspect={onInspect}>
      <SelectControl label="试读场景" value={example.id} options={copyExamples} onChange={setScenario}/>
      <div className="writing-copy-preview"><h3>{text.title}</h3><p>{text.value}</p></div>
      <dl className="writing-examples">{[['按钮',example.base.cta],['填写错误',example.base.error],['完成',example.base.success]].map(([label,text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
    </Field>
  </>;
}

export function DesignBuilder({recipe, setRecipe, route, onInspect}: Fields & {route: StudioRoute}) {
  const id = normalizeDesignStep(route.tab);
  const title = designSteps.find(step => step.id === id)!.label;
  const fields = {recipe, setRecipe, onInspect};
  return <div className="design-builder direct-editor" data-step={id}>
    <h1 className="direct-section-title">{title}</h1>
    {id === 'intent' ? <DirectionEditor recipe={recipe} setRecipe={setRecipe}/> : <div className="direct-fields">
      {id === 'voice' ? <WritingFields {...fields}/> : <>
        {stepDecisions[id].filter(item => item.id !== 'states' && item.id !== 'timing').map(decision => <DecisionField key={decision.id} decision={decision} {...fields}/>)}
        {id === 'interaction' && <PressField {...fields}/>}
        {stepAxes[id].filter(item => item.path !== 'designLanguage.interaction.press').map(axis => axis.path === 'visual.palette'
          ? <div key={axis.path} onFocusCapture={() => onInspect('color')} onPointerDownCapture={() => onInspect('color')}><PaletteEditor recipe={recipe} setRecipe={setRecipe}/></div>
          : axis.path === 'foundations.fontFamily' ? <FontField key={axis.path} axis={axis} {...fields}/> : <AxisField key={axis.path} axis={axis} {...fields}/>)}
        {id === 'interaction' && <><DecisionField decision={stepDecisions.interaction.find(item => item.id === 'timing')!} {...fields}/><SwitchControl label="减少动态" checked={recipe.motion.reducedMotion} onChange={value => setRecipe(r => setDesignValue(r, 'motion.reducedMotion', value))}/></>}
      </>}
    </div>}
  </div>;
}
