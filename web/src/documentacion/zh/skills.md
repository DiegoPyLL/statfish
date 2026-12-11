# Skill 与智能体

Skill 是你在 Claude Code 中输入的命令。智能体由 skill 自行启动，你不需要调用它们。

## `/statfish:simular`

```claude
/statfish:simular "谁没能预约成功，卡在哪一步，为什么？"
```

完整的一次运行，从问题到报告。这是唯一一个 Claude Code 也可以主动使用的 skill：当你要求它模拟用户，或估计某个修复会带来什么变化时，它会用到。

## `/statfish:reproducir`

```claude
/statfish:reproducir statfish/2026-12-03-agendar
```

重新计算一次运行，逐字节比较每个输出，并检查引用在你当前的代码中是否仍然有效。不带参数时使用最近的一次运行。见[复现与比较](reproducir.md)。

## `/statfish:calibrar`

```claude
/statfish:calibrar statfish/2026-12-03-agendar conteos.toml
```

用真实计数修正假设，不需要个人数据。见[用真实数据校准](calibrar.md)。

## `/statfish:patron`

```claude
/statfish:patron statfish/2026-12-03-agendar H-R1
```

把一个已确认的发现变成共享目录中的一个条目，让下一次运行在其他产品中也去查找它。需要克隆插件的仓库。见[扩展 Statfish](ampliar.md)。

## 智能体

每个智能体都在自己的上下文中工作，看不到其他智能体的回答。

| 智能体 | 数量 | 做什么 | 能使用什么 |
|---|---|---|---|
| `statfish:explorador` | 每个文件批次一个 | 阅读自己的批次，用 `archivo:línea` 记下发现，并回答每个摩擦点候选 | 读取和搜索文件，并保存自己的回答 |
| `statfish:elicitador` | 五个 | 为每个没有公开来源的假设提出范围 | 保存自己的回答。它什么都不读，因此看不到其他人的回答 |
| `statfish:revisor` | 三个 | 标出说不通的人。至少两个审阅代理都标出的才计入 | 读取样本并保存自己的回答 |

每个智能体都在运行中保存自己的文件，这样中断也不会丢失它的工作。它们都不会改动数字，也不会写入你的代码。探索代理和审阅代理使用 Sonnet，成本更低。
