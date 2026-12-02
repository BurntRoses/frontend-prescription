# Origin UI / coss UI 源码归档

- 官方仓库：https://github.com/cosscom/ui
- 官方网站：https://coss.com
- 固定提交：`890a79a5368b3cdebbdd860aa1908f2843fd7ddc`
- 提交日期：2026-10-28T14:11:28Z
- package.json 版本：`0.0.1`（不代表独立 npm 组件版本）
- 许可证：MIT
- 接入层级：`source-archive`；未安装、未在当前项目运行。
- 仓库归档：否

origin-space/originui 已迁移至 cosscom/ui。2026-10-28 的固定提交明确将整个仓库统一为 MIT，根目录与 apps/origin 许可证一致；不沿用早期 AGPL 说法。归档旧 Origin 多选与文件逻辑、新 coss Base UI 组合选择，需选一套主要行为底座再化用。旧文件 hook 删除/清空时释放 Object URL，但没有卸载清理 effect；旧异步多选未完整处理请求失败/竞态，运行化前补齐。

原始内容未修改；源文件追加 `.source` 后缀以隔离当前工程的编译与样式。复制时恢复 `originalPath` 的扩展名并保留许可证。精确路径、来源 URL 与文件校验值见 `provenance.json`。

| 本地路径 | 官方原路径 |
| --- | --- |
| `apps/origin/registry/default/ui/multiselect.tsx.source` | `apps/origin/registry/default/ui/multiselect.tsx` |
| `apps/origin/registry/default/hooks/use-file-upload.ts.source` | `apps/origin/registry/default/hooks/use-file-upload.ts` |
| `apps/ui/registry/default/ui/combobox.tsx.source` | `apps/ui/registry/default/ui/combobox.tsx` |
| `LICENSE` | `LICENSE` |
| `apps/origin/LICENSE.md` | `apps/origin/LICENSE.md` |
