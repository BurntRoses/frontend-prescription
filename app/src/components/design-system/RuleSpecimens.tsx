import {Activity,useContext,useId,useRef,useState,type FormEvent,type ReactNode} from 'react';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import {AnimatePresence,motion} from 'motion/react';
import {ArrowClockwise,ArrowDown,ArrowUp,BookmarkSimple,CaretDown,Check,DotsThree,FloppyDisk,Ruler,ShoppingBag,SpinnerGap} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import {collectionWorks,type CollectionId,type CollectionWork} from '../../data/effect-collection';
import {copyExamples,copyTones,type CopyExample} from '../../data/copy-library';
import {useStoredDraft} from '../../hooks/useStoredDraft';
import {CatalogControls} from './CatalogControls';
import {ButtonMotionSample} from './ButtonMotionSample';
import {OrganizationLayout} from './OrganizationLayout';
import {SystemContext,Surface} from './SystemEffects';
import {SystemButton,SystemCheckbox,SystemDialog,SystemSelect} from './SystemPrimitives';

function RetainedSample({active,children}:{active:boolean;children:ReactNode}) {
  const [visited,setVisited]=useState(active);
  if(active&&!visited)setVisited(true);
  return visited||active?<Activity mode={active?'visible':'hidden'}>{children}</Activity>:null;
}

export function RuleSpecimens({specimen,recipe,copyScenario}:{specimen?:string;recipe:RecipeV2;copyScenario:string}) {
  const example=copyExamples.find(item=>item.id===copyScenario)??copyExamples[0];
  const controls=specimen==='shape'||specimen==='surface';
  return <>
    <RetainedSample active={specimen==='rebound'}><ButtonMotionSample/></RetainedSample>
    <RetainedSample active={['organization','density','typography','color','rhythm','reading'].includes(specimen??'')}><LayoutSample rhythm={specimen==='rhythm'} reading={specimen==='reading'}/></RetainedSample>
    <RetainedSample active={specimen==='commands'||specimen==='task'}><TaskTableSample/></RetainedSample>
    <RetainedSample active={controls}><CatalogControls/></RetainedSample>
    <RetainedSample active={specimen==='feedback'}><FormRuleSample toneId={recipe.content.toneId}/></RetainedSample>
    <RetainedSample active={specimen==='voice'}><FormRuleSample key={example.id} copy={example} toneId={recipe.content.toneId}/></RetainedSample>
  </>;
}

function LayoutSample({rhythm,reading}:{rhythm:boolean;reading:boolean}) {
  const {spec}=useContext(SystemContext)!;
  const [selected,setSelected]=useState<CollectionId>('screen');
  const [guides,setGuides]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const [saved,setSaved]=useState<CollectionId[]>([]);
  const work=collectionWorks.find(item=>item.id===selected)!;
  const isSaved=saved.includes(work.id);
  const detailId=useId();
  const {layout,motion:timing}=spec.rules;
  return <article className="ds-rule-scene ds-layout-sample" data-guides={guides} data-sample-density={layout.density}>
    <header className="ds-sample-heading"><div><h1>中国器物图录</h1><p>按作品比较原图、年代与材质。</p></div>
      <button type="button" className="ds-sample-control" aria-pressed={guides} onClick={()=>setGuides(value=>!value)}><Ruler size={16} weight={guides?'fill':'regular'} aria-hidden="true"/>对齐标尺</button>
    </header>
    {guides&&<div className="ds-layout-guides">
      <span>组内 <strong>{layout.spacing.inside} px</strong></span>
      <span>组间 <strong>{layout.spacing.group} px</strong></span>
      <span>章节 <strong>{layout.spacing.section} px</strong></span>
      <span>网格 <strong>{layout.grid.columns} 列</strong></span>
      <span>版心上限 <strong>{layout.grid.maxWidth} px</strong></span>
    </div>}
    <OrganizationLayout visualKind="object" className="ds-catalog-organization"
      visual={<figure className="ds-catalog-photo" data-work={work.id}><img src={work.image} alt={work.title}/><figcaption><strong>{work.shortTitle}</strong><span>{work.period}</span></figcaption></figure>}
      main={<Surface className="ds-catalog-feature"><h2>{work.title}</h2>
        <p>{work.look}</p>
        <div className="ds-sample-actions">
          <SystemButton aria-label={reading?'收藏作品':'加入作品清单'} aria-pressed={isSaved} alternateLabel={reading?'已收藏':'已加入清单'} success={isSaved?'已移出清单':'已加入清单'} onAction={()=>setSaved(items=>isSaved?items.filter(id=>id!==work.id):[...items,work.id])}><BookmarkSimple weight={isSaved?'fill':'regular'}/>{reading?(isSaved?'已收藏':'收藏'):(isSaved?'已加入清单':'加入清单')}</SystemButton>
          <button type="button" className="ds-sample-control" aria-expanded={expanded} aria-controls={detailId} onClick={()=>setExpanded(value=>!value)}><CaretDown className="ds-size-caret" size={15} aria-hidden="true"/>{expanded?'收起尺寸':'展开尺寸'}</button>
        </div>
        <div id={detailId}>
          <AnimatePresence initial={false}>{expanded&&<motion.dl className="ds-sample-detail" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
            transition={timing.reduced?{duration:0}:timing.profile==='spring'?{type:'spring',stiffness:340,damping:30}:{duration:timing.duration/1000,ease:[.2,.8,.2,1]}}>
            <div><dt>尺寸</dt><dd>{work.dimensions}</dd></div><div><dt>馆藏编号</dt><dd>{work.number}</dd></div>
          </motion.dl>}</AnimatePresence>
        </div>
        {rhythm&&<p className="ds-sample-note">{timing.reduced?'减少动态，展开后立即显示尺寸。':timing.profile==='spring'?'展开与收起采用弹簧过渡。':`展开与收起采用 ${timing.duration} ms 过渡。`}</p>}
      </Surface>}
      aside={<Surface scope="navigation" className="ds-catalog-index"><h2>{reading?'图录章节':'作品目录'}</h2><div role="group" aria-label={reading?'图录章节':'作品目录'}>
        {collectionWorks.map(item=><button type="button" key={item.id} aria-current={item.id===selected?'true':undefined} onClick={()=>setSelected(item.id)}><span>{item.title}</span><small>{item.period}<Check className="ds-work-check" size={14} aria-hidden="true"/></small></button>)}
      </div></Surface>}
    />
    <footer className="ds-sample-note">图像及馆藏数据来自 <a href={work.source} target="_blank" rel="noreferrer">大都会艺术博物馆</a></footer>
  </article>;
}

const initialTasks:Record<CollectionId,boolean>={teapot:false,bell:true,screen:false};
const heights:Record<CollectionId,number>={teapot:9.5,bell:35.6,screen:25.7};
const states=['全部记录','待校对','已校对'];

export function TaskTableSample() {
  const {root}=useContext(SystemContext)!;
  const [done,setDone]=useStoredDraft('sessionStorage','prescription-catalog-review',initialTasks);
  const [filter,setFilter]=useState(states[0]);
  const [ascending,setAscending]=useState(true);
  const [detail,setDetail]=useState<CollectionWork|null>(null);
  const [notice,setNotice]=useState('');
  const trigger=useRef<HTMLButtonElement|null>(null);
  const rows=collectionWorks
    .filter(work=>filter===states[0]||done[work.id]===(filter===states[2]))
    .sort((a,b)=>(heights[a.id]-heights[b.id])*(ascending?1:-1));
  return <article className="ds-rule-scene ds-task-table">
    <header><h1>图录校对任务</h1><p>核对作品尺寸和馆藏编号，标记已完成的记录。</p></header>
    <div className="ds-task-toolbar">
      <SystemSelect label="筛选校对状态" value={filter} options={states} onChange={setFilter}/>
      <span role="status">{notice||`${rows.length} 条记录`}</span>
    </div>
    <Surface className="ds-task-surface">
      <table>
        <thead><tr><th scope="col">作品</th><th scope="col" aria-sort={ascending?'ascending':'descending'}>
          <button className="ds-task-sort" type="button" onClick={()=>setAscending(value=>!value)}>高度 (cm){ascending?<ArrowUp size={13}/>:<ArrowDown size={13}/>}</button>
        </th><th scope="col">状态</th><th scope="col"><span className="ds-task-action-label">操作</span></th></tr></thead>
        <tbody>{rows.map(work=><tr key={work.id}><th scope="row"><span>{work.title}</span><small>{work.number}</small></th>
          <td className="ds-task-number">{heights[work.id].toFixed(1)}</td>
          <td><span className="ds-task-state" data-done={done[work.id]}>{done[work.id]?'已校对':'待校对'}</span></td>
          <td><Dropdown.Root modal={false}>
            <Dropdown.Trigger asChild><button type="button" className="ds-sample-control ds-task-more" aria-label={work.title+'的更多操作'}><DotsThree size={20} weight="bold"/></button></Dropdown.Trigger>
            <Dropdown.Portal container={root}><Dropdown.Content className="ds-task-menu" align="end" sideOffset={5} onCloseAutoFocus={event=>{if(detail)event.preventDefault();}}>
              <Dropdown.Item onSelect={()=>{
                trigger.current=root?.querySelector<HTMLButtonElement>(`[aria-label="${work.title}的更多操作"]`)??null;
                setDetail(work);
              }}>查看馆藏详情</Dropdown.Item>
              <Dropdown.Item onSelect={()=>{
                setDone(value=>({...value,[work.id]:!value[work.id]}));
                setNotice(done[work.id]?`${work.title}已设为待校对`:`${work.title}已校对`);
              }}>{done[work.id]?'移回待校对':'标记已校对'}</Dropdown.Item>
            </Dropdown.Content></Dropdown.Portal>
          </Dropdown.Root></td></tr>)}</tbody>
      </table>
      {!rows.length&&<div className="ds-task-empty"><p>没有符合筛选条件的记录。</p><button className="ds-sample-control" type="button" onClick={()=>setFilter(states[0])}>查看全部记录</button></div>}
    </Surface>
    <SystemDialog title={detail?.title??'馆藏详情'} open={!!detail} trigger={trigger} onClose={()=>setDetail(null)}>
      {detail&&<div className="ds-task-detail"><img src={detail.image} alt={detail.title}/><dl className="ds-sample-detail"><div><dt>馆藏编号</dt><dd>{detail.number}</dd></div><div><dt>尺寸</dt><dd>{detail.dimensions}</dd></div></dl><a href={detail.source} target="_blank" rel="noreferrer">查看馆藏来源</a></div>}
    </SystemDialog>
  </article>;
}

function FormRuleSample({copy,toneId}:{copy?:CopyExample;toneId:string}) {
  const {spec,announce}=useContext(SystemContext)!;
  const tone=copyTones.find(item=>item.id===toneId)?.id??'direct';
  const nameId=useId(),secondId=useId(),nameRef=useRef<HTMLInputElement>(null);
  const [values,setValues]=useState({name:'',second:''});
  const [saved,setSaved]=useState<typeof values|null>(null);
  const [state,setState]=useState<'idle'|'invalid'|'busy'|'failed'|'saved'>('idle');
  const [simulateDisconnect,setSimulateDisconnect]=useState(!copy);
  const title=copy?.voices[tone].title??'登记图录校对记录';
  const intro=copy?.voices[tone].value??'填写作品名称与馆藏编号，保存为一条校对草稿。';
  const error=copy?.base.error??'请输入作品名称';
  const success=copy?.base.success??'校对草稿已保存';
  const actionLabel=copy?.base.cta??'保存校对记录';
  const busyLabel=copy?.base.loading??'正在保存';
  const ActionIcon=state==='busy'?SpinnerGap:state==='failed'?ArrowClockwise:copy?.id==='copy-shop'?ShoppingBag:FloppyDisk;
  const toast=spec.rules.interaction.feedback==='toast';
  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(state==='busy')return;
    if(!values.name.trim()){
      setState('invalid');
      nameRef.current?.focus();
      return;
    }
    setState('busy');
    if(simulateDisconnect)setSimulateDisconnect(false);
    await new Promise(resolve=>setTimeout(resolve,420));
    if(simulateDisconnect){setState('failed');return;}
    setSaved(values);
    setState('saved');
    if(toast)announce?.(success);
  };
  const updateField=(field:keyof typeof values,value:string)=>{
    setValues(current=>({...current,[field]:value}));
    if(state!=='invalid'||field==='name')setState('idle');
  };
  return <article className="ds-rule-scene ds-form-rule">
    <header><h1>{title}</h1><p>{intro}</p></header>
    <Surface className="ds-form-rule-surface">
      <form noValidate onSubmit={event=>void submit(event)} aria-busy={state==='busy'}>
        <label className="ds-field" htmlFor={nameId}>{copy?.fields[0].label??'作品名称'}
          <input ref={nameRef} id={nameId} className="ds-input" required aria-invalid={state==='invalid'} aria-describedby={state==='invalid'?nameId+'-error':undefined} value={values.name} readOnly={state==='busy'} onChange={event=>updateField('name',event.target.value)}/>
          {state==='invalid'&&<span id={nameId+'-error'} className="ds-form-error" role="alert">{error}</span>}
        </label>
        <label className="ds-field" htmlFor={secondId}>{copy?.fields[1]?.label??'馆藏编号'}
          <input id={secondId} type={copy?.fields[1]?.type??'text'} className="ds-input" value={values.second} readOnly={state==='busy'} onChange={event=>updateField('second',event.target.value)}/>
        </label>
        <div className="ds-sample-actions">
          <SystemButton type="submit" disabled={state==='busy'}>
            <ActionIcon aria-hidden="true"/><span className="ds-submit-label">
              <span aria-hidden="true" className="ds-button-measure">{actionLabel}</span>
              <span aria-hidden="true" className="ds-button-measure">{busyLabel}</span>
              <span aria-live="polite">{state==='busy'?busyLabel:state==='failed'?'重试':actionLabel}</span>
            </span>
          </SystemButton>
          {state==='saved'&&!toast&&<span className="ds-form-success" role="status"><Check size={16}/>{success}</span>}
        </div>
        {state==='failed'&&<p className="ds-form-error" role="alert">连接中断，已保留填写内容。</p>}
      </form>
    </Surface>
    <section className="ds-form-records"><h2>{copy?copy.entity:'校对草稿'}</h2>
      {saved?<dl className="ds-sample-detail"><div><dt>{saved.name}</dt><dd>{saved.second}</dd></div></dl>
        :<p>{copy?.base.empty??'还没有校对草稿。填写上方表单即可保存。'}</p>}
    </section>
    {!copy&&<SystemCheckbox label="下次保存时模拟断线" checked={simulateDisconnect} onChange={setSimulateDisconnect}/>}
  </article>;
}
