# Calibrar con datos reales

Si tienes conteos de tu producto, Statfish los usa para corregir sus supuestos. Entre más datos, más pesan frente al rango inicial.

## Qué datos sirven

**Solo conteos agregados:** cuántas veces pasó algo y cuántas no. Nunca correos, direcciones IP, nombres ni registros de personas.

Empieza por el supuesto que encabeza «Qué supuesto conviene medir» en el informe. Es el que más mueve el resultado.

## Escribir los conteos

Crea `conteos.toml`. Cada entrada apunta a un parámetro o a una distribución de `modelo.toml`:

```toml
[[conteos]]
parametro = "usa_whatsapp"
exitos = 38          # los que escribieron por WhatsApp
fracasos = 162       # los que no
fuente = "clics en WhatsApp, noviembre 2026"

[[conteos]]
distribucion = "canal"
n = { google = 120, redes = 50, directo = 20 }
fuente = "analítica del sitio, noviembre 2026"
```

El conteo debe medir lo mismo que el parámetro. Si `usa_whatsapp` habla de quienes no encontraron el botón, contar a todas las visitas lo distorsiona. Ante la duda, deja ese dato fuera.

## Aplicarlos

```bash
statfish calibrar statfish/2026-12-03-agendar --conteos conteos.toml
statfish correr statfish/2026-12-03-agendar
```

La primera orden muestra cuánto se movió cada supuesto y qué efecto tiene:

```text
| Parámetro | Prior p50 [p10–p90] | n | Posterior p50 [p10–p90] |
|---|---|---|---|
| usa_whatsapp | 25,00 % [12,00 %–40,00 %] | 200 | 19,41 % [16,02 %–22,92 %] |

Efecto en las métricas (p50, misma población):
  solicitudes: 50,47 % → 50,47 % (0,00 pp)
  whatsapp: 12,85 % → 11,59 % (−1,26 pp)
  perdida: 21,61 % → 22,73 % (1,11 pp)
```

Con 200 casos, el rango de `usa_whatsapp` se estrechó de 28 puntos a 7. La segunda orden escribe el informe calibrado. Si se detiene por un [marcador que no se resuelve](problemas.md#hay-marcadores-que-no-se-resuelven), esa frase del informe ya no aplica y hay que corregirla.

Con `/statfish:calibrar`, Claude Code te ayuda a asociar cada conteo con su parámetro y avisa cuando uno no calza.

## Volver atrás

Borra `calibracion.toml` de la corrida y vuelve a correr. Los supuestos originales siguen en `modelo.toml`.
