# Design

## Context

Proyecto individual nuevo (sin código previo). Stack pedido: JavaScript/React. La API de RAWG necesita una API Key como parámetro `key` en cada petición. Ver `proposal.md` para la motivación.

Exploración previa (`/opsx:explore`) y conclusiones sobre la clave:

- Una app solo-frontend lee la clave de `.env` en tiempo de compilación (por ejemplo `VITE_RAWG_API_KEY`). Vite **incrusta ese valor en el JavaScript compilado**, así que cualquiera que abra `F12 → Network` o `Sources` ve la clave en la URL (`?key=...`). Que `.env` esté en `.gitignore` protege el **repositorio**, pero no protege el **navegador**.
- Por eso hay dos riesgos distintos: (1) clave en GitHub, que se resuelve con `.env` + `.gitignore`; (2) clave en el navegador, que solo se resuelve sacando la llamada a RAWG del navegador y haciéndola desde un servidor.
- Las variables con prefijo `VITE_` son públicas por diseño. La clave se llamará `RAWG_API_KEY`, **sin** prefijo `VITE_`, para que Vite nunca la incluya en el bundle.

## Goals / Non-Goals

**Goals:**
- La API Key solo existe en el servidor (entorno local o variables de la plataforma) y nunca en git ni en el navegador.
- Lógica del proxy en una función pura y testeable, reutilizada en producción (Vercel) y en desarrollo (servidor de Vite).
- Datos externos pintados siempre como texto.
- Módulos pequeños que encajen en las tres ramas `feature/...`.

**Non-Goals:**
- Autenticación de usuarios, favoritos, base de datos o caché persistente.
- Limitación de tasa (rate limiting) propia en el proxy (ver riesgos).
- Renderizar HTML de RAWG, ni siquiera sanitizado: se usa texto plano.

## Decisions

### D1. Proxy serverless en vez de frontend puro (decisión de seguridad principal)
**Se crea una función serverless `/api/rawg` que añade la clave en el servidor.** No se asume el límite del frontend puro.
- *Alternativa A: frontend puro con `VITE_RAWG_API_KEY`.* Más simple, pero la clave queda visible en DevTools y se puede copiar y gastar la cuota. Descartada.
- *Alternativa B: backend Node completo (Express) en Render/Railway.* Funciona, pero obliga a un servidor 24/7 (o con reposo) para un trabajo de una sola función. Descartada por exceso de infraestructura.
- *Elegida: función serverless en Vercel.* Mismo repositorio, variables de entorno en el panel, plan gratuito y despliegue continuo desde GitHub.
- Si se hubiera elegido frontend puro, el límite que se aceptaría sería: "la clave es pública y revocable"; aquí no se acepta.

### D2. Un único endpoint con lista blanca: `GET /api/rawg?path=...&...`
- `path` debe coincidir exactamente con: `games`, `games/<id>` (id numérico o slug `[a-z0-9-]+`), `genres`, `platforms/lists/parents`.
- Solo se reenvían los parámetros `page`, `page_size`, `search`, `genres`, `parent_platforms` (ids de la lista de plataformas padre de RAWG), `ordering`; cada uno validado por patrón y longitud. `key` del cliente se descarta.
- Solo método GET. El proxy construye la URL con `URL` y `URLSearchParams` (nunca concatenando texto) para evitar inyección de parámetros y *path traversal*.
- Se evita así un proxy abierto (SSRF / abuso de cuota): nada de lo que envía el cliente decide el host.

### D3. Lógica en `server/rawgProxy.js` (función pura) con dos adaptadores
- `handleRawgRequest({ method, query, apiKey, fetchImpl })` devuelve `{ status, body, headers }`. Sin dependencias de Vercel, así se prueba con Vitest y un `fetch` simulado, sin clave real.
- Adaptador de producción: `api/rawg.js` (formato de función de Vercel).
- Adaptador de desarrollo: plugin de Vite (`configureServer`) que atiende `/api/rawg` leyendo `.env` con `loadEnv` en el proceso de Node, no en el navegador.

### D4. Gestión de errores
- Falta `RAWG_API_KEY` → 500 `{ error: "config" }`, sin llamar a RAWG.
- RAWG 401/403 → 502 `{ error: "config" }` (mensaje genérico, no se reenvía el cuerpo de RAWG).
- RAWG 429 → 429 `{ error: "rate_limit" }`.
- RAWG 404 → 404 `{ error: "not_found" }`.
- Otros fallos o red → 502 `{ error: "upstream" }`. Se registra el estado en el log del servidor pero nunca la URL con clave.
- El cliente (`src/services/rawgClient.js`) traduce estos códigos a errores con tipo y la interfaz muestra un mensaje en español y botón de reintento.
- Cabecera `Cache-Control: s-maxage=300, stale-while-revalidate=600` en respuestas OK para reducir consumo de cuota.

### D5. Renderizado seguro
- React escapa el texto en JSX por defecto; se prohíbe `dangerouslySetInnerHTML` y `innerHTML`. Un test recorre `src/` y falla si aparecen.
- La descripción se pide como `description_raw` (texto plano), no `description` (HTML).
- Las imágenes solo se usan si la URL empieza por `https://`; si no, se muestra el marcador.
- Los enlaces externos (si los hay) llevan `rel="noopener noreferrer"`.

### D6. Estructura y estado del frontend
- Vite + React, sin librerías de enrutado ni de estado: un *hook* `useGames` (paginación + filtros + `AbortController`) y navegación por *hash* (`#/game/123`) para conservar la página y los filtros al volver.
- Carpetas: `src/components` (GameCard, GameGrid, GameDetail, SearchBar, Filters, Pagination, StatusMessage), `src/services` (rawgClient), `src/hooks`, `server/`, `api/`.
- Búsqueda con *debounce* de 400 ms y cancelación de la petición anterior.

### D7. Hosting: Vercel
- Encaja con D1 (frontend Vite + función serverless en el mismo repo). La comparación completa y el motivo de descartar GitHub Pages, Netlify, Render y Railway van en `docs/hosting-comparison.md` y en el informe final.

### D8. Repositorio y flujo de ramas
- `main` protegido por disciplina: solo se fusiona un módulo cuando sus tareas están en `[x]` y sus tests pasan.
- Ramas: `feature/api-security` (proxy, entorno, cliente HTTP, paginación), `feature/game-cards` (tarjetas, detalle, render seguro), `feature/search-filters` (buscador y filtros). Fusiones con `--no-ff` para que se vea el historial.
- Commits con la cuenta de GitHub personal (`LePapauus50`) y su correo *noreply*; sin nombre real, correos ni otros datos personales en el repositorio ni en el historial.

## Risks / Trade-offs

- **El proxy es público**: cualquiera puede llamar a `/api/rawg` y gastar la cuota de RAWG → lista blanca de rutas/parámetros, caché en el borde y, si hiciera falta, rotar la clave. No hay *rate limiting* propio (fuera de alcance); se documenta.
- **Clave filtrada por error** (commit accidental) → `.gitignore` y `.env.example` antes del primer código, auditoría con búsqueda de la clave en archivos e historial, y si ocurriera: revocar la clave en RAWG primero, limpiar historial después.
- **Límite de peticiones de RAWG (429)** → caché en el borde, *debounce* en la búsqueda y mensaje claro al usuario.
- **Dependencias vulnerables** → `npm audit` antes de publicar y mantener pocas dependencias.
- **Dependencia de la plataforma**: la función usa el formato de Vercel; migrar a Netlify o Render exigiría cambiar solo el adaptador `api/rawg.js` (la lógica está aislada en `server/`).
- **No se prueba contra la API real en los tests**: se usa `fetch` simulado. La prueba con la clave real la hace Pablo en local y en producción (tarea 5.3 y 6.x).

## Migration Plan

1. Desarrollo local: `.env` con la clave, `npm run dev`.
2. Fusión de las tres ramas a `main` y tests en verde.
3. Crear el repositorio en GitHub, subir `main` y ramas, y crear el tablero.
4. Importar el repositorio en Vercel, añadir `RAWG_API_KEY` en *Settings → Environment Variables* y desplegar.
5. Verificación en producción con `F12 → Network`.
6. Reversión: Vercel permite volver a un despliegue anterior; si la clave se expone, revocarla en RAWG y generar otra.
