# 安装、更新与卸载

## 前提条件

| 需要什么 | 用途 |
|---|---|
| 支持插件的 Claude Code | 阅读代码并主导整个运行 |
| Python 3.11 或更高版本 | 引擎。它不安装任何依赖 |
| Node 18 或更高版本，以及 Playwright | 仅用于可选的[屏幕渲染](render.md) |

开始之前先确认 Python 版本：

```bash
python3 --version
```

## 安装

在终端中执行，每人执行一次：

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

从 Claude Code 2.1.275 起，一条命令就够了，缺少 marketplace 时它会自动添加：

```bash
claude plugin install statfish --marketplace DiegoPyLL/statfish
```

然后在要分析的代码仓库中打开一个新的 Claude Code 会话。如果之前已经打开了一个，请重启它以加载插件。

默认安装给你本人，在你的所有项目中生效。加上 `--scope project` 则只在当前仓库中生效。

## 确认安装成功

```bash
claude plugin details statfish
```

应当显示四个 skill（`calibrar`、`patron`、`reproducir` 和 `simular`）和三个智能体（`elicitador`、`explorador` 和 `revisor`）。

## 更新

```bash
claude plugin marketplace update statfish
claude plugin update statfish@statfish
```

重启 Claude Code 以应用新版本。已有的运行不会改变：每次运行都在自己的 manifest 中记下了计算时使用的引擎版本。

## 卸载

```bash
claude plugin uninstall statfish@statfish
claude plugin marketplace remove statfish
```

仓库中的 `statfish/` 文件夹会保留。它们属于你，可以随时删除。

## 不用 Claude Code 使用引擎

引擎是一个可以独立运行的 Python 程序。它可以在另一台机器上或持续集成中重新计算一次运行。克隆仓库后按路径调用它：

```bash
git clone https://github.com/DiegoPyLL/statfish
python3 statfish/plugins/statfish/bin/statfish --help
```

在启用了插件的 Claude Code 中，直接输入 `statfish` 即可。在 Windows 上，用 `python` 代替 `python3`。
