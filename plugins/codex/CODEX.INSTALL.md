# 安装 Lingstyle Codex 插件

需要 Node.js 22.12 或更高版本，以及支持 MCP App 的 Codex 客户端。

安装插件：

```sh
codex plugin marketplace add mybricks/lingstyle-design-plugin-package
codex plugin add lingstyle@lingstyle-design
```

加载插件后，在对话中说“打开 Lingstyle 设计器”，再选择或新建项目。

从源码构建时，在源码仓库根目录执行：

```sh
pnpm install
pnpm package
```

发布目录位于 `dist/lingstyle-design-plugin`。构建需要同级 `plugin-ai` 仓库中的 `packages/plugin/dist/index.umd.js`；也可以通过 `LINGSTYLE_PLUGIN_AI_BUNDLE` 指定该文件。
