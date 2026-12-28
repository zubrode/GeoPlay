# 🌍 GeoPlay

**GeoPlay** es una aplicación web *Mobile-First* que funciona como una suite de minijuegos rápidos de geografía. Está construida con una arquitectura modular para añadir nuevos modos de juego reutilizando los mismos datasets y la misma infraestructura de ranking.

## 🎮 Minijuegos disponibles

### PinDrop
Inspirado en el clásico *Ovi Maps Challenge*, el objetivo es localizar ciudades y monumentos pinchando lo más cerca y rápido posible sobre un mapa satelital sin etiquetas ni fronteras.

- **Modos de juego:** *Todo*, *Solo Capitales* (las 195 capitales del mundo) y *Solo Monumentos* (200 maravillas y lugares icónicos).
- **Partidas de 10 rondas** aleatorias con zoom limitado para premiar el conocimiento geográfico general.
- **Puntuación exponencial** basada en la distancia real (fórmula de Haversine) y trazado de línea curva geodésica con soporte para el antimeridiano ($\pm 180^\circ$).
- **Temporizador global** con bonus de velocidad (+500 pts si terminas en menos de 60 segundos) y pausa automática entre rondas.
- **Ranking global (Top 10 por modo)** compartido en tiempo real mediante Supabase, con desempate por tiempo.
- **Récords locales** independientes por modo guardados en `localStorage` (`geoplay_pindrop_record_*`).

### Capitales Express
Minijuego contrarreloj en el que tienes **60 segundos** para acertar el mayor número posible de capitales del mundo (+1 punto por acierto).

- **Dos modos de juego:**
  - *Fácil:* 4 opciones por cada país.
  - *Difícil:* escribir el nombre de la capital (ignora mayúsculas, tildes y espacios extra).
- **Refuerzo visual en mapa:** mini-mapa satelital mudo (`CapitalMap`) centrado en el país con un pin animado en la capital.
- **Ranking global (Top 10 por modo)** reutilizando la tabla `leaderboard` de Supabase con los tags `capitals_easy` y `capitals_hard`.
- **Récords locales** independientes por modo guardados en `localStorage` (`geoplay_capitals_best_*`).

### Higher or Lower
Juego de rachas en el que debes adivinar si el segundo país tiene un valor **mayor** o **menor** que el primero.

- **Dos modos de juego:**
  - *Población:* compara el número de habitantes entre 195 países.
  - *Tamaño (Área):* compara la superficie en km² con **superposición visual de contornos a escala real** (`CountryCompareOverlay`) mediante proyección equiárea local y mapeo completo ISO-2 → ISO-3.
- **Banderas dinámicas** servidas en alta resolución desde FlagCDN (`country.code`).
- **Interfaz adaptada sin scroll** en escritorio (`100dvh`) y tarjetas enfrentadas.
- **Ranking global (Top 10 por modo)** reutilizando la tabla `leaderboard` de Supabase con los tags `hol_population` y `hol_area`.
- **Récords locales** independientes por modo guardados en `localStorage` (`geoplay_hol_best_*`).

## 🛠️ Stack técnico

- **Frontend:** React + Vite + React Router
- **Estilos:** Tailwind CSS
- **Mapas y geometrías:** Leaflet (`react-leaflet`) con teselas satelitales *Esri World Imagery* y GeoJSON de contornos mundiales (`johan/world.geo.json`) proyectado en SVG
- **Base de datos / Ranking:** Supabase (PostgreSQL con tabla `leaderboard` compartida y políticas RLS públicas)
- **Iconos y assets:** Lucide React y FlagCDN
- **Despliegue:** Vercel

## 🚀 Instalación y uso en local

1. Clona el repositorio:
   ```bash
   git clone [https://github.com/tu-usuario/GeoPlay.git](https://github.com/tu-usuario/GeoPlay.git)
   cd GeoPlay
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Crea un archivo `.env.local` en la raíz del proyecto con tus credenciales de Supabase (necesarias para el ranking global):
   ```env
   VITE_SUPABASE_URL=[https://tu-proyecto.supabase.co](https://tu-proyecto.supabase.co)
   VITE_SUPABASE_ANON_KEY=tu_publishable_key
   ```
4. Arranca el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## 📁 Estructura del proyecto

```text
GeoPlay/
├── public/
│   └── icons/                            # Iconos para el futuro manifest PWA
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── AppLayout.jsx             # Shell común (cabecera y navegación al Hub)
│   │   └── ui/                           # Componentes reutilizables
│   ├── data/
│   │   ├── countries.json                # 195 países (code, name, capital, region, population, area, lat, lng)
│   │   ├── capitals.json                 # 195 capitales del mundo
│   │   └── landmarks.json                # 200 maravillas y monumentos
│   ├── games/
│   │   ├── capitals/
│   │   │   ├── CapitalsGame.jsx          # Lógica 60s, modos fácil/difícil, récords y ranking
│   │   │   └── components/
│   │   │       └── CapitalMap.jsx        # Mini-mapa Leaflet mudo de refuerzo visual
│   │   ├── higher-or-lower/
│   │   │   ├── HigherOrLowerGame.jsx     # Modos población/tamaño, rachas, banderas y ranking
│   │   │   └── components/
│   │   │       └── CountryCompareOverlay.jsx # Superposición SVG de contornos a escala real (ISO-2 → ISO-3)
│   │   └── pindrop/
│   │       ├── PinDropGame.jsx           # Selector de modo, rondas, temporizador, récord y resumen
│   │       ├── components/
│   │       │   ├── GameMap.jsx           # Mapa Leaflet satelital mudo, pines, flyToBounds y geodésica
│   │       │   └── Leaderboard.jsx       # Componente Top 10 global conectado a Supabase
│   │       └── utils/
│   │           └── geoMath.js            # Haversine, puntuación exponencial y geodésica con fix ±180°
│   ├── hooks/                            # Hooks personalizados
│   ├── lib/
│   │   └── supabase.js                   # Cliente de Supabase y helpers (fetchLeaderboard, submitScore)
│   ├── pages/
│   │   ├── LandingPage.jsx               # Pantalla de bienvenida con mapamundi 2x2 y brújula animada
│   │   └── HomeHub.jsx                   # Menú de minijuegos con previews y modal "Mis puntuaciones"
│   ├── App.jsx                           # Enrutado principal (/, /hub, /play/pindrop, /play/capitals, /play/higher-or-lower)
│   ├── index.css                         # Configuración de Tailwind CSS
│   └── main.jsx                          # Punto de entrada (incluye leaflet.css)
├── .env.local                            # Variables de entorno locales (ignorado en Git)
├── index.html
├── package.json
├── vercel.json                           # Rewrites para evitar 404 en rutas SPA
└── vite.config.js
```

## 🗺️ Roadmap

- [x] **Fase 0 — Base y arquitectura**
  - Configuración inicial con Vite, React, Tailwind CSS y React Router
  - Layout común y menú principal (`HomeHub`)
  - Estructura modular preparada para múltiples minijuegos
- [x] **Fase 1 — MVP PinDrop (Mapa y matemáticas)**
  - Mapa satelital mudo con Leaflet (*Esri World Imagery*) y zoom limitado (`maxZoom: 7`)
  - Pines personalizados animados y selección táctil con confirmación
  - Fórmula de Haversine, puntuación exponencial con radio perfecto y línea geodésica
  - Fix del antimeridiano ($\pm 180^\circ$) en el trazado de la línea y el encuadre (`flyToBounds`)
- [x] **Fase 2 — Game Loop y contenido**
  - Partidas aleatorias de 10 rondas con resumen final detallado
  - Dataset inicial ampliado a **395 ubicaciones** (195 capitales + 200 monumentos)
  - Selector de modo (*Todo*, *Solo Capitales*, *Solo Monumentos*)
  - Temporizador global con pausa entre rondas y bonus de velocidad (+500 pts en < 60 s)
  - Récords independientes por modo en `localStorage` (desempate por tiempo)
- [x] **Fase 3 — Despliegue, ranking global e interfaz**
  - Despliegue en Vercel y configuración de rutas SPA (`vercel.json`)
  - Ranking global compartido con Supabase (Top 10 por modo con RLS)
  - Pantalla de entrada inmersiva (`LandingPage`) con mapamundi completo y brújula SVG
  - Rediseño del `HomeHub` con tarjetas y mini-previews visuales
- [x] **Fase 4 — Expansión de la suite**
  - Nuevo minijuego: **Capitales Express** (60 s, 2 modos, mini-mapa `CapitalMap` y ranking compartido)
  - Modal **Mis puntuaciones** en `HomeHub` con récords locales por minijuego y modo
  - Refactorización modular de datos: `countries.json` (195 países con código ISO-2, población y superficie), `capitals.json` y `landmarks.json`
  - Nuevo minijuego: **Higher or Lower** (modos *Población* y *Tamaño* con superposición SVG de contornos reales y ranking compartido)
  - Código limpio de errores y advertencias de ESLint / React Hooks
- [ ] **Próximos pasos**
  - Configuración PWA (`manifest.json`, service worker e iconos) para instalar en móvil
  - Filtros por región (Europa, Asia, América, África, Oceanía) en los minijuegos
  - Nuevos minijuegos reutilizando `countries.json` (banderas, siluetas, etc.)