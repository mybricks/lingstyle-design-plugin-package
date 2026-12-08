---
name: designer
description: 使用 Lingstyle 设计器生成原型、设计、海拔、以及各类生产级代码，读取、修改项目中的文件。可以设计页面、组件、布局等各类可视化编辑能力。
---

# Lingstyle 设计器
下列 `<skill-dir>` 是本 SKILL.md 所在目录的绝对路径，脚本和浏览器需在同一台设备运行。

执行 `node "<skill-dir>/scripts/cli.mjs" init --mcp-app` 启动设计器服务。将返回的 `sessionId` 传给 MCP 工具 `lingstyle_project_card`，显示项目卡片；使用 WorkBuddy 内置浏览器在右侧打开返回的「项目列表」URL。如果不存在内置浏览器，才打开到外部浏览器。

后续设计器命令使用本次 `sessionId`，通过 `--session` 指定。

打开后告知用户选择、新建一个项目进行开发。

## 迭代和开发
开发设计器内的项目代码前，必须阅读 [面板代码开发规范](references/coding-standards.md)，遵循其中已填写的规范。

结合项目卡片同步的上下文，确认用户是否聚焦了元素，并据此确定修改范围。

迭代过程中，使用以下命令查看和修改项目文件。项目路径列表不代表已读取源码；理解现有实现时，先搜索定位，再读取相关文件。调用工具前用一句话说明接下来的操作及原因。

```sh
# 列出项目文件，或查看指定目录
node "<skill-dir>/scripts/cli.mjs" bash --command 'ls'
node "<skill-dir>/scripts/cli.mjs" bash --command 'ls src'

# 按正则表达式搜索代码，默认返回匹配的文件路径
node "<skill-dir>/scripts/cli.mjs" grep --pattern '搜索表达式' [--glob '文件匹配模式']

# 读取指定文件的完整内容
node "<skill-dir>/scripts/cli.mjs" read --path '项目文件路径'

# 编辑已有文件，新建或完整重写文件，删除文件
node "<skill-dir>/scripts/cli.mjs" files edit --input /absolute/path/edits.json
node "<skill-dir>/scripts/cli.mjs" files write --input /absolute/path/updates.json
node "<skill-dir>/scripts/cli.mjs" files delete --input /absolute/path/deletes.json
```

### 工具使用

1. **理解意图**：结合用户需求、当前上下文、项目路径及必要的文件内容，确定目标和影响范围。
2. **定位代码**：已知关键词、类名、函数名或代码片段时，用 `grep` 搜索；已确定少量目标文件时，用 `read` 读取完整内容。路径未知时使用 `bash` 的 `ls` 查看文件。`grep` 的 `--pattern` 是正则表达式，`--glob` 可按文件名筛选；多个组件时通过 `--component ID` 指定搜索目标。`read` 必须指定 `--path`，文件不存在时先用 `ls` 确认路径。
3. **开发修改**：修改已有文件前必须读取最新内容，优先用 `files edit` 做局部修改；新建文件或需要完整重写时用 `files write`，删除明确不再需要的文件时用 `files delete`。新项目需要初始化时，可使用 `files write` 批量写入基础文件。批量文件操作可使用 `bash` 的 `mv`、`cp`、`rm`、`rename` 等命令，具体以实际支持的命令为准。
4. **检查验证**：修改完成后检查编译、渲染和项目状态；发现问题时继续修复，再检查结果。代码变化影响项目文档或 JSDoc 注释时，按开发规范同步更新。

命令参数和输入格式见 [命令说明](references/tool-commands.md)。

每一次迭代后，执行 `node "<skill-dir>/scripts/cli.mjs" check-status` 确认设计器编译和渲染服务是否正常

完成后简要说明完成内容、关键发现和验证结果。涉及项目修改时，告知用户可以在设计器画布查看效果，也可以继续提出调整。
