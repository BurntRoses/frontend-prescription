# 前端处方

**从设计选择到可验证的前端实现。**

前端处方由设计规范 Skill 和交互式资源工作台组成。13 条基础规则将布局、控件、交互反馈、动效、焦点和文案质量转化为具体实现要求与验收动作。你也可以在工作台比较组件和视觉方案，将选定的处方交给 Agent，在保留现有品牌、技术栈和业务逻辑的基础上完成实际修改。

[产品介绍](https://burntroses.github.io/frontend-prescription/) · [打开在线工作台](https://burntroses.github.io/frontend-prescription/workbench/) · [下载离线版](https://github.com/BurntRoses/frontend-prescription/releases/latest/download/frontend-prescription.html)

[![工作台中的布局与间距，同一份馆藏内容随所选版式重排](site/assets/layout.webp)](https://burntroses.github.io/frontend-prescription/workbench/)

## 让 Agent 安装

打开你平时写代码用的 Agent，把这句话发给它：

> 请按这份说明帮我装好「前端处方」，让你在我以后的项目里也能用。装好后请确认能读到它的设计规范。 https://burntroses.github.io/frontend-prescription/install.md

装好后，在项目里像平常一样提需求：

> 用前端处方改进这个预约表单：提交时按钮保持原宽，失败后保留输入，并让我能直接重试。

### 终端安装

使用 Node.js 22.20 或更高版本，按提示选择 Agent。

```sh
npx --yes skills add https://burntroses.github.io/frontend-prescription/ -g
```

Skill 随包提供规则、验收动作、按钮源码和处方读取脚本。已有工作台导出的 `DESIGN.md` 或处方 JSON 时，把文件和业务需求一起交给 Agent；它会沿用你的品牌、技术栈和已有组件。[查看 Skill](skills/frontend-prescription/SKILL.md)

## 特色功能

- **可执行设计规范**：每条基础规则包含适用条件、实现要求与验收动作，避免只给抽象的审美建议。
- **真实资源复用**：随处方保留实现与来源许可，Agent 可以查阅代码并迁移到目标项目。
- **按业务验证**：检查提交失败重试、键盘导航、减少动态、窄屏布局等实际行为，而非仅凭截图评价。

## 在工作台选配

- **直接使用**　点「复制通用处方」即可取走完整的基础规范，每条都写明适用场景、实现要求和验收动作。
- **看过再选**　在同一份内容上试版式、字体、控件和按压反馈。点选即时保存，可在「修改前／当前」之间比较。桌面和手机预览支持独立开窗。
- **交给 Agent**　在「当前处方」复制实现提示词、下载设计规范或导出处方 JSON。所选资源保留对应实现与许可，便于在目标项目复用。

## 从源码运行

需要 Node.js 22.23.4 或更高版本、pnpm 10.28.2 和 Python 3。克隆仓库后在根目录运行：

```sh
pnpm --dir app install --frozen-lockfile
pnpm dev
```

运行 `pnpm test` 核对规范、资源和导出。运行 `pnpm build` 生成在线工作台 `app/dist/` 和可独立打开的 `app/前端处方.html`。介绍页静态源码位于 `site/`。发布时将工作台部署在介绍页的 `workbench/` 下。

[工作台说明](app/README.md) · [设计强制规范](设计强制规范.md) · [产品设计](产品设计.md) · [项目需求](项目需求文档.md) · [资产清单](资产清单.md) · [第三方许可](app/THIRD_PARTY_NOTICES.md)
