# Lingstyle 设计器

本发布包包含 Codex 和 WorkBuddy 两个平台的适配，分别位于 `plugins/codex` 和 `plugins/workbuddy`。每个目录都是一个完整的插件，直接作为本地插件的根目录使用。

发布仓库：[mybricks/lingstyle-design-plugin-package](https://github.com/mybricks/lingstyle-design-plugin-package)。

- [Codex 安装说明](plugins/codex/CODEX.INSTALL.md)
- [WorkBuddy 安装说明](plugins/workbuddy/INSTALL.md)

## Codex

```sh
codex plugin marketplace add mybricks/lingstyle-design-plugin-package
codex plugin add lingstyle@lingstyle-design
```

## WorkBuddy

在 WorkBuddy 插件面板中添加 `plugins/workbuddy` 目录，具体步骤见 [安装说明](plugins/workbuddy/INSTALL.md)。
