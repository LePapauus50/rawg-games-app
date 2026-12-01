# Spec Delta

## Purpose

Permite explorar videojuegos populares de RAWG mediante un listado paginado de tarjetas y una ficha de detalle, pintando siempre los datos externos de forma segura.

## ADDED Requirements

### Requirement: Listado de juegos populares con paginación
La aplicación SHALL mostrar al abrirse una rejilla de videojuegos ordenados por popularidad y SHALL permitir avanzar y retroceder entre páginas.

#### Scenario: Carga inicial
- **WHEN** el usuario abre la aplicación
- **THEN** ve una rejilla de juegos populares y un indicador de carga mientras llegan los datos

#### Scenario: Cambio de página
- **WHEN** el usuario pulsa "Siguiente"
- **THEN** se muestra la página siguiente y el botón "Anterior" queda activo

#### Scenario: Primera y última página
- **WHEN** el usuario está en la primera página o RAWG indica que no hay más
- **THEN** el botón "Anterior" o "Siguiente" correspondiente está desactivado

### Requirement: Tarjeta de juego
Cada juego del listado SHALL mostrarse como una tarjeta con portada, nombre, puntuación Metacritic y plataformas. Los datos ausentes MUST tener un valor alternativo visible.

#### Scenario: Juego completo
- **WHEN** RAWG devuelve imagen, Metacritic y plataformas
- **THEN** la tarjeta muestra los tres datos y el nombre

#### Scenario: Datos ausentes
- **WHEN** un juego no tiene imagen o Metacritic
- **THEN** la tarjeta muestra un marcador de imagen y "N/D" en lugar de la puntuación

### Requirement: Ficha de detalle
La aplicación SHALL mostrar una ficha de detalle por juego con imagen, nombre, fecha de lanzamiento, géneros, plataformas, Metacritic y descripción, y SHALL permitir volver al listado conservando la página y los filtros.

#### Scenario: Abrir detalle
- **WHEN** el usuario pulsa una tarjeta
- **THEN** se muestra la ficha de ese juego con su descripción

#### Scenario: Volver al listado
- **WHEN** el usuario pulsa "Volver"
- **THEN** regresa al listado con la misma página, búsqueda y filtros

### Requirement: Renderizado seguro de datos externos
Todo texto procedente de RAWG (nombres, descripciones, géneros, plataformas) MUST pintarse como texto. La aplicación MUST NOT usar `innerHTML` ni `dangerouslySetInnerHTML` con datos externos. La descripción SHALL obtenerse en su versión de texto plano.

#### Scenario: Nombre con etiquetas HTML
- **WHEN** un nombre de juego contiene `<img src=x onerror=alert(1)>`
- **THEN** se muestra literalmente como texto y no se ejecuta ningún script ni se crea ningún elemento

#### Scenario: Descripción con HTML
- **WHEN** la descripción contiene etiquetas `<script>` o `<b>`
- **THEN** se ve como texto plano sin interpretarse

#### Scenario: Revisión del código
- **WHEN** se busca `innerHTML` o `dangerouslySetInnerHTML` en `src/`
- **THEN** no hay ninguna coincidencia
