## Lectura

**De cada 100 personas que llegan a Taller Brisa, {{objetivos.categorias.logra.valor|pp:1}} logran lo que vinieron a
buscar** (de {{objetivos.categorias.logra.p5|pp:1}} a {{objetivos.categorias.logra.p95|pp:1}}). Otras
{{objetivos.categorias.otra_ruta.valor|pp:1}} lo logran por WhatsApp. **{{metricas.perdida|pp:1}} de cada 100 se pierden
por el código** (de {{intervalos.perdida.p5|pp:1}} a {{intervalos.perdida.p95|pp:1}}).

**Las fricciones que más restan se ven en la portada.** El botón gris del plan premium lo encuentra el
{{visual.pantallas.inicio.360x800.cta_premium.encuentra|pct:0}} en el celular (R10, {{reglas.R10.perdida|mil:1}} de cada
1.000 llegadas), y el botón «Agendar» de la cabecera queda dentro del menú (R9, {{reglas.R9.perdida|mil:1}} de cada
1.000).

**Las del envío pesan menos, pero son las que nadie ve.** Con un bloqueador, el botón no hace nada (R3,
{{reglas.R3.perdida|mil:1}} de cada 1.000). Con una red lenta o un error del servidor, queda en «Enviando…» (R5,
{{reglas.R5.perdida|mil:1}}, y R4, {{reglas.R4.perdida|mil:1}}): parte de esas personas se va creyendo que envió la
solicitud.

**Nueve de las diez fricciones se comprobaron en un navegador**: el flujo normal llega siempre y, con la condición, no
llega nunca. La décima es un contraste, y la mide el render.

Con los diez arreglos juntos, la pérdida por código baja de {{hipotesis.base.perdida|pct}} a
{{hipotesis.todos.perdida|pct}}, y quienes logran su objetivo suben de {{hipotesis.base.objetivos.logra|pct}} a
{{hipotesis.todos.objetivos.logra|pct}}.

**El boca a boca cambia poco el total, y no se sabe hacia dónde.** Con {{contagio.rondas}} rondas, quienes envían una
solicitud pasan de {{contagio.metricas.solicitudes.sin|pct}} a {{contagio.metricas.solicitudes.con|pct}}, pero la
diferencia va de {{contagio.metricas.solicitudes.diferencia_p5_p95.0|pp:1}} a
{{contagio.metricas.solicitudes.diferencia_p5_p95.1|pp:1}} puntos: ni su signo es seguro. La pérdida por código baja
porque parte de quienes oyeron algo malo ya no lo intentan. Más firme es qué se cuenta en contra: R10, con
{{contagio.reglas.R10.adversa|mil:1}} personas convencidas en contra de cada 1.000 llegadas, queda primera en el
{{contagio.robustez.top1.R10|pct:0}} de los sorteos, y R9 está entre las tres primeras en el
{{contagio.robustez.top3.R9|pct:0}}. Los supuestos del contagio son los menos informados del modelo.

### Lo que el código no ve

Quién llega, con qué intención, cuántos usan un bloqueador y cuánto tarda el servidor. Son priors ilustrativos: lo que
sostiene el modelo es qué fricciones existen y cuánto cambia al arreglarlas, no el nivel.
