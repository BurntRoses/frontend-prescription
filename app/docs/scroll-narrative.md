# 滚动叙事

## 四组演示

| 变体 | 编排 | 采用代码 |
| --- | --- | --- |
| 影像入场 | 建筑摄影、分段版式、图像和文字分别入场 | Motion Primitives InView、ScrollProgress |
| 图像视差 | 全幅摄影、局部容器视差、分段标题 | Motion useScroll、useTransform；本项目编排 |
| 逐字阅读 | 展览开篇、中文逐词阅读、摄影索引 | Animata ScrollReveal 的逐词透明度映射 |
| 速度排印 | 展览开篇、三行反向排印、摄影索引 | Magic UI ScrollVelocityRow 的宽度测量、循环与速度映射 |

以上四组为来源适配与本地编排，未标作原库官方预设。原有 `reveal`、`parallax` ID 保留。

自由搭配 → 动态与空间 → 滚动叙事。整套预设的动态区也能直接进入。组件目录保持统一尺寸阵列，点击整格预览。

## 设置与窗口

- 配色：纸白、墨黑。
- 篇幅：紧凑、标准、舒展。
- 影像入场与视差：调整幅度。
- 逐字阅读：编辑中文正文。
- 速度排印：调整流速，暂停或继续。
- 每组独立保存参数与滚动位置。预览完全收起时释放 effects，展开后在分栏尺寸稳定后恢复位置；用户输入会立即接管恢复过程。
- 主窗口与独立演示窗口沿用工作台同步通道。分窗后主窗口保留设置，演示窗口展示真实交互。

## 动态与定位

单一局部滚动容器提供进度与速度。章节按 DOM 实际位置测量，底部明确激活末章；尺寸变化重新测量。进度和高频视觉变化通过 MotionValue 更新，React 状态只记录当前章节。

速度排印根据实际字组宽度决定副本数量，重复内容从无障碍树隐藏。滚动速度经弹簧平滑后决定速度和方向。暂停、页面隐藏、样本离开可见区及减少动态均卸载帧驱动；帧间隔限制为 64ms，恢复时不会跨越整段隐藏时间。

系统或处方减少动态开启后，图像与正文直接完整呈现，视差与排印自动流动停止，章节仍可导航。滚动容器可用键盘、鼠标、触摸操作。

## 来源与素材

`src/vendor/scroll/provenance.json` 记录四份实际采用原稿的 SHA-256、仓库、原归档引用和适配内容；三份 MIT 文本随源码保存。

- [Motion Primitives InView](https://motion-primitives.com/docs/in-view)
- [Magic UI Scroll Based Velocity](https://magicui.design/docs/components/scroll-based-velocity)
- [Animata ScrollReveal](https://animata.design/docs/text/scroll-reveal)
- [Motion useScroll](https://motion.dev/docs/react-use-scroll)

三张摄影复用项目已有 Astrowind 媒体归档，采用标准 Unsplash License。运行图转为 WebP，共 577,202 字节；原图、来源、原始及转换后的 SHA-256 分别保留。见 `src/vendor/scroll/media.json` 和 `MEDIA_LICENSES.md`。

## 源码项目

组件设置的下载按钮导出独立 React/Vite 项目。首页直接运行滚动工作台，四组变体、参数、正文及各组草稿可继续编辑；本地保存后重载恢复。运行代码、组件、hooks、素材、原稿、许可、来源清单和处方一起导出。

```sh
pnpm install
pnpm dev
pnpm build
```
