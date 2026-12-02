# 网格与布局约束

修改网格、排版、容器或规范导出时读取。

## 决策顺序

先确定内容与阅读顺序，再选网格、内容排列、页宽、列距、页边距和垂直间距。字体、配色、材质和输入方式独立。网格配置只影响自身维度，保留手动值；“随网格”才采用体系默认参数。

## 固定要求

- 标题、正文、字段和操作共用内容起点。编号与标题使用显式列。
- 容器宽度决定列数与重排。视口、设备、方向、鼠标键盘和触屏分别记录。
- 目录、表单和阅读页共用列轨；侧栏和正文按整数列定位。跨层对齐复用同一列轨与列距。采用 CSS Grid / subgrid，提供显式轨道回退。
- DOM 顺序符合阅读和键盘顺序。视觉重排不改变任务顺序。
- 文本使用自然高度。字号放大和用户覆写文字间距后，内容与操作完整。
- 校对层与实际布局共用列数、列距、页边距；不拦截点击，关闭后不留下框线。
- 垂直节奏约束区块间距。文字基线与正文行高另行设计。

## 可选体系

| 体系 | 采用范围 | 本地适配 |
| --- | --- | --- |
| 通用十二列 | USWDS 十二列、跨列与响应组织 | 4/8/12 列，640/960px 容器断点，1200px 页宽，24px 列距/边距 |
| 双倍网格 | Carbon 8px 单位、4/8/16 列、32px 列距、1584px 上限 | 672/1056px 按容器切换；采用部分参数，组件布局由项目实现 |
| 正文主栏 | GOV.UK 当前 1020px 页宽、2:1 主辅布局 | 4/12 轨道，768px 容器断点，正文行长单独约束 |
| 编辑构图 | 六列编辑布局、共同对齐线 | 本地研究组合，720px 起六列，1280px 上限，40px 边距 |

内容排列独立为等列、主次和目录。主次比例提供 2:1、3:2、黄金比，吸附到整数列；可用内容容器窄于 720px 时顺序堆叠。黄金比、古籍版心和 1:1:2:2 页边比例用于特定构图研究，不能作为所有网页的强制规则。

WCAG 1.4.12 检查用户覆写行高 1.5、段后 2em、字距 .12em、词距 .16em 后的内容与功能。测试值不作为默认排版值。

## 正文与层级

正文行长与页面宽度分别设置。中文提供 22 / 32 / 40ic，西文提供 45 / 66 / 80ch；默认采用 32ic。`ic` 对应全宽字面，`ch` 对应数字零的字宽，西文实际字符数随字体变化。阅读预览随文字类型切换内容。

WCAG 1.4.8 属于 AAA 阅读呈现参考，要求可以调整至中文不超过 40 字、西文不超过 80 字符等条件；提供行长选项不代表页面已满足全部 AAA 条款。USWDS 的 45–90 字符建议针对西文阅读。本项目采用其中的较短范围，中文单独设定。

Carbon 的邻近与间距规则用于区分组内、组间和章节。字号、间距和位置共同建立主次，短字段与长正文保留各自需要的宽度。工作台校对线默认隐藏；网格、比例和材质分别选择。

## 间距体系

间距单独作为基础规范轴，不随网格或疏密选项隐式改写。工作台提供四套可选体系：标准分组（Carbon）、几何级差（Spectrum）、响应间距（GOV.UK）和编辑留白（本地组合）。它们分别定义组内、组间和章节的初始值；“紧凑 / 标准 / 宽松”沿当前体系尺度换档。间距用于表达关系：相近内容保持紧密，独立区域扩大间隔；组件内部间距与布局区域间距分别由组件和页面负责。

本地实现采用开源指南的参数适配，未将商业设计系统的页面或组件冒充为本地源码。来源记录在基础规范引用中： [Carbon spacing](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview)、[Spectrum spacing](https://spectrum.adobe.com/foundations/layout-and-structure/spacing/spacing-overview)、[GOV.UK spacing](https://design-system.service.gov.uk/styles/spacing/) 与 [W3C vertical spacing](https://design-system.w3.org/styles/vertical-spacing.html)。

## 视频吸收

`SVID_20261107_132353_1.mp4` 的主要线索：列轨、跨列组合、元素共用起点、正文留白和版心。十二列、主辅栏和间距节奏进入运行约束。斐波那契、黄金比与古籍版心保留为构图选择；网页按内容、可用窗口和输入方式重排。

## 将网格用于实际构图

跨区对齐采用共同列轨：页眉、主标题、内容列表与页脚继承同一网格。主图、日期与操作跨整数列，细线只绘制一次。网格控制几何关系，字阶和留白控制阅读顺序；不要以相同卡片和平分栏代替构图。

约束分为两层：共同内容起点、正常文档顺序和文字自然伸展属于固定质量要求；列数、列距、边距、主次比例、间距尺度和校对层由处方选择。严谨网格可以形成不对称布局。几何比例服务于具体内容，不强迫所有区域使用相同比例。

瑞士排版样本用 `SwissProgramme` 验证这组约束。标题、日期、日程和页脚共用处方轨道；校对层按实际列数与列距绘制。日期、类型、详情、预约、取消与撤销均在当前文档中更新。缩窄容器时按正常文档顺序重排，保留筛选和预约。SVG 圆弧属于本地构图；Radix 提供单选、切换和对话框行为，Motion 处理状态转场。

设计研究依据：[瑞士国家图书馆：国际主义风格](https://www.nb.admin.ch/en/the-international-style-1950-1970)与[瑞士联邦：平面设计传统](https://www.aboutswitzerland.eda.admin.ch/en/swiss-style-forever-the-story-of-a-graphic-design-tradition)。采用排版网格、无衬线、几何构图和克制色彩的组织方法；研究页面的海报图片保留原站版权，不打包分发。

## 工程与导出

`src/data/grid-system.ts` 单独解析参数。`FoundationGrid.tsx` 读取可用宽度；预览与校对层共享几何结果。旧 `foundations.grid` 继续表示内容排列，保留历史 ID。

处方支持 `gridSystem`、`gridGutter`、`pageMargin`、`verticalRhythm`、`spacingSystem`、`columnRatio`；网格与间距的 `auto` 保留各自体系默认值。导出携带 `GRID.md`、`grid.json`、`grid.css`、`spacing.json`、`spacing.css`、`grid.sources.json` 与解析源码。所有使用基础解析器的源码包都包含它的依赖。

验证真实跨列对齐、断点两侧、窄栏重排、参数保留、键盘、文字间距覆写和独立导出。校对层只在用户启用时出现，工作台选中与焦点仍不得进入样本。

## 官方资料

核对日期：2026-11-07。参数研究与上游组件移植分别归属。

- [Carbon 2x Grid](https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview)：页面更新 2026-09-25。
- [GOV.UK Layout](https://design-system.service.gov.uk/styles/layout/)：当前在线指南最大页宽 1020px；与旧版本参数区分。
- [USWDS Layout Grid](https://designsystem.digital.gov/utilities/layout-grid/)：十二列与响应组织。
- [CSS Grid](https://www.w3.org/TR/css-grid/) 与 [Subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid)：共同列轨。
- [Grid Accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Accessibility)：文档与视觉顺序。
- [WCAG Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)：文字间距覆写。

- [USWDS Typography](https://designsystem.digital.gov/components/typography/)：西文行长与字阶。
- [WCAG Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)：AAA 阅读呈现参考。
- [Carbon Spacing](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview)：邻近、分组与间距层级。

间距约束采用公开指南参数。GOV.UK 按容器 640px 切换窄宽值；选择 4 / 8px 取整时，对官方尺度做本地适配。“保留原值”保留体系尺度，“自由”保留尺度并隐藏节奏校对线。校对线表示区块节奏，不声称所有字面落在基线上。


## 图像与构图约束

IBM 图形网格将列轨、列距、页边距、图片比例和文字基线分别定义。本项目采用以下规则：先扣除边距与列距，再等分有效版心；图片宽度沿列轨确定，高度由所选比例计算；图注与图片相邻，章节扩大留白。等列、主次和目录是不同的内容关系，不能仅靠更换颜色表现差别。

图片比例新增独立字段 `foundations.mediaRatio`，可选随内容、16:9、4:3、3:2、2:1、1:1。它约束图像容器，保留文字、表单和操作的自然高度。选择“随内容”时，原有样本继续采用自己的响应比例。来源为 [IBM Design Language — 2x Grid](https://www.ibm.com/design/language/2x-grid/)，采用比例与网格组织方法，未收录其图片或页面源码。

“版式校对”作为基础规范的可选样本，页眉、主标题、图像、说明和页脚共享列轨；等列、主次和目录各自调整实际跨度。启用校对网格后，显示当前列数、实际列宽、列距、边距与列序；测量值随分栏和容器变化。网格层不拦截操作，关闭后隐藏。

版式中的图形与文字是本地研究内容。主体、图注和参数使用同一套字体与可读字阶；标题不重复解释导航。正文保持自然高度，容器缩窄时按 DOM 顺序堆叠。图像比例不决定整页比例。

固定要求：内容起点一致、同层列距一致、语义与阅读顺序明确、标题描述主题、文字与操作完整、原库状态不受工作台污染。可选参数：列网格、内容排列、版心宽度、图片比例、间距体系、字阶、行长、圆角与分隔方式。可选参数不提供关闭固定质量要求的入口。

研究核对：[IBM 图形网格](https://www.ibm.com/design/language/2x-grid/)、[Spectrum 布局间距](https://spectrum.adobe.com/foundations/layout-and-structure/spacing/layout-spacing)、[GOV.UK 布局](https://design-system.service.gov.uk/styles/layout/)、[USWDS 网格](https://designsystem.digital.gov/utilities/layout-grid/)、[WCAG 阅读顺序](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html)、[WCAG 标题与标签](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html)。前四项属于设计指南参数研究；WCAG 条款按各自等级记录，不能将单项功能标为整页合规认证。
