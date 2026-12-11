<h1><img src="web/public/og-zh.png" alt="Statfish"></h1>

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **简体中文** · [日本語](README.ja.md)

MiroFish 的单智能体替代方案。一个智能体带着 `archivo:línea` 证据通读产品的代码，确定性引擎据此构建两部分：P(画像)，一个贝叶斯网络；以及 P(流程 | 画像)，一条使用的马尔可夫链。然后它生成用户，让他们走一遍产品。

它用可复现的数字回答“谁在哪一步、因为什么原因做不成什么事，改了代码之后会有什么变化？”，这些数字以带区间的先验呈现，而绝不作为预测。

## 安装

每人执行一次：

```bash
claude plugin marketplace add DiegoPyLL/statfish
claude plugin install statfish@statfish
```

需要 Python 3.11 或更高版本。

## 使用

在任何仓库中：

```text
/statfish:simular "谁没能联系上我们，卡在哪一步，为什么？"
```

不用 Claude Code、也不用任何 LLM，重新计算一次运行：

```bash
plugins/statfish/bin/statfish reproducir <repo>/statfish/<corrida>
```

报告使用提问的语言：西班牙语、英语、葡萄牙语、法语、德语、中文或日语。网站及其文档也提供这七种语言。

插件、它的 skill 和命令说明见 [plugins/statfish/README.zh.md](plugins/statfish/README.zh.md)。

## 结构

这是一个 monorepo，包含两部分，彼此不共享代码：插件，用 Python 编写、没有依赖；以及它的网站，用 React 和 Vite 构建。网站的文档会发布 `plugins/statfish/referencias/` 中的参考文档。marketplace 放在根目录，因为 `claude plugin marketplace add DiegoPyLL/statfish` 会在那里查找它。

| 路径 | 是什么 |
|---|---|
| `.claude-plugin/marketplace.json` | 这个仓库就是 marketplace |
| `plugins/statfish/` | 插件：skill、智能体、引擎、参考文档、数据、模板和 eval。只有它会被安装 |
| `tests/` | 插件的测试，`python3 -m unittest`（不随插件分发） |
| `banco/` | 一个植入了缺陷、用于衡量 Statfish 的网站，以及回归用例。见 [banco/README.md](banco/README.md)（西班牙语） |
| `web/` | 着陆页和文档：React 19 和 Vite，预渲染为静态 HTML。规则见 [web/CLAUDE.md](web/CLAUDE.md)（西班牙语） |
| `docs/` | 共享文档（西班牙语）：[可行性](docs/viabilidad.md)、[工具计划](docs/plan-herramienta.md)和[品牌指南](docs/marca/identidad.html)，含 Óscar 的原始照片 |

## 开发

### 插件

```bash
claude --plugin-dir ./plugins/statfish            # 不安装而试用插件
claude plugin validate ./ --strict                # marketplace
claude plugin validate ./plugins/statfish --strict
cd tests && python3 -m unittest                   # 约 10 秒；Statfish 缓存中有 Playwright 时，还会运行浏览器测试
STATFISH_LENTO=1 python3 -m unittest              # 另外在 Chromium 中检查基准的两个网站（2 分钟）
plugins/statfish/bin/statfish reproducir banco/corrida
claude plugin eval ./plugins/statfish --scaffold --allow-tools Bash --runs 1 --no-publish
```

`banco/corrida` 是回归用例：如果它的字节变了，说明某个公式变了。要衡量一项改动是否改进了 Statfish 的发现能力，见 [banco/README.md](banco/README.md)。

### 网站

```bash
git submodule update --init   # 网站的设计 skill（impeccable、emil），每个克隆执行一次
cd web
pnpm install
pnpm dev                      # 开发服务器
pnpm test                     # 测试，覆盖率 100%
pnpm build                    # 预渲染的 HTML 输出到 web/dist/
```

网站从 `web/dist/` 发布：在托管平台上，项目的根目录是 `web`。要用这些 skill 设计网站，请在 `web/` 中打开 Claude Code（或使用 `/cd web`），它们在那里加载。

## 许可

代码和文档采用 [MIT](LICENSE) 许可。它不涵盖第三方的内容，这些内容保留各自的许可：

| 内容 | 许可 |
|---|---|
| Óscar 的照片（`web/public/oscar-*`、`favicon.svg`、`og-*.png`、`docs/marca/oscar-pexels-15431850.jpg`） | [Pexels 许可](https://www.pexels.com/license/)，摄影 Daniel Franco |
| 页脚中的地图鱼照片（`web/public/astronotus-pie-*`） | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，作者 Jón Helgi Jónsson，来自 Wikimedia Commons |
