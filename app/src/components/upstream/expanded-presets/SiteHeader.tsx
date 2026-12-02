// Adapted from MUI Blog / Marketing Page AppAppBar; see vendor source.json.
import {useState} from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import {alpha,styled,useColorScheme} from '@mui/material/styles';
import {CloseIcon,MenuIcon,MoonIcon,SunIcon} from './icons';
const StyledToolbar=styled(Toolbar)(({theme})=>({display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,borderRadius:`calc(${theme.shape.borderRadius}px + 8px)`,backdropFilter:'blur(24px)',border:'1px solid',borderColor:(theme.vars||theme).palette.divider,color:(theme.vars||theme).palette.text.primary,backgroundColor:alpha(theme.palette.background.default,.86),padding:'8px 12px',gap:8,...theme.applyStyles('dark',{backgroundColor:'hsla(220,30%,6%,.86)'})}));
export type HeaderAction={id:string;label:string;onClick:()=>void;selected?:boolean};
export default function SiteHeader({brand,actions,cta}:{brand:string;actions:HeaderAction[];cta?:HeaderAction}){
 const [open,setOpen]=useState(false);const {mode,setMode}=useColorScheme();
 const action=(item:HeaderAction)=>{item.onClick();setOpen(false);};
 return <AppBar position="sticky" sx={{boxShadow:0,bgcolor:'transparent',backgroundImage:'none',mt:2,top:16,zIndex:10}}><Container maxWidth="lg"><StyledToolbar variant="dense"><Box sx={{display:'flex',alignItems:'center',gap:1.5,flexGrow:1}}><Typography component="span" sx={{fontWeight:700,fontSize:20,whiteSpace:'nowrap',mr:2}}>{brand}</Typography><Box component="nav" aria-label={brand+'导航'} sx={{display:{xs:'none',md:'flex'},gap:.5}}>{actions.map(item=><Button key={item.id} size="small" color={item.selected?'primary':'inherit'} aria-pressed={item.selected} onClick={()=>action(item)} sx={{fontSize:15}}>{item.label}</Button>)}</Box></Box><IconButton aria-label={mode==='dark'?'切换浅色':'切换深色'} onClick={()=>setMode(mode==='dark'?'light':'dark')} size="small">{mode==='dark'?<SunIcon fontSize="small"/>:<MoonIcon fontSize="small"/>}</IconButton>{cta&&<Button data-action-role="primary" size="small" variant="contained" onClick={()=>action(cta)} sx={{whiteSpace:'nowrap',fontSize:15}}>{cta.label}</Button>}<IconButton aria-label="展开导航" sx={{display:{md:'none'}}} onClick={()=>setOpen(true)}><MenuIcon/></IconButton></StyledToolbar></Container><Drawer anchor="right" open={open} onClose={()=>setOpen(false)}><Stack sx={{p:3,width:280,maxWidth:'85vw',gap:1}}><Box sx={{display:'flex',justifyContent:'space-between',alignItems:'center',mb:2}}><Typography variant="h6">{brand}</Typography><IconButton aria-label="关闭导航" onClick={()=>setOpen(false)}><CloseIcon/></IconButton></Box>{actions.map(item=><Button key={item.id} variant={item.selected?'contained':'text'} onClick={()=>action(item)} sx={{justifyContent:'flex-start',fontSize:16}}>{item.label}</Button>)}</Stack></Drawer></AppBar>;
}
