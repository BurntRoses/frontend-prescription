// Official MUI Marketing Page FAQ accordion, with product-specific answers.
import {useState} from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import {ExpandIcon} from '../icons';
const questions=[['适合哪些工作？','产品发布、课程制作、课题研究和客户交付均可按项目管理。每项任务记录负责人、截止日期与完成状态。'],['如何选择方案？','个人方案适合独立工作；团队方案增加角色与阶段管理；组织方案用于跨团队协作。切换计费周期后，价格会同步更新。'],['创建之后还能修改吗？','可以修改项目名称、继续添加任务，也可以调整完成状态。删除任务后，使用撤销恢复原条目。'],['项目数据如何保存和导出？','当前项目持续保存在本机浏览器。打开项目后可以导出名称、方案与任务清单，文件格式为 JSON。']];
export default function FAQ(){const [expanded,setExpanded]=useState<string[]>([]);return <Container id="faq" sx={{py:{xs:8,sm:14},display:'flex',flexDirection:'column',alignItems:'center',gap:4,scrollMarginTop:100}}><Typography component="h2" variant="h4">常见问题</Typography><div style={{width:'100%'}}>{questions.map(([question,answer],index)=><Accordion key={question} expanded={expanded.includes(String(index))} onChange={(_event,open)=>setExpanded(items=>open?[...items,String(index)]:items.filter(item=>item!==String(index)))} disableGutters><AccordionSummary expandIcon={<ExpandIcon/>} id={'marketing-question-'+index} aria-controls={'marketing-answer-'+index}><Typography component="h3" sx={{fontSize:18,fontWeight:500}}>{question}</Typography></AccordionSummary><AccordionDetails id={'marketing-answer-'+index}><Typography sx={{fontSize:16,lineHeight:1.9,color:'text.secondary'}}>{answer}</Typography></AccordionDetails></Accordion>)}</div></Container>;}
