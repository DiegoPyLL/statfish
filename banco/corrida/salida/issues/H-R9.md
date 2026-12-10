# En el celular, «Agendar» de la cabecera queda dentro del menú

## Qué pasa

Bajo 768 px el menú se cierra (`styles.css:39-41`) y el botón «Agendar» queda adentro. Sin abrir «Menú», el único botón a la vista es el de la portada, que encuentra el 79 %.

## Propuesta (para discutir, no implementada)

Dejar el botón fuera del menú. Medido en el render, en el celular lo encontraría el 61 %.

## Clase

Confuso.

## Cómo reproducirlo

1. Usa una ventana de 360x800 px.
2. Abre `/index.html` en una ventana de 360x800 px.
3. Haz clic en `#cta-agendar-cabecera`.

**Debería:** se ve `#nombre`.

**Pasa:** no se puede hacer clic en #cta-agendar-cabecera: está, pero no se ve. No ve ningún aviso. `statfish-comprobar` lo dio por «comprobada»: el flujo normal llegó 3 de 3 veces y con la condición, 0 de 3.

## Listo cuando

- [ ] `statfish-comprobar` da `no_ocurre` para R9, con el mismo guion
- [ ] El flujo normal sigue llegando
