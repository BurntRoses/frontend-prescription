// Official MUI Marketing Page pricing composition and contrasting middle tier.
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import {CheckCircleIcon,CheckIcon} from '../icons';
export const tiers=[{id:'personal',title:'个人',price:0,description:['3 个项目','个人任务清单','草稿保存','项目数据导出']},{id:'team',title:'团队',price:29,description:['不限项目数量','团队任务看板','角色与负责人','阶段进度汇总','工作记录','项目数据导出']},{id:'business',title:'组织',price:69,description:['跨团队项目','组织角色管理','项目模板','数据汇总与导出']}];
export default function Pricing({plan,billing,onPlan,onBilling}:{plan:string;billing:string;onPlan:(plan:string)=>void;onBilling:(billing:string)=>void}){
 return <Container id="pricing" sx={{py:{xs:8,sm:14},display:'flex',flexDirection:'column',alignItems:'center',gap:5,scrollMarginTop:100}}><Box sx={{textAlign:'center'}}><Typography component="h2" variant="h4" sx={{mb:3}}>订阅方案</Typography><ToggleButtonGroup exclusive value={billing} onChange={(_event,value)=>{if(value)onBilling(value);}} aria-label="计费周期"><ToggleButton value="monthly" sx={{fontSize:15}}>按月</ToggleButton><ToggleButton value="yearly" sx={{fontSize:15}}>按年 · 节省 20%</ToggleButton></ToggleButtonGroup></Box><Grid container spacing={3} sx={{alignItems:'stretch',width:'100%'}}>{tiers.map(tier=>{const featured=tier.id==='team',selected=tier.id===plan;return <Grid size={{xs:12,sm:tier.id==='business'?12:6,md:4}} key={tier.id}><Card sx={[{p:2,display:'flex',flexDirection:'column',height:'100%',gap:3},featured&&{border:0,background:'radial-gradient(circle at 50% 0%,hsl(220,20%,35%),hsl(220,30%,6%))',color:'grey.50'}]}><CardContent sx={{flexGrow:1}}><Box sx={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:2,mb:2}}><Typography component="h3" variant="h6">{tier.title}</Typography>{featured&&<Chip size="medium" label="团队协作" sx={{fontSize:14}}/>}</Box><Box sx={{display:'flex',alignItems:'baseline',gap:1}}><Typography sx={{fontSize:48,fontWeight:600}}>¥{billing==='yearly'?Math.round(tier.price*.8):tier.price}</Typography><Typography sx={{fontSize:15,color:featured?'grey.300':'text.secondary'}}>每人 / 月</Typography></Box><Divider sx={{my:3,borderColor:featured?'grey.700':'divider'}}/>{tier.description.map(line=><Box key={line} sx={{py:1,display:'flex',alignItems:'center',gap:1.5}}><CheckCircleIcon sx={{width:20,color:featured?'primary.light':'primary.main'}}/><Typography sx={{fontSize:16}}>{line}</Typography></Box>)}</CardContent><CardActions><Button variant={featured?'contained':'outlined'} color={featured?'secondary':'primary'} fullWidth onClick={()=>onPlan(tier.id)} startIcon={selected?<CheckIcon/>:undefined} aria-pressed={selected} sx={{fontSize:16}}>{selected?'已选'+tier.title:'选择'+tier.title}</Button></CardActions></Card></Grid>;})}</Grid></Container>;
}
