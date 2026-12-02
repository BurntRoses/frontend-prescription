# 工作台说明

可直接打开[在线工作台](https://burntroses.github.io/frontend-prescription/workbench/)，或下载[离线 HTML](https://github.com/BurntRoses/frontend-prescription/releases/latest/download/frontend-prescription.html)后双击使用。macOS 可双击[启动预览](启动预览.command)，有已构建的站点和 Python 3 时会启动本地服务，否则打开离线工作台。

## 选配与交付

- 顶部「复制通用处方」可复制 13 条基础约束。需要指定风格时，从左栏任意一个规范栏目开始。点选立即生效。
- 当前栏目有修改时，「修改前／当前」可在同一份内容上对照。「取消本栏修改」回到本次进入该栏时的设置；右上角「恢复默认」可重置整份处方。
- 「组件与图标」可按用途或组件库查找具体实现。目录里的眼睛表示正在预览，勾表示已选用。「参考来源」可查看项目用法、源码和许可，也可把选定来源随处方交付。
- 三栏分别是目录、操作区和交互预览。顶部可切换视图，也可单独打开桌面、手机预览窗口。
- 在「当前处方」下载设计规范、导出或导入处方 JSON、复制实现提示词。「资产交付」可导出所选内容的源码工程与离线文件。

## 本地开发

安装环境和启动命令见[根目录说明](../README.md)。在本目录可运行 `pnpm typecheck`、`pnpm test` 和 `pnpm build`。构建后，`dist/` 可用于部署，`前端处方.html` 可直接离线打开。

## 源码与资源

| 入口 | 内容 |
| --- | --- |
| [基础约束](../设计强制规范.md) | 规则编号、适用条件、实现要求和验收动作 |
| [规范编辑与场景](src/components/design-system/)、[预览窗口](src/components/preview/) | 选项、参数、真实交互、设备与分窗 |
| [组件目录](src/components/atlas/)、[资源目录](src/data/source-directory.ts) | 组件与图标、用途、对应实现与出处 |
| [处方序列化](src/data/recipe-serialization.ts)、[源码导出](src/data/design-system-export.ts) | 规范文档、实现提示词、共享源码与依赖 |
| [上游原稿](src/vendor/)、[第三方许可](THIRD_PARTY_NOTICES.md)、[光学资源授权](THIRD_PARTY_OPTICS.md) | 固定版本、归属、适配范围与授权文本 |
| [专题资料](docs/)、[资产清单](../资产清单.md) | 组件用法、采纳依据与资源索引 |
