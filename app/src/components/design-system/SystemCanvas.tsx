import {RuleSpecimens} from './RuleSpecimens';
import {VoiceSpecimen} from './VoiceSpecimen';
import {Activity,useCallback,useEffect,useMemo,useState,useRef,useId,type CSSProperties,type ReactNode} from 'react';
import {ArrowUpRight,Plus,Star,Eye,EyeSlash,IconContext} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import {designSystemVariables} from '../../data/design-system';
import {constructionLevel,resolveConstructionSystem,type ConstructionStage} from '../../data/design-progression';
import {directionFor} from '../../data/design-brief';
import {foundationPassesForStage} from '../../data/foundation-process';
import {useFoundationProcess,type FoundationProgress} from '../../hooks/useFoundationProcess';
import {DesignGrammar} from './DesignGrammar';
import {EffectStage} from './EffectStage';
import type {EffectScene} from '../../data/effect-preview';
import {SystemPages} from './SystemPages';
import {useStoredDraft} from '../../hooks/useStoredDraft';
import {SystemContext,Surface,SurfaceOptics} from './SystemEffects';
import {SystemButton,SystemCheckbox,SystemSwitch,SystemSelect,SystemDialog} from './SystemPrimitives';
import {copyExamples,copyTones} from '../../data/copy-library';
export function SystemCanvas({recipe,view,stage='complete',replay=0,effectsBypassed=false,effectReplay=0,effectScene,onEffectSceneChange,specimen,copyScenario='copy-project',onFoundationProgress,children}:{recipe:RecipeV2;stage?:ConstructionStage;replay?:number;effectsBypassed?:boolean;effectReplay?:number;effectScene?:EffectScene;specimen?:string;onEffectSceneChange?:(scene:EffectScene)=>void;copyScenario?:string;onFoundationProgress?:(progress:FoundationProgress)=>void;view:'grammar'|'components'|'workspace'|'form'|'reading';children?:ReactNode}){
 const [root,setRoot]=useState<HTMLDivElement|null>(null),[systemDark,setSystemDark]=useState(false),[reduced,setReduced]=useState(false),[width,setWidth]=useState(1200);
 useEffect(()=>{const win=root?.ownerDocument.defaultView;if(!win)return;const dark=win.matchMedia('(prefers-color-scheme:dark)'),motion=win.matchMedia('(prefers-reduced-motion:reduce)');const sync=()=>{setSystemDark(dark.matches);setReduced(motion.matches);};sync();dark.addEventListener('change',sync);motion.addEventListener('change',sync);const observer=new ResizeObserver(([entry])=>setWidth(entry.contentRect.width));observer.observe(root!);return()=>{dark.removeEventListener('change',sync);motion.removeEventListener('change',sync);observer.disconnect();};},[root]);
 const foundationTarget=foundationPassesForStage(recipe,stage);
 const foundationProgress=useFoundationProcess(foundationTarget,replay,reduced||recipe.motion.reducedMotion||recipe.foundations.accessibility==='strict');
 useEffect(()=>{onFoundationProgress?.(foundationProgress);},[foundationProgress,onFoundationProgress]);
 const spec=useMemo(()=>resolveConstructionSystem(reduced?{...recipe,motion:{...recipe.motion,reducedMotion:true}}:recipe,stage,systemDark?'dark':'light',width,foundationProgress.rules),[recipe,stage,systemDark,reduced,width,foundationProgress.rules]);
 const [notice,setNotice]=useState('');
 const announce=useCallback((message:string)=>setNotice(message),[]);
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),2200);return()=>clearTimeout(timer);},[notice]);
 const provider=useMemo(()=>({spec:effectsBypassed?{...spec,effects:[]}:spec,root,announce,effectReplay}),[spec,root,announce,effectReplay,effectsBypassed]);
 const shown=useMemo(()=>effectsBypassed?{...spec,effects:[]}:spec,[spec,effectsBypassed]);
 const r=shown.rules;
 return <SystemContext.Provider value={provider}><IconContext.Provider value={{size:18,weight:spec.rules.icons.weight}}><div ref={setRoot} className="design-system-canvas" data-specimen={specimen} data-view={view} data-organization={r.layout.organization} data-build-stage={stage} data-build-level={constructionLevel(stage)} data-foundation-alignment={spec.basics.active.includes('alignment')} data-foundation-spacing={spec.basics.active.includes('spacing')} data-foundation-typography={spec.basics.active.includes('typography')} data-foundation-contrast={spec.basics.active.includes('contrast')} data-foundation-controls={spec.basics.active.includes('controls')} data-foundation-feedback={spec.basics.active.includes('feedback')} data-foundation-running={foundationProgress.running} data-device={spec.scope.device} data-direction={directionFor(recipe).id} data-material={r.surface.material} data-layers={r.surface.layers} data-boundary={r.edges.boundary} data-highlight={r.edges.highlight} data-selection={r.interaction.selection} data-hover={r.interaction.hover} data-press={r.interaction.press} data-disabled={r.interaction.disabled} data-hierarchy={r.color.hierarchy} data-input={spec.scope.input} data-reduced={r.motion.reduced} data-motion={r.motion.profile} data-scroll={r.motion.scrollMode} data-reveal={shown.effects.some(effect=>effect.id==='reveal')} data-liquid={shown.effects.some(effect=>effect.id==='liquidGlass')} style={designSystemVariables(shown) as CSSProperties} onPointerMove={event=>{if(event.pointerType==='touch'||r.motion.reduced||r.edges.highlight!=='directional'&&r.interaction.hover!=='light')return;const target=(event.target as HTMLElement).closest<HTMLElement>('.ds-surface,.ds-button,.ds-input');if(target){const box=target.getBoundingClientRect();target.style.setProperty('--ds-pointer-x',(event.clientX-box.left)/box.width*100+'%');target.style.setProperty('--ds-pointer-y',(event.clientY-box.top)/box.height*100+'%');}}}><div className="ds-page"><Activity mode={view==='grammar'&&stage!=='voice'&&stage!=='effects'&&(!specimen||specimen==='direction')?'visible':'hidden'}><DesignGrammar>{children}</DesignGrammar></Activity><Activity mode={view==='grammar'&&(stage==='effects'||specimen==='effects'||specimen==='collection')?'visible':'hidden'}>{(stage==='effects'||specimen==='effects'||specimen==='collection')&&view==='grammar'&&<EffectStage scene={effectScene} onSceneChange={onEffectSceneChange}/>}</Activity><Activity mode={view==='grammar'&&(stage==='voice'&&!specimen)?'visible':'hidden'}><VoiceSpecimen toneId={recipe.content.toneId} scenarioId={copyScenario}/></Activity><Activity mode={view==='components'?'visible':'hidden'}><ComponentBoard recipe={recipe}>{children}</ComponentBoard></Activity><Activity mode={view==='workspace'?'visible':'hidden'}><WorkspaceScene/></Activity><Activity mode={view==='form'?'visible':'hidden'}><FormScene/></Activity><Activity mode={view==='reading'?'visible':'hidden'}><ReadingScene/></Activity><RuleSpecimens specimen={specimen} recipe={recipe} copyScenario={copyScenario}/>{(recipe.compliance.icp?.label||recipe.compliance.police?.label)&&<footer className="ds-compliance">{recipe.compliance.icp?.label&&<a href={recipe.compliance.icp.href} target="_blank" rel="noreferrer">{recipe.compliance.icp.label}</a>}{recipe.compliance.police?.label&&<a href={recipe.compliance.police.href} target="_blank" rel="noreferrer">{recipe.compliance.police.icon&&<img src={recipe.compliance.police.icon} alt="公安备案"/>}{recipe.compliance.police.label}</a>}</footer>}</div>{notice&&<div className="ds-toast" role="status">{notice}</div>}</div></IconContext.Provider></SystemContext.Provider>;
}
const completeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function ComponentBoard({recipe,children}:{recipe:RecipeV2;children?:ReactNode}){
 const dialogTrigger=useRef<HTMLButtonElement>(null);
 const [draft,setDraft]=useStoredDraft('sessionStorage','prescription-system-component-demo',{name:'秋季专题',checked:true,notifications:true,section:'概览',category:'编辑',favorite:false});
 const [dialog,setDialog]=useState(false),[visible,setVisible]=useState(false),[focused,setFocused]=useState(false);
 const [email,setEmail]=useState('lin@');
 const emailError=useId();
 const emailInvalid=!completeEmail.test(email);
 const tone=copyTones.find(t=>t.id===recipe.content.toneId)??copyTones[0];
 const example=copyExamples[0],voice=example.voices[tone.id];
 return <div className="ds-component-pages"><SystemPages label="组件" pages={[
  {id:'actions',label:'操作',content:<><header className="ds-page-heading"><h1>操作与状态</h1></header><div className="ds-board-grid"><Surface><section><h2>操作</h2><div className="ds-action-row"><SystemButton onClick={event=>{dialogTrigger.current=event.currentTarget;setDialog(true);}}>主要操作<ArrowUpRight/></SystemButton><SystemButton variant="secondary" aria-label="收藏" aria-pressed={draft.favorite} alternateLabel="已收藏" onAction={()=>setDraft(current=>({...current,favorite:!current.favorite}))} success={draft.favorite?'已取消':'已收藏'}><Star weight={draft.favorite?'fill':'regular'}/>{draft.favorite?'已收藏':'收藏'}</SystemButton><SystemButton variant="quiet" disabled>不可用</SystemButton></div><div className="ds-check-row"><SystemCheckbox label="包含归档" checked={draft.checked} onChange={checked=>setDraft(current=>({...current,checked}))}/><SystemSwitch label="消息提醒" checked={draft.notifications} onChange={notifications=>setDraft(current=>({...current,notifications}))}/></div></section></Surface><Surface><section><h2>内容层级</h2><article className="ds-content-sample"><span className="ds-status">进行中</span><h3>{voice.title}</h3><p>{voice.value}</p><div className="ds-key-value"><span>负责人</span><strong>林静</strong></div><div className="ds-key-value"><span>截止日期</span><strong>11 月 24 日</strong></div></article></section></Surface></div></>},
  {id:'inputs',label:'输入',content:<><header className="ds-page-heading"><h1>输入与校验</h1></header><div className="ds-board-grid"><Surface><section><h2>输入与选择</h2><label className="ds-field">名称<span className="ds-input-wrap"><SurfaceOptics scope="control"/><input className="ds-input" aria-label="示例名称" value={draft.name} onChange={event=>setDraft(current=>({...current,name:event.target.value}))}/></span></label><label className="ds-field">分类<SystemSelect label="示例分类" value={draft.category} options={['编辑','研究','产品']} onChange={category=>setDraft(current=>({...current,category}))}/></label></section></Surface><Surface><section><h2>校验与隐私</h2><label className="ds-field">邮箱<input className="ds-input" type="email" value={email} onChange={event=>setEmail(event.target.value)} aria-invalid={emailInvalid} aria-describedby={emailInvalid?emailError:undefined}/>{emailInvalid&&<span className="ds-error" id={emailError}>请输入完整邮箱地址</span>}</label><label className="ds-field">密码<span className="ds-password"><input className="ds-input" aria-label="示例密码" type={visible?'text':'password'} autoComplete="new-password" onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}/><button className="ds-icon" type="button" aria-label="显示密码" title={visible?'隐藏密码':'显示密码'} aria-pressed={visible} onClick={()=>setVisible(value=>!value)}>{visible?<EyeSlash/>:<Eye/>}</button><span className="ds-eyes" data-away={focused||visible} aria-hidden="true"><i/><i/></span></span></label></section></Surface></div></>},
  ...(children?[{id:'behaviors',label:'交互',content:<div className="ds-board-grid">{children}</div>}]:[]),
 ]}/><SystemDialog open={dialog} trigger={dialogTrigger} title="项目资料" onClose={()=>setDialog(false)}><dl className="ds-summary"><div><dt>名称</dt><dd>{draft.name}</dd></div><div><dt>分类</dt><dd>{draft.category}</dd></div></dl><SystemButton onAction={()=>{localStorage.setItem('prescription-demo-project',JSON.stringify(draft));}} success="已保存">保存资料</SystemButton></SystemDialog></div>;
}
const initialRecords=[{id:1,title:'排版与阅读',category:'编辑',date:'11 月 18 日',done:false},{id:2,title:'城市步行观察',category:'研究',date:'11 月 20 日',done:true},{id:3,title:'纸张与印刷',category:'编辑',date:'11 月 24 日',done:false},{id:4,title:'公共空间记录',category:'研究',date:'11 月 26 日',done:false}];
function WorkspaceScene(){
 const dialogTrigger=useRef<HTMLButtonElement>(null);
 const [draft,setDraft]=useStoredDraft('localStorage','prescription-system-workspace-demo',{records:initialRecords,section:'概览',category:'全部',query:'',reverse:false});
 const [dialog,setDialog]=useState(false),[title,setTitle]=useState(''),[removed,setRemoved]=useState<typeof initialRecords[number]|null>(null);
 const records=draft.records.filter(item=>(draft.category==='全部'||item.category===draft.category)&&item.title.includes(draft.query)).slice().sort((a,b)=>draft.reverse?b.id-a.id:a.id-b.id);
 return <div className="ds-workspace-pages"><SystemPages label="工作台" pages={[
  {id:'overview',label:'概览',content:<><header className="ds-page-heading"><h1>专题计划</h1><SystemButton onClick={event=>{dialogTrigger.current=event.currentTarget;setDialog(true);}}><Plus/>新建专题</SystemButton></header><Surface><section><h2>进度</h2><div className="ds-progress-value">{draft.records.filter(record=>record.done).length}<span> / {draft.records.length}</span></div><div className="ds-progress-track"><i style={{width:(draft.records.length?draft.records.filter(record=>record.done).length/draft.records.length*100:0)+'%'}}/></div><dl className="ds-summary"><div><dt>编辑</dt><dd>{draft.records.filter(record=>record.category==='编辑').length} 项</dd></div><div><dt>研究</dt><dd>{draft.records.filter(record=>record.category==='研究').length} 项</dd></div></dl></section></Surface></>},
  {id:'records',label:'资料',content:<><header className="ds-page-heading"><h1>专题列表</h1></header><div className="ds-filter-row"><input className="ds-input" placeholder="搜索专题" aria-label="搜索专题" value={draft.query} onChange={event=>setDraft(current=>({...current,query:event.target.value}))}/><SystemSelect label="专题分类" value={draft.category} options={['全部','编辑','研究']} onChange={category=>setDraft(current=>({...current,category}))}/></div><div className="ds-workspace-main"><div className="ds-record-list">{records.map(record=><Surface key={record.id}><div className="ds-record"><SystemCheckbox label={record.title} checked={record.done} onChange={done=>setDraft(current=>({...current,records:current.records.map(item=>item.id===record.id?{...item,done}:item)}))}/><span>{record.category}</span><time>{record.date}</time><button type="button" className="ds-icon" aria-label={'移除'+record.title} onClick={()=>{setRemoved(record);setDraft(current=>({...current,records:current.records.filter(item=>item.id!==record.id)}));}}>×</button></div></Surface>)}</div>{!records.length&&<div className="ds-empty">暂无专题</div>}{removed&&<div className="ds-inline-result" role="status">已移除“{removed.title}”<SystemButton variant="quiet" onAction={()=>{setDraft(current=>({...current,records:[...current.records,removed]}));setRemoved(null);}} success="已恢复">撤销</SystemButton></div>}</div></>},
  {id:'settings',label:'设置',content:<><header className="ds-page-heading"><h1>列表设置</h1></header><Surface><section><SystemSwitch label="倒序排列" checked={draft.reverse} onChange={reverse=>setDraft(current=>({...current,reverse}))}/></section></Surface></>},
 ]}/><SystemDialog open={dialog} trigger={dialogTrigger} title="新建专题" onClose={()=>setDialog(false)}><label className="ds-field">专题名称<input className="ds-input" value={title} onChange={event=>setTitle(event.target.value)}/></label><SystemButton disabled={!title.trim()} onAction={()=>{setDraft(current=>({...current,records:[...current.records,{id:Date.now(),title:title.trim(),category:'编辑',date:'未定',done:false}]}));setTitle('');setDialog(false);}} success="已创建">创建专题</SystemButton></SystemDialog></div>;
}
function FormScene(){
 const [draft,setDraft]=useStoredDraft('localStorage','prescription-system-form-demo',{name:'',email:'',type:'个人',accepted:false,step:0});
 const [submitted,setSubmitted]=useState(false),[attempted,setAttempted]=useState(false);
 const nameField=useRef<HTMLInputElement>(null),emailField=useRef<HTMLInputElement>(null);
 const summaryTitle=useRef<HTMLHeadingElement>(null),changingStep=useRef(false);
 const nameError=useId(),emailError=useId();
 const needsName=!draft.name.trim(),needsEmail=!completeEmail.test(draft.email.trim());
 useEffect(()=>{
  if(!changingStep.current)return;
  changingStep.current=false;
  (draft.step===0?nameField.current:summaryTitle.current)?.focus();
 },[draft.step]);
 function changeStep(step:number){
  changingStep.current=true;
  setSubmitted(false);
  setDraft(current=>({...current,name:current.name.trim(),email:current.email.trim(),step}));
 }
 return <div className="ds-form-scene">
  <header className="ds-page-heading"><h1>申请访问</h1><span className="ds-status">{draft.step+1} / 2</span></header>
  <Surface><section>{draft.step===0?<form noValidate onSubmit={event=>{
   event.preventDefault();
   setAttempted(true);
   if(needsName||needsEmail){(needsName?nameField:emailField).current?.focus();return;}
   changeStep(1);
  }}>
   <h2>联系信息</h2>
   <label className="ds-field">姓名<input ref={nameField} className="ds-input" autoComplete="name" required value={draft.name}
    aria-invalid={attempted&&needsName} aria-describedby={attempted&&needsName?nameError:undefined}
    onChange={event=>{const name=event.currentTarget.value;setDraft(current=>({...current,name}));}}/>
    {attempted&&needsName&&<span className="ds-error" id={nameError}>请输入姓名</span>}
   </label>
   <label className="ds-field">邮箱<input ref={emailField} className="ds-input" type="email" autoComplete="email" required value={draft.email}
    aria-invalid={attempted&&needsEmail} aria-describedby={attempted&&needsEmail?emailError:undefined}
    onChange={event=>{const email=event.currentTarget.value;setDraft(current=>({...current,email}));}}/>
    {attempted&&needsEmail&&<span className="ds-error" id={emailError}>请输入完整邮箱地址</span>}
   </label>
   <label className="ds-field">账户类型<SystemSelect label="账户类型" value={draft.type} options={['个人','团队','机构']} onChange={type=>setDraft(current=>({...current,type}))}/></label>
   <SystemCheckbox label="接收访问通知" checked={draft.accepted} onChange={accepted=>setDraft(current=>({...current,accepted}))}/>
   <SystemButton type="submit">继续</SystemButton>
  </form>:<>
   <h2 ref={summaryTitle} tabIndex={-1} aria-live="polite">{submitted?'申请已保存':'核对申请'}</h2>
   <dl className="ds-summary">
    <div><dt>姓名</dt><dd>{draft.name}</dd></div><div><dt>邮箱</dt><dd>{draft.email}</dd></div>
    <div><dt>账户类型</dt><dd>{draft.type}</dd></div><div><dt>访问通知</dt><dd>{draft.accepted?'接收':'不接收'}</dd></div>
   </dl>
   <div className="ds-action-row"><SystemButton variant="secondary" onClick={()=>changeStep(0)}>返回修改</SystemButton>
    <SystemButton aria-disabled={submitted} onAction={()=>{localStorage.setItem('prescription-demo-application',JSON.stringify(draft));setSubmitted(true);}} success="已保存">保存申请</SystemButton>
   </div>
  </>}</section></Surface>
 </div>;
}
function ReadingScene(){
 const [saved,setSaved]=useStoredDraft('localStorage','prescription-system-reading-demo',{favorite:false,chapter:0});
 const chapters=[{title:'沿河走过的三个街区',text:'旧码头、街角的书店和居民区之间，有一条沿河的步行路线。清晨的市场开始营业，店主在门口摆好货物。桥下的通道连接两侧街区，人行道随着河岸逐渐收窄。',next:'路线经过三座桥。桥的位置决定了行人的穿行方式，也形成了各个街区不同的日常节奏。照片与笔记按路段整理，保留时间、地点和观察记录。'},{title:'街道与公共空间',text:'午后的街角更安静。树荫覆盖了沿街的座椅，骑车的人在桥边停下。邻近学校的路口有一段平整宽阔的人行道，居民经过这里去往市场和车站。',next:'同一条路在不同时段呈现不同的使用方式。观察记录区分工作日和周末，关注道路、建筑入口和公共座椅之间的关系。'}];
 const chapter=chapters[saved.chapter];
 return <article className="ds-reading"><header><span className="ds-context">城市手记 · 路线观察</span><h1>{chapter.title}</h1><div className="ds-reading-meta"><span>林禾 · 2026 年 11 月</span><SystemButton variant="quiet" aria-label="收藏文章" aria-pressed={saved.favorite} alternateLabel="已收藏" onAction={()=>setSaved(current=>({...current,favorite:!current.favorite}))} success={saved.favorite?'已取消':'已收藏'}><Star weight={saved.favorite?'fill':'regular'}/>{saved.favorite?'已收藏':'收藏'}</SystemButton></div></header><div className="ds-reading-art" aria-label="河岸与街区插图"><i/><i/><i/></div><p>{chapter.text}</p><h2>路线记录</h2><p>{chapter.next}</p><Surface scope="navigation"><nav className="ds-chapter-nav">{chapters.map((item,index)=><button type="button" key={item.title} aria-current={saved.chapter===index?'page':undefined} onClick={()=>setSaved(current=>({...current,chapter:index}))}>{item.title}<ArrowUpRight/></button>)}</nav></Surface></article>;
}
