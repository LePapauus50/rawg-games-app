# Tasks

## 1. Preparación del repositorio y seguridad base (rama `main`)

- [x] 1.1 **Tarea de Seguridad 1:** configurar `.gitignore` y `.env.example` antes del primer commit con código de API. Verificación: `git check-ignore .env` devuelve `.env` y el primer commit (`7e68684`) contiene solo `.gitignore`, `.env.example` y OpenSpec.
- [x] 1.2 Crear el proyecto Vite + React con Vitest y Testing Library. Verificación: `npm run build` y `npm test` terminan sin errores.
- [x] 1.3 Escribir `README.md` con qué es, cómo configurar `.env`, cómo arrancar y el modelo de seguridad. Verificación: un clon limpio arranca siguiendo solo el README.

## 2. Rama `feature/api-security`: proxy, clave y errores

- [x] 2.1 Implementar `server/rawgProxy.js` con lista blanca de rutas y parámetros, clave desde entorno y mapeo de errores 401/429/404. Verificación: tests con `fetch` simulado cubren ruta no permitida, POST, `key` del cliente ignorada, 401, 429, 404 y falta de clave.
- [x] 2.2 **Tarea de Seguridad 2:** crear el adaptador `api/rawg.js` (Vercel) y el plugin de Vite para desarrollo. Verificación: con una clave de prueba en `.env`, `npm run dev` responde en `/api/rawg?path=games` y en el navegador la URL no lleva `key`.
- [x] 2.3 Implementar `src/services/rawgClient.js` (solo llama a `/api/rawg`) con errores tipados y manejo de 401/429/404/red. Verificación: tests unitarios del cliente para cada código.
- [x] 2.4 Implementar el hook `useGames` con paginación básica y cancelación de peticiones. Verificación: test que comprueba página siguiente/anterior y límites.
- [x] 2.5 Documentar el proxy en el README. Verificación: la sección describe rutas permitidas y códigos de error. Fusionar a `main` con `--no-ff` solo si 2.1-2.4 están en `[x]` y `npm test` pasa.

## 3. Rama `feature/game-cards`: tarjetas, detalle y render seguro

- [x] 3.1 Crear `GameCard` y `GameGrid` (portada, Metacritic, plataformas, valores alternativos, estados de carga/error/vacío). Verificación: tests de render con datos completos y con datos ausentes.
- [x] 3.2 Crear `Pagination` y conectar el listado de populares en `App`. Verificación: test de botones desactivados en primera y última página.
- [x] 3.3 Crear `GameDetail` con navegación por hash que conserva página y filtros, usando `description_raw`. Verificación: test de ficha y de botón Volver.
- [x] 3.4 Pintar siempre texto (sin `innerHTML`) y aceptar solo imágenes `https://`. Verificación: test con `<img src=x onerror=...>` en nombre y descripción que muestra texto literal y no crea elementos `img` extra, y test que falla si aparece `innerHTML` o `dangerouslySetInnerHTML` en `src/`.
- [x] 3.5 Documentar componentes y render seguro en el README. Verificación: sección añadida. Fusionar a `main` con `--no-ff` si 3.1-3.4 están en `[x]` y los tests pasan.

## 4. Rama `feature/search-filters`: buscador y filtros

- [x] 4.1 Crear `SearchBar` con *debounce* de 400 ms y vuelta a la página 1. Verificación: test con temporizadores falsos: varias teclas generan una sola petición.
- [x] 4.2 Crear `Filters` (género y plataforma) cargando opciones desde `/api/rawg?path=genres` y `platforms/lists/parents`. Verificación: test de selección y de petición con ambos parámetros.
- [x] 4.3 Combinar búsqueda + género + plataforma + paginación y añadir "Limpiar filtros" y mensaje "No se encontraron juegos". Verificación: tests de combinación, limpieza y vacío.
- [x] 4.4 Validar valores de filtro en el proxy (solo `[a-z0-9,_-]`). Verificación: test del proxy que devuelve 400 con caracteres no permitidos. Fusionar a `main` con `--no-ff` si 4.1-4.4 están en `[x]`.

## 5. Auditoría de seguridad y verificación integrada

- [x] 5.1 **Tarea de Seguridad 3:** auditoría personal antes de subir a GitHub: buscar la clave real en archivos y en `git log -p`, ejecutar `npm audit` y revisar dependencias. Verificación: el script `scripts/audit.mjs` (o los comandos documentados) termina sin coincidencias y `npm audit` sin vulnerabilidades altas o críticas.
- [x] 5.2 Compilar con `npm run build` con la clave definida y buscarla en `dist/`. Verificación: cero coincidencias en `dist/`.
- [x] 5.3 Probar la app completa en local con la API Key real (acción de Pablo, requiere su clave). Verificación: los juegos cargan y en `F12 → Network` ninguna URL contiene `key=`. Hecho el 2026-12-01 en el navegador con la clave real: listado, búsqueda, filtros combinados, vacío, ficha, volver y paginación; en Network ninguna URL lleva `key=`.

## 6. Hosting, entrega e informe

- [x] 6.1 Completar la tabla comparativa de plataformas en `docs/hosting-comparison.md` con la columna "Cuándo elegirla" y la elección justificada. Verificación: las cinco plataformas tienen fila completa.
- [ ] 6.2 Redactar `docs/informe-decision.md` con las tres respuestas del enunciado. Verificación: las tres preguntas están respondidas y revisadas por Pablo.
- [x] 6.3 Crear el repositorio en GitHub, subir `main` y las ramas `feature/...` y crear el tablero GitHub Project (columnas To Do, In Progress, Review / Testing, Done) (acción de Pablo, requiere su cuenta). Verificación: el repo muestra las ramas y las fusiones, y el tablero tiene las columnas. Hecho el 2026-12-01: repositorio público, 6 ramas y tablero público con columnas Por hacer, En progreso, Revisión / Pruebas y Hecho.
- [x] 6.4 Desplegar en Vercel: importar el repo, añadir `RAWG_API_KEY` en Environment Variables y activar el despliegue continuo (acción de Pablo, requiere su cuenta). Verificación: la URL pública carga juegos y `F12 → Network` no muestra la clave. Hecho el 2026-12-01: desplegado en Vercel (plan Hobby) con RAWG_API_KEY en el panel; en producción la home da 200 con CSP, /api/rawg devuelve datos reales, rechaza rutas y métodos inválidos y ninguna URL ni respuesta contiene la clave.
- [x] 6.5 Poner la URL pública en el README y en el informe. Verificación: los enlaces abren la app. Hecho el 2026-12-01.

## Workflow follow-up

- Archivar el cambio con `openspec archive` cuando todo esté en `[x]` y el despliegue verificado.
