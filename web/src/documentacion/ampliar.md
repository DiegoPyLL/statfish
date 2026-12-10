# Ampliar Statfish y licencia

## El catálogo de patrones

Un patrón es una fricción que ya apareció en un producto y que conviene buscar en los demás. Cada corrida revisa los que aplican a tus tecnologías:

```bash
statfish patrones statfish/2026-12-03-agendar --buscar
```

El catálogo también guarda hipótesis descartadas, para no volver a proponerlas sin evidencia nueva.

| Patrón | Qué busca |
|---|---|
| `P-ANTIBOT-SILENCIO-SIN-JS` | Un filtro contra bots que responde «enviado» sin enviar nada |
| `P-ESTADO-PERDIDO-ENTRE-PAGINAS` | Un botón que lleva a un formulario de otra página y pierde lo ya elegido |
| `P-MISMO-TEXTO-DOS-DESTINOS` | El mismo texto de botón que lleva a lugares distintos |
| `P-NOMBRE-SOLO-LETRAS` | Un campo de nombre que rechaza guion, punto o apóstrofo |
| `P-RESPUESTA-SIN-JS-SIN-ENLACE` | Una respuesta sin JavaScript que pierde lo escrito |
| `P-TURNSTILE-SIN-ESPERA` | Un envío que no espera la verificación de Turnstile |
| `P-WEBMCP-SIN-ORIGIN-TRIAL` | Anotaciones WebMCP sin el token que las activa |

Para sumar uno, confirma el hallazgo en tu corrida y usa `/statfish:patron` con un clon del repositorio. El skill escribe el archivo, lo verifica y te muestra el cambio. El commit y el pull request se hacen solo si lo confirmas.

## Las anclas

Un ancla es una cifra pública con su fuente, su período y su vencimiento. Para ver las que trae el plugin:

```bash
statfish anclas --pais CL
```

Hoy el registro cubre Chile. En otro país Statfish funciona igual: Claude Code consulta la fuente y la guarda en la corrida, o usa un rango si no hay una. El formato está en [Fuentes](../../../plugins/statfish/referencias/fuentes.md).

## Desarrollar el plugin

Clona el repositorio y carga el plugin sin instalarlo. Los cambios se aplican en la siguiente sesión:

```bash
git clone https://github.com/DiegoPyLL/statfish
claude --plugin-dir ./statfish/plugins/statfish
```

| Carpeta de `plugins/statfish/` | Qué guarda |
|---|---|
| `skills/` y `agents/` | Las instrucciones de cada skill y cada agente |
| `motor/statfish/` | El motor, en Python sin dependencias |
| `render/` | Los scripts de Playwright: el render y el comprobador |
| `datos/` | Las anclas y el catálogo de patrones |
| `referencias/` | El método y los formatos. La referencia de esta página sale de ahí |

Para saber si un cambio mejora lo que Statfish encuentra, la carpeta `banco/` del repositorio trae un sitio con defectos plantados, su clave y un puntuador.

Los errores y las ideas van en los [issues del repositorio](https://github.com/DiegoPyLL/statfish/issues).

## Licencia

Statfish se distribuye con [licencia MIT](https://github.com/DiegoPyLL/statfish/blob/plugin-statfish/LICENSE). Puedes usarlo, modificarlo y redistribuirlo, también en productos comerciales, si conservas el aviso de derechos. Las fotos, las fuentes y las skills de terceros conservan la suya.
