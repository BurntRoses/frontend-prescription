// Adapted from official MUI Marketing Page/项目管理功能; dark feature section retained.
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {BoardIcon as SettingsSuggestRoundedIcon,UndoIcon as ConstructionRoundedIcon,TaskIcon as ThumbUpAltRoundedIcon,SettingsIcon as AutoFixHighRoundedIcon,TeamIcon as SupportAgentRoundedIcon,ChartIcon as QueryStatsRoundedIcon} from '../icons';

const items = [
  {
    icon: <SettingsSuggestRoundedIcon />,
    title: '任务与资料',
    description:
      '在项目内查看任务、资料和阶段，按当前工作查找内容。',
  },
  {
    icon: <ConstructionRoundedIcon />,
    title: '草稿与撤销',
    description:
      '草稿持续保存，误删任务可以撤销，返回页面继续上一次工作。',
  },
  {
    icon: <ThumbUpAltRoundedIcon />,
    title: '任务状态',
    description:
      '计划、进行与完成分别呈现，任务变化直接显示在操作位置。',
  },
  {
    icon: <AutoFixHighRoundedIcon />,
    title: '进度与统计',
    description:
      '总览呈现进度，清单列出任务，指标用于比较结果。',
  },
  {
    icon: <SupportAgentRoundedIcon />,
    title: '成员职责',
    description:
      '负责人、协作者与验收人各有职责，减少来回确认。',
  },
  {
    icon: <QueryStatsRoundedIcon />,
    title: '交付记录',
    description:
      '对照进度和交付记录，调整下一阶段的任务。',
  },
];

export default function Highlights() {
  return (
    <Box
      id="highlights"
      sx={{
        pt: { xs: 4, sm: 12 },
        pb: { xs: 8, sm: 16 },
        color: 'white',
        bgcolor: 'grey.900',
      }}
    >
      <Container
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: { xs: 3, sm: 6 },
        }}
      >
        <Box
          sx={{
            width: { sm: '100%', md: '60%' },
            textAlign: { sm: 'left', md: 'center' },
          }}
        >
          <Typography component="h2" variant="h4" gutterBottom>
            项目管理功能
          </Typography>
        </Box>
        <Grid container spacing={2}>
          {items.map((item, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
              <Stack
                direction="column"
                component={Card}
                spacing={1}
                useFlexGap
                sx={{
                  color: 'inherit',
                  p: 3,
                  height: '100%',
                  borderColor: 'hsla(220, 25%, 25%, 0.3)',
                  backgroundColor: 'grey.800',
                }}
              >
                <Box sx={{ opacity: '50%' }}>{item.icon}</Box>
                <div>
                  <Typography gutterBottom sx={{ fontWeight: 'medium' }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body1" sx={{ color: 'grey.400' }}>
                    {item.description}
                  </Typography>
                </div>
              </Stack>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
