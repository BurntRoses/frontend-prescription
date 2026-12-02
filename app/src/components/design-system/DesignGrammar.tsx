import {useState,useContext,useEffect,useRef,type MouseEvent,type ReactNode} from 'react';
import {ArrowUpRight,BookmarkSimple,Check,Plus,SquaresFour,FolderSimple,FileText,Image,ArrowRight} from '@phosphor-icons/react';
import {SystemContext,Surface} from './SystemEffects';
import {SystemButton,SystemCheckbox,SystemDialog,SystemSelect,SystemSwitch} from './SystemPrimitives';
import {SystemPages} from './SystemPages';
import {DirectionArt} from './DirectionArt';
import {ImmersiveGallery} from './ImmersiveGallery';
import {OrganizationLayout} from './OrganizationLayout';
import {RiverArtwork} from './Artboard';

const initialEntries = [
 {id:'autumn',title:'秋季专题',type:'专题',count:'8 / 12',archived:false,Icon:FolderSimple},
 {id:'images',title:'图像选集',type:'影像',count:'16',archived:false,Icon:Image},
 {id:'interviews',title:'访谈记录',type:'文稿',count:'4',archived:true,Icon:FileText},
];
type EntryDraft = {id?:string;title:string;type:string};
const remainingTasks=['校对采访稿','选定封面图','整理拍摄清单','确认发布时间'];

/** The same four working previews are used in the workbench and exported scene. */
export function DesignGrammar({children}:{children?:ReactNode}){
 const {spec,announce}=useContext(SystemContext)!;
 const direction=spec.intent.emphasis;
 const dialogTrigger=useRef<HTMLButtonElement|null>(null);
 const [finish,setFinish]=useState('石墨'),[saved,setSaved]=useState(false);
 const functional=direction==='functional';
 const [selected,setSelected]=useState(true),[enabled,setEnabled]=useState(false),[open,setOpen]=useState(false);
 const [chapter,setChapter]=useState('秋季专题'),[category,setCategory]=useState('专题'),[name,setName]=useState('秋季专题');
 const [entries,setEntries]=useState(initialEntries),[draft,setDraft]=useState<EntryDraft|null>(null);
 const [page,setPage]=useState('overview'),[bag,setBag]=useState<Record<string,number>>({});
 const [finished,setFinished]=useState<string[]>([]),[published,setPublished]=useState(false);
 const progress=8+finished.length;
 const featured=entries[0];
 useEffect(()=>{setPage('overview');setOpen(false);},[direction]);
 const openDetail=(title:string, trigger:HTMLButtonElement)=>{dialogTrigger.current=trigger;setDraft(null);setChapter(title);setOpen(true);};
 function editEntry(title:string, entry:EntryDraft, trigger:HTMLButtonElement){
  dialogTrigger.current=trigger;
  setChapter(title);setDraft(entry);setOpen(true);
 }
 function saveEntry(){
  if(!draft?.title.trim())return;
  const title=draft.title.trim(), type=draft.type;
  const Icon=type==='文稿'?FileText:type==='影像'?Image:FolderSimple;
  const entry={id:draft.id??crypto.randomUUID(),title,type,Icon,count:'0',archived:false};
  setEntries(current=>draft.id?current.map(item=>item.id===draft.id?{...item,title,type,Icon}:item):[...current,entry]);
  if(draft.id===featured.id){setName(title);setCategory(type);}
  setOpen(false);setPage('content');
 }
 const newProject=(event:MouseEvent<HTMLButtonElement>)=>editEntry('新建项目',{title:'',type:'专题'},event.currentTarget);
 const newRecord=(event:MouseEvent<HTMLButtonElement>)=>editEntry('新建记录',{title:'',type:'文稿'},event.currentTarget);
 if(direction==='immersive')return <ImmersiveGallery/>;
 const directionPages=direction==='editorial'?[
  {id:'overview',label:'正文',content:<article className="ds-direction-editorial"><header><span className="ds-context">城市观察 / 第十二期</span><h1>沿河的日常</h1><p>林禾 · 2026 年 11 月</p></header><OrganizationLayout visual={<RiverArtwork/>} main={<div className="ds-editorial-body"><h2>街区之间</h2><p>清晨六点，旧码头旁的市场开始营业。桥下的步道连接两侧街区，居民沿着河岸去往车站、学校和商店。</p><p>三座桥形成了三条不同的步行路线。照片、访谈与地图按路段整理，记录街道在一天中的变化。</p><SystemButton variant="quiet" aria-label="收藏文章" aria-pressed={saved} alternateLabel="收藏文章" onAction={()=>setSaved(value=>!value)} success={saved?'已取消':'已收藏'}><BookmarkSimple aria-hidden="true" weight={saved?'fill':'regular'}/>{saved?'已收藏':'收藏文章'}</SystemButton></div>} aside={<Surface className="ds-organization-notes"><section><h2>路线记录</h2><dl className="ds-summary"><div><dt>距离</dt><dd>3.6 公里</dd></div><div><dt>照片</dt><dd>28 张</dd></div><div><dt>访谈</dt><dd>6 次</dd></div></dl><SystemButton variant="secondary" onClick={event=>openDetail('路线记录',event.currentTarget)}>查看路线<ArrowUpRight/></SystemButton></section></Surface>}/></article>},
  {id:'content',label:'目录',content:<div className="ds-direction-index"><h1>路线记录</h1>{['旧码头与早市','桥下的步行道','街角的书店'].map((title,index)=><button type="button" key={title} onClick={event=>openDetail(title,event.currentTarget)}><span>0{index+1}</span><strong>{title}</strong><ArrowRight/></button>)}</div>},
  {id:'settings',label:'资料',content:<div className="ds-direction-details"><h1>观察档案</h1><dl className="ds-summary"><div><dt>路线</dt><dd>沿河 3.6 公里</dd></div><div><dt>记录</dt><dd>28 张照片 / 6 次访谈</dd></div></dl><SystemButton onClick={event=>openDetail('路线记录',event.currentTarget)}>查看路线<ArrowUpRight/></SystemButton></div>},
 ]:[
  {id:'overview',label:'概览',content:<div className="ds-direction-showcase"><OrganizationLayout visualKind="object" visual={<DirectionArt finish={finish}/>} main={<div className="ds-showcase-copy"><span className="ds-context">序 · 音频产品</span><h1>便携音响</h1><p>全向声场，续航 18 小时。</p><SystemButton onAction={()=>setPage('settings')} success="已打开">选购<ArrowUpRight/></SystemButton></div>} aside={<div className="ds-showcase-facts"><span><strong>360°</strong>全向声场</span><span><strong>18 h</strong>持续播放</span><span><strong>680 g</strong>随身重量</span></div>}/></div>},
  {id:'content',label:'细节',content:<div className="ds-direction-details"><h1>规格与连接</h1><DirectionArt finish={finish}/><dl className="ds-summary"><div><dt>单元</dt><dd>双全频 / 被动振膜</dd></div><div><dt>连接</dt><dd>蓝牙 / USB-C</dd></div></dl></div>},
  {id:'settings',label:'选购',content:<div className="ds-direction-details"><h1>选择外观</h1><SystemSelect label="音响外观" value={finish} options={['石墨','月白','沙岩']} onChange={setFinish}/><strong className="ds-product-price">¥ 1,299</strong><SystemButton onClick={event=>{setBag(current=>({...current,[finish]:(current[finish]??0)+1}));openDetail('购物袋',event.currentTarget);}}>加入购物袋</SystemButton></div>},
 ];
 return <div className="ds-grammar"><SystemPages label="预览" paginate={false} resetKey={direction} selection={{value:page,onChange:setPage}} brand={<><SquaresFour/>{direction==='editorial'?'沿岸':functional?'编辑部':'序'}</>} pages={functional?[
  {id:'overview',label:'概览',content:<div className="ds-grammar-overview">
   <header className="ds-grammar-heading"><div><h1>专题编辑</h1><p>{published?'本期已发布':progress===12?'待办已完成，可以发布':`本期待办还剩 ${12-progress} 项`}</p></div><SystemButton onClick={newProject}><Plus/>新建项目</SystemButton></header>
   <OrganizationLayout className="ds-grammar-layout" visual={<Surface className="ds-grammar-agenda"><section><h2>待办事项</h2><div className="ds-agenda-list">{remainingTasks.map(task=><SystemCheckbox key={task} label={task} checked={finished.includes(task)} onChange={checked=>{setPublished(false);setFinished(current=>checked?[...current,task]:current.filter(value=>value!==task));if(enabled)announce?.((checked?'已完成 · ':'已恢复 · ')+task);}}/>)}</div></section></Surface>} main={<Surface className="ds-grammar-feature"><section><span className="ds-status">{published?'已发布':'进行中'}</span><h2>{featured.title}</h2><p>整理图像、文稿与采访记录。</p><div className="ds-grammar-progress"><strong>{String(progress).padStart(2,'0')}<span> / 12</span></strong><div className="ds-progress-track"><i style={{width:progress/12*100+'%'}}/></div></div><SystemButton variant="secondary" onClick={event=>editEntry('编辑项目',featured,event.currentTarget)}>继续编辑<ArrowUpRight/></SystemButton></section></Surface>} aside={<Surface className="ds-grammar-controls"><section><h2>专题操作</h2><div className="ds-action-row"><SystemButton onClick={newRecord}><Plus/>新建记录</SystemButton><SystemButton variant="secondary" onAction={()=>navigator.clipboard.writeText(featured.title)} success="已复制">复制标题</SystemButton><SystemButton variant="quiet" disabled={progress<12||published} onAction={()=>setPublished(true)} success="已发布">发布</SystemButton></div><SystemCheckbox label="包含归档" checked={selected} onChange={setSelected}/><SystemSwitch label="更新提醒" checked={enabled} onChange={setEnabled}/></section></Surface>}/>
  </div>},
  {id:'content',label:'内容',content:<div className="ds-grammar-content"><header className="ds-grammar-heading"><div><h1>内容目录</h1></div><SystemButton variant="secondary" onClick={newRecord}><Plus/>新建</SystemButton></header><Surface className="ds-grammar-list"><section>{entries.filter(entry=>selected||!entry.archived).map(({id,title,type,count,archived,Icon})=><button type="button" key={id} onClick={event=>editEntry('编辑内容',{id,title,type},event.currentTarget)}><span className="ds-entry-icon"><Icon size={24}/></span><span><strong>{title}</strong><span>{type}{archived?' · 已归档':''}</span></span><span className="ds-entry-count">{id===featured.id?progress+' / 12':count}</span><ArrowRight size={18}/></button>)}</section></Surface></div>},
  {id:'settings',label:'设置',content:<div className="ds-grammar-settings"><header className="ds-grammar-heading"><h1>项目设置</h1></header><Surface className="ds-grammar-aside"><section><label className="ds-field">名称<input className="ds-input" aria-label="项目名称" value={name} onChange={event=>setName(event.target.value)}/></label><label className="ds-field">分类<SystemSelect label="项目分类" value={category} options={['专题','影像','文稿']} onChange={setCategory}/></label><SystemSwitch label="更新提醒" checked={enabled} onChange={setEnabled}/><SystemButton disabled={!name.trim()} onAction={()=>{setEntries(current=>current.map(entry=>entry.id===featured.id?{...entry,title:name.trim(),type:category}:entry));}} success="已保存">保存设置<Check/></SystemButton></section></Surface></div>},
 ...(children?[{id:'interaction',label:'交互',content:<div className="ds-board-grid">{children}</div>}]:[]),
 ]:directionPages}/><SystemDialog open={open} trigger={dialogTrigger} title={chapter} onClose={()=>setOpen(false)}>{draft?<form className="ds-entry-form" onSubmit={event=>{event.preventDefault();saveEntry();}}>
  <label className="ds-field">名称<input className="ds-input" value={draft.title} required onChange={event=>setDraft({...draft,title:event.target.value})}/></label>
  <label className="ds-field">分类<SystemSelect label="内容分类" value={draft.type} options={['专题','影像','文稿']} onChange={type=>setDraft({...draft,type})}/></label>
  <SystemButton type="submit" disabled={!draft.title.trim()}>{draft.id?'保存':'创建'}<Check/></SystemButton>
 </form>:<><dl className="ds-summary">{(functional?[['分类',category],['状态','进行中']]:direction==='editorial'?[['路线',chapter==='路线记录'?'旧码头 → 桥下步道 → 街角书店':chapter],['主题','沿河的日常'],['里程','3.6 公里']]:[['商品','便携音响'],...Object.entries(bag).map(([color,count])=>[color,count+' 件']),['合计','¥ '+(Object.values(bag).reduce((sum,count)=>sum+count,0)*1299).toLocaleString('zh-CN')]]).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><SystemButton onAction={()=>setOpen(false)} success="已关闭">完成<Check/></SystemButton></>}</SystemDialog></div>;
}
