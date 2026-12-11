# Despliegue

El sitio vive en https://statfish.volutus.cl, servido por el Worker `statfish` de Cloudflare: solo archivos estáticos, sin código propio en el servidor.

## Qué pasa con cada push

Workers Builds, el servicio de compilación de Cloudflare, vigila la rama `plugin-statfish`. Con cada push:

1. Clona el repositorio completo. La documentación importa las referencias del plugin, así que un cambio en `plugins/` también puede cambiar el sitio.
2. Ejecuta `npx wrangler deploy`, que antes de publicar corre la orden `build` de `wrangler.jsonc`: instala las dependencias del lockfile, pasa el linter, corre las pruebas con su cobertura y compila.
3. Si todo pasa, publica `web/dist`. Si algo falla, no publica nada y sigue en línea la versión anterior.

GitHub muestra el resultado junto al commit, como «Workers Builds: statfish», con el enlace al registro.

No hay secretos que guardar: Cloudflare lee el repositorio con su app de GitHub y genera su propio token. Por eso se usa Workers Builds y no GitHub Actions, que exigiría guardar un token de Cloudflare en un repositorio público.

## Conectar el repositorio

Se hace una sola vez, desde el panel de Cloudflare:

1. **Workers & Pages → `statfish` → Settings → Builds → Connect → GitHub**. Autorizar la app de Cloudflare en la cuenta `DiegoPyLL`, solo para el repositorio `statfish`.
2. Configurar:

| Campo | Valor |
| --- | --- |
| Git branch | `plugin-statfish` (por defecto viene `main`, que no existe) |
| Build command | vacío: la orden está en `wrangler.jsonc` |
| Deploy command | `npx wrangler deploy` (el que viene) |
| Root directory | vacío: la raíz del repositorio |
| Build variables | ninguna |

3. Hacer un push y revisar que aparezca la compilación en el commit.

Hay dos `wrangler.jsonc`, en la raíz y en `web/`, para que el deploy funcione desde cualquiera de las dos carpetas. Una prueba (`tests/wrangler.test.js`) exige que digan lo mismo.

## Volver atrás

La vía normal es revertir el commit y hacer push. Si el sitio está roto y no se puede esperar a la compilación, **Deployments → Rollback** en el panel, o `npx wrangler rollback`, reponen la versión anterior al momento. El siguiente push vuelve a publicar lo que haya en la rama, así que el commit se revierte igual.

## Publicar a mano

`npx wrangler deploy`, desde la raíz o desde `web/`, con la sesión de Wrangler iniciada. Publica lo que haya en la carpeta, aunque no esté en un commit: solo para emergencias. Corre las mismas comprobaciones. No correr dos a la vez en la misma copia, porque comparten `.prerender/` y se pisan.
