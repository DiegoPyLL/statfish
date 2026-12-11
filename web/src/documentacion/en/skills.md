# Skills and agents

Skills are the commands you type in Claude Code. The agents are launched by the skill on its own: you do not need to call them.

## `/statfish:simular`

```claude
/statfish:simular "Who fails to book, at which step and why?"
```

The whole run, from the question to the report. It is the only skill that Claude Code can also use on its own initiative, when you ask it to simulate users or to estimate what a fix changes.

## `/statfish:reproducir`

```claude
/statfish:reproducir statfish/2026-12-03-agendar
```

Recomputes a run, compares each output byte by byte and checks whether the citations still hold in your current code. Without an argument it uses the most recent run. See [Reproduce and compare](reproducir.md).

## `/statfish:calibrar`

```claude
/statfish:calibrar statfish/2026-12-03-agendar conteos.toml
```

Corrects the assumptions with real counts, without personal data. See [Calibrate with real data](calibrar.md).

## `/statfish:patron`

```claude
/statfish:patron statfish/2026-12-03-agendar H-R1
```

Turns a confirmed finding into an entry of the shared catalog, so that the next run looks for it in other products. It needs a clone of the plugin repository. See [Extend Statfish](ampliar.md).

## The agents

Each one works with its own context, without seeing the answers of the others.

| Agent | How many | What it does | What it can use |
|---|---|---|---|
| `statfish:explorador` | One per batch of files | Reads its batch, notes what it found with `archivo:línea` and answers each friction candidate | Read and search files, and save its answer |
| `statfish:elicitador` | Five | Proposes the range of each assumption that has no public source | Save its answer. It reads nothing, so it does not see the others’ answers |
| `statfish:revisor` | Three | Flags the people that make no sense. What at least two of them flag is counted | Read the sample and save its answer |

Each one saves its own file in the run, so that an interruption does not lose its work. None of them changes figures or writes in your code. The explorer and the reviewer use Sonnet, which costs less.
