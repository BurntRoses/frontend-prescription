// Adapted from official Blog/Latest: two-column text index and underline reveal.
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Pagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';
import {styled} from '@mui/material/styles';
import {ArrowIcon,BookmarkIcon} from '../icons';
import {Author,Excerpt} from './ArticleCards';
import type {Article} from './data';
const TitleButton=styled(ButtonBase)(({theme})=>({position:'relative',justifyContent:'space-between',gap:12,textAlign:'left',fontSize:21,fontWeight:600,lineHeight:1.5,'& .article-arrow':{opacity:0,transition:'opacity 180ms ease'},'&:hover .article-arrow, &:focus-visible .article-arrow':{opacity:.7},'&:after':{content:'""',position:'absolute',width:0,height:1,bottom:0,left:0,backgroundColor:theme.palette.text.primary,opacity:.3,transition:'width 220ms ease'},'&:hover:after':{width:'100%'},'@media (prefers-reduced-motion: reduce)':{'&:after, & .article-arrow':{transition:'none'}}}));
export default function Latest({items,page,onPage,saved,onSave,onRead}:{items:Article[];page:number;onPage:(page:number)=>void;saved:string[];onSave:(id:string)=>void;onRead:(id:string)=>void}){
 const count=Math.max(1,Math.ceil(items.length/6)),current=Math.min(page,count);
 return <Box component="section" id="journal-latest"><Typography variant="h4" component="h2" sx={{mb:4}}>文章索引</Typography><Grid container spacing={{xs:4,md:6}} columns={12}>{items.slice((current-1)*6,current*6).map(article=><Grid key={article.id} size={{xs:12,sm:6}}><Box sx={{display:'flex',flexDirection:'column',gap:1.5,height:'100%'}}><Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}><Typography sx={{fontSize:14,color:'text.secondary'}}>{article.tag}</Typography><IconButton size="small" aria-label={(saved.includes(article.id)?'取消收藏':'收藏')+article.title} aria-pressed={saved.includes(article.id)} color={saved.includes(article.id)?'primary':'default'} onClick={()=>onSave(article.id)}><BookmarkIcon fontSize="small" sx={{fill:saved.includes(article.id)?'currentColor':'none'}}/></IconButton></Box><TitleButton onClick={()=>onRead(article.id)}>{article.title}<ArrowIcon className="article-arrow" fontSize="small"/></TitleButton><Excerpt sx={{fontSize:16,color:'text.secondary',lineHeight:1.7,mb:1,flexGrow:1}}>{article.description}</Excerpt><Author article={article}/></Box></Grid>)}</Grid>{count>1&&<Pagination sx={{mt:6}} count={count} page={current} onChange={(_event,value)=>onPage(value)} getItemAriaLabel={(type,page)=>type==='page'?'第 '+page+' 页':type==='next'?'下一页':type==='previous'?'上一页':type==='first'?'第一页':'最后一页'}/>}</Box>;
}
