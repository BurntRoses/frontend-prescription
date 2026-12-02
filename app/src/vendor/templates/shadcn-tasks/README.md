# shadcn Tasks 源码移植

固定提交：`4aaea19d9cff3e0908e12a8c1d504b8c5ec34610`。原目录：`apps/v4/app/(app)/examples/tasks/`。许可：MIT，完整内容见 `LICENSE.md`。

`page.tsx.source`、`components/*.source` 与 `data/*.source` 是官方原稿。15 个文件的 Git blob SHA 已逐一对照固定提交 tree；`manifest.json` 记录原始路径、blob SHA、内容哈希和运行文件对应关系。`diffs/` 保存逐文件适配差异。`data/seed.ts.source` 仅作来源收录，不作为运行依赖。

运行入口是 `src/components/upstream/shadcn/tasks/page.tsx` 的 `TasksPreset` / default。表格的列定义、选择、排序、分面计数、多选筛选、分页和列显隐沿用上游组件结构与算法。固定提交使用 TanStack Table v9，运行文件将其对应到工程既有 v8 API；没有升级工程表格主版本。

页面替换 Next.js 服务端读取和手机截图占位，改为48条中文任务与实际浏览器界面。新增的 `task-actions.tsx` 处理新增、编辑、复制、收藏、标签、删除、成员资料和JSON导出；存储键为 `prescription-shadcn-tasks-v1`。保存只有在浏览器写入成功后才更新状态。原稿中的未实现菜单项替换成有实际结果的操作，未绑定的快捷键标注已移除。

新增对话框使用现有 Radix Dialog，并通过 `usePreset().portal` 挂入预设作用域。其外观类名参考同提交的官方 `ui/dialog.tsx`，原稿见 `supporting/dialog.tsx.source`。页面与共享UI继续使用官方 Tailwind v4 类名，由宿主统一编译和收窄到 `.upstream-shadcn`。

限定入口严格TypeScript检查通过。服务启动、浏览器交互与整体构建由宿主接入后验证。
