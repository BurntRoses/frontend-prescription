// Preserves the official MainContent editorial grid, card surfaces and author row.
import type {ComponentType,ReactNode} from 'react';
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import IconButton from '@mui/material/IconButton';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import {styled} from '@mui/material/styles';
import {BookmarkIcon} from '../icons';
import assets from '../assets.json';
import type {Article} from './data';
const StyledCard=styled(Card)(({theme})=>({display:'flex',flexDirection:'column',padding:0,height:'100%',backgroundColor:(theme.vars||theme).palette.background.paper,'&:hover':{backgroundColor:'transparent'}}));
const StyledCardContent=styled(CardContent)({display:'flex',flexDirection:'column',gap:4,padding:20,flexGrow:1,'&:last-child':{paddingBottom:20}});
export const Excerpt=styled(Typography)({display:'-webkit-box',WebkitBoxOrient:'vertical',WebkitLineClamp:2,overflow:'hidden',textOverflow:'ellipsis'});
const AuthorGroup=AvatarGroup as ComponentType<{max:number;children:ReactNode}>;
export function Author({article}:{article:Article}){return <Box sx={{display:'flex',gap:2,alignItems:'center',justifyContent:'space-between',minWidth:0,flexWrap:'wrap',rowGap:1}}><Box sx={{display:'flex',gap:1,alignItems:'center',minWidth:0}}><AuthorGroup max={3}>{article.authors.map(name=><Avatar key={name} sx={{width:26,height:26,fontSize:14}}>{name.slice(0,1)}</Avatar>)}</AuthorGroup><Typography sx={{fontSize:14}}>{article.authors.join('、')}</Typography></Box><Typography sx={{fontSize:14,color:'text.secondary',whiteSpace:'nowrap'}}>{article.date}</Typography></Box>;}
export function ArticleCard({article,saved,onSave,onRead,compact=false}:{article:Article;saved:boolean;onSave:()=>void;onRead:()=>void;compact?:boolean}){return <StyledCard variant="outlined"><CardActionArea onClick={onRead} aria-label={'阅读'+article.title} sx={{display:'flex',flexDirection:'column',alignItems:'stretch',flexGrow:1}}>{article.photo&&<CardMedia component="img" alt={{worktable:'协作工作桌',mosaic:'马赛克墙面的秩序',equations:'几何与公式图谱',objects:'陶瓷宇航员摆件'}[article.photo]} image={assets[article.photo]} sx={{aspectRatio:'16 / 9',objectFit:'cover',maxHeight:compact?230:undefined}}/>}<StyledCardContent><Typography sx={{fontSize:14,color:'text.secondary'}}>{article.tag}</Typography><Typography variant="h6" component="h2" sx={{fontSize:{xs:20,md:compact?21:25},lineHeight:1.5}}>{article.title}</Typography><Excerpt sx={{fontSize:16,color:'text.secondary',lineHeight:1.7}}>{article.description}</Excerpt></StyledCardContent></CardActionArea><Box sx={{px:2.5,pb:2,display:'flex',gap:1,alignItems:'center'}}><Box sx={{flex:1,minWidth:0}}><Author article={article}/></Box><IconButton aria-label={(saved?'取消收藏':'收藏')+article.title} aria-pressed={saved} color={saved?'primary':'default'} onClick={onSave}><BookmarkIcon sx={{fill:saved?'currentColor':'none'}} fontSize="small"/></IconButton></Box></StyledCard>;}
export default function ArticleCards({items,saved,onSave,onRead}:{items:Article[];saved:string[];onSave:(id:string)=>void;onRead:(id:string)=>void}){
 const card=(article:Article,compact=false)=><ArticleCard article={article} compact={compact} saved={saved.includes(article.id)} onSave={()=>onSave(article.id)} onRead={()=>onRead(article.id)}/>;
 return <Grid container spacing={2} columns={12}>{items.slice(0,2).map(article=><Grid key={article.id} size={{xs:12,md:6}}>{card(article)}</Grid>)}{items[2]&&<Grid size={{xs:12,md:4}}>{card(items[2],true)}</Grid>}{items[3]&&<Grid size={{xs:12,md:4}}><Box sx={{display:'flex',flexDirection:'column',gap:2,height:'100%'}}>{items.slice(3,5).map(article=><Box key={article.id} sx={{flex:1}}>{card({...article,photo:undefined},true)}</Box>)}</Box></Grid>}{items[5]&&<Grid size={{xs:12,md:4}}>{card(items[5],true)}</Grid>}</Grid>;
}
