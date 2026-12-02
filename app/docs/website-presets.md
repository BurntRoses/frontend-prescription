# 网站预设与生成

## 目录

同一上游项目的整页版式归入一个预设。名称、配色和尺寸变化不增加预设数量。

| 入口 | 上游项目 | 可选版式 | 完整能力 | 交付框架 |
|---|---|---|---|---|
| 品牌宣传 | [AstroWind](https://github.com/arthelokyo/astrowind/tree/59b7e373d87503686b81bcfb6c7d8f3923eaf698) | 品牌首页、软件服务、创业产品、应用发布 | 原版导航、主题、滚动入场、定价、问答、内容区块与博客 | Astro 5 / Tailwind 3 |
| 内容博客 | [AstroPaper](https://github.com/satnaing/astro-paper/tree/3d19c2dcd14ee788aaf303f380a4cd0dcb9f248a) | 博客首页 | 文章、标签、归档、分页、目录、Pagefind 搜索与主题 | Astro 7 / Tailwind 4 |
| 产品文档 | [Starlight basics](https://github.com/withastro/starlight/tree/6c9ca431629bbd37d969876f5f4281b5f5a34d38/examples/basics) | 文档首页 | 层级目录、全文搜索、页内导航、代码、提示与主题 | Astro 7 / Starlight 0.42.8 |
| 任务管理 | shadcn Tasks | 任务表格 | 组合筛选、排序、列设置、多选、编辑、分页与持久化 | React / Vite |
| 数据总览 | shadcn dashboard-01 | 业务总览 | 可折叠侧栏、图表、拖拽数据表、抽屉编辑与持久化 | React / Vite |
| 团队权限 | Mantine UI 官方区块组合 | 成员、通知、资料 | 筛选、邀请、角色编辑、停用、设置与本地保存 | React / Vite |
| 联系服务 | Mantine UI 官方区块组合 | 联系表单与问答 | 表单校验、草稿保存、提交完成与问答展开 | React / Vite |
| 订单结账 | Material UI Checkout | 分步结账 | 收货信息、支付选择、校验、订单摘要与本地完成 | React / Vite |
| 账户登录 | Material UI SignIn | 登录与账户资料 | 字段校验、密码显隐、保持登录、本地会话与资料修改 | React / Vite |

## 使用

1. 在「设计预设」选择网站和版式。
2. 在右侧预览切换电脑或手机。
3. 打开「网站设置」修改名称、简介和域名。
4. 点「生成网站」下载源码。也可从预设卡片的导出按钮直接下载。

生成包保留原项目的目录、页面、组件、内容、二进制资产、依赖锁文件和许可。宣传站选中的官方整页成为新网站首页。应用模板继续使用 React/Vite 导出；Astro 项目保留原生框架。

原始示例内容与外链保留在源码，发布前替换为自己的内容。网站源码包含 `README.前端处方.md` 和构建命令。生成操作下载项目，发布和服务接口按目标项目配置。

## 来源与调整

三个新增项目均为 MIT。AstroPaper 的 Google Sans Code 使用 OFL-1.1，原许可随字体交付。

- `src/vendor/site-presets/*/project.b64`：完整源码压缩包，按选择加载；生成时不调用 GitHub。
- `src/vendor/site-presets/*/provenance.json`：固定提交、原路径、原稿与采用文件摘要、兼容调整。
- `upstream-originals/*.source`：兼容调整前的原稿；`generation-originals/*.source` 保留生成时修改的原页面。原稿均排除在编译范围之外。
- `public/site-previews/*`：真实上游构建结果；独立文档隔离工作台样式。
- `src/assets/sites/*`：上述本地构建页面的实际浏览器截图。
- `src/data/website-presets.ts`：项目家族与真实版式。
- `src/data/website-project.ts`：生成配置、选中首页与打包。

AstroWind 固定直接依赖并内联 SSR 的 Zod，修复嵌入组件的模块互操作。AstroPaper 改用本地字体，保留网页可变字重，并为 Satori 提供静态字重。Starlight 从官方 basics 提取独立项目，使用固定发布版本。

## 嵌入预览

网站从本地预览归档载入，不跳转官方站点。完整展馆 HTML 内嵌归档，站内页面和搜索继续在预览中运行。源码与许可证集中于信息入口及导出文件。官方模板与官方区块组合分别标记；组合新增的本地交互记录在修改清单。
