# Diseño del frontend

Estética **Nothing**: negro puro y blanco roto, un único rojo, pantalla de puntos y mucho vacío. Minimalista, con un par de piezas con carácter propio. La seguridad no cambia: todo dato de RAWG sigue pintándose como texto (ver `README.md`).

## Sistema

| Pieza | Decisión |
| --- | --- |
| Color | Fondo `#000` (oscuro, decisión de marca: pantalla OLED) o `#f2f2ee` (claro). Un solo acento: el rojo `#d71921`. Se usa solo en puntos, interruptor, barra de carga, foco y selección. |
| Tema | Oscuro o claro. Por defecto el del sistema; si lo cambias, se recuerda (si el navegador deja guardar). |
| Tipografía | Datos en mono del sistema (puntuación, rango, plataformas, etiquetas de campo). Texto y nombres en sans del sistema. Los números grandes van en una **fuente de puntos 5×7 dibujada a mano** (`src/lib/dotfont.js`). No se descarga ninguna fuente, así que la CSP estricta se mantiene. |
| Forma | Líneas de 1 px, sin sombras, sin degradados. Botones y interruptor en píldora. Cuadrícula de catálogo con líneas finas. |
| Movimiento | Solo en tres sitios: la pantalla de puntos se enciende por columnas (una vez, y cuando cambia el dato), la portada pasa de gris con trama a color al pasar el ratón, y la barra roja de carga. Nada se mueve al hacer scroll. Con `prefers-reduced-motion` todo queda quieto y legible. |

## Piezas propias

- **Pantalla de puntos** (`DotMatrix`): título «JUEGOS», total de títulos, número de página y puntuación de la ficha. Dibuja SVG a partir de una tabla de glifos: no interpreta HTML, así que un nombre raro nunca crea elementos.
- **Medidor de 10 puntos** (`ScoreMeter`): un punto por cada 10 de Metacritic; de 90 para arriba, en rojo.
- **Portada con trama**: escala de grises y puntos por encima. Sin portada, la celda se compone con las iniciales en puntos (nunca un hueco vacío).
- **Marcas de recorte** en las esquinas de la imagen de la ficha, con `mix-blend-mode: difference` para que se vean sobre cualquier imagen.
- **Rango `#001`** en cada celda: es la posición por popularidad, un dato real y no decoración.

## Qué se cogió de cada repositorio

Se leyeron sus README y sus archivos de reglas. Son *skills* para agentes; aquí se usan solo como criterio de diseño, sin instalar nada.

- **impeccable** (`craft-floor`, `animate`): un único momento con autor en vez de efectos sueltos; el movimiento explica estados; tematizar lo que casi nadie toca (selección de texto, cursor, barra de scroll, números tabulares); y sus prohibiciones: sin glow, sin texto con degradado, sin etiqueta encima de cada título, sin barra lateral de color, sin fuentes de sistema como voz de display.
- **hallmark** (`gates`, `interaction-and-states`, macroestructura *catálogo*): rejilla uniforme con líneas finas y sin imágenes vacías; los ocho estados de cada control (reposo, hover, foco, activo, desactivado, cargando, error, éxito); foco visible de 2 px, objetivos de 44 px y contraste mínimo de 4,5:1.
- **taste-skill** (`motion`, `cards`): «la página se mueve en tres sitios» y nada al hacer scroll; el contenido se lee sin animación; tarjetas casi invisibles (una línea y mucho aire), con el color dentro de la imagen.
- **agent-browser**: la idea de comprobar el resultado en un navegador real, con el árbol de accesibilidad y capturas a varios anchos. Aquí se hizo con el navegador del panel.

Una adaptación: hallmark penaliza las etiquetas en mayúsculas espaciadas y la marca Nothing las usa mucho. Se dejan solo para **datos** (nombre de campo, rango, plataformas) y nunca encima de un título.

## Comprobaciones hechas

- 123 tests (render, accesibilidad básica, fuente de puntos, tema, seguridad de `src/`).
- Dev y `dist/` servido con las cabeceras de `vercel.json`: la CSP estricta (`style-src 'self'`) no da ninguna violación; las variables CSS de la animación se ponen desde React por CSSOM, que la CSP permite.
- Móvil (375 px), escritorio, tema oscuro y claro, y la ficha.
