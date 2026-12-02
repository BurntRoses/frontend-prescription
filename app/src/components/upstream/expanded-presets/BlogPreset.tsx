// Official Material UI Blog template, localized and made interactive.
import {lazy,Suspense,useRef,useState} from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MaterialFrame from '../material-presets/MaterialFrame';
import {usePreset,usePresetState} from '../../presets/PresetPrimitives';
import SiteHeader from './SiteHeader';
import {BackIcon,BookmarkIcon,CheckIcon,SearchIcon} from './icons';
import ArticleCards,{Author} from './blog/ArticleCards';
import Latest from './blog/Latest';
import {articles} from './blog/data';
import assets from './assets.json';
const EditorialTools=lazy(()=>import('./blog/EditorialTools'));
const ArticleBody=lazy(()=>import('./blog/EditorialTools').then(module=>({default:module.ArticleBody})));
const PaperSurface=lazy(()=>import('./blog/PaperSurface'));
const escape=(text:string)=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function Journal(){
 const {recipe}=usePreset(),combined=recipe.compositionId==='editorial-toolkit';
 const [edits,setEdits]=usePresetState('editorial-articles-v2',{} as Record<string,{title:string;description:string;html:string}>);
 const [editing,setEditing]=useState(false),[saved,setSaved]=useState(false);
 const effectiveArticles=articles.map(article=>({...article,...edits[article.id]}));
 const [draft,setDraft]=usePresetState('material-editorial-v1',{category:'全部',query:'',saved:[] as string[],read:[] as string[],page:1});
 const [view,setView]=useState<'all'|'saved'>('all'),[reading,setReading]=useState<string|null>(null);
 const root=useRef<HTMLDivElement>(null),scroll=useRef(0);
 const filtered=effectiveArticles.filter(article=>(view!=='saved'||draft.saved.includes(article.id))&&(draft.category==='全部'||article.tag===draft.category)&&[article.title,article.description,article.tag,...article.authors].join(' ').includes(draft.query.trim()));
 const article=effectiveArticles.find(item=>item.id===reading);
 const toggleSave=(id:string)=>setDraft(d=>({...d,saved:d.saved.includes(id)?d.saved.filter(item=>item!==id):[...d.saved,id]}));
 const read=(id:string)=>{scroll.current=root.current?.ownerDocument.defaultView?.scrollY??0;setReading(id);setEditing(false);setSaved(false);root.current?.ownerDocument.defaultView?.scrollTo({top:0});};
 const back=()=>{setReading(null);setEditing(false);requestAnimationFrame(()=>root.current?.ownerDocument.defaultView?.scrollTo({top:scroll.current}));};
 const changeView=(value:'all'|'saved')=>{setReading(null);setView(value);setDraft(d=>({...d,page:1}));root.current?.ownerDocument.defaultView?.scrollTo({top:0});};
 return <Box ref={root} data-composition={combined?'editorial':undefined} sx={{position:'relative',isolation:'isolate',background:combined?'transparent':undefined}}>{combined&&<Suspense fallback={null}><PaperSurface/></Suspense>}<SiteHeader brand="间隔" actions={[{id:'all',label:'文章',selected:view==='all',onClick:()=>changeView('all')},{id:'saved',label:'阅读清单'+(draft.saved.length?' '+draft.saved.length:''),selected:view==='saved',onClick:()=>changeView('saved')}]} cta={reading?{id:'back',label:'返回目录',onClick:back}:undefined}/><Container maxWidth="lg" component="main" sx={{display:'flex',flexDirection:'column',my:{xs:6,sm:10},gap:{xs:5,md:8}}}>{article?<Box component="article" sx={{maxWidth:800,mx:'auto',width:'100%'}}><Button startIcon={<BackIcon/>} onClick={back} sx={{mb:4}}>返回目录</Button><Typography sx={{fontSize:15,color:'text.secondary',mb:2}}>{article.tag}</Typography><Typography component="h1" sx={{fontSize:{xs:34,sm:48},fontWeight:600,lineHeight:1.3,mb:3}}>{article.title}</Typography><Typography sx={{fontSize:20,lineHeight:1.7,color:'text.secondary',mb:4}}>{article.description}</Typography><Author article={article}/><Stack direction="row" spacing={1} sx={{my:4,flexWrap:'wrap',rowGap:1}}><Button data-action-role="primary" variant={draft.saved.includes(article.id)?'contained':'outlined'} startIcon={<BookmarkIcon/>} onClick={()=>toggleSave(article.id)}>{draft.saved.includes(article.id)?'已收藏':'加入阅读清单'}</Button><Button data-action-role="secondary" startIcon={<CheckIcon/>} onClick={()=>setDraft(d=>({...d,read:d.read.includes(article.id)?d.read.filter(id=>id!==article.id):[...d.read,article.id]}))}>{draft.read.includes(article.id)?'已读完':'标为已读'}</Button>{combined&&<Button onClick={()=>{setEditing(value=>!value);setSaved(false);}}>{editing?'返回阅读':saved?'已保存':'编辑文章'}</Button>}</Stack>{editing?<Suspense fallback={null}><EditorialTools key={article.id} value={{title:article.title,description:article.description,html:edits[article.id]?.html??article.body.map(paragraph=>'<p>'+escape(paragraph)+'</p>').join('')}} onCancel={()=>setEditing(false)} onSave={value=>{setEdits(current=>({...current,[article.id]:value}));setEditing(false);setSaved(true);}}/></Suspense>:<>{article.photo&&<Box component="img" src={assets[article.photo]} alt="文章题图" sx={{display:'block',width:'100%',borderRadius:2,mb:4}}/>}{edits[article.id]?.html?<Suspense fallback={null}><ArticleBody html={edits[article.id].html}/></Suspense>:<Box sx={{display:'grid',gap:3}}>{article.body.map(paragraph=><Typography key={paragraph} component="p" sx={{fontSize:18,lineHeight:2,m:0}}>{paragraph}</Typography>)}</Box>}</>}<Divider sx={{my:5}}/><Button onClick={()=>{const next=effectiveArticles[(effectiveArticles.findIndex(item=>item.id===article.id)+1)%effectiveArticles.length];setReading(next.id);root.current?.ownerDocument.defaultView?.scrollTo({top:0});}}>继续阅读：{effectiveArticles[(effectiveArticles.findIndex(item=>item.id===article.id)+1)%effectiveArticles.length].title}</Button></Box>:<><Box><Typography variant="h1" sx={{fontSize:{xs:42,sm:56},fontWeight:600,mb:2}}>{view==='saved'?'阅读清单':'设计与实践'}</Typography><Typography sx={{fontSize:18,color:'text.secondary'}}>{view==='saved'?'留待重读的文章。':'关于设计、产品与工程的记录。'}</Typography></Box><Box sx={{display:'flex',flexDirection:{xs:'column-reverse',md:'row'},justifyContent:'space-between',gap:3,alignItems:{xs:'stretch',md:'center'}}}><Box sx={{display:'flex',gap:1.5,overflow:'auto',pb:.5}}>{['全部','设计','产品','工程','团队'].map(category=><Chip key={category} size="medium" label={category} onClick={()=>setDraft(d=>({...d,category,page:1}))} aria-pressed={draft.category===category} sx={{fontSize:15,flexShrink:0,...(draft.category!==category?{backgroundColor:'transparent',borderColor:'transparent'}:{})}}/>)}</Box><OutlinedInput size="small" placeholder="搜索文章" value={draft.query} onChange={event=>setDraft(d=>({...d,query:event.target.value,page:1}))} startAdornment={<InputAdornment position="start"><SearchIcon fontSize="small"/></InputAdornment>} slotProps={{input:{'aria-label':'搜索文章'}}} sx={{width:{xs:'100%',md:270},fontSize:16}}/></Box>{filtered.length?<><ArticleCards items={filtered.slice(0,6)} saved={draft.saved} onSave={toggleSave} onRead={read}/>{filtered.length>6&&<Latest items={filtered.slice(6)} page={draft.page} onPage={page=>setDraft(d=>({...d,page}))} saved={draft.saved} onSave={toggleSave} onRead={read}/>}</>:<Alert severity="info" action={<Button color="inherit" onClick={()=>{setDraft(d=>({...d,query:'',category:'全部',page:1}));if(view==='saved')changeView('all');}}>{view==='saved'?'浏览文章':'清空筛选'}</Button>}>{view==='saved'?'阅读清单暂无文章':'没有匹配的文章'}</Alert>}</>}</Container><Container maxWidth="lg" component="footer" sx={{pb:5}}><Divider sx={{mb:3}}/><Stack direction="row" sx={{justifyContent:"space-between",alignItems:"center"}}><Typography sx={{fontWeight:600,fontSize:18}}>间隔</Typography><Button onClick={()=>root.current?.ownerDocument.defaultView?.scrollTo({top:0,behavior:root.current?.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>回到顶部</Button></Stack></Container></Box>;
}
export default function BlogPreset(){return <MaterialFrame><Journal/></MaterialFrame>;}
