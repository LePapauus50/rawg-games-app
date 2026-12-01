# Comparativa de plataformas de hosting

Criterio principal: este proyecto es un **frontend React (Vite) + una función serverless** (`api/rawg.js`) que oculta la API Key de RAWG (ver `openspec/changes/rawg-games-app/design.md`, decisión D1). Por eso necesita una plataforma que ejecute funciones del lado del servidor con variables de entorno.

## Tabla comparativa

| Plataforma | Tipo de alojamiento ideal | ¿Soporta Backend / Serverless para ocultar API Keys? | Plan gratuito (Free Tier) | Cuándo elegirla |
| --- | --- | --- | --- | --- |
| **GitHub Pages** | Solo sitios estáticos (HTML/CSS/JS o React compilado). | **No.** Todo el código es público en el navegador. | Sí, gratuito para repositorios públicos. | Para portfolios, landings o apps que **no tienen ningún secreto**. Aquí no sirve: la clave de RAWG quedaría visible en `F12`. |
| **Vercel** | Frontend moderno (React, Vite, Next.js) + *Serverless Functions*. | **Sí.** Permite crear `/api/...` y guardar variables de entorno en la nube. | Sí, plan Hobby para uso personal. Incluye 100 GB de transferencia rápida, 1.000.000 de invocaciones de funciones y 100 despliegues al día (docs de Vercel, página actualizada el 2026-11-12, leída el 2026-12-01). Solo uso personal/no comercial según `kb/publishing.md` (2026-11-11, no re-comprobado hoy). | Cuando el frontend es Vite/React/Next y solo hace falta **una o pocas funciones** que oculten una clave, en el mismo repositorio y con despliegue automático. **Es el caso de este proyecto.** |
| **Railway** | Backend completo (Node.js, Python, bases de datos) y contenedores. | **Sí.** Ejecuta servidores completos 24/7 con variables de entorno seguras. | Crédito gratuito limitado (prueba / hobby) [verify: no re-comprobado]. | Cuando hay un backend de verdad: base de datos, procesos largos, WebSockets o varios servicios. Para una sola función proxy es **excesivo** y el crédito gratis se agota. |
| **Netlify** | Sitios estáticos + *Netlify Functions* (similar a Vercel). | **Sí.** Variables de entorno y funciones *serverless*. | Sí, plan gratuito con límite de 300 créditos (15 por despliegue a producción, 20 por GB) según `kb/publishing.md` (2026-11-11). | Alternativa equivalente a Vercel. Buena si ya usas Netlify (formularios, redirects) o prefieres su panel. Migrar aquí exigiría reescribir el adaptador `api/rawg.js` al formato de Netlify Functions (la lógica en `server/` se reutiliza). |
| **Render** | Webs estáticas, backends (Node/Python) y bases de datos. | **Sí.** Soporta servidores backend reales gratuitos (con reposo tras inactividad). | Sí, plan gratuito para estáticos y servicios web. Los servicios web gratis se duermen tras 15 min sin tráfico y tardan ~1 min en despertar; no son para producción (`kb/publishing.md`, 2026-11-11). | Cuando montas un backend Express/Python «clásico» y aceptas la espera inicial. Para esta app, la primera visita tras un rato dormido sería lenta. |

## Elección justificada: Vercel

1. **Encaja con el diseño.** La arquitectura es Vite + función `/api/rawg`. Vercel detecta Vite y publica la carpeta `api/` como funciones sin configurar un servidor.
2. **Protege la clave.** `RAWG_API_KEY` se guarda en *Settings → Environment Variables* y solo la lee la función en el servidor. No hay prefijo `VITE_`, así que no entra en el bundle.
3. **Despliegue continuo.** Al conectar el repositorio de GitHub, cada fusión en `main` publica una versión nueva.
4. **Sin coste ni servidor que mantener** para el volumen de un proyecto educativo.
5. **Cabeceras de seguridad.** `vercel.json` aplica una política CSP estricta y otras cabeceras sin código extra.

### Por qué se descartan las otras

- **GitHub Pages:** no ejecuta código de servidor; obligaría a asumir que la clave es pública (el límite del frontend puro), que el diseño rechaza.
- **Railway y Render:** sirven, pero para una única función son más infraestructura de la necesaria (servidor siempre encendido o con reposo y arranque lento).
- **Netlify:** técnicamente equivalente. Se descarta solo por no tener ventaja aquí y por obligar a portar el adaptador; sería la segunda opción.

## Pasos de despliegue (los hace Pablo, requieren su cuenta)

1. Subir el repositorio a GitHub (cuenta personal `LePapauus50`, sin datos personales; ver `README.md`).
2. En Vercel: *Add New → Project → Import* el repositorio. Framework: Vite (se detecta solo).
3. *Settings → Environment Variables:* añadir `RAWG_API_KEY` con la clave de RAWG (entornos Production y Preview). Nunca subir `.env`.
4. *Deploy.* Cada `push` a `main` redespliega.
5. Verificar: abrir la URL pública, comprobar que cargan juegos y, en `F12 → Network`, que ninguna petición contiene `key=` y que las respuestas de `/api/rawg` no incluyen la clave.
