# Explorador de videojuegos (RAWG)

Aplicación web en React (Vite) que consume la API gratuita de [RAWG](https://rawg.io/apidocs): juegos populares con paginación, buscador, filtros por género y plataforma y ficha de detalle.

Repositorio: <https://github.com/LePapauus50/rawg-games-app> · Tablero Kanban: <https://github.com/users/LePapauus50/projects/1> · Aplicación desplegada: <https://rawg-games-app-eight.vercel.app>

Proyecto individual del módulo de seguridad y despliegue, desarrollado con OpenSpec (la carpeta `openspec/` contiene la propuesta, las specs, el diseño y las tareas, con la seguridad integrada).

## Diseño

Estética Nothing: negro puro o blanco roto, un solo rojo y una pantalla de puntos propia (fuente 5×7 dibujada en SVG, sin fuentes externas). Tema oscuro y claro. Sistema, piezas y criterios en [`docs/DESIGN.md`](docs/DESIGN.md).

## Cómo ejecutarlo en local

1. Instala dependencias: `npm install`
2. Copia la plantilla de entorno y pon tu clave de RAWG: `cp .env.example .env` y edita `.env` (`RAWG_API_KEY=...`). Consigue la clave en <https://rawg.io/apidocs>.
3. Arranca: `npm run dev` y abre la dirección que indique Vite.
4. Tests: `npm test`. Compilar: `npm run build`. Auditoría de seguridad: `npm run audit:secrets` y `npm audit`.

`.env` está en `.gitignore`: nunca se sube a GitHub.

## Modelo de seguridad

| Riesgo | Cómo se evita |
| --- | --- |
| Clave en GitHub | Solo existe en `.env` (ignorado por git) y en las variables de entorno de la plataforma. `.env.example` va vacío. |
| Clave en el navegador (F12) | El navegador solo llama a `/api/rawg`. La función del servidor añade la clave. La variable se llama `RAWG_API_KEY` **sin** prefijo `VITE_`, así Vite no la mete en el bundle. |
| Clave en las respuestas | RAWG manda URLs `next`/`previous` con `?key=...`; el proxy las convierte en booleanos y elimina la clave de cualquier campo. |
| Proxy abierto | Solo GET, lista blanca de rutas (`games`, `games/{id}`, `genres`, `platforms/lists/parents`) y de parámetros (`page`, `page_size`, `search`, `genres`, `parent_platforms`, `ordering`) con formato validado. El host de destino es fijo. |
| XSS | Los datos externos se pintan siempre como texto. No se usa `innerHTML` ni `dangerouslySetInnerHTML` (hay un test que lo vigila). La descripción se pide en texto plano. |
| Errores | 401 → mensaje de configuración genérico; 429 → aviso de límite; 404 → "Juego no encontrado"; red → reintentar. |

Límite conocido: el proxy es público (cualquiera puede llamar a `/api/rawg`) y no tiene limitación de peticiones propia. Se reduce el consumo con caché en el borde (`s-maxage`).

## Estructura

- `api/rawg.js`: función serverless (Vercel).
- `server/`: lógica del proxy (pura y testeada) y plugin de Vite para desarrollo.
- `src/services/rawgClient.js`: cliente HTTP del frontend (errores tipados).
- `src/hooks/useGames.js`: carga, paginación y total de resultados. `useTheme.js`: tema oscuro o claro.
- `src/components/DotMatrix.jsx`, `ScoreMeter.jsx`, `src/lib/dotfont.js`: pantalla de puntos y medidor de puntuación.
- `src/styles.css`: todos los estilos y tokens.
- `src/components/SearchBar.jsx` y `Filters.jsx`: buscador con debounce de 400 ms y filtros de género y plataforma (opciones cargadas desde el proxy). Cambiar cualquiera vuelve a la página 1; "Limpiar filtros" restablece todo.
- `src/components/`: `GameCard`, `GameGrid`, `Pagination`, `GameDetail`, `StatusMessage`. Todo dato externo se pinta como texto; las imágenes solo si son `https://`; los ids de ruta se validan (`src/lib/safe.js`).
- `src/security.test.js`: falla si el código usa `innerHTML` o llama a RAWG directamente.
- `openspec/changes/rawg-games-app/`: proposal, specs, design y tasks.

## Despliegue

Aplicación pública: <https://rawg-games-app-eight.vercel.app>. Elegida: **Vercel** (frontend Vite + función serverless). Comparativa de plataformas y pasos en [`docs/hosting-comparison.md`](docs/hosting-comparison.md); informe de decisión en [`docs/informe-decision.md`](docs/informe-decision.md). Variable necesaria en el panel de la plataforma: `RAWG_API_KEY`. `vercel.json` añade una CSP estricta y otras cabeceras de seguridad.
