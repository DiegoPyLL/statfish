# Leer el informe

Los ejemplos de esta sección vienen de Taller Brisa, un sitio de prueba. Las cifras son ilustrativas y no vienen de un caso real.

## Por dónde empezar

1. **Lectura.** Responde tu pregunta en prosa, con lo principal primero.
2. **Objetivos.** Cuántas personas logran lo que vinieron a hacer, en total y por perfil.
3. **Hallazgos y reglas.** Qué fricción del código pesa más, con su cita.
4. **Qué cambia si se arregla.** El efecto de cada arreglo sobre la misma población.
5. **Qué supuesto conviene medir.** El dato que más movería el resultado si lo tuvieras.

El resto del informe muestra de dónde salió todo: los perfiles, las pantallas, la coherencia, la cobertura y la evidencia. La coherencia dice si tres revisores leyeron las personas y cuántas marcas dejaron. Si dice «sin revisión de coherencia», nadie revisó si las combinaciones de personas tienen sentido.

## Las cuatro maneras de terminar

Cada persona se clasifica según su propio objetivo, no según si hizo clic en algo.

| Categoría | Qué significa | En el ejemplo, de cada 100 |
|---|---|---|
| Logra su objetivo | Llegó por la ruta que el producto previó | 47,2 (de 29,8 a 67,8) |
| Lo logra por otra ruta | Llegó por otro camino, como WhatsApp en vez del formulario | 12,8 (de 4,8 a 21,7) |
| Termina en otro objetivo | Pidió algo distinto de lo que buscaba | 3,2 (de 0,7 a 6,2) |
| No logra nada | Se fue, por el código o por decisión propia | 36,7 (de 24,8 a 51,1) |

## Qué dice un intervalo

Cada cifra lleva el rango en que cae al sortear todos los supuestos a la vez. En el informe va del percentil 5 al 95: en 9 de cada 10 sorteos, el resultado quedó ahí dentro.

- **Un intervalo ancho** dice que la cifra depende de supuestos que el código no puede confirmar. No la uses como nivel.
- **Dos intervalos que se cruzan** no prueban una diferencia. Para saber qué fricción pesa más, mira la robustez del orden.

## Fricciones y pérdida

Una fricción es una regla de tu código que puede hacer que alguien se vaya o se demore. El informe dice cuántas personas se pierden por cada una, de cada 1.000 que llegan. La pérdida de un camino se le asigna a la última fricción que tuvo.

**La robustez del orden** dice en qué parte de los sorteos cada fricción queda primera. En el ejemplo, dos se disputan el primer lugar con un 52 % y un 46 %: conviene tratarlas como un empate. Si una queda primera en el 95 %, el orden es firme.

## Qué cambia si se arregla

Cada hipótesis cambia una sola cosa del modelo y la mide con la misma población, así que la diferencia se debe solo al arreglo.

Mira dos columnas: cuánto baja la pérdida y cuánto sube el logro. No siempre coinciden. Hay gente que deja de toparse con una fricción y aun así se va, por razones que no están en el código.

## Qué supuesto conviene medir

La sensibilidad (método de Morris) recorre cada supuesto de un extremo al otro de su rango. La columna `μ*` dice cuántos puntos mueve el resultado. El primero de la lista es el dato real que más te conviene conseguir, y [calibrar](calibrar.md) lo incorpora.

## Opinión y contagio

Aparece solo si la corrida declara `[contagio]`. Compara cada métrica sin boca a boca y después de varias rondas, con su intervalo. Si el intervalo de la diferencia cruza el cero, el modelo no sabe si el boca a boca ayuda o perjudica.

La tabla «Qué se cuenta en contra» ordena las fricciones por cuántas personas convencen en contra, y dice con qué frecuencia cada una queda primera en los sorteos. Al final, una línea compara la fórmula con una simulación de personas una por una. Si pasa de 3 errores estándar, no uses esas cifras.

## Los perfiles

Un perfil agrupa a personas que viven el producto de manera parecida. Su ficha muestra la combinación más representativa de género, edad, nivel socioeconómico, nivel tecnológico, ubicación, objetivo, necesidad, dispositivo y pantalla. Es siempre una persona que existe en la población simulada, no un promedio.

La masa de un perfil es la parte de la población que representa. Un perfil con mala suerte y poca masa puede importar menos que uno regular con mucha.

## Las planillas y los borradores

- `salida/perfiles.csv` trae un perfil por fila y `salida/usuarios.csv`, una persona por fila. Se abren en cualquier hoja de cálculo.
- En `usuarios.csv`, las filas de tipo `cobertura` son personas raras a propósito, para probar combinaciones poco comunes. No las promedies con las demás sin usar su columna `peso`.
- `salida/issues/` trae un borrador por hallazgo, listo para convertirse en un issue. Al lado, `issues.json` dice con qué etiquetas se crea cada uno. Nada se publica sin tu confirmación.

Cada columna y cada marcador están en [Informe y marcadores](../../../plugins/statfish/referencias/informe.md).
