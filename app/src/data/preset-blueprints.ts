import { presetOriginFor } from './preset-origins';
export type PresetBlueprint = {
  id: string; layout: string; material: string; content: string; interaction: string[];
  motion: string; components: string[]; sources: { id: string; capability: string }[];
  reference: { name: string; url: string; role: string }[];
};
// Runtime capabilities are kept separate from visual references.
export const presetBlueprints: PresetBlueprint[] = [
 {id:'upstream-tasks',layout:'官方任务表格与筛选工具栏',material:'原版中性表面与状态层级',content:'产品交付任务',interaction:['组合筛选','多列排序','列设置','分页多选','新增编辑','删除撤销'],motion:'原版组件状态转场',components:['数据表','筛选面板','分页','行操作','编辑表单'],sources:[{id:'shadcn',capability:'官方Tasks整页与配套UI源码移植'},{id:'tanstack',capability:'v8数据模型'},{id:'radix',capability:'交互原语'}],reference:[]},
 {id:'upstream-dashboard',layout:'官方可折叠侧栏、指标、图表与拖拽表格',material:'原版中性表面与数据密度',content:'业务总览与内容交付',interaction:['折叠侧栏','切换时段','过滤排序','拖拽记录','抽屉编辑','本地保存'],motion:'原版图表、拖拽与抽屉转场',components:['侧栏','指标卡','面积图','拖拽数据表','编辑抽屉'],sources:[{id:'shadcn',capability:'官方dashboard-01整页与配套UI源码移植'},{id:'tanstack',capability:'v8数据模型'},{id:'recharts',capability:'数据图表'},{id:'radix',capability:'交互原语'}],reference:[]},
 {id:'mantine-team',layout:'分段侧栏、成员表与设置页',material:'Mantine 原生表面与蓝色操作',content:'设计团队成员与权限',interaction:['搜索成员','邀请成员','修改角色','停用成员','通知开关','资料保存'],motion:'组件状态与表单反馈',components:['分段导航','成员表','角色选择','邀请对话框','设置开关'],sources:[{id:'mantine',capability:'NavbarSegmented、UsersRolesTable、SwitchesCard 官方区块组合'},{id:'tabler',capability:'原版图标语言'}],reference:[]},
 {id:'mantine-contact',layout:'彩色联系面板、表单与问答',material:'Mantine 原生卡片与点阵背景',content:'项目咨询与服务联系',interaction:['填写咨询','字段校验','保存草稿','提交咨询','展开问答'],motion:'表单状态与手风琴转场',components:['联系信息','输入表单','提交按钮','问答手风琴'],sources:[{id:'mantine',capability:'GetInTouch、ContactIcons、FaqSimple 官方区块组合'},{id:'tabler',capability:'原版联系方式图标'}],reference:[]},
 {id:'material-checkout',layout:'分步结账与订单摘要双栏',material:'官方 Material 定制主题',content:'设备与配件订单',interaction:['编辑收货信息','切换支付方式','字段校验','返回修改','确认订单','恢复草稿'],motion:'步骤切换与输入状态',components:['步骤条','地址表单','支付表单','订单摘要','完成态'],sources:[{id:'mui',capability:'官方 Checkout 模板与 shared-theme'},{id:'lucide',capability:'交互图标'}],reference:[]},
 {id:'material-signin',layout:'居中登录卡片与账户资料',material:'官方 Material 定制主题',content:'账户登录流程',interaction:['邮箱校验','密码显隐','保持登录','本地会话','资料编辑','主题切换'],motion:'输入焦点与主题切换',components:['登录卡片','表单字段','复选框','资料表单','主题切换'],sources:[{id:'mui',capability:'官方 SignIn 模板与 shared-theme'},{id:'lucide',capability:'交互图标'}],reference:[]},


 {"id": "material-editorial", "layout": "官方六卡编辑网格与双栏文章目录", "material": "Material 原版浅色表面、摄影与字阶", "content": "16 篇设计、产品与工程文章", "interaction": ["分类与全文搜索", "分页", "阅读全文", "收藏清单", "已读标记"], "motion": "原版卡片悬停、菜单和主题转场", "components": ["浮动导航", "文章网格", "作者集合", "文章索引", "分页"], "sources": [{"id": "mui", "capability": "官方 Blog 模板与 shared-theme"}, {"id": "lucide", "capability": "操作图标"}], "reference": []},
 {"id": "material-marketing", "layout": "官方大幅 Hero、功能切换、暗色章节与三栏定价", "material": "Material 原版浅深表面与产品截图", "content": "协作产品介绍与项目试用", "interaction": ["功能切换", "计费周期与方案选择", "展开问答", "创建项目", "任务编辑与撤销", "JSON 导出"], "motion": "原版手风琴、状态和主题转场", "components": ["浮动导航", "产品 Hero", "功能选择器", "定价卡", "FAQ", "项目对话框"], "sources": [{"id": "mui", "capability": "官方 Marketing Page 模板与 shared-theme"}, {"id": "lucide", "capability": "操作图标"}], "reference": []},
];
export const blueprintFor = (id?: string) => {const blueprint=presetBlueprints.find(p => p.id === id) ?? presetBlueprints[0];return {...blueprint,templateOrigin:presetOriginFor(blueprint.id)};};
