// Adapted from the official Testimonials six-card composition. No fictional endorsements.
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
const stories=[{name:'产品团队',role:'需求与版本管理',text:'按版本整理需求，分配设计、开发与验收任务，保留发布记录。'},{name:'设计工作室',role:'提案与客户交付',text:'调研、提案、制作与交付分阶段管理，评审记录关联稿件与修改任务。'},{name:'内容编辑部',role:'选题与稿件管理',text:'按选题、采访、写作和审校跟进稿件，待确认事项归入对应文章。'},{name:'教学团队',role:'备课与课程制作',text:'围绕课程组织讲义、练习和录制安排，提前确认每节课的准备状态。'},{name:'独立创作者',role:'创作与制作计划',text:'按制作顺序安排每日任务，随时记录新想法。'},{name:'研究小组',role:'研究与资料整理',text:'按课题归档资料，分配整理与复核任务，汇总阶段结果和后续计划。'}];
export default function TeamStories(){return <Container id="teams" sx={{py:{xs:8,sm:14},display:'flex',flexDirection:'column',gap:5,scrollMarginTop:100}}><Typography component="h2" variant="h4" sx={{textAlign:{xs:'left',md:'center'}}}>团队应用</Typography><Grid container spacing={2}>{stories.map(story=><Grid key={story.name} size={{xs:12,sm:6,md:4}}><Card sx={{height:'100%',display:'flex',flexDirection:'column',justifyContent:'space-between'}}><CardContent><Typography sx={{fontSize:16,lineHeight:1.8,color:'text.secondary'}}>{story.text}</Typography></CardContent><CardHeader avatar={<Avatar sx={{fontSize:17}}>{story.name.slice(0,1)}</Avatar>} title={story.name} subheader={story.role} slotProps={{title:{sx:{fontSize:16,fontWeight:600}},subheader:{sx:{fontSize:14}}}}/></Card></Grid>)}</Grid></Container>;}
export function WorkflowStrip(){return <Container sx={{py:5}}><Box sx={{display:'flex',justifyContent:'space-around',alignItems:'center',gap:2,flexWrap:'wrap'}}>{['规划','分配','推进','复盘'].map((label,index)=><Typography key={label} sx={{fontSize:{xs:18,sm:23},fontWeight:500,color:'text.secondary',display:'flex',alignItems:'baseline',gap:1.5}}><Box component="span" sx={{fontSize:14,fontVariantNumeric:'tabular-nums'}}>0{index+1}</Box>{label}</Typography>)}</Box></Container>;}
