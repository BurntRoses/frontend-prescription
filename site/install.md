# 给当前 Agent 安装「前端处方」

技能名为 `frontend-prescription`。用户把这页发给你，是请你在当前用户的环境中完成安装、配置和验证。默认安装到当前 Agent 的用户级技能目录，可跨项目使用。若用户指定仅供当前项目使用，选择项目级范围。

## 检查现有安装

从当前 Agent 已发现的技能或它实际使用的技能目录中查找 `frontend-prescription`。如果能读到对应的 `SKILL.md` 和同目录下的 `references/design-contract.md`，直接验证并复用。已有同名但来源不明或有本地修改时，先保留现有内容，说明冲突。

## 安装到当前 Agent

确认当前运行的是哪个 Agent。有 Node.js 22.20+ 和 npx 时，按当前 Agent 选择下面的一条。Codex 与 Claude Code 的示例分别为：

```sh
npx --yes skills add https://burntroses.github.io/frontend-prescription/ --agent codex -g -y
```

```sh
npx --yes skills add https://burntroses.github.io/frontend-prescription/ --agent claude-code -g -y
```

其他支持 Agent Skills 的客户端，用它在 skills CLI 中的标识替换 `--agent` 的值。项目级安装在目标项目根目录运行并去掉 `-g`。安装范围即本次配置；无需更改业务代码或项目提示文件。

若没有 npx 而当前客户端支持本地 Skill，读取[官网技能索引](https://burntroses.github.io/frontend-prescription/.well-known/agent-skills/index.json)，下载 `frontend-prescription` 条目的 `url`（相对索引地址解析），核对 `digest` 中的 SHA-256。将压缩包内的文件解压至当前 Agent 对应范围的 `frontend-prescription/`，顶层应为 `SKILL.md`。若当前会话只支持聊天，提供该客户端可用的导入入口或所缺权限。

## 确认可以调用

在当前 Agent 的技能列表或实际安装目录找到 `frontend-prescription`，打开 `SKILL.md` 并跟随其中的相对链接读取 `references/design-contract.md`。核对包括 C01「按钮稳定性」在内的 13 条规则。若客户端需要重新打开会话才能发现新技能，区分「已安装」与「当前会话已加载」。

告诉用户技能装给了哪个 Agent、是否跨项目可用，再给一个自然语言例子，如「用前端处方改进这个预约表单，失败后保留输入并允许重试」。如果用户同时给了业务需求，接着在目标项目里完成它。
