# 图标体系

四个原库各展示 36 个语义图标，保留四个目录入口。字重、描边、线面、尺寸和选中反馈分别设置。

| 体系 | 安装版本 | 原生能力 | 许可 |
| --- | --- | --- | --- |
| [Phosphor](https://github.com/phosphor-icons/react) | 2.1.10 | 六种字重；选中可切填充或只变色 | MIT |
| [Lucide](https://lucide.dev/guide/react) | 1.63.0 | 线性图形、描边粗细、固定描边缩放 | ISC |
| [Tabler](https://docs.tabler.io/icons/libraries/react) | 3.50.0 | 原生 Outline / Filled；钱包和统计保留现有 Outline | MIT |
| [Remix](https://github.com/Remix-Design/RemixIcon) | 4.9.0 | 原生 Line / Fill 成对切换 | Remix Icon License 1.0 |

## 操作

- 六类用途与文本检索共同筛选；中文名、英文语义和别名均可检索。分类、检索、当前图标和多选分别保留。
- 每格统一尺寸，整格切换选择。选中使用原生变体与色彩，键盘焦点使用标签下划线。方向键、Home、End 定位，Space、Enter 选择。
- 预览同时显示当前图标的默认态和选中态。样式参数默认收起，分窗和合并保留展开状态。
- 尺寸提供 16 / 20 / 24 / 32；描边提供 1 / 1.5 / 2 / 2.5 / 3。Lucide 始终保留线性轮廓。
- React 复制已选图标的真实包名、导出名与当前参数。搜索隐藏的已选项仍保留在代码中。SVG 复制当前图标的实际 SVG，包含尺寸、色彩和可访问名称。
- 复制依据剪贴板结果显示完成或失败，按钮宽度固定。弹簧只响应选择、按下与释放；减少动态立即取消缩放。

## 工程

`icons/model.ts` 统一语义目录、参数解析、旧草稿转换、键盘定位和 React 代码生成。`icons/engines/` 通过具名导入引用安装包的原生图形，四个引擎分别加载。目录缩略图使用十二个原图，不加载搜索、保存和复制逻辑。

本地草稿沿用原存储键。旧版十二项数字选择转换为语义 ID，Phosphor 字重保留。连续编辑使用共享合并写入；分窗通过存储事件和恢复订阅同步图标选择，样式通过原预览通道实时同步。

## 导出

“导出当前体系”生成完整 React/Vite 图标工作台：四库切换、独立参数、原生图标、搜索、分类、多选、代码复制和本地保存。依赖固定为表中安装版本，来源、许可原文及哈希位于 `src/vendor/icons/`，完整依赖许可位于 `COMPONENT_LICENSES.md`。

[Remix 4.9.0 许可](https://raw.githubusercontent.com/Remix-Design/RemixIcon/v4.9.0/License)允许在应用、设计系统和 UI kit 中集成功能图标，并限制独立图标包及竞争图库的分发。本项目提供应用中的使用源码和单个 SVG 用法，不生成 Remix 独立图标资产包。
