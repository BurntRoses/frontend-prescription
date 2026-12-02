import {useContext, useId, useRef, useState, type CSSProperties, type FormEvent} from 'react';
import * as RadioGroup from '@radix-ui/react-radio-group';
import {ArrowUpRight, Check, MagnifyingGlassPlus, SquaresFour} from '@phosphor-icons/react';
import {collectionWorks, type CollectionId, type CollectionWork} from '../../data/effect-collection';
import {useRadioGroupNavigation} from '../studio/ChoiceGroup';
import {SystemContext} from './SystemEffects';
import {SystemButton, SystemDialog, SystemSelect} from './SystemPrimitives';
import {SystemPages} from './SystemPages';

type Detail = {name: string; x: number; y: number; zoom: number};
const details = {
  teapot: [{name: '壶盖', x: 49, y: 34, zoom: 2.05}, {name: '壶嘴', x: 22, y: 45, zoom: 2.3}],
  bell: [{name: '钟柄', x: 50, y: 25, zoom: 2}, {name: '钟身纹饰', x: 48, y: 57, zoom: 2.2}],
  screen: [{name: '远山', x: 48, y: 32, zoom: 2.1}, {name: '近岸人物', x: 51, y: 68, zoom: 2.3}],
} satisfies Record<CollectionId, Detail[]>;

const bookingKey = 'prescription-exhibition-booking';
const visitSlots = ['上午场', '下午场'];
type Visit = {visitor: string; slot: string; work?: CollectionId};
function readVisit(): Visit | null {
  try {
    const value = JSON.parse(localStorage.getItem(bookingKey) ?? 'null');
    if (!value || typeof value.visitor !== 'string' || !visitSlots.includes(value.slot)) return null;
    return {visitor: value.visitor, slot: value.slot, work: collectionWorks.find(item => item.id === value.work)?.id};
  } catch {return null;}
}

function WorkSelector({work, select}: {work: CollectionWork; select: (id: CollectionId) => void}) {
  const navigation = useRadioGroupNavigation({value: work.id, onChange: select, orientation: 'horizontal'});
  return <RadioGroup.Root className="exhibit-works" value={work.id} {...navigation} aria-label="选择作品" orientation="horizontal" loop>
    {collectionWorks.map(item => <RadioGroup.Item key={item.id} value={item.id} aria-label={item.title}>
      <img src={item.image} alt=""/><span>{item.shortTitle}</span><RadioGroup.Indicator className="exhibit-work-check"><Check size={14} weight="bold" aria-hidden="true"/></RadioGroup.Indicator>
    </RadioGroup.Item>)}
  </RadioGroup.Root>;
}

function Exhibition({work, select}: {work: CollectionWork; select: (id: CollectionId) => void}) {
  const [view, setView] = useState('全貌');
  const fullView = useRef<HTMLButtonElement>(null);
  const title = useId();
  const navigation = useRadioGroupNavigation({value: view, onChange: setView, orientation: 'horizontal'});
  const points = details[work.id];
  const point = points.find(item => item.name === view);
  // The image has its actual contain-sized box. Pan percentages are local to the photograph, including portrait images in wide viewers.
  const pictureStyle = {
    '--exhibit-zoom': point?.zoom ?? 1,
    '--exhibit-shift-x': `${point ? (50 - point.x) * point.zoom : 0}%`,
    '--exhibit-shift-y': `${point ? (50 - point.y) * point.zoom : 0}%`,
  } as CSSProperties;
  return <article className="exhibit-view" aria-labelledby={title} onKeyDown={event => {
    if (event.key !== 'Escape' || !point) return;
    event.preventDefault(); event.stopPropagation(); setView('全貌'); fullView.current?.focus();
  }}>
    <header className="exhibit-heading"><h1 id={title}>{work.title}</h1><p>{work.period} · {work.material}</p></header>
    <figure className="exhibit-figure">
      <div className="exhibit-picture" data-work={work.id}><img style={pictureStyle} key={work.id} src={work.image} alt={work.title + '，' + view}/></div>
      <figcaption>
        <MagnifyingGlassPlus size={18} aria-hidden="true"/>
        <RadioGroup.Root className="exhibit-points" aria-label="观察部位" value={view} orientation="horizontal" {...navigation} loop>
          {['全貌', ...points.map(item => item.name)].map(label => <RadioGroup.Item key={label} value={label} ref={label==='全貌'?fullView:undefined}><Check className="ds-scene-choice-mark" size={13} weight="bold" aria-hidden="true"/>{label}</RadioGroup.Item>)}
        </RadioGroup.Root>
      </figcaption>
    </figure>
    <WorkSelector work={work} select={id => {if (id !== work.id) {setView('全貌'); select(id);}}}/>
  </article>;
}

function WorkRecord({work}: {work: CollectionWork}) {
  const title = useId();
  return <article className="exhibit-record" aria-labelledby={title}>
    <div className="exhibit-record-photo" data-work={work.id}><img src={work.image} alt={work.title}/></div>
    <div><header className="exhibit-heading"><h1 id={title}>{work.title}</h1></header><p>{work.look}</p>
      <dl className="ds-summary">
        <div><dt>年代</dt><dd>{work.period}</dd></div><div><dt>材质</dt><dd>{work.material}</dd></div>
        <div><dt>尺寸</dt><dd>{work.dimensions}</dd></div><div><dt>馆藏编号</dt><dd>{work.number}</dd></div>
      </dl>
      <a className="exhibit-source" href={work.source} target="_blank" rel="noreferrer">大都会艺术博物馆<ArrowUpRight size={15} aria-hidden="true"/></a>
    </div>
  </article>;
}

function VisitForm({work}: {work: CollectionWork}) {
  const [stored, setStored] = useState(readVisit);
  const [visitor, setVisitor] = useState(stored?.visitor ?? '');
  const [slot, setSlot] = useState(stored?.slot ?? visitSlots[0]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLElement | null>(null);
  const storedWork = collectionWorks.find(item => item.id === stored?.work);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!visitor.trim()) return;
    button.current = event.currentTarget.querySelector<HTMLButtonElement>('button[type="submit"]');
    const visit = {visitor: visitor.trim(), slot, work: work.id};
    try {localStorage.setItem(bookingKey, JSON.stringify(visit));}
    catch {setError('当前浏览器无法保存预约，允许本地存储后可重试。'); return;}
    setError(''); setStored(visit); setOpen(true);
  };
  return <div className="exhibit-visit"><header className="exhibit-heading"><h1>参观预约</h1><p>预约记录保存在当前浏览器。</p></header>
    <form onSubmit={save}>
      <div className="exhibit-visit-work"><img src={work.image} alt=""/><span><small>参观作品</small><strong>{work.title}</strong></span></div>
      <label className="ds-field">姓名<input className="ds-input" autoComplete="off" value={visitor} onChange={event => setVisitor(event.target.value)} required/></label>
      <div className="ds-field"><span>场次</span><SystemSelect label="参观场次" options={visitSlots} value={slot} onChange={setSlot}/></div>
      <SystemButton type="submit" disabled={!visitor.trim()} success="已保存">保存预约</SystemButton>
      {error && <p role="alert">{error}</p>}
    </form>
    <SystemDialog open={open} title="预约已保存" trigger={button} onClose={() => setOpen(false)}>
      {stored && <dl className="ds-summary"><div><dt>姓名</dt><dd>{stored.visitor}</dd></div><div><dt>场次</dt><dd>{stored.slot}</dd></div>{storedWork && <div><dt>作品</dt><dd>{storedWork.title}</dd></div>}</dl>}
      <SystemButton onAction={() => setOpen(false)}>完成<Check/></SystemButton>
    </SystemDialog>
  </div>;
}

export function ImmersiveGallery() {
  const [selected, select] = useState<CollectionId>(collectionWorks[0].id);
  const work = collectionWorks.find(item => item.id === selected)!;
  const {spec} = useContext(SystemContext)!;
  return <div className="ds-grammar exhibit-gallery" data-reduced={spec.rules.motion.reduced}>
    <SystemPages label="器物展室" paginate={false} brand={<><SquaresFour/>器物展室</>} pages={[
      {id:'exhibition', label:'展厅', content:<Exhibition work={work} select={select}/>},
      {id:'works', label:'馆藏资料', content:<WorkRecord work={work}/>},
      {id:'visit', label:'预约', content:<VisitForm work={work}/>},
    ]}/>
  </div>;
}
