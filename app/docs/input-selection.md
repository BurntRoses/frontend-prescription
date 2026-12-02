# 输入与选择

字段沿用原库样式与交互，工作台负责配置、预览和导出。字号、焦点、错误和弹层由各自组件体系管理；样本外层不追加选中框或焦点环。

## 字段

| 来源 | 控件 | 交互与状态 |
| --- | --- | --- |
| Ant Design | Input、InputNumber、Mentions、AutoComplete、Select、Cascader、TreeSelect | 原生 outlined、filled、underlined、borderless；标签、禁用、错误文字及可访问关联；搜索选择和树选择占满当前样本宽度 |
| Material UI | Text Field、Autocomplete、Select | 原生 outlined、filled、standard；标签、错误文字和禁用；文字草稿在变体切换后保留 |
| Radix Themes | TextField、TextArea、Select | 原生 surface、classic、soft；Select 额外提供 ghost；字段标签、鼠标选择、键盘与焦点返回 |
| Mantine | JsonInput、NumberInput、PinInput | 中文 JSON 校验、禁用与数字错误；验证码六位分配和紧凑缩略图 |

错误文字使用可读字号。配置只显示已接入运行实现的状态和外观。AutoComplete、TextArea、ComboBox、ListBox、TagGroup 的分类能够识别拆分后的组件名称，避免控件落入系统能力分区。

## 原生运行时

`SystemFrame` 只管理预览文档、尺寸与配置通信。Radix Themes、daisyUI 的可编辑入口位于 `src/components/atlas/system-runtime/`；`scripts/build-system-runtime.mjs` 将入口生成独立脚本。控件在其所属文档内创建 React 根节点，菜单、对话框、键盘和焦点使用同一组 window、document。

父窗口通过来源、窗口与会话标识校验后的消息更新参数。变体和状态更新保留 iframe 文档与组件实例。原先跨文档挂载引发的首次点击关闭问题已移除。集合对话框可以保存名称、取消及按 Escape 关闭，关闭后焦点返回触发按钮。

构建同时生成实际打包依赖的许可证清单，并将完整归属文字保留在运行脚本和源码包中。npm 包缺失的 react-remove-scroll-bar 许可从上游原文收录，按版本匹配，来源位于 `scripts/system-runtime-licenses.json`。

## 工作台与窗口

项目信息搜索共用 `StudioSearch`。清空搜索后，焦点回到输入框。

主窗口和独立演示窗口共用 `workspaceAttributes()`，同步材质、密度、几何、字体、动效、减少动态、配色、对比与状态属性。独立窗口可以缩至 800px，原生菜单仍可操作；合并入口沿用当前窗口逻辑。
