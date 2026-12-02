import {useRef, type Dispatch, type SetStateAction} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as RadioGroup from '@radix-ui/react-radio-group';
import {BookOpen, CaretRight, Check, Checks, Cube, Desktop, DeviceMobile, Devices, FrameCorners, ListChecks, X} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import {designDirections} from '../../data/design-brief';
import {applyDesignChoice, selectedDecision, stepDecisions, type DesignDecision} from '../../data/design-steps';
import contract from '../../data/design-contract.json';
import {useRadioGroupNavigation} from '../studio/ChoiceGroup';
import {IconButton} from '../studio/ControlPrimitives';
import {FoundationCheck} from './FoundationCheck';
import '../../styles/direction-editor.css';

type EditorProps = {recipe: RecipeV2; setRecipe: Dispatch<SetStateAction<RecipeV2>>};
const directionIcons = {functional: ListChecks, editorial: BookOpen, showcase: Cube, immersive: FrameCorners};
const deviceIcons = {desktop: Desktop, phone: DeviceMobile, both: Devices};

function MandatoryRules() {
  const trigger = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  return <Dialog.Root>
    <Dialog.Trigger asChild><button type="button" className="direction-contract-trigger" ref={trigger}>
      <Checks size={19} aria-hidden="true"/><strong>基础约束</strong><span>{contract.length} 条 · 随处方交付</span><CaretRight size={15} aria-hidden="true"/>
    </button></Dialog.Trigger>
    <Dialog.Portal container={trigger.current?.closest<HTMLElement>('.studio-app') ?? undefined}>
      <Dialog.Overlay className="direction-rules-scrim"/>
      <Dialog.Content className="direction-rules-sheet" aria-describedby={undefined} onOpenAutoFocus={event => {
        if (title.current) {event.preventDefault(); title.current.focus();}
      }}>
        <header><Dialog.Title ref={title} tabIndex={-1}>基础约束 <small>{contract.length} 条</small></Dialog.Title><Dialog.Close asChild><IconButton label="关闭基础约束"><X size={18}/></IconButton></Dialog.Close></header>
        <div className="direction-rules-scroll" tabIndex={0} role="region" aria-label="基础约束条文">
          <ol>{contract.map(item => <li key={item.id}>
            <header><small>{item.id}</small><h3>{item.title}</h3></header><p>{item.rule}</p>
            <dl><div><dt>适用</dt><dd>{item.when}</dd></div><div><dt>验收</dt><dd>{item.acceptance}</dd></div></dl>
          </li>)}</ol>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

function DirectionField({decision, recipe, setRecipe}: EditorProps & {decision: DesignDecision}) {
  const isDirection = decision.id === 'direction';
  const title = isDirection ? '使用场景' : '目标设备';
  const selected = selectedDecision(recipe, decision);
  const navigation = useRadioGroupNavigation({value: selected?.id ?? null, onChange: id => {
    const next = decision.choices.find(choice => choice.id === id);
    if (next) setRecipe(current => applyDesignChoice(current, next));
  }});
  return <section className="direction-field">
    <h2>{title}</h2>
    <RadioGroup.Root className="direction-choice-group" data-kind={decision.id} value={selected?.id ?? ''} aria-label={title} loop {...navigation}>
      {decision.choices.map(choice => {
        const direction = designDirections.find(item => item.id === choice.id);
        const Icon = direction ? directionIcons[direction.id] : deviceIcons[choice.id as keyof typeof deviceIcons];
        return <RadioGroup.Item key={choice.id} className="direction-choice" value={choice.id} aria-label={choice.label}>
          <Icon size={isDirection ? 23 : 18} weight="regular" aria-hidden="true"/>
          <span><strong>{choice.label}</strong>{direction && <small>{direction.task}</small>}</span>
          <RadioGroup.Indicator forceMount className="direction-choice-mark"><Check size={14} weight="bold" aria-hidden="true"/></RadioGroup.Indicator>
        </RadioGroup.Item>;
      })}
    </RadioGroup.Root>
    <p className="direction-field-note">{selected?.rule ?? '沿用当前处方中的设备、输入方式和页面方向。'}</p>
  </section>;
}

export function DirectionEditor({recipe, setRecipe}: EditorProps) {
  return <div className="direction-editor">
    <MandatoryRules/>
    {stepDecisions.intent.map(decision => <DirectionField key={decision.id} decision={decision} recipe={recipe} setRecipe={setRecipe}/>)}
    <FoundationCheck recipe={recipe} setRecipe={setRecipe}/>
  </div>;
}
