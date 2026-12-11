# Operaciones

Cómo el proyecto vive en producción.

**Aquí van:** el proveedor, el pipeline, el rollback y los dominios; las diferencias entre local, staging y producción con sus variables; las cabeceras, la política de contenido, la gestión de secretos y de dependencias; y el registro de caídas con su causa, impacto y corrección.

| Documento | Contenido |
| --- | --- |
| [`despliegue.md`](despliegue.md) | Cómo se publica el sitio con cada push, cómo se conecta y cómo se vuelve atrás |

**Nunca** documentar aquí valores reales de secretos, claves ni cadenas de conexión: solo el nombre de la variable y dónde se configura.

**Aquí no van:** la configuración del entorno local (`development/`).
