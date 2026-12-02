// Complete official MUI Marketing Page structure with locally persistent project flow.
import {lazy,Suspense,useRef,useState,type ReactNode} from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MaterialFrame from '../material-presets/MaterialFrame';
import {usePreset,usePresetState} from '../../presets/PresetPrimitives';
import SiteHeader from './SiteHeader';
import Hero from './marketing/Hero';
import Features from './marketing/Features';
import Highlights from './marketing/Highlights';
import Pricing from './marketing/Pricing';
import FAQ from './marketing/FAQ';
import TeamStories,{WorkflowStrip} from './marketing/TeamStories';
import ProjectDialog,{type Project} from './marketing/ProjectDialog';
const NarrativeSection=lazy(()=>import('./marketing/NarrativeLayers').then(module=>({default:module.NarrativeSection})));
const NarrativeLight=lazy(()=>import('./marketing/NarrativeLayers').then(module=>({default:module.NarrativeLight})));
function Marketing(){
 const {recipe}=usePreset(),combined=recipe.compositionId==='product-toolkit';
 const narrative=(content:ReactNode)=>combined?<Suspense fallback={content}><NarrativeSection>{content}</NarrativeSection></Suspense>:content;
 const [draft,setDraft]=usePresetState('material-marketing-project-v1',{name:'',plan:'team',billing:'monthly',project:null as Project|null});
 const [open,setOpen]=useState(false);const root=useRef<HTMLDivElement>(null);
 const jump=(id:string)=>{const doc=root.current?.ownerDocument;doc?.getElementById(id)?.scrollIntoView({block:'start',behavior:doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
 const create=()=>{const name=draft.name.trim();if(!name){root.current?.ownerDocument.getElementById('project-name-hero')?.focus();jump('hero');return;}if(!draft.project||draft.project.name!==name)setDraft(current=>({...current,project:{name,createdAt:new Date().toISOString(),tasks:[{id:'scope',title:'确定项目范围',done:false},{id:'roles',title:'安排负责人',done:false},{id:'delivery',title:'准备第一轮交付',done:false}]}}));setOpen(true);};
 return <Box ref={root}><SiteHeader brand="谱系" actions={[{id:'features',label:'功能',onClick:()=>jump('features')},{id:'teams',label:'团队',onClick:()=>jump('teams')},{id:'pricing',label:'方案',onClick:()=>jump('pricing')},{id:'faq',label:'问答',onClick:()=>jump('faq')}]} cta={{id:'workspace',label:draft.project?'打开项目':'创建项目',onClick:()=>draft.project?setOpen(true):create()}}/><Box component="main"><Box sx={{position:"relative",isolation:"isolate"}}><Hero name={draft.name} onName={name=>setDraft(current=>({...current,name}))} onCreate={create}/>{combined&&<Suspense fallback={null}><NarrativeLight/></Suspense>}</Box><WorkflowStrip/>{narrative(<Features/>)}<Divider/>{narrative(<TeamStories/>)}<Divider/>{narrative(<Highlights/>)}<Divider/><Pricing plan={draft.plan} billing={draft.billing} onPlan={plan=>setDraft(current=>({...current,plan}))} onBilling={billing=>setDraft(current=>({...current,billing}))}/><Divider/><FAQ/></Box><Container component="footer" sx={{py:6}}><Divider sx={{mb:4}}/><Stack direction={{xs:'column',sm:'row'}} sx={{justifyContent:'space-between',alignItems:{xs:'start',sm:'center'},gap:2}}><Typography sx={{fontSize:22,fontWeight:600}}>谱系</Typography><Box sx={{display:'flex',gap:2}}><Button onClick={()=>jump('features')}>产品功能</Button><Button onClick={()=>jump('pricing')}>方案</Button><Button onClick={()=>jump('hero')}>回到顶部</Button></Box></Stack></Container><ProjectDialog open={open} onClose={()=>setOpen(false)} project={draft.project} onChange={project=>setDraft(current=>({...current,name:project.name,project}))} plan={draft.plan}/></Box>;
}
export default function MarketingPreset(){return <MaterialFrame><Marketing/></MaterialFrame>;}
