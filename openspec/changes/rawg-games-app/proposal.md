# Proposal

## Why

Se necesita una web-app de videojuegos que consuma la API gratuita de RAWG, pero RAWG exige una API Key personal y esa clave **no puede acabar en GitHub ni en el navegador del usuario**. Si se programa primero y se piensa la seguridad después, la clave suele quedar escrita a fuego, en el bundle del frontend o en el historial de git, y sacarla de ahí es caro. Por eso la seguridad se define ahora, dentro de los artefactos de OpenSpec, antes de escribir código.

## What Changes

- Nueva web-app en JavaScript/React (Vite) con: listado de videojuegos populares con paginación, buscador por nombre, filtro por género y plataforma, y ficha de detalle.
- Un **proxy serverless** (`/api/rawg`) que añade la API Key en el servidor. El navegador nunca ve la clave: solo habla con nuestro propio dominio.
- La clave se lee de la variable de entorno `RAWG_API_KEY` (`.env` en local, panel de la plataforma en producción). `.env` está en `.gitignore` y se incluye `.env.example` vacío como plantilla.
- Todo texto que venga de RAWG (nombres, descripciones, plataformas) se pinta como texto, sin `innerHTML` ni `dangerouslySetInnerHTML`.
- Gestión explícita de errores HTTP de RAWG (401, 429, 404, red caída) con mensajes claros para el usuario y sin filtrar detalles internos.
- Flujo de repositorio: ramas `feature/api-security`, `feature/game-cards` y `feature/search-filters`, fusionadas a `main` solo cuando el módulo está probado.
- Despliegue en producción con variables de entorno en la nube y CI/CD desde GitHub, tras comparar plataformas.

## Capabilities

### New Capabilities
- `rawg-proxy-security`: acceso a RAWG a través de un proxy que oculta la API Key, con lista blanca de rutas y parámetros, lectura de la clave solo desde entorno y errores HTTP controlados.
- `game-browsing`: listado paginado de juegos populares, tarjetas (portada, Metacritic, plataformas), ficha de detalle y renderizado seguro (sin HTML sin sanitizar) de datos externos.
- `game-search-filters`: búsqueda por nombre y filtro por género y plataforma, combinables entre sí y con la paginación.

### Modified Capabilities
<!-- Ninguna: proyecto nuevo, no hay specs previas. -->

## Impact

- Código nuevo: `src/` (React), `server/` y `api/` (proxy serverless), configuración de Vite y Vercel, tests con Vitest.
- Dependencias: `react`, `react-dom`, `vite`, `vitest` y librerías de test. Se revisan con `npm audit` antes de publicar.
- Sistemas externos: API de RAWG (clave personal gratuita, con límite de peticiones) y una plataforma de hosting con funciones serverless.
- Repositorio: sin secretos en archivos ni en el historial; `.gitignore` y `.env.example` existen desde el primer commit.
- Fuera de alcance: cuentas de usuario, favoritos, base de datos propia, caché persistente.
