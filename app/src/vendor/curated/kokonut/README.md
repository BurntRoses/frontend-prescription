# Kokonut UI 源码归档

- 官方仓库：https://github.com/kokonut-labs/kokonutui
- 官方网站：https://kokonutui.com
- 固定提交：`4d497b7b03f02ffd07225e638c0b9ace3f892dbb`
- 提交日期：2026-10-31T14:09:57Z
- package.json 版本：`0.1.0`（不代表独立 npm 组件版本）
- 许可证：MIT
- 接入层级：`source-archive`；未安装、未在当前项目运行。
- 仓库归档：否

仅收录公开 MIT 组件源码，未收录 public/pro-showcase 付费展示资产。文件上传提供真实 onUpload 接口与 AbortSignal；未传接口时源码模拟进度，演示不能称已上传。命令搜索处理键盘列表和动作结果，但 handleKeyDown 未判断中文输入组合态，Enter 化用须检查 isComposing/keyCode 229。依赖 motion/react、lucide-react、Tailwind 与 cn 工具；未在当前项目运行原组件。

原始内容未修改；源文件追加 `.source` 后缀以隔离当前工程的编译与样式。复制时恢复 `originalPath` 的扩展名并保留许可证。精确路径、来源 URL 与文件校验值见 `provenance.json`。

| 本地路径 | 官方原路径 |
| --- | --- |
| `components/kokonutui/action-search-bar.tsx.source` | `components/kokonutui/action-search-bar.tsx` |
| `components/kokonutui/file-upload.tsx.source` | `components/kokonutui/file-upload.tsx` |
| `components/kokonutui/team-selector.tsx.source` | `components/kokonutui/team-selector.tsx` |
| `LICENSE` | `LICENSE` |
