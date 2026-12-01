# Informe de decisión

> Borrador preparado para que lo revises y lo reescribas con tus palabras antes de entregarlo. Los datos marcados con **[COMPLETAR]** dependen del despliegue real.

Proyecto: Explorador de videojuegos con la API de RAWG (React + Vite + función serverless). Tablero Kanban: <https://github.com/users/LePapauus50/projects/1>
Repositorio: <https://github.com/LePapauus50/rawg-games-app> · Aplicación desplegada: <https://rawg-games-app-eight.vercel.app>

## 1. ¿Qué plataforma elegí y por qué descarté las otras?

Elegí **Vercel**. Mi aplicación no es solo un frontend: necesita una pequeña función en el servidor (`/api/rawg`) que añada la API Key de RAWG, para que la clave no viaje al navegador. Vercel publica un proyecto Vite y su carpeta `api/` como funciones serverless en el mismo repositorio, guarda las variables de entorno en su panel y redespliega solo cuando fusiono en `main`. Su plan gratuito (Hobby) basta para un proyecto educativo.

Descarté:

- **GitHub Pages**: solo aloja ficheros estáticos. Sin servidor no puedo ocultar la clave; la tendría que dejar visible en el navegador, justo lo que quería evitar.
- **Railway** y **Render**: permiten montar un backend completo, pero para una sola función proxy son más infraestructura de la necesaria. Render gratis se duerme tras 15 minutos sin tráfico y tarda en despertar; Railway funciona con crédito limitado.
- **Netlify**: es casi equivalente a Vercel (también tiene funciones y variables de entorno). Lo dejé como segunda opción: no aportaba ventajas y habría tenido que adaptar la función a su formato.

La tabla completa está en `docs/hosting-comparison.md`.

## 2. ¿Cómo protegí la API_KEY y qué pasa con ella en producción al inspeccionar con F12?

**En el repositorio:**

- La clave nunca está escrita en el código. Se lee de la variable de entorno `RAWG_API_KEY`.
- `.env` está en `.gitignore` y existe un `.env.example` vacío como plantilla. Los dos archivos se crearon en el primer commit, antes de escribir ningún código que usara la API.
- Un script (`npm run audit:secrets`) busca la clave real en los archivos rastreados, en todo el historial de git y en la carpeta `dist/`. Pasa sin coincidencias, y `npm audit` da 0 vulnerabilidades.

**En producción (F12):**

- El navegador solo habla con mi propio dominio: `/api/rawg?path=games&page=1…`. Esa URL **no lleva `key`**. La función serverless añade la clave en el servidor y llama a RAWG desde allí.
- La variable se llama `RAWG_API_KEY` y **no** `VITE_RAWG_API_KEY`: Vite solo incluye en el bundle las variables con prefijo `VITE_`, así que la clave no entra en el JavaScript compilado.
- Descubrí un detalle importante: RAWG devuelve en los campos `next` y `previous` URLs completas con `?key=...`. Si el proxy las reenviara, la clave llegaría al navegador. El proxy las convierte en booleanos y elimina la clave de cualquier otro campo. Hay tests para esto.
- Lo que sí puede ver cualquiera en `F12 → Network` es la ruta `/api/rawg` y los datos de los juegos (son públicos). **Límite que asumo:** el proxy es público; cualquiera podría llamarlo y gastar parte de mi cuota. Lo reduzco con una lista blanca de rutas y parámetros, caché en el borde y, si hiciera falta, rotar la clave en RAWG.

**Verificación en producción (2026-12-01):** abrí la URL pública y en la pestaña Network solo aparecen llamadas a `/api/rawg?path=...`, todas con 200 y sin `key=`. Las respuestas del proxy no contienen la clave y las rutas o valores no permitidos devuelven 400, y el método POST 405. La página sirve una política CSP estricta (`default-src 'self'`) y no hay errores en la consola.

## 3. ¿Qué vulnerabilidad o fallo evité por meter la seguridad en los artefactos de OpenSpec antes de programar?

El fallo principal habría sido el de **«.env + .gitignore y ya está»**: con una app solo-frontend, usar `.env` protege el repositorio, pero Vite incrusta el valor en el bundle y la clave quedaría visible en `F12`. Al escribirlo en `design.md` (decisión D1) **antes de programar**, elegí desde el principio una función serverless en vez de descubrir el problema al desplegar y rehacer la arquitectura.

Otros problemas que evité por tenerlos como requisitos y tareas antes de escribir código:

- **Secreto en GitHub:** `.gitignore` y `.env.example` fueron la Tarea de Seguridad 1, antes del primer commit con código de API.
- **Proxy abierto / abuso de cuota:** la spec exigía lista blanca de rutas y parámetros; hay tests que comprueban que se rechazan rutas como `developers/../creators`, el método POST y un `key` enviado por el cliente.
- **XSS:** la spec prohíbe `innerHTML` y `dangerouslySetInnerHTML`, y la descripción se pide en texto plano (`description_raw`). Un test recorre `src/` y falla si aparece alguno, y otros tests comprueban que un nombre como `<img src=x onerror=alert(1)>` se muestra como texto.
- **Errores que filtran información:** 401, 429, 404 y fallos de red tienen mensajes controlados, y el 401 de RAWG nunca se reenvía tal cual.

Como los requisitos estaban escritos como escenarios comprobables, cada uno se convirtió en un test (86 en total).
