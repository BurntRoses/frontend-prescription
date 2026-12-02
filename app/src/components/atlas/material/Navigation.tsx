import * as M from '@mui/material';
import type {SpecimenProps} from '../types';
import type {MaterialSample} from './model';
import { MaterialSteps } from '../control-examples/MaterialCollections';
import { sections } from '../control-examples/model';
import {choices} from './model';
export default function MaterialNavigation({model,...props}:SpecimenProps&{model:MaterialSample}){
 const {name}=props;
 const thumbnail=!!props.parameters?.thumbnail;
 const {value,setValue,tab,setTab,done,setDone,page,setPage}=model;
 let node;
 switch(name){
 case 'List':case 'Menu':case 'Transfer List':node=<M.List dense>{choices.map(o=><M.ListItemButton key={o.value} selected={value===o.value} onClick={()=>setValue(o.value)}><M.ListItemText primary={o.label}/>{value===o.value&&'✓'}</M.ListItemButton>)}</M.List>;break;
 case 'Accordion':node=<div>{(thumbnail?choices.slice(0,1):choices).map(o=><M.Accordion key={o.value} disableGutters elevation={0}><M.AccordionSummary expandIcon={<span>⌄</span>}>{o.label}</M.AccordionSummary><M.AccordionDetails>收录操作按钮、文本输入与搜索选择。</M.AccordionDetails></M.Accordion>)}</div>;break;
 case 'App Bar':node=<M.AppBar position="static" elevation={0}><M.Toolbar><M.Typography sx={{flex:1}}>海岸观测计划</M.Typography><M.Button color="inherit" onClick={()=>setDone(!done)}>{done?'已保存':'保存'}</M.Button></M.Toolbar></M.AppBar>;break;
 case 'Bottom Navigation':node=<M.BottomNavigation value={tab} onChange={(_,v)=>setTab(v)} showLabels>{(thumbnail?choices.slice(0,2):choices).map((o,i)=><M.BottomNavigationAction sx={thumbnail?{minWidth:0,padding:"4px 8px",fontSize:12}:undefined} key={o.value} label={thumbnail?o.label.slice(0,2):o.label} icon={<span>{['◈','↝','Aa'][i]}</span>}/>)}</M.BottomNavigation>;break;
 case 'Breadcrumbs':case 'Link':node=<M.Breadcrumbs>{(thumbnail?['资源','组件']:['资源仓库','组件','按钮']).map(s=><M.Link component="button" key={s} onClick={()=>setValue(s)}>{value===s?'✓ ':''}{s}</M.Link>)}</M.Breadcrumbs>;break;
 case 'Pagination':node=<M.Pagination size={thumbnail?"small":"medium"} count={thumbnail?3:10} hidePrevButton={thumbnail} hideNextButton={thumbnail} page={page} onChange={(_,v)=>setPage(v)} color="primary"/>;break;
 case 'Speed Dial':node=<div style={{height:props.parameters?.comparison?64:180,position:'relative'}}><M.SpeedDial ariaLabel="快捷操作" icon={<span>＋</span>} direction="left" sx={{position:'absolute',bottom:props.parameters?.comparison?4:20,right:props.parameters?.comparison?4:20}}>{['复制','收藏','导出'].map(s=><M.SpeedDialAction key={s} icon={<span>{s[0]}</span>} slotProps={{tooltip:{title:s}}} onClick={()=>setDone(!done)}/>)}</M.SpeedDial></div>;break;
 case 'Stepper':node=<MaterialSteps thumbnail={!!props.parameters?.thumbnail}/>;break;
 case 'Tabs':node=<><M.Tabs sx={thumbnail?{minHeight:32,"& .MuiTab-root":{minWidth:0,padding:"6px 10px",fontSize:13,minHeight:32}}:undefined} value={tab} onChange={(_,v)=>setTab(v)}>{(thumbnail?sections.slice(0,2):sections).map(o=><M.Tab key={o.id} label={thumbnail?o.label.slice(0,2):o.label}/>)}</M.Tabs>{!props.parameters?.thumbnail&&<><M.Typography sx={{mt:3,mb:1}} variant="h6">{sections[tab].title}</M.Typography><M.List>{sections[tab].rows.map(row=><M.ListItem key={row}><M.ListItemText primary={row}/></M.ListItem>)}</M.List></>}</>;break;
 default:node=null;
 }
 return node;
}
