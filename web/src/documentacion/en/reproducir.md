# Reproduce and compare

## Reproduce a run

```bash
statfish reproducir statfish/2026-12-03-agendar
```

It recomputes everything in a temporary folder, with the same seed, and compares each output with the saved one. It uses neither the network nor a language model. It ends with one of these answers:

| Answer | What it means |
|---|---|
| `reproducible: the same bytes` | The outputs are identical |
| `reproducible: the same bytes (in the images, the same pixels)` | The same, with rendering. For a PNG the pixels are compared, because its compression depends on the system |
| `NOT reproducible: some outputs differ` | Something changed. The list above says which file |

If it is not reproducible, first check whether the output names inputs that changed. If you edited `modelo.toml`, the old outputs no longer match and `statfish correr` is enough. If no input changed, compare the engine versions shown on the first line.

The command exits with code 1 when there are differences, so it works in continuous integration.

## Check the evidence after changing the code

The same command looks for each citation again in your current commit:

| Status | What it means | What to do |
|---|---|---|
| `vigente` | The excerpt is still on that line | Nothing |
| `desplazada` | The excerpt moved | Use the new citation it suggests |
| `vencida` | The excerpt is gone | Check: maybe someone fixed the friction |

The citations of a related repository are looked up in that repository. A current citation whose excerpt is only a comment is flagged separately: the code does not contradict it, but it does not prove it either.

If the evidence of a finding expires, the engine says so. With `/statfish:reproducir`, Claude Code also reads the current code and tells you whether the friction is still there. The finding becomes `resuelto` only if you confirm it.

## Compare two runs

It shows what changed after a fix, or between two versions of your product:

```bash
statfish comparar statfish/2026-12-03-agendar statfish/2026-12-03-agendar-semilla-7
```

```text
| Metric | 2026-12-03-agendar | 2026-12-03-agendar-semilla-7 | Difference (pp) |
|---|---|---|---|
| perdida | 21.48% | 21.61% | 0.13 |
| solicitudes | 50.46% | 50.33% | −0.14 |
| whatsapp | 12.82% | 12.88% | 0.06 |

JSD of the outcomes: 0.0000 · of the profiles: 0.0000 (threshold 0.05)
Top three frictions: R4, R3, R1 → R4, R3, R1
```

The columns carry the name of each folder. In this example the model is the same and only the seed changes: the differences are noise from the draw. A real change clearly exceeds them, or moves the order of the frictions.

## Change the seed

```bash
statfish correr statfish/2026-12-03-agendar --semilla 7
```

It overwrites the outputs of that run. To keep both, copy the folder first.
