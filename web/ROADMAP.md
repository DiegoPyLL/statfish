# Estándar Volutus: roadmap para cualquier sitio web
 
> Las tecnologías y prácticas de Volutus, ordenadas para integrarlas en
> cualquier sitio web, de cero a producción y con calidad comprobable: desde el
> alcance firmado hasta la mantención. No es una copia de volutus.cl: es lo que
> todo sitio que hace Volutus lleva por dentro, sea una landing, un sitio de
> empresa o un blog. Todo parte en `[ ]`.
>
> Proyecto: `{nombre}` · Dominio: `{dominio}` · Cliente: `{cliente}` ·
> Nivel contratado: `{B | P | E}` · Inicio: `{DD-MM-AAAA}`
 
## Cómo se usa
 
1. Un proyecto creado desde la plantilla ya lo trae en la raíz; en otro
   repo, copiarlo como `ROADMAP.md`.
2. Rellenar la cabecera y **borrar los puntos de un nivel no contratado**. Un
   roadmap con puntos que nadie va a hacer es ruido.
3. Marcar cada punto al cerrarlo con su fecha y dónde vive:
   - `[x]` **hecho**: *DD-MM-AAAA · archivo o panel*.
   - `[~]` **a medias**: qué falta para cerrarlo.
   - `[ ]` **pendiente**.
4. Un punto se cierra **solo con su comprobación**, no porque «ya se hizo».
5. Las etapas van en orden de dependencia: no se diseña (3) sin brief (1) ni
   contenido (2), ni se mide (15) sin lanzar bien (14).
**Niveles**
 
| Nivel | Para qué sitio | Horas de calidad |
| --- | --- | --- |
| **B** Base | Todo sitio, incluso una landing de una página. No se negocia | ≈ 74–112 |
| **P** Profesional | Sitio de empresa que vive de ser encontrado y de convertir | + 51–76 (≈ 125–188) |
| **E** Excelencia | Cliente que exige auditoría, agentes de IA o seguridad reforzada | + 15–26 (≈ 140–214) |
 
**Prioridad**: 🔴 crítico · 🟠 alto · 🟡 medio · ⚪ bajo.
 
**Horas**: un desarrollador junior con asistente de IA, sin reuniones ni
holgura. Cubren el sistema y la calidad; **no** incluyen maquetar cada página
ni escribir cada artículo (eso va por página, anexo A). Con el kit Volutus
listo, buena parte del nivel B se integra en vez de construirse (anexo B).
 
**Fuera de alcance**: juegos, gráficos en canvas, marcas animadas,
calculadoras y cualquier pieza que no sea parte de un sitio web normal. Si un
cliente los pide, se cotizan aparte y no entran en este roadmap.
 
## Resumen
 
| Etapa | B | P | E |
| --- | --- | --- | --- |
| 0. Arranque y alcance | 4 | 0,5 | 0 |
| 1. Estrategia y reglas | 5–7 | 1,5–2,5 | 2–3 |
| 2. Contenido | 6,5–12,5 | 3–4 | 0 |
| 3. Fundamentos de diseño | 6,5–9,5 | 7,5–10,5 | 2–3 |
| 4. Arquitectura y rendimiento | 6–10 | 3,5–6,5 | 0,5–1 |
| 5. Responsive, accesibilidad y Safari | 6,5–11 | 3 | 1–2 |
| 6. SEO técnico | 7–10 | 3,5–5,5 | 4–6 |
| 7. Agentes de IA | 2,5–4,5 | 1–2 | 2–4 |
| 8. Dominio, hosting y correo | 3,5–5,5 | 2 | 1,5–2,5 |
| 9. Seguridad y legal | 8,5–11,5 | 6–8 | 2–4 |
| 10. Código y flujo de trabajo | 4–5,5 | 5,5–8,5 | 0 |
| 11. Skills y agentes | 1 | 5,5–10,5 | 0 |
| 12. Conversión | 4,5–6,5 | 3–5 | 0 |
| 13. Presencia fuera del sitio | 2,5–4 | 4,5–5,5 | 0 |
| 14. Lanzamiento | 2,5–3,5 | 0 | 0 |
| 15. Medición, entrega y mantención | 3,5–5,5 | 1–1,5 | 0 |
| **Total por nivel** | **≈ 74–112** | **≈ 51–76** | **≈ 15–26** |
 
Continuo, aparte: un artículo al mes (3–4 h), seguimiento en IAs (1 h al mes),
revisión trimestral (0,5–1 h).
 
## Línea base
 
Medir el día del lanzamiento y repetir cada trimestre.
 
| Medición | Herramienta | Lanzamiento | Trimestre 1 | Meta B / E |
| --- | --- | --- | --- | --- |
| Lighthouse móvil, portada (producción) | PageSpeed Insights | | | ≥ 95 / 100 |
| Lighthouse móvil, página interior | PageSpeed Insights | | | ≥ 95 / 100 |
| LCP · CLS · INP | PageSpeed, datos de campo | | | < 2,5 s · < 0,1 · < 200 ms |
| Cabeceras | securityheaders.com, Mozilla Observatory | | | A / A+ |
| TLS | SSL Labs | | | A / A+ |
| `http://`, `www` y barra final → 301 | `curl -I` | | | Las tres en 301 |
| Correo (SPF, DKIM, DMARC) | mail-tester.com, `dig` | | | 10/10 · `p=reject` |
| DNSSEC / CAA | `dns.google`, `dig CAA` | | | Activos (P) |
| JS y CSS por página (gzip) | DevTools, build | | | < 50 KB JS · sin CSS sin usar > 10 KB |
| Rastreadores de buscadores e IA | `curl -A` con su user-agent | | | 200 |
| Indexación | Search Console, Bing | | | Todas las indexables |
 
## Cronología
 
| Fecha | Hito |
| --- | --- |
| | Primer commit |
| | Brief cerrado y aprobado |
| | Contenido aprobado |
| | Diseño aprobado |
| | Lanzamiento |
| | Entrega al cliente |
 
## Decisiones de stack
 
Rellenar al inicio. La columna «Estándar Volutus» es el stack que la empresa
ya probó en producción: cambiarlo exige una razón escrita en el registro de
decisiones (por ejemplo, un cliente que ya tiene WordPress o Google Workspace).
 
| Capa | Estándar Volutus | Elegido | Por qué |
| --- | --- | --- | --- |
| Build | Vite + React solo en el build, prerender a HTML por ruta (o Astro) | | |
| Estilos | CSS puro con tokens, incrustado | | |
| Cliente | JavaScript vanilla en módulos, cada parte arranca sola | | |
| Tipografía | woff2 autoalojado, subconjunto latino | | |
| Hosting | Cloudflare Workers con Static Assets | | |
| Formulario | Worker + Turnstile + rate-limit + Resend | | |
| Correo | Zoho Mail o Google Workspace (bandeja) + Resend (envío) | | |
| SEO | JSON-LD, Open Graph, sitemap generados desde una sola fuente | | |
| Calidad | ESLint, Playwright (Chromium y WebKit), Lighthouse CI | | |
| Agentes | CLAUDE.md + skills propias | | |
| Medición | Conteo en el backend, sin cookies | | |
| Edición del cliente | Ninguna (cambios por pedido) · CMS headless · Markdown en el repo | | |
 
---
 
## Etapa 0: Arranque y alcance
 
Lo que más proyectos de cliente rompe, antes de escribir una línea de código.
 
- [ ] 🔴 B **Alcance firmado**: páginas, funciones, lo que **no** incluye,
  rondas de cambios (dos), qué entrega el cliente y cuándo, y fecha. *2 h.*
  Comprobación: documento firmado por ambas partes.
- [ ] 🔴 B **Propiedad del cliente**: dominio, hosting, correo y cuentas a su
  nombre, con acceso delegado al equipo. *1 h.* Comprobación: el cliente
  figura como titular en el registrador (NIC Chile) y como dueño en el hosting.
- [ ] 🟠 B **Accesos en un gestor de contraseñas** compartido; ninguna clave
  por chat o correo. *0,5 h.*
- [ ] 🟠 B **Repositorio** con README mínimo y la propiedad del código según
  el contrato. *0,5 h.*
- [ ] 🟡 P **Calendario con hitos** y una persona del cliente que aprueba.
  *0,5 h.*
## Etapa 1: Estrategia y reglas del proyecto
 
Para qué existe el sitio, a quién le habla y con qué reglas se decide.
 
- [ ] 🔴 B **Reglas del agente y del equipo** (`CLAUDE.md`): prioridades en
  orden (por defecto: SEO, rendimiento, simplicidad, seguridad, responsive,
  Safari), criterios para aceptar un cambio, y la regla de que toda fuente de
  verdad vive en el repo, no en notas locales. *1–2 h.*
- [ ] 🔴 B **Brief**: qué es la página, la única acción, quién llega y desde
  dónde (dispositivo y canal), sus tres a cinco dudas en sus palabras, la
  promesa y su prueba, a quién no se le habla. *3–4 h.* Comprobación: ninguna
  sección vacía sin su pregunta abierta escrita.
- [ ] 🟠 B **Indicadores de éxito** con número y plazo (ej. «6 mensajes reales
  en 3 meses»), confirmados por el cliente. *0,5 h.*
- [ ] 🟡 B **Instrucciones de commit**: idioma, imperativo, agrupados.
  *0,5 h.*
- [ ] 🟠 P **Registro de decisiones** numeradas dentro del brief, con fecha y
  razón. *0,5 h para armarlo; continuo.*
- [ ] 🟡 P **Revisión de competencia**: tres a cinco sitios del rubro, qué
  hacen bien y mal. Se aprende de ellos, no se copian. *1–2 h.*
- [ ] 🟡 E **Perfiles sintéticos** de visitantes para encontrar las dudas que
  la página no responde. *2–3 h.*
## Etapa 2: Contenido
 
Contenido antes que forma: el diseño se hace sobre textos reales.
 
- [ ] 🔴 B **Textos de todas las páginas** aprobados por el cliente antes del
  diseño final. *4–8 h.* Comprobación: `grep -ri "lorem"` sobre el build no
  encuentra nada.
- [ ] 🟠 B **Las dudas del brief respondidas en el texto**: qué hacen, cuánto
  cuesta (aunque sea «desde»), cuánto tarda y qué tiene que entregar el
  cliente. *1–2 h.*
- [ ] 🟠 B **Imágenes reales** con derechos claros; nada de stock reconocible
  donde importa la confianza. *1–2 h.*
- [ ] 🟡 B **Identidad legal y de contacto** (razón social, RUT, correo,
  teléfono, ciudad) idéntica en todo el sitio y fuera de él. *0,5 h.*
- [ ] 🟡 P **Preguntas frecuentes** por servicio, con las dudas reales del
  brief. *2–3 h.*
- [ ] 🟡 P **Guía de voz**: tú o usted, palabras prohibidas, largo de frases.
  *1 h.*
## Etapa 3: Fundamentos de diseño
 
Cada pieza con una regla escrita, para que la página 20 se vea como la 1.
 
- [ ] 🟠 B **Tipografía autoalojada** en woff2, subconjunto, `font-display:
  swap` y respaldos locales con métricas ajustadas. *1–2 h.* Comprobación: CLS
  0 al cargar las fuentes.
- [ ] 🟠 B **Escala de texto** cerrada y como máximo **cuatro niveles de
  título**. *1 h.*
- [ ] 🟠 B **Tokens de color** con contraste AA (4,5:1 en texto). *1–2 h.*
  Comprobación: Lighthouse sin fallos de contraste.
- [ ] 🟡 B **Espaciado** en múltiplos de 4, contenedor máximo y lectura entre
  60 y 75ch. *0,5 h.*
- [ ] 🟠 B **Dos estilos de botón como máximo**, con todos sus estados (reposo,
  hover, foco, activo, deshabilitado, cargando). *1–2 h.*
- [ ] 🟡 B **Movimiento** con curvas y tiempos compartidos, y
  `prefers-reduced-motion` respetado en cada animación. *1 h.*
- [ ] 🟡 B **`DESIGN.md`**: resumen del sistema tal como quedó implementado.
  *1 h.*
- [ ] 🟠 P **Una sola voz visual**: todas las secciones con la misma
  tipografía, radios y colores. Si una sección «juega» con otro estilo, que
  sea una decisión escrita, no un accidente. *2–3 h.*
- [ ] 🟡 P **Presupuesto de movimiento**: una animación protagonista por
  pantalla, escrito en `DESIGN.md`. *0,5 h.*
- [ ] 🟡 P **Iconografía coherente** (un solo set o propia) y favicon en
  todos los tamaños (SVG, 32, 180, 512). *2–3 h.*
- [ ] 🟡 P **Kit de marca**: logo SVG y PNG claro y oscuro, avatar cuadrado,
  plantilla de tarjeta OG y firma de correo. *3–4 h.*
- [ ] 🟡 E **Versión para compartir** del sistema (artefacto publicado o PDF)
  para el cliente y sus proveedores. *2–3 h.*
## Etapa 4: Arquitectura y rendimiento
 
- [ ] 🔴 B **Un HTML completo por ruta** (estático o prerenderizado): el
  contenido no depende de JavaScript. *2–4 h.* Comprobación: `curl` de cada
  ruta trae el texto completo.
- [ ] 🟠 B **Una plantilla** para todas las páginas y metadatos desde una sola
  fuente. *1–2 h.*
- [ ] 🟠 B **Imágenes AVIF o WebP** con `srcset`, `width` y `height`,
  `loading="lazy"` fuera de la primera pantalla y `fetchpriority="high"` en la
  del LCP. *1–2 h.* Comprobación: CLS 0, LCP < 2,5 s.
- [ ] 🟠 B **Caché inmutable** de un año para los assets con hash; el HTML,
  sin caché larga. *0,5 h.*
- [ ] 🟠 B **Presupuesto de JavaScript**: < 50 KB gzip en el cliente, cada
  parte arranca por separado y lo pesado se descarga al pedirlo. *1 h.*
- [ ] 🟠 B **Lighthouse móvil ≥ 95 en producción**, no solo en local. *0,5 h.*
- [ ] 🟠 P **CSS crítico incrustado y solo el de la página**: base común más
  los componentes que renderiza cada ruta. *3–6 h.* Comprobación: Lighthouse
  sin «unused CSS».
- [ ] 🟡 P **Precargar solo las fuentes** de la primera pantalla de cada
  página. *0,5 h.*
- [ ] 🟡 E **Speculation Rules** para precargar los enlaces internos al pasar
  el cursor, con respaldo normal en Safari. *0,5–1 h.* Comprobación: la
  navegación entre páginas no muestra carga en Chrome.
## Etapa 5: Responsive, accesibilidad y Safari
 
- [ ] 🔴 B **Anchos de prueba**: 360, 390, 820, 1180 y 1440 px, sin
  desbordamiento horizontal. *2–3 h.*
- [ ] 🔴 B **La acción principal a un toque en el teléfono** desde cualquier
  altura. Ningún enlace importante desaparece en S sin un menú que lo recoja.
  *1–2 h.* Comprobación: en 360 y 390 px el contacto está siempre visible o a
  un toque.
- [ ] 🔴 B **Accesibilidad de fábrica, sin widget**: enlace para saltar al
  contenido, foco visible, etiquetas visibles en el formulario (no solo
  placeholder), `aria-live` en los mensajes, textos alternativos que
  describen, títulos en orden. *2–3 h.* Comprobación: Lighthouse
  Accessibility 100 y el flujo completo con teclado.
- [ ] 🟠 B **Safari e iOS**: `svh`/`dvh`, zonas seguras, campos de 16 px
  (sin zoom), `@supports` ante lo que falte. *1–2 h.*
- [ ] 🟠 B **Prueba en un iPhone real** con Safari. *0,5–1 h.*
- [ ] 🟠 P **WebKit de Playwright** en anchos de iPhone y iPad, como pantalla
  táctil. *1 h.*
- [ ] 🟡 P **Lector de pantalla real** (VoiceOver) en el flujo del formulario.
  *1 h.*
- [ ] 🟡 P **Impresión** (`@media print`): contenido completo y quieto.
  *0,5 h.*
- [ ] 🟡 P **Video servido por partes** (`Range`), si el sitio tiene video:
  Safari lo exige. *0,5 h.*
- [ ] 🟡 E **iPad real y un Android de gama baja**: lo que Playwright no
  reproduce. *1–2 h.*
## Etapa 6: SEO técnico
 
- [ ] 🔴 B **Título (≤ 60) y descripción (≤ 155) únicos** por página, desde
  una sola fuente. *1 h.*
- [ ] 🔴 B **Una sola URL por página**: `http` → `https`, `www` → apex (o al
  revés) y barra final, todos en 301; canonical igual en `<link>`, sitemap y
  `og:url`. *1 h.* Comprobación: `curl -I` en las tres variantes.
- [ ] 🟠 B **`sitemap.xml`** con `lastmod` real (el build falla si falta),
  **`robots.txt`** y `noindex` en error y «gracias». *1 h.*
- [ ] 🟠 B **Datos estructurados**: Organization o LocalBusiness con datos
  legales, WebSite, BreadcrumbList; y por tipo de página, Service, Article,
  FAQPage. *2–3 h.* Comprobación: Rich Results Test y validator.schema.org sin
  errores.
- [ ] 🟠 B **Open Graph y Twitter Card** con imagen de 1200 × 630 por página,
  generada por script. *1–2 h.*
- [ ] 🟠 B **404 real** (estado 404) y **mapa de redirecciones 301** desde el
  sitio anterior, si existía. *1–2 h.* Comprobación: ninguna URL antigua
  indexada devuelve 404.
- [ ] 🟠 P **Enlaces internos**: portada → servicios → artículos y vuelta;
  ninguna página huérfana. *1–2 h.*
- [ ] 🟡 P **Logo de 512 px** para el grafo. *0,5 h.*
- [ ] 🟠 P **Personas en el grafo**: un `Person` por socio o autor con
  `sameAs`, y firma con nombre en los artículos. *2–3 h.*
- [ ] 🟠 P **Contenido con intención de compra**, uno al mes, empezando por
  «¿Cuánto cuesta {servicio} en {ciudad}?». *3–4 h cada uno, aparte.*
- [ ] 🟠 E **Primer caso de cliente** con su permiso y sus números. *4–6 h.*
- Las preguntas frecuentes van como FAQPage aunque Google ya no muestre el
  resultado enriquecido salvo a sitios de gobierno y salud: las leen
  buscadores y modelos.
## Etapa 7: Agentes de IA
 
- [ ] 🟡 B **Rastreadores de IA con paso**, salvo decisión explícita del
  cliente: `robots.txt` con Content Signals y la CDN alineada (en Cloudflare,
  AI Crawl Control y el `robots.txt` gestionado). *0,5 h.* Comprobación:
  `curl -A GPTBot` y `-A ClaudeBot` reciben 200.
- [ ] 🟡 B **Respuestas citables**: en cada página clave, un primer párrafo que
  responde el título en dos o tres frases, y los precios en texto. *2–4 h.*
- [ ] 🟡 P **`llms.txt`** generado desde la misma fuente que el sitemap.
  *1–2 h.*
- [ ] 🟡 E **WebMCP declarativo**: cada `<form>` anotado, y lo que envía un
  agente pasa por la misma validación que lo de una persona. *2–4 h.*
- [ ] 🟡 E **Seguimiento mensual**: diez preguntas fijas en ChatGPT, Gemini,
  Claude, Perplexity y Copilot; anotar si aparece el sitio y con qué fuente.
  *1 h al mes.*
- [ ] ⚪ E **`llms-full.txt`**, solo si el seguimiento muestra que los modelos
  no encuentran el contenido. *2–3 h.*
- `/.well-known/ai-catalog.json`: especificación en desarrollo. Esperar.
## Etapa 8: Dominio, hosting y correo
 
- [ ] 🔴 B **Hosting estático o en el borde** con HTTPS, HTTP/3 y Brotli.
  *1–2 h.*
- [ ] 🔴 B **HTTPS obligatorio y TLS mínimo 1.2.** *0,25 h.*
- [ ] 🔴 B **Despliegue automático** al hacer merge en `main` y una vista
  previa por rama, sin tokens del hosting guardados en GitHub si se puede.
  *1 h.*
- [ ] 🟠 B **Correo del dominio**: MX, SPF, DKIM de **cada** proveedor que
  envía y DMARC en `p=none` → `quarantine` → `reject` tras cuatro semanas
  limpias. *1–2 h.* Comprobación: mail-tester 10/10.
- [ ] 🟠 B **Subdominios de prueba cerrados** (`workers.dev`, `*.pages.dev`,
  `*.netlify.app`) o con `noindex`: no sirven el sitio sin las reglas de
  seguridad. *0,25 h.*
- [ ] 🟠 P **DNSSEC** (DS cargado en el registrador) y **CAA** con `iodef`.
  *0,5 h + espera.* Comprobación: `dns.google/resolve?name={dominio}&type=DS`
  con `AD=true`.
- [ ] 🟡 P **HSTS con `includeSubDomains`** tras inventariar subdominios, y
  `preload` dos semanas después sin quejas. *0,5 h.*
- [ ] 🟡 P **Observabilidad y alertas**: los errores del backend quedan
  registrados y avisan por correo; alertas de certificado y DDoS. *1 h.*
- [ ] ⚪ E **MTA-STS y TLS-RPT.** *1–2 h.*
- [ ] ⚪ E **Página de 5xx propia.** *0,5 h.*
## Etapa 9: Seguridad y legal
 
- [ ] 🔴 B **Cabeceras desde una sola fuente** para el hosting y el backend:
  CSP estricta sin scripts en línea, HSTS, `nosniff`, Referrer-Policy,
  Permissions-Policy, COOP, CORP y `frame-ancestors`. *2–3 h.* Comprobación:
  securityheaders.com y Mozilla Observatory en A o más.
- [ ] 🔴 B **Formulario endurecido**: validación compartida entre cliente y
  servidor, mismo origen, tope de tamaño y de tipo antes de leer, rate-limit
  por IP, trampa para robots, limpieza de caracteres de control y CAPTCHA
  (Turnstile) que **falla cerrado** fuera de `localhost`. *3–4 h.*
  Comprobación: la lista de abuso del anexo C, todo rechazado.
- [ ] 🔴 B **Secretos fuera del repo** y ningún dato personal en los logs.
  *0,5 h.*
- [ ] 🔴 B **Política de privacidad real** (en Chile, Ley 21.719, vigente desde
  el 1 de diciembre de 2026): qué datos, para qué, cuánto tiempo, quiénes los
  tratan y cómo ejercer los derechos. *2–3 h.*
- [ ] 🟠 B **Terceros al mínimo**: cada script externo con su razón escrita.
  Sin analítica con cookies si no hace falta; si hay cookies no esenciales,
  consentimiento antes de cargarlas. *0,5 h.*
- [ ] 🟠 B **Dependabot, secret scanning y push protection** activos.
  *0,5 h.*
- [ ] 🟠 P **Retención en los proveedores** (correo, envío, logs) igual a la
  que dice la política. *1 h.*
- [ ] 🟠 P **Registro de actividades de tratamiento** y contratos con los
  encargados (hosting, correo, envío). *2–4 h.*
- [ ] 🟡 P **`security.txt`** con contacto y vencimiento anotado en el
  calendario. *0,5 h.*
- [ ] 🟡 P **Rate-limit también en el WAF**, antes de llegar al backend.
  *0,5 h.*
- [ ] 🟡 P **Prueba semanal automática** del formulario de punta a punta que
  avise si deja de llegar el correo. *2 h.*
- [ ] ⚪ E **Trusted Types** (`require-trusted-types-for 'script'`), probando
  que no se rompan el bundle ni el CAPTCHA. *1–2 h.*
- [ ] 🟡 E **OWASP ZAP *baseline*** contra la vista previa. *1–2 h.*
## Etapa 10: Calidad del código y flujo de trabajo
 
- [ ] 🔴 B **Linter sin avisos** y build que falla ante cualquier error.
  *0,5–1 h.*
- [ ] 🔴 B **CI en cada PR**: lint, build y verificación. *2–3 h.*
- [ ] 🟠 B **`main` protegida**: PR obligatorio con el CI en verde. *0,5 h.*
- [ ] 🟠 B **README**: arquitectura, comandos y cómo publicar contenido.
  *1 h.*
- [ ] 🟠 P **Verificación automática con Playwright** en Chromium y WebKit:
  medidas, enlaces rotos, foco, desbordamiento, contra una referencia.
  Cada comprobación nace de un fallo real y lo dice en un comentario.
  *4–6 h.*
- [ ] 🟠 P **Lighthouse CI con presupuesto**: falla si una categoría baja de la
  meta. *1–2 h.*
- [ ] 🟡 P **Actions fijadas por SHA.** *0,5 h.*
## Etapa 11: Skills y agentes (Claude Code)
 
Una skill bien elegida aplica el mismo criterio en cada sesión; de más, gasta
contexto y se activa donde no corresponde.
 
- [ ] 🟡 B **Hook de inicio de sesión** que instale dependencias, para que un
  agente en la nube pueda correr lint y build. *1 h.*
- [ ] 🟠 P **Skills propias**, hechas una vez y copiadas entre proyectos:
  `publicar-articulo`, `nueva-pagina`, `auditoria-seo`,
  `auditoria-seguridad` y `verificar-safari`. *1–2 h cada una la primera vez;
  0,5 h de adaptación después.*
- [ ] 🟡 P **Skills de terceros**: solo las que el proyecto usa, con origen y
  hash anotados; ninguna para clonar sitios ajenos. *0,5 h.*
- Usar las incluidas: `/security-review` en cada PR que toque backend o
  cabeceras, `/code-review` y `/simplify`.
 
### Agregar skills según la necesidad del repo
 
La plantilla trae solo lo que todo sitio usa: `seo`, `auditoria` y, como
submódulos, `impeccable` (diseño) y `emil` (animación). El resto entra cuando
el proyecto lo pide, no antes. Se marca la skill que entra y se borra la que
no aplica. Estos puntos no suman al resumen: cuentan solo si entran.
 
Cómo se agrega cada una: `.claude/skills/README.md`. Comprobación: la skill
aparece en el menú `/` o en `claude plugin list`.
 
- [ ] 🟠 **`backend`** si el sitio tiene formulario, Worker, API o base de
  datos: contratos, validación en el servidor, idempotencia y rate-limit.
  Origen: historial de la plantilla. *0,25 h.*
- [ ] 🟠 **`security`** si maneja datos personales, cuentas o pagos, o el
  cliente exige seguridad reforzada (E). Es la base de conocimiento a la que
  remite `SECURITY.md`. Origen: historial de la plantilla. *0,25 h.*
- [ ] 🟡 **`cloud`** si despliega más que hosting estático: colas, bases de
  datos administradas, varias regiones o IAM propio. Origen: historial de la
  plantilla. *0,25 h.*
- [ ] 🟡 **Skills de proceso** de [Superpowers](https://github.com/obra/superpowers)
  (`brainstorming`, `systematic-debugging`, `verification-before-completion`,
  `executing-plans` y otras) si el proyecto es largo, trabajan varias personas
  o hay agentes en paralelo. Origen: submódulo. *0,5 h.*
- [ ] ⚪ **`indice`** si conviven tres o más bases de conocimiento y no está
  claro cuál responde. Antes de regenerar su inventario, excluir de su
  recorrido los submódulos. Origen: historial de la plantilla. *0,5–1 h.*
## Etapa 12: Conversión
 
- [ ] 🔴 B **Una sola acción principal**, con correo y WhatsApp como
  alternativas. *0,5 h.*
- [ ] 🔴 B **Prueba en la primera pantalla**: el dato más fuerte bajo el
  titular (premio, cliente, cifra) y un segundo botón hacia los proyectos.
  *2–3 h.*
- [ ] 🟠 B **Precio o rango visible.** *1 h.*
- [ ] 🟠 B **Formulario corto**: solo los campos necesarios, mensaje de éxito
  claro y plazo de respuesta. *1–2 h.*
- [ ] 🟠 P **Caras junto al formulario**: quién responde, con foto y plazo.
  *1–2 h.*
- [ ] 🟡 P **Servicio ya marcado** al llegar desde su página. *1 h.*
- [ ] 🟡 P **Tarjeta para compartir con la marca**, no un logo sobre blanco.
  *1–2 h.*
## Etapa 13: Presencia fuera del sitio
 
Un dominio nuevo sin enlaces externos no sube solo con SEO técnico. Esta etapa
pesa más que cualquier ajuste de código.
 
- [ ] 🔴 B **Perfil de Empresa de Google** (como área de servicio si no hay
  local): ciudad, horario, WhatsApp y fotos. *1–2 h.*
- [ ] 🟠 B **Search Console y Bing Webmaster Tools** con el sitemap enviado,
  avisos activos e IndexNow. Bing alimenta Copilot, DuckDuckGo y parte de
  ChatGPT. *1 h.*
- [ ] 🟠 B **Enlaces desde lo propio**: redes del cliente, firma de correo y
  perfiles. *0,5–1 h.*
- [ ] 🟠 P **Apple Business Connect.** *1 h.*
- [ ] 🟠 P **Página de empresa en LinkedIn**, con los mismos datos que el
  sitio. *1 h.*
- [ ] 🟡 P **Directorios del rubro y gremiales** con datos idénticos. *2–3 h.*
- [ ] 🟠 P **Primeras reseñas reales**: pedirlas a clientes reales. Nunca
  inventadas ni compradas. *0,5 h + seguimiento.*
## Etapa 14: Lanzamiento
 
- [ ] 🔴 B **Lista de salida**, cada línea comprobada en producción y no en
  local. *2–3 h.*
  - [ ] Sin `noindex` heredado de la vista previa (el error más caro y más
        común).
  - [ ] Formulario enviado de punta a punta: el correo llega y no cae en spam.
  - [ ] 0 enlaces rotos; 404 responde 404; redirecciones en 301.
  - [ ] HTTPS, cabeceras y CSP presentes; nada se rompe en la consola.
  - [ ] Vista previa al compartir probada en WhatsApp y LinkedIn.
  - [ ] Favicon y título correctos en la pestaña.
  - [ ] Sitemap enviado a Search Console y Bing.
  - [ ] Medición de conversiones contando.
  - [ ] Volver a la versión anterior probado una vez (rollback).
- [ ] 🟠 B **Línea base anotada** el día del lanzamiento. *0,5 h.*
## Etapa 15: Medición, entrega y mantención
 
- [ ] 🟠 B **Conversiones sin datos personales**: contar en el backend cada
  envío correcto (servicio y canal), o analítica sin cookies. *1–2 h.*
- [ ] 🔴 B **Entrega al cliente**: accesos, cómo pedir o hacer cambios,
  documento de entrega y 30 minutos de explicación. *2–3 h.* Comprobación: el
  cliente entra solo a cada cuenta.
- [ ] 🟠 B **Mantención acordada por escrito** (qué incluye, cuánto cuesta, en
  cuánto se responde una caída) o dejada fuera de forma explícita. *0,5 h.*
- [ ] 🟡 P **Planilla de seguimiento** mensual. *0,5 h.*
- [ ] 🟡 P **Revisión trimestral**: repetir la línea base, comparar y poner
  este archivo al día. *0,5–1 h cada trimestre.*
| Cada | Qué | Dónde |
| --- | --- | --- |
| PR | Lint, build, verificación, Lighthouse CI, `/security-review` si toca seguridad | CI y Claude Code |
| Semana | Formulario de punta a punta, errores del backend, dependencias | CI, observabilidad, Dependabot |
| Mes | Search Console y Bing, preguntas fijas a las IAs, conversiones, un artículo | Planilla |
| Trimestre | Línea base, auditorías del anexo C, este archivo | `ROADMAP.md` |
| Año | Privacidad, `security.txt`, renovación de dominio | `ROADMAP.md` |
 
---
 
## Anexo A: Horas por página
 
Lo que el roadmap no cuenta, con el mismo criterio de horas.
 
| Pieza | Horas |
| --- | --- |
| Página simple (contacto, privacidad, gracias) | 1–3 |
| Página de contenido (nosotros, servicio con molde común) | 3–6 |
| Página de servicio con escena o diseño propio | 6–8 |
| Portada | 8–20 |
| Artículo (texto revisado, OG, enlaces) | 3–4 |
 
**Estimación del proyecto** = horas del nivel + suma de páginas.
 
## Anexo B: Kit Volutus
 
Las piezas que Volutus integra en cada sitio en vez de construirlas de nuevo.
Viven en un repo base de la empresa y se copian al proyecto.
 
| Pieza | Qué resuelve | Etapa |
| --- | --- | --- |
| Prerender a un HTML por ruta, con una plantilla y metadatos de una sola fuente | Contenido sin JavaScript, SEO y rendimiento | 4 y 6 |
| Tokens de CSS, escala de texto, dos botones y curvas de movimiento | Un sistema de diseño de partida que se ajusta a la marca del cliente | 3 |
| `seguridad.js`: cabeceras compartidas por el hosting y el backend | CSP, HSTS y el resto desde un solo archivo | 9 |
| Worker del formulario: validación compartida, Turnstile, rate-limit, Resend | Contacto seguro sin backend propio | 9 y 12 |
| Generadores de sitemap, JSON-LD, tarjetas OG y `llms.txt` | SEO y agentes de IA sin trabajo manual por página | 6 y 7 |
| `verificar.mjs` con Playwright (Chromium y WebKit) y Lighthouse CI | Responsive, Safari, enlaces y rendimiento comprobados en cada PR | 5 y 10 |
| CI, protección de `main`, Dependabot y Actions fijadas | Flujo de trabajo seguro desde el primer día | 10 |
| `CLAUDE.md` base, skills base (`seo`, `auditoria`, `impeccable`, `emil`) y skills propias | Las mismas reglas en cada sesión de agente | 1 y 11 |
| Lista de salida y lista de abuso | Lanzamiento y formulario comprobados igual en todo proyecto | 14 y anexo C |
 
| Se integra con el kit (0,25–0,5 h de ajuste por punto) | Se hace de nuevo en cada proyecto |
| --- | --- |
| Etapas 4, 8, 9 (técnico), 10 y 11 | Etapas 0, 1, 2 y 13 |
| Datos estructurados y OG (etapa 6) | Ajuste de diseño a la marca (etapa 3) |
| Lista de salida (etapa 14) | Conversión y prueba (etapa 12) |
 
Estimado: con el kit, el nivel B baja de ≈ 74–112 h a ≈ 40–60 h.
 
## Anexo C: Auditorías y lista de abuso
 
| Auditoría | Herramienta | Cada | Horas |
| --- | --- | --- | --- |
| Cabeceras y TLS | Mozilla Observatory, securityheaders.com, SSL Labs | Trimestre | 0,5 |
| Revisión del código | `/security-review` en cada PR de backend o cabeceras | PR | 0,25 |
| Dependencias | `pnpm audit` y Dependabot | Semana | Automática |
| Secretos | Secret scanning y push protection | Continuo | Automática |
| Escaneo dinámico (E) | OWASP ZAP *baseline* contra la vista previa | Trimestre | 1–2 la primera vez |
| Abuso del formulario | La lista de abajo, contra el entorno local | Semestre | 1 |
| DNS y correo | DS, CAA, informes DMARC | Trimestre | 0,5 |
| CDN | WAF, bots, rastreadores de IA, certificados | Semestre | 0,5 |
| Privacidad | Registro de tratamiento, retención y encargados | Año | 2 |
| Pentest externo | Una empresa de seguridad | Cuando el sitio maneje cuentas, datos de clientes o pagos | Según el caso |
 
**Lista de abuso del formulario.** Cada envío debe rechazarse:
 
- [ ] Desde otro origen.
- [ ] Sin token del CAPTCHA, o con el secreto ausente en producción.
- [ ] Cuerpo de 1 MB, o con `Content-Type` incorrecto.
- [ ] Sexto envío en un minuto desde la misma IP.
- [ ] Salto de línea en el nombre o el asunto (inyección de cabeceras).
- [ ] Trampa para robots rellena.
