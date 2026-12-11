# 扩展 Statfish 与许可

## 模式目录

模式是在某个产品中已经出现过、值得在其他产品中查找的摩擦点。每次运行都会检查适用于你所用技术的模式：

```bash
statfish patrones statfish/2026-12-03-agendar --buscar
```

目录中还保存了已被否定的假说，以免在没有新证据时再次提出。

| 模式 | 查找什么 |
|---|---|
| `P-ANTIBOT-SILENCIO-SIN-JS` | 一个反机器人过滤器，什么都没发送就回复“已发送” |
| `P-ESTADO-PERDIDO-ENTRE-PAGINAS` | 一个按钮把人带到另一个页面的表单，并丢失已选择的内容 |
| `P-MISMO-TEXTO-DOS-DESTINOS` | 同样的按钮文字通向不同的地方 |
| `P-NOMBRE-SOLO-LETRAS` | 姓名字段拒绝连字符、句点或撇号 |
| `P-RESPUESTA-SIN-JS-SIN-ENLACE` | 没有 JavaScript 时的响应丢失了已填写的内容 |
| `P-TURNSTILE-SIN-ESPERA` | 提交时不等待 Turnstile 验证 |
| `P-WEBMCP-SIN-ORIGIN-TRIAL` | WebMCP 注解缺少启用它们的令牌 |

要新增一个模式，先在你的运行中确认这个发现，再在仓库的克隆中使用 `/statfish:patron`。skill 会写出文件、进行验证，并向你展示改动。只有经你确认，才会提交 commit 和 pull request。

## 锚点

锚点是一个公开数字，附有来源、时期和有效期。查看插件自带的锚点：

```bash
statfish anclas --pais CL
```

目前登记的锚点只覆盖智利。在其他国家，Statfish 的工作方式相同：Claude Code 会查询来源并保存到运行中，如果没有来源就使用一个范围。格式见[来源](../../../plugins/statfish/referencias/fuentes.md)。

## 开发插件

克隆仓库，不安装插件而直接加载它。改动会在下一个会话中生效：

```bash
git clone https://github.com/DiegoPyLL/statfish
claude --plugin-dir ./statfish/plugins/statfish
```

| `plugins/statfish/` 中的文件夹 | 存放什么 |
|---|---|
| `skills/` 和 `agents/` | 每个 skill 和每个智能体的指令 |
| `motor/statfish/` | 引擎，Python 编写，没有依赖 |
| `render/` | Playwright 脚本：渲染和验证器 |
| `datos/` | 锚点和模式目录 |
| `referencias/` | 方法和各种格式。本页的参考文档就来自这里 |

想知道某个改动是否改进了 Statfish 的发现能力，可以使用仓库中的 `banco/` 文件夹：里面有一个植入了缺陷的网站、对应的答案和一个评分程序。

错误报告和想法请提交到[仓库的 issue](https://github.com/DiegoPyLL/statfish/issues)。

## 许可

Statfish 以 [MIT 许可证](https://github.com/DiegoPyLL/statfish/blob/plugin-statfish/LICENSE)发布。只要保留版权声明，你就可以使用、修改和再分发它，包括用于商业产品。第三方的照片、字体和 skill 保留各自的许可。
