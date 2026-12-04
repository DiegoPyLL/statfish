## Lectura

**De cada 100 personas que llegan a Taller Brisa, {{objetivos.categorias.logra.valor|pp:1}} logran lo que vinieron a
buscar** por la ruta prevista (intervalo de {{objetivos.categorias.logra.p5|pp:1}} a
{{objetivos.categorias.logra.p95|pp:1}}). Otras {{objetivos.categorias.otra_ruta.valor|pp:1}} lo logran por otra ruta
(WhatsApp), {{objetivos.categorias.otro_objetivo.valor|pp:1}} terminan pidiendo otra cosa y
{{objetivos.categorias.omite.valor|pp:1}} se van sin nada. **{{metricas.perdida|pp:1}} de cada 100 se pierden por el
código** ({{intervalos.perdida.p5|pp:1}} a {{intervalos.perdida.p95|pp:1}}).

**Cuántos encuentran cada botón se mide en el render**: el sitio se abrió en cinco tamaños de pantalla y sobre cada uno
se calculó el campo de atención (F16). En el celular (360x800), el botón de agendar de la cabecera no se ve porque queda
dentro del menú, y el de la portada lo encuentra el {{visual.pantallas.inicio.360x800.cta_portada.encuentra|pct:0}}. El
botón gris del plan premium lo encuentra el {{visual.pantallas.inicio.360x800.cta_premium.encuentra|pct:0}} en el
celular y el {{visual.pantallas.inicio.1366x768.cta_premium.encuentra|pct:0}} en un notebook (1366x768), donde además el
botón principal queda bajo el pliegue. Cada campo está en `salida/visual/` como imagen: la captura con la atención
encima y lo que encuentra cada elemento.

**Dos fricciones del código explican la mayor parte de la pérdida**, las dos verificadas en `archivo:línea`:

- **R4**, los botones de los planes con poco contraste: {{reglas.R4.perdida|mil:1}} de cada 1.000 llegadas se van. De
  quienes buscan el plan premium, {{objetivos.por_objetivo.plan_premium.otro_objetivo|pct}} terminan agendando la
  mantención básica: no es pérdida para el taller, pero no es lo que buscaban.
- **R3**, el botón de agendar dentro del menú colapsado bajo 768 px: {{reglas.R3.perdida|mil:1}} de cada 1.000 llegadas
  se van y {{reglas.R3.friccion|mil:1}} terminan en WhatsApp. Pesa más donde se espera: entre quienes entran desde el
  celular con nivel tecnológico bajo, {{perfiles.P3.reglas.R3.perdida|mil:0}} de cada 1.000 se van.

**R1**, el nombre que rechaza guion, punto y apóstrofo, pesa menos: {{reglas.R1.perdida|mil:1}} de cada 1.000 llegadas
se van en el formulario.

**R3 y R4 se disputan el primer lugar.** En {{robustez.n}} sorteos de los parámetros, R4 queda primera en pérdida en
el {{robustez.top1_perdida.R4|pct:0}} y R3 en el {{robustez.top1_perdida.R3|pct:0}}: cuál de las dos pesa más depende
de supuestos que el código no informa. R1 queda primera solo en el {{robustez.top1_perdida.R1|pct:0}} de los sorteos.

**Por perfil, los que menos logran su objetivo son los que buscan un plan**: la empresa con flota,
{{perfiles.P1.objetivos.logra.valor|pct:0}} (de {{perfiles.P1.objetivos.logra.p5|pct:0}} a
{{perfiles.P1.objetivos.logra.p95|pct:0}}), y quien busca el plan premium, {{perfiles.P2.objetivos.logra.valor|pct:0}},
contra {{perfiles.P5.objetivos.logra.valor|pct:0}} en el escritorio. Entre quienes buscan la mantención básica, el que
menos lo logra es el celular con nivel tecnológico bajo: {{perfiles.P3.objetivos.logra.valor|pct:0}}.

**Arreglar R3 es lo que más sube a quienes logran su objetivo**: de {{hipotesis.base.objetivos.logra|pct}} a
{{hipotesis.r3.objetivos.logra|pct}}. Arreglar R4 lo sube a {{hipotesis.r4.objetivos.logra|pct}} y es lo que más baja la
pérdida por código, de {{hipotesis.base.perdida|pct}} a {{hipotesis.r4.perdida|pct}}. Buena parte de esa baja es gente
que igual se va, pero ya no por una fricción del código: con buen contraste, el botón del plan premium lo encuentra el
{{visual.pantallas.inicio_r4.360x800.cta_premium.encuentra|pct:0}} en el celular, no todos. Las dos hipótesis no suponen
cuánto mejora cada botón: renderizan el arreglo (las variantes `inicio_r3` e `inicio_r4`, con el CSS del arreglo) y lo
miden. Arreglar R1 baja la pérdida a {{hipotesis.r1.perdida|pct}}. Esa es la «predicción» de Statfish: no un pronóstico
del mercado, sino cuánto cambia el modelo si cambia el código.

**Entre los supuestos, el que más mueve la pérdida es `{{morris.0.parametro|texto}}`**, con
{{morris.0.perdida.mu_estrella|pp:1}} puntos al recorrer su rango: la probabilidad de seguir buscando después de mirar
otra cosa. Decide cuántos dan con los botones grises, y es el primero que conviene medir; un mapa de calor o un test de
clics del sitio real lo dirían.

### Coherencia de las personas

Las tres cotas de coherencia se respetan en la población grande. Con NSE D o E, {{coherencia.0.muestra|pct}} buscan el
plan premium (cota: a lo más {{coherencia.0.maximo|pct:0}}); quien cotiza el plan empresa lo hace por su flota en el
{{coherencia.1.muestra|pct:0}} de los casos, y con NSE D o E navega desde el celular el {{coherencia.2.muestra|pct:0}}.
El plan empresa exige RUT de empresa, así que nadie sin empresa lo tiene como objetivo: es una restricción del modelo,
no una fricción.

### Lo que el código no ve

Quién llega, cuántos y con qué intención. La mezcla de objetivos, el nivel tecnológico, el uso de WhatsApp y los cuatro
parámetros de atención de F16 son priors con rango; el reparto por plataforma viene de StatCounter y las resoluciones de
pantalla son priors del demo. Sin datos del taller, el nivel de solicitudes no es una predicción: lo que sí sostiene el
modelo es el orden de las fricciones y cuánto cambia al arreglarlas.
