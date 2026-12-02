# Astro Starlight 源码归档

- 官方仓库：https://github.com/withastro/starlight
- 官方网站：https://starlight.astro.build
- 固定提交：`6c9ca431629bbd37d969876f5f4281b5f5a34d38`
- 提交日期：2026-10-30T08:27:10Z
- package.json 版本：`0.42.8`（不代表独立 npm 组件版本）
- 许可证：MIT
- 接入层级：`source-archive`；未安装、未在当前项目运行。
- 仓库归档：否

原始 Astro 组件与目录状态脚本已收录。搜索依赖 Starlight 虚拟模块、Astro.locals 与构建后生成的 Pagefind 索引，不能直接在当前 React/Vite 工程渲染。可化用原生 details 递归目录、aria-current、按目录 hash 恢复 sessionStorage 状态；Search.astro 源码仍有英语取消按钮宽度的 TODO，中文化需重新验证。

原始内容未修改；源文件追加 `.source` 后缀以隔离当前工程的编译与样式。复制时恢复 `originalPath` 的扩展名并保留许可证。精确路径、来源 URL 与文件校验值见 `provenance.json`。

| 本地路径 | 官方原路径 |
| --- | --- |
| `packages/starlight/src/components/Search.astro.source` | `packages/starlight/src/components/Search.astro` |
| `packages/starlight/src/components/SidebarSublist.astro.source` | `packages/starlight/src/components/SidebarSublist.astro` |
| `packages/starlight/src/components-internals/SidebarPersistState.ts.source` | `packages/starlight/src/components-internals/SidebarPersistState.ts` |
| `LICENSE` | `LICENSE` |
