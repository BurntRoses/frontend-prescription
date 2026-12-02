# 接入真实按钮

[Button](../assets/buttons/Button.tsx) 使用原生按钮接收焦点与事件，运动作用于内部表面。[ActionButton](../assets/buttons/ActionButton.tsx) 根据真实回调的结果显示等待、成功或失败；等待中保留焦点并拒绝重复执行。工作台顶栏的“复制通用处方”用的就是 ActionButton。

| 业务操作 | 在目标组件里落实 |
| --- | --- |
| 提交表单 | 使用 `type="submit"`，由表单处理校验和提交。用 Enter 提交一次，再检查错误是否贴近字段、输入是否保留。 |
| 保存或复制 | `onAction` 返回真实的 Promise。失败时抛出或传递错误，再由按钮显示对应结果。慢请求中连续点击，检查只发出一次请求。 |
| 切换收藏 | 业务状态传给 `aria-pressed`，可访问名称保持一致。鼠标与 Space 都能切换，图标或表面反映结果。 |
| 独立图标 | 提供 `label`，设置 `iconPosition="only"`。图标在控件中心，热区包含整个按钮。 |
| 移除 | 用 `variant="danger"` 体现后果，由业务决定先确认或可撤销。验收时检查实际数据。 |

在 React 19 和 Motion 项目中使用时，复制 [buttons 目录](../assets/buttons/)到目标项目约定的组件位置，按其[依赖声明](../assets/buttons/package.json)核对版本，然后从[入口](../assets/buttons/index.ts)导入。对深色和品牌主题，覆盖 `.rx-button` 的颜色变量并在真实背景上测对比度。对其他框架，将外层热区与内层视觉分开，保留相同行为。

```tsx
<ActionButton
  label="保存修改"
  onAction={() => saveChanges(values)}
  messages={{ pending: '正在保存', success: '修改已保存', error: '保存失败，请重试' }}
/>
```

`saveChanges` 是目标项目的保存函数。请求失败应拒绝 Promise，例如使用 fetch 时按服务契约检查响应状态。

表面反馈保持原尺寸；`feedbackMotion="smooth"` 使用 97% 到 100% 的平滑归位，`"spring"` 使用同一起点与可调弹簧。工作台用[曲线函数](../assets/buttons/button-motion.ts)计算真实运动，减少动态时保留状态提示。这些数值属于组件选项，触屏目标大小按处方中的 C03 验收。

## 来源

源文件取自前端处方仓库的 `components/buttons`，保持原样。React 与 Motion 由目标项目安装，所用版本和许可证按目标锁文件记录。需要查阅原件时，可查看[项目按钮目录](https://github.com/BurntRoses/frontend-prescription/tree/main/components/buttons)、[React 许可](https://github.com/facebook/react/blob/main/LICENSE)与 [Motion 许可](https://github.com/motiondivision/motion/blob/main/LICENSE.md)。
