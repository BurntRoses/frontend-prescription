export type PresetOrigin = {
  kind: 'upstream-template' | 'upstream-composition';
  label: '官方模板移植' | '官方区块组合';
  project: string;
  repository: string;
  commit?: string;
  originalPath?: string;
  runtimePath: string;
  license?: string;
  adopted: string[];
  changes: string[];
};
const upstream = (path: string, runtime: string, adopted: string[], changes: string[]): PresetOrigin => ({
  kind: 'upstream-template', label: '官方模板移植', project: 'shadcn/ui',
  repository: 'https://github.com/shadcn-ui/ui',
  commit: '4aaea19d9cff3e0908e12a8c1d504b8c5ec34610',
  originalPath: path, runtimePath: runtime, license: 'MIT', adopted, changes,
});
export const presetOrigins: Record<string, PresetOrigin> = {
  'upstream-tasks': upstream('apps/v4/app/(app)/examples/tasks', 'src/components/upstream/shadcn/tasks',
    ['整页布局', '列定义', '组合筛选', '排序与分页', '多选与列设置', '配套 UI 源码'],
    ['中文内容', 'TanStack v9 API 适配现有 v8', '真实编辑与持久化', 'iframe 浮层归属', '样式作用域隔离']),
  'upstream-dashboard': upstream('apps/v4/registry/new-york-v4/blocks/dashboard-01', 'src/components/upstream/shadcn/dashboard',
    ['侧栏与导航', '指标卡', '面积图与时段', '可拖拽数据表', '抽屉编辑', '配套 UI 源码'],
    ['中文内容', 'TanStack v9 API 适配现有 v8', '补全原示例动作与持久化', 'iframe 浮层归属', '样式作用域隔离']),
  'mantine-team': {
    kind:'upstream-composition',label:'官方区块组合',project:'Mantine UI',repository:'https://github.com/mantinedev/ui.mantine.dev',
    commit:'963b955c5cef4bcc6008d40a0431e46ef771c254',originalPath:'lib',runtimePath:'src/components/upstream/mantine-presets/TeamPreset.tsx',license:'MIT',
    adopted:['NavbarSegmented 导航','UsersRolesTable 成员表','SwitchesCard 通知设置'],changes:['组合区块','中文内容','成员邀请与权限编辑','筛选与本地保存','iframe 样式隔离'],
  },
  'mantine-contact': {
    kind:'upstream-composition',label:'官方区块组合',project:'Mantine UI',repository:'https://github.com/mantinedev/ui.mantine.dev',
    commit:'963b955c5cef4bcc6008d40a0431e46ef771c254',originalPath:'lib',runtimePath:'src/components/upstream/mantine-presets/ContactPreset.tsx',license:'MIT',
    adopted:['GetInTouch 联系表单','ContactIcons 联系方式','FaqSimple 问答'],changes:['组合区块','中文内容','表单校验与本地保存','提交完成态','iframe 样式隔离'],
  },
  'material-checkout': {
    kind:'upstream-template',label:'官方模板移植',project:'Material UI',repository:'https://github.com/mui/material-ui',
    commit:'403986ae957cea6959358fb8dbefc2178b62f2d5',originalPath:'docs/data/material/getting-started/templates/checkout',runtimePath:'src/components/upstream/material-presets/CheckoutPreset.tsx',license:'MIT',
    adopted:['官方结账布局','分步填写','订单摘要','Material 自定义主题'],changes:['中文内容','本地草稿与订单完成态','字段校验','Lucide 图标','iframe 样式与浮层归属'],
  },
  'material-signin': {
    kind:'upstream-template',label:'官方模板移植',project:'Material UI',repository:'https://github.com/mui/material-ui',
    commit:'403986ae957cea6959358fb8dbefc2178b62f2d5',originalPath:'docs/data/material/getting-started/templates/sign-in',runtimePath:'src/components/upstream/material-presets/SignInPreset.tsx',license:'MIT',
    adopted:['官方登录卡片','表单布局','Material 自定义主题'],changes:['中文内容','本地表单流程','移除第三方登录与密码恢复占位动作','本地会话与资料编辑','Lucide 图标','iframe 样式与浮层归属'],
  },


 "material-editorial":{"kind": "upstream-template", "label": "官方模板移植", "project": "Material UI", "repository": "https://github.com/mui/material-ui", "commit": "403986ae957cea6959358fb8dbefc2178b62f2d5", "originalPath": "docs/data/material/getting-started/templates/blog", "runtimePath": "src/components/upstream/expanded-presets/BlogPreset.tsx", "license": "MIT", "adopted": ["官方 Blog 首页六卡编辑网格", "最新文章双栏索引与下划线交互", "浮动导航与 Material 自定义主题"], "changes": ["中文设计与工程期刊内容", "16 篇独立全文", "分类与搜索真实过滤", "阅读/收藏/已读状态", "真实分页", "移除占位 RSS、订阅、外部头像与随机图", "摄影单独遵循 Unsplash License"]},
 "material-marketing":{"kind": "upstream-template", "label": "官方模板移植", "project": "Material UI", "repository": "https://github.com/mui/material-ui", "commit": "403986ae957cea6959358fb8dbefc2178b62f2d5", "originalPath": "docs/data/material/getting-started/templates/marketing-page", "runtimePath": "src/components/upstream/expanded-presets/MarketingPreset.tsx", "license": "MIT", "adopted": ["官方 Hero 与产品截图", "Features 左右选择布局和手机变体", "暗色 Highlights 六卡章节", "Pricing 三卡与中间深色方案", "FAQ Accordion", "Testimonials 六卡结构与页脚导航"], "changes": ["中文协作产品内容", "第三方 Logo 和虚拟客户背书替换为工作阶段与团队用途", "方案与计费周期持久化", "真实项目创建和任务勾选新增删除撤销", "项目 JSON 导出", "本机状态保留", "Hero 移除原稿 outline+border+halo 多层边界", "离线保存 8 张 MUI 产品图"]},
};
export const presetOriginFor = (id: string) => presetOrigins[id];
export function matchesPresetCollection(id: string, category: string, filter: string) {
  return filter === '全部' || filter === category
    || filter === '开源模板' && !!presetOriginFor(id);
}
