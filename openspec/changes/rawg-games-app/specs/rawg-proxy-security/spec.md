# Spec Delta

## Purpose

Garantiza que la API Key de RAWG nunca se escribe en el código, no se sube al repositorio y no viaja al navegador, y que los errores de la API se tratan de forma controlada.

## ADDED Requirements

### Requirement: La API Key no está en el código ni en el repositorio
La API Key de RAWG SHALL leerse únicamente de la variable de entorno `RAWG_API_KEY`. El repositorio MUST NOT contener la clave real en ningún archivo ni commit. El archivo `.env` MUST estar en `.gitignore` y el repositorio SHALL incluir un `.env.example` con la variable vacía.

#### Scenario: Auditoría del repositorio
- **WHEN** se busca la clave real en los archivos rastreados por git y en su historial
- **THEN** no aparece ninguna coincidencia

#### Scenario: Plantilla de entorno
- **WHEN** un desarrollador clona el repositorio
- **THEN** encuentra `.env.example` con `RAWG_API_KEY=` vacío y `.env` está ignorado por git

#### Scenario: Falta la clave
- **WHEN** el proxy se ejecuta sin `RAWG_API_KEY` definida
- **THEN** responde con un error 500 genérico de configuración y no realiza ninguna petición a RAWG

### Requirement: El navegador nunca recibe la API Key
El frontend SHALL llamar solo al proxy propio (`/api/rawg`). El proxy MUST añadir la clave en el servidor, y la clave MUST NOT aparecer en el bundle, en las URL de red del navegador, en las cabeceras ni en el cuerpo de ninguna respuesta.

#### Scenario: Inspección con DevTools
- **WHEN** se abre la pestaña Network (F12) y se cargan juegos
- **THEN** las peticiones van a `/api/rawg?...` sin parámetro `key` y la clave no aparece en ninguna URL ni respuesta

#### Scenario: Bundle compilado
- **WHEN** se busca la clave real en la carpeta `dist/` tras compilar
- **THEN** no aparece ninguna coincidencia

### Requirement: El proxy solo reenvía rutas y parámetros permitidos
El proxy SHALL aceptar únicamente peticiones GET a una lista blanca de rutas de RAWG (`games`, `games/{id}`, `genres`, `platforms/lists/parents`) y a una lista blanca de parámetros (`page`, `page_size`, `search`, `genres`, `parent_platforms`, `ordering`). Cualquier otra cosa MUST rechazarse con 400 o 405 y no llegar a RAWG. El parámetro `key` enviado por el cliente MUST ignorarse.

#### Scenario: Ruta no permitida
- **WHEN** el cliente pide `path=developers/../creators` u otra ruta fuera de la lista
- **THEN** el proxy responde 400 y no contacta con RAWG

#### Scenario: Método no permitido
- **WHEN** el cliente envía POST al proxy
- **THEN** el proxy responde 405

#### Scenario: Cliente intenta fijar la clave
- **WHEN** el cliente envía `key=otra` en la query
- **THEN** el proxy descarta ese parámetro y usa solo la clave del entorno

### Requirement: Errores HTTP de RAWG controlados
El sistema SHALL tratar los errores de RAWG sin exponer detalles internos. Un 401 de RAWG MUST convertirse en un error de configuración genérico (sin revelar la clave). Un 429 MUST propagarse como 429 y la interfaz SHALL mostrar un mensaje de límite de peticiones. Un 404 SHALL mostrar "juego no encontrado". Un fallo de red SHALL mostrar un mensaje de reintento.

#### Scenario: Clave inválida
- **WHEN** RAWG responde 401
- **THEN** el proxy responde 502 con mensaje genérico y la interfaz muestra "El servicio no está configurado correctamente"

#### Scenario: Límite de peticiones
- **WHEN** RAWG responde 429
- **THEN** el proxy responde 429 y la interfaz muestra un aviso de demasiadas peticiones con opción de reintentar

#### Scenario: Juego inexistente
- **WHEN** se pide el detalle de un id que RAWG no conoce (404)
- **THEN** la interfaz muestra "Juego no encontrado" sin romperse

#### Scenario: Sin conexión
- **WHEN** la petición al proxy falla por red
- **THEN** la interfaz muestra un mensaje de error con botón para reintentar
