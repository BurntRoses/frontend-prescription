# 艺术方向

旧处方仍能载入以下七套艺术方向。这些组合各有独立的输入、预览和源码导出。

| 方向 | 组织方式 | 可操作内容 |
|---|---|---|
| 瑞士排版 | 不对称构图、共同列轨、跨列圆弧与单一强调色 | 日期与类型筛选、详情、预约、取消、撤销和日历导出 |
| 卡带未来 | 实体外壳、内凹终端、传输控制与步进分区 | 八步编辑、Web Audio 节拍、速度、暂停、静音、复位与清空 |
| 风格派 | 水平垂直、非均等矩形、共享分隔与有限颜料 | 分区上色、颜料选择、撤销与重置 |
| 航天工业 | 文档编号、结构图、部件对应与检查表 | 部件高亮、逐项检查与清单保存 |
| 包豪斯 | 教学任务、几何比例、材料与排版的联系 | 形体、比例、角度、弹簧过渡与保存 |
| 构成主义 | 斜向色带、几何尺度、水平阅读的操作区 | 标题、日期、地点实时编辑与保存 |
| 新粗野 | 单层轮廓、硬阴影、平涂色与按压位移 | 作品筛选、收藏与移除 |

## 搭配

艺术方向使用 `RecipeV2.artDirection.id`，与应用的 `visual.styleId` 分开。切换网站、应用或艺术方向时只激活一种整页实现。配色、字体、密度、圆角仍可修改；「保留调整」跳过用户手动修改的轴。方向内的构图颜料、金属部件、实体设备与教学辅助色属于场景内容，保留各自材料关系。

每个方向独立保存本地操作记录。切换方向、返回和刷新后可以接着操作。「重置预览」只恢复当前方向的记录。用设备按钮切换桌面或手机尺寸，用「设备外框」显示或隐藏当前设备的外框。输入方式可以单独选择。

## 来源与归属

- 七类视觉语言的录屏文字见[艺术方向转录](../../references/videos/2026-11-07/transcript-ocr.txt)。
- 瑞士排版：[瑞士国家图书馆](https://www.nb.admin.ch/en/the-international-style-1950-1970)。
- 风格派：[MoMA](https://www.moma.org/collection/terms/de-stijl)。
- 包豪斯：[Letterform Archive](https://exhibitions.letterformarchive.org/bauhaus/exhibit/introduction)。
- 构成主义：[MoMA](https://www.moma.org/collection/terms/constructivism)。
- 航天工业：[NASA Brand Center](https://www.nasa.gov/nasa-brand-center/brand-guidelines/)。研究功能标记与信息分工，项目采用自有图形和名称。
- 新粗野：[Neobrutalism Components](https://github.com/ekmas/neobrutalism-components)。直接采用官网 Registry 的 Button、Checkbox，保留 Base UI 行为、轮廓、硬阴影与位移；只调整本地导入和隔离编译。原稿、Registry URL、SHA256、仓库版本与 MIT 授权收录于 `src/vendor/art-directions/`。
- 卡带未来：[Terminal.css](https://github.com/Gioni06/terminal.css)。采用终端排版、按钮和进度样式；外壳、序列和声音逻辑由项目实现。原稿与 MIT 授权随源码交付。

历史艺术研究与开源代码分别归属。七套版式是本项目的研究组合，信息入口标明「设计研究与本地组合」，不记作官方艺术整页模板。Radix 提供单选、滑块与切换行为，Motion 提供布局与形体过渡。所有缩略图取自实际运行画面。

## 文件

- `src/data/art-directions.ts`：七套组合规则、默认轴、适用任务与参考。
- `src/components/art/ArtDirectionCanvas.tsx`：方向入口、布局、状态、音序与持久化。
- `src/components/art/SwissProgramme.tsx`、`src/data/swiss-programme.ts`：共享列轨的日程、筛选、预约与日历。
- `src/components/art/upstream/`：原库控件的本地适配。
- `src/styles/art-canvas.css`、`src/styles/swiss-programme.css`：布局、宽度适配与减少动态。
- `src/data/art-direction-export.ts`：独立源码导出。

导出包含处方、`art-direction.json`、`DESIGN.md`、`COPY.md`、`PROMPT.md`、运行文件、依赖、原稿与完整许可。共享运行文件保留七种方向，入口只呈现当前选择。
