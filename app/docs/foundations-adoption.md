# 基础规范：采用记录

工作台的 13 条基础约束见[设计强制规范](../../设计强制规范.md)。此处列出排版、布局和交互中采用的来源。

## 运行资产

| 资产 | 版本 | 许可 | 采用内容 | 项目适配 |
| --- | --- | --- | --- | --- |
| @carbon/layout | 11.62.0 | Apache-2.0 | generated/_spacing.scss | 将 2–160 px 间距序列提取为数据，按紧凑、标准、宽松组合内部、组内、段落间距。 |
| @radix-ui/themes | 3.3.0 | MIT | typography.css；space.css、radius.css供对照 | 将 12–60 px 字阶提取为数据。功能界面、内容阅读、展示标题使用不同字阶组合；字体选择沿用真实系统回退链。 |
| open-props | 1.7.23 | MIT | props.easing.css；props.sizes.css供对照 | 采用 ease-out-3 非线性缓动。动态关联真实控件状态，减少动态时停过渡。 |

原始 tarball、integrity、版本、仓库与文件清单保存在 packages.json。采用文件与完整许可证位于 app/src/vendor/foundations，导出时放入 upstream/foundations。没有将三套完整主题叠加到运行界面。

## 官方规范

- [Carbon spacing](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview)：间距尺度。
- [Carbon 2x grid](https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview)：共同起点与布局节奏。
- [Radix typography](https://www.radix-ui.com/themes/docs/theme/typography)、[spacing](https://www.radix-ui.com/themes/docs/theme/spacing)、[radius](https://www.radix-ui.com/themes/docs/theme/radius)：字阶、空间与圆角模型。
- [Open Props](https://open-props.style/)：小型、可组合的设计令牌。
- [Spectrum design tokens](https://spectrum.adobe.com/foundations/design-data/design-tokens)：语义令牌与职责分层参考。
- [Spectrum spacing](https://spectrum.adobe.com/foundations/layout-and-structure/spacing/layout-spacing)：布局间距与组件间距分轨，使用语义级差。
- [GOV.UK spacing](https://design-system.service.gov.uk/styles/spacing/)：响应式与静态间距尺度。
- [W3C vertical spacing](https://design-system.w3.org/styles/vertical-spacing.html)：Stack 规则与块级内容节奏。
- [WCAG 2.2 Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)：AA常规文字4.5:1，大文字3:1。项目正文采用4.5:1或增强7:1，实际计算前景与背景；状态同时提供文字或图标。
- [WCAG 2.2 Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)：AA最小目标尺寸24 CSS像素，包含间距等例外。处方要求触屏目标至少 44 × 44 CSS 像素。
- [WCAG Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance)：2.4.13为AAA，作为焦点参考。工作台与样本分别管理焦点样式。

规范文档只记录引用与采用依据。上游代码按各自许可证分发；规范参考不标为已采用的开源运行库。
