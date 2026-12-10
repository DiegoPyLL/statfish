# Con un bloqueador, «Enviar solicitud» no hace nada

## Qué pasa

El formulario espera un script antibot de otro sitio (`contacto.html:50`). Si un bloqueador lo corta, el envío termina en `app.js:73` sin avisar: la persona presiona el botón y no cambia nada.

## Impacto (cifras del modelo, no del mercado)

17,2 de cada 1.000 llegadas se van por esto. Con el arreglo, la pérdida total baja de 21,2 % a 19,5 %.

## Propuesta (para discutir, no implementada)

Enviar la solicitud igual, marcada para que el servidor la revise.

## Clase

Falla.

## Cómo reproducirlo

1. Bloquea la carga de `https://antibot.example/*`, como hace un bloqueador de publicidad.
2. Abre `/contacto.html?plan=basica`.
3. Escribe «Ana Soto» en `#nombre`.
4. Escribe «ana@correo.example» en `#correo`.
5. Haz clic en `#enviar`.

**Debería:** se ve `#recibida`, o se ve `#aviso` con «WhatsApp».

**Pasa:** no llega, aunque hizo todos los pasos. No ve ningún aviso. `statfish-comprobar` lo dio por «comprobada»: el flujo normal llegó 3 de 3 veces y con la condición, 0 de 3.

## Listo cuando

- [ ] `statfish-comprobar` da `no_ocurre` para R3, con el mismo guion
- [ ] El flujo normal sigue llegando
