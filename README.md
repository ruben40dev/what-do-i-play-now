# What Should I Play Now?

Aplicación web minimalista e interactiva diseñada para acabar con el bloqueo frente a tu biblioteca de Steam: responde **6 preguntas rápidas** (qué te apetece jugar, tiempo disponible, modo en solitario/co-op/competitivo, dificultad, géneros y equipo) y navega por un **carrusel 3D de carátulas** con tu **Top 5 personalizado**, sinopsis, porcentaje de afinidad y razones de coincidencia.

- **Demo en vivo:** [https://what-do-i-play-now.vercel.app](https://what-do-i-play-now.vercel.app)
- **Repositorio:** [https://github.com/ruben40dev/what-do-i-play-now](https://github.com/ruben40dev/what-do-i-play-now)
- **Portfolio:** [https://ruben-fuego.vercel.app](https://ruben-fuego.vercel.app)

## Características

- **Portada Obsidian Studio:** diseño asimétrico oscuro con cursor circular magnético de seguimiento suave, revelación animada pausada, eslóganes rotativos, escaparate vertical en bucle continuo descendente de carátulas de Steam y acceso directo a **Ver catálogo completo**.
- **Catálogo completo explorable (`300` títulos):** buscador instantáneo, filtros por género, modo social, compatibilidad con equipo ligero / Steam Deck y ordenación.
- **Formulario guiado en 6 pasos:** selección explícita con botones `Anterior` / `Siguiente` y atajos numéricos `[1–6]` en cada decisión para revisar o corregir cualquier respuesta antes de calcular resultados.
- **Carrusel 3D de resultados (Coverflow):** desliza o navega por teclado entre las 5 carátulas recomendadas acercando la elegida al frente con iluminación ambiental dinámica y fecha de recomendación.
- **Exportación del Top 5 con fecha:** genera un póster visual PNG en alta resolución (`1200×1360`), ficha imprimible en PDF o resumen en texto con enlace a Steam.
- **Motor de recomendación ponderado (`src/engine/recommend.ts`):** evalúa **300 títulos reales verificados de Steam** con compatibilidad social estricta, duración de sesión, hardware y afinidad.
- **Sustitución inteligente ("Ya lo jugué · Cambiar por otro"):** reemplaza cualquier juego por la siguiente mejor coincidencia sin repetir el test.
- **Lista de guardados (`localStorage`):** guarda títulos para jugar luego y ábrelos directo en Steam.

## Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** + **Motion** + **Lucide React**
