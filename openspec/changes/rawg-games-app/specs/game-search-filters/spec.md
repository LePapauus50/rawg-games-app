# Spec Delta

## Purpose

Permite al usuario acotar el catálogo de juegos buscando por nombre y filtrando por género y plataforma, con resultados consistentes con la paginación.

## ADDED Requirements

### Requirement: Búsqueda por nombre
La aplicación SHALL ofrecer un campo de búsqueda que filtre los juegos por nombre. La búsqueda MUST esperar a que el usuario deje de escribir un breve intervalo antes de pedir datos, y MUST volver a la página 1.

#### Scenario: Buscar un juego
- **WHEN** el usuario escribe "zelda" y se detiene
- **THEN** se pide una única búsqueda y la rejilla muestra los resultados desde la página 1

#### Scenario: Escritura rápida
- **WHEN** el usuario escribe varias letras seguidas rápidamente
- **THEN** no se lanza una petición por cada letra

#### Scenario: Sin resultados
- **WHEN** la búsqueda no devuelve juegos
- **THEN** se muestra "No se encontraron juegos" en lugar de una rejilla vacía

#### Scenario: Texto malicioso en la búsqueda
- **WHEN** el usuario escribe `<script>alert(1)</script>`
- **THEN** el texto viaja codificado como parámetro de consulta y no se interpreta como HTML en ninguna parte de la interfaz

### Requirement: Filtro por género y plataforma
La aplicación SHALL ofrecer selectores de género y de plataforma cuyas opciones se cargan desde RAWG a través del proxy. Los filtros SHALL combinarse entre sí y con la búsqueda, y MUST volver a la página 1 al cambiar.

#### Scenario: Filtrar por género
- **WHEN** el usuario elige el género "Action"
- **THEN** el listado solo muestra juegos de ese género

#### Scenario: Combinar filtros
- **WHEN** el usuario elige género, plataforma y escribe un texto
- **THEN** la petición incluye los tres criterios a la vez

#### Scenario: Limpiar filtros
- **WHEN** el usuario pulsa "Limpiar filtros"
- **THEN** se vuelve al listado de populares sin búsqueda ni filtros

#### Scenario: Valor de filtro inválido
- **WHEN** llega al proxy un valor de género o plataforma con caracteres no permitidos
- **THEN** el proxy responde 400
