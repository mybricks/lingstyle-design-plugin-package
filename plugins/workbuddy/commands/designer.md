---
description: "打开 Lingstyle 设计器并显示项目卡片"
argument-hint: "[项目名或需求]"
---

显式调用 `designer` 技能。

执行要求：

1. 先加载技能 `designer`（插件内路径 `skills/designer/SKILL.md`），严格按其中的流程和命令执行，不要自行发明命令。
2. 运行 `node "<skill-dir>/scripts/cli.mjs" init --mcp-app` 启动设计器服务，拿到返回的 `sessionId`。
3. 调用 MCP 工具 `lingstyle_project_card`，把 `sessionId` 传进去，让项目卡片显示在对话里。
4. 用 WorkBuddy 内置浏览器在右侧打开返回的「项目列表」URL；只有不存在内置浏览器时才用外部浏览器。
5. 告知用户选择或新建一个项目后再开始开发。

如果用户在 `/designer` 后面补了文字（项目名、需求描述等），把它当作本次任务的上下文。
