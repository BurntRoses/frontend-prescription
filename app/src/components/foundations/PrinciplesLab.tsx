import {Disclosure} from '../studio/Disclosure';
import {IconButton} from '../studio/ControlPrimitives';
import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {Check,ArrowRight,DownloadSimple,SpinnerGap,BookmarkSimple,SlidersHorizontal,CaretDown,ArrowsOutSimple,ArrowsInSimple} from '@phosphor-icons/react';
import type {RecipeV2} from '../../data/catalog';
import {designPrinciples,designPrincipleState,setDesignPrinciple} from '../../data/design-principles';
import {useFoundationNavigation} from './FoundationWorkspace';
import type {FoundationTopic} from '../../data/foundations';
import '../../styles/design-principles.css';
import designContract from '../../data/design-contract.json';

function ExportExample({good}:{good:boolean}){
 const [state,setState]=useState('idle'),timer=useRef(0);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const download=async()=>{
  if(state==='busy')return;setState('busy');
  await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
  const url=URL.createObjectURL(new Blob(['\ufeff订单,状态,金额\nFP-1101,已结算,680\nFP-1102,已结算,1280\n'],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='结算样本.csv';link.click();setState('done');
  timer.current=window.setTimeout(()=>{URL.revokeObjectURL(url);setState('idle');},1600);
 };
 return <button type="button" disabled={good&&state==='busy'} onClick={download} aria-live="polite">{good&&state==='busy'?<SpinnerGap className="spin" size={16}/>:good&&state==='done'?<Check size={16}/>:<DownloadSimple size={16}/>}{good&&state==='done'?'已导出':good&&state==='busy'?'正在导出':'导出报表'}</button>;
}
function Sample({id,good}:{id:string;good:boolean}){
 const [active,setActive]=useState(false),[completed,setCompleted]=useState('');
 const action=(label:string,secondary=false)=><button type="button" className={secondary?'principle-secondary':''} onClick={()=>setCompleted(label)}>{completed===label?(label==='发布文章'?'已发布':label==='存为草稿'?'草稿已保存':'已保存'):label}</button>;
 let content;
 if(id==='hierarchy')content=<><h4>界面排版手册</h4><p>标题、正文和操作共用一套文字层级。</p><div className="sample-meta">设计研究室 · 18 页</div><div className="sample-hierarchy-list"><strong>内容目录</strong><span>网格与对齐</span><span>字体与层级</span></div></>;
 else if(id==='proximity')content=<><h4>配送信息</h4><div className="sample-field-group"><label>收件人<span>林夕</span></label><label>联系电话<span>138 0000 0000</span></label></div><div className="sample-field-group"><label>收货地址<span>上海市静安区</span></label></div><div className="principle-sample-actions">{action('保存地址')}</div></>;
 else if(id==='boundaries')content=<div className="sample-boundary-shell"><h4>项目设置</h4><div className="sample-boundary-group"><label>项目名称</label><div className="sample-own-input">网站改版<Check size={16}/></div></div><div className="principle-sample-actions">{action('保存修改')}</div></div>;
 else if(id==='primary-action')content=<><h4>发布文章</h4><p>《中文界面的阅读节奏》</p><div className="sample-document-lines"><i/><i/><i/></div><div className="principle-sample-actions">{action('发布文章')}{action('存为草稿',true)}</div></>;
 else if(id==='reading')content=<><h4>组间留白</h4><p className="sample-reading">阅读顺序由内容关系决定。标题与正文靠近，章节之间留出更大的间距。用户可以先浏览目录，再进入具体内容。页边距、行长和行距共同决定阅读节奏。</p></>;
 else if(id==='materials')content=<><div className="sample-landscape"><span>海岸观察</span><strong>落日时分</strong></div><div className="sample-glass-content"><strong>今日路线</strong><p>沿海步道 · 4.2 公里</p></div><div className="sample-glass-nav"><span>路线</span><span>地点</span><span>收藏</span></div></>;
 else if(id==='copy')content=<><div className="sample-copy-badge" hidden={good}>全新智能财务体验</div><h4>{good?'导出结算报表':'开启财务新境界'}</h4><p>{good?'导出 11 月已结算订单，文件格式为 CSV。':'释放无限潜能，体验高效便捷的全新财务管理。'}</p><div className="sample-document-lines"><i/><i/></div><button type="button" onClick={()=>setActive(value=>!value)}>{active?'已选择':good?'导出 CSV':'立即开启'}</button></>;
 else if(id==='feedback')content=<><h4>结算报表</h4><div className="sample-report-rows"><span>FP-1101<b>¥ 680</b></span><span>FP-1102<b>¥ 1,280</b></span></div><ExportExample good={good}/></>;
 else if(id==='touch')content=<><h4>文章操作</h4><p>中文界面的阅读节奏</p><div className="sample-touch-tools"><button type="button" aria-label={active?'取消收藏':'收藏文章'} aria-pressed={active} onClick={()=>setActive(value=>!value)}><BookmarkSimple size={19} weight={active?'fill':'regular'}/></button><button type="button" aria-label="阅读设置" onClick={()=>setActive(value=>!value)}><SlidersHorizontal size={19}/></button><button type="button" aria-label="下一篇" onClick={()=>setActive(value=>!value)}><ArrowRight size={19}/></button></div><span className="sample-hit-label">{good?'44 × 44 点击区':'22 × 22 点击区'}</span></>;
 else content=<><h4>常见问题</h4><button type="button" className="sample-accordion-trigger" aria-expanded={active} onClick={()=>setActive(value=>!value)}>支持哪些格式？<CaretDown size={17}/></button><div className="sample-accordion-content" data-open={active}><div>支持导出 JSON、React 项目和 HTML 页面。</div></div></>;
 return <div className="principle-sample" data-example={id} data-good={good}>{content}</div>;
}
const topics:Record<string,FoundationTopic>={hierarchy:'type',proximity:'spacing',boundaries:'boundary','primary-action':'controls',reading:'type',materials:'boundary',copy:'type',feedback:'feedback',touch:'controls',motion:'access'};
export function PrinciplesLab({recipe,setRecipe}:{recipe:RecipeV2;setRecipe:Dispatch<SetStateAction<RecipeV2>>}){
 const {selectTopic}=useFoundationNavigation();
 const [expanded,setExpanded]=useState('');
 return <div className="principles-lab"><ol className="mandatory-rules" aria-label="强制设计原则">{designContract.filter(rule=>rule.group==='quality').map((rule,index)=><li key={rule.id}><span aria-hidden="true">{String(index+1).padStart(2,'0')}</span><div><h3>{rule.title}</h3><p>{rule.rule}</p></div></li>)}</ol><section className="ai-writing-rules" aria-labelledby="ai-writing-title"><h2 id="ai-writing-title">去 AI 味</h2>{designContract.filter(rule=>rule.group!=='quality').map(rule=><div className="ai-writing-rule" key={rule.id}><h3>{rule.title}</h3><p>{rule.rule}</p></div>)}</section><Disclosure className="parameter-recommendations" title="效果对比"><div className="principle-grid">{designPrinciples.map(rule=>{
  const state=designPrincipleState(recipe,rule.id),enabled=state!=='off';
  return <article className="principle-card" key={rule.id} data-principle={rule.id} data-expanded={expanded===rule.id}>
   <header><h3>{rule.title}</h3><div className="principle-card-actions"><IconButton className="principle-expand" label={(expanded===rule.id?'收起：':'展开：')+rule.title} aria-expanded={expanded===rule.id} onClick={()=>setExpanded(expanded===rule.id?'':rule.id)}>{expanded===rule.id?<ArrowsInSimple size={17}/>:<ArrowsOutSimple size={17}/>}</IconButton><button type="button" className="principle-apply" data-state={state} aria-label={(enabled?'恢复参数：':'采用参数：')+rule.title} aria-pressed={enabled} onClick={()=>{setRecipe(current=>setDesignPrinciple(current,rule.id,!enabled));selectTopic(topics[rule.id]);}}>{enabled&&<Check size={16}/>}<span>{enabled?'恢复参数':'采用参数'}</span></button></div></header>
   <div className="principle-comparison"><section aria-label={rule.title+'调整前'}><span className="principle-example-label">调整前</span><Sample id={rule.id} good={false}/></section><section aria-label={rule.title+'应用后'}><span className="principle-example-label">应用后</span><Sample id={rule.id} good/></section></div>
   <Disclosure className="principle-rule" title="问题与规则"><p>{rule.problem}</p><p>{rule.rule}</p></Disclosure>
  </article>;
 })}</div></Disclosure></div>;
}
