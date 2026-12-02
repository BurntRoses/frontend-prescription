// Adapted from official MUI Marketing Page/Hero, with its original dashboard media.
import {useState} from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {styled} from '@mui/material/styles';
import assets from '../assets.json';
const StyledBox=styled('div')(({theme})=>({alignSelf:'center',width:'100%',height:360,marginTop:theme.spacing(6),borderRadius:theme.shape.borderRadius,border:'1px solid',borderColor:(theme.vars||theme).palette.divider,backgroundImage:`url(${assets.heroLight})`,backgroundSize:'cover',backgroundPosition:'top left',[theme.breakpoints.up('sm')]:{marginTop:theme.spacing(9),height:680},...theme.applyStyles('dark',{backgroundImage:`url(${assets.heroDark})`})}));
export default function Hero({name,onName,onCreate}:{name:string;onName:(name:string)=>void;onCreate:()=>void}){
 const [error,setError]=useState(false);
 const submit=()=>{if(!name.trim()){setError(true);return;}onCreate();};
 return <Box id="hero" sx={theme=>({width:'100%',backgroundRepeat:'no-repeat',backgroundImage:'radial-gradient(ellipse 80% 50% at 50% -20%, hsl(210,100%,90%), transparent)',...theme.applyStyles('dark',{backgroundImage:'radial-gradient(ellipse 80% 50% at 50% -20%, hsl(210,100%,16%), transparent)'})})}><Container sx={{display:'flex',flexDirection:'column',alignItems:'center',pt:{xs:8,sm:13},pb:{xs:8,sm:12}}}><Stack data-prescription-group spacing={3} sx={{alignItems:'center',width:{xs:'100%',sm:'85%'}}}><Typography component="h1" sx={{fontWeight:600,fontSize:{xs:40,sm:60},lineHeight:1.25,textAlign:'center'}}>项目与任务<Typography component="span" sx={{fontSize:'inherit',fontWeight:'inherit',color:'primary.main'}}>集中管理</Typography></Typography><Typography sx={{textAlign:'center',color:'text.secondary',fontSize:19,maxWidth:540,lineHeight:1.8}}>任务、负责人和截止日期集中在同一项目。</Typography><Stack component="form" direction={{xs:'column',sm:'row'}} spacing={1.5} sx={{pt:1,width:'100%',maxWidth:480}} onSubmit={event=>{event.preventDefault();submit();}}><TextField id="project-name-hero" placeholder="输入项目名称" value={name} onChange={event=>{onName(event.target.value);if(error)setError(!event.target.value.trim());}} error={error} helperText={error?'请填写项目名称':undefined} slotProps={{htmlInput:{'aria-label':'项目名称',maxLength:60}}} fullWidth size="small"/><Button data-action-role="primary" variant="contained" type="submit" sx={{whiteSpace:'nowrap',minWidth:132,fontSize:16}}>创建项目</Button></Stack></Stack><StyledBox role="img" aria-label="项目数据总览"/></Container></Box>;
}
