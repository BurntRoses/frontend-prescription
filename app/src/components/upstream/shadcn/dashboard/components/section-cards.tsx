import { IconCircleCheck, IconFileDescription, IconProgress, IconUsers } from '@tabler/icons-react'
import { Badge } from '../../ui/badge'
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from '../../ui/card'
import { useDashboard } from '../dashboard-context'
export function SectionCards() {
 const { state } = useDashboard()
 const complete = state.records.filter(record => record.status === '已完成').length
 const active = state.records.filter(record => record.status === '进行中').length
 const assigned = new Set(state.records.filter(record => record.reviewer !== '待分配').map(record => record.reviewer)).size
 const percent = state.records.length ? Math.round(complete / state.records.length * 100) : 0
 return <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
  <Card className="@container/card"><CardHeader><CardDescription>文档总数</CardDescription><CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{state.records.length}</CardTitle><CardAction><Badge variant="outline"><IconFileDescription />全部</Badge></CardAction></CardHeader><CardFooter className="flex-col items-start gap-1.5 text-sm"><div className="line-clamp-1 flex gap-2 font-medium">项目交付文档 <IconFileDescription className="size-4" /></div></CardFooter></Card>
  <Card className="@container/card"><CardHeader><CardDescription>审阅进行中</CardDescription><CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{active}</CardTitle><CardAction><Badge variant="outline"><IconProgress />待跟进</Badge></CardAction></CardHeader><CardFooter className="flex-col items-start gap-1.5 text-sm"><div className="line-clamp-1 flex gap-2 font-medium">{state.records.filter(record => record.status === '未开始').length} 份尚未开始 <IconProgress className="size-4" /></div></CardFooter></Card>
  <Card className="@container/card"><CardHeader><CardDescription>已完成文档</CardDescription><CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{complete}</CardTitle><CardAction><Badge variant="outline"><IconCircleCheck />已归档</Badge></CardAction></CardHeader><CardFooter className="flex-col items-start gap-1.5 text-sm"><div className="line-clamp-1 flex gap-2 font-medium">{assigned} 位审阅人参与 <IconUsers className="size-4" /></div></CardFooter></Card>
  <Card className="@container/card"><CardHeader><CardDescription>文档完成率</CardDescription><CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{percent}%</CardTitle><CardAction><Badge variant="outline"><IconCircleCheck />{complete}/{state.records.length}</Badge></CardAction></CardHeader><CardFooter className="flex-col items-start gap-1.5 text-sm"><div className="line-clamp-1 flex gap-2 font-medium">已完成 / 全部文档 <IconCircleCheck className="size-4" /></div></CardFooter></Card>
 </div>
}
