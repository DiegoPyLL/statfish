# Los botones de los planes premium y empresa casi no se distinguen del fondo

Hallado en el caso demo de Statfish: recorrido del sitio @ `3c25c82`, 2026-12-03, sin cambiar nada.

## Qué pasa

Los botones «Suscribirme» y «Cotizar flota» usan `.boton.secundario`: gris claro sobre fondo claro y letra chica (`styles.css:26`). Quien busca el plan premium o el plan empresa no nota que puede pedirlo ahí.

## Impacto (cifras del modelo, no del mercado)

- De quienes buscan el plan premium, 17,8 % terminan pidiendo otra cosa (la mantención básica) y 46,4 % no logran nada.
- 521 de cada 1.000 empresas con flota se van sin cotizar.
- Medido en el render (F16): «Suscribirme» lo encuentra el 34 % en el celular y el 21 % en un notebook. Con buen contraste (la variante `inicio_r4`), el 53 % y el 39 %. Las imágenes: `salida/visual/inicio/` y `salida/visual/inicio_r4/`.

## Propuesta (para discutir, no implementada)

- [ ] Dar a los botones de los planes el mismo contraste que el botón principal.
