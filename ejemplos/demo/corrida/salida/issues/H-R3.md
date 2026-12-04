# En el celular, «Agendar mantención» de la cabecera queda dentro del menú

Hallado en el caso demo de Statfish: recorrido del sitio @ `3c25c82`, 2026-12-03, sin cambiar nada.

## Qué pasa

Bajo 768 px el menú se colapsa (`styles.css:38-39`) y el botón «Agendar mantención» de la cabecera queda dentro (`index.html:16`). Sin abrir «Menú», el único botón de la mantención básica es el de la portada, debajo de la foto (`index.html:24-25`).

## Impacto (cifras del modelo, no del mercado)

- 258 de cada 1.000 personas que entran desde el celular con nivel tecnológico bajo se van sin agendar.
- 173 de cada 1.000 del resto de quienes entran desde el celular o una tablet.
- Medido en el render (F16): en el celular el botón de la cabecera no se ve y el de la portada lo encuentra el 74 %. Con el botón de la cabecera a la vista (la variante `inicio_r3`), ese botón lo encuentra el 63 %. Las imágenes: `salida/visual/inicio/360x800.png` y `salida/visual/inicio_r3/360x800.png`.
- Con el botón a la vista, la pérdida por código baja de 21,6 % a 12,5 % y
  quienes logran su objetivo suben de 47,2 % a 51,8 %.

## Propuesta (para discutir, no implementada)

- [ ] Dejar el botón de agendar fuera del menú colapsado, visible en la cabecera.
