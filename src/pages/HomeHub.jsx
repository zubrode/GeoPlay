import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin,
  ArrowRight,
  Globe2,
  Scale,
  Trophy,
  X,
  Timer,
  ArrowUp,
  ArrowDown,
} from 'lucide-react'

function PinDropPreview() {
  return (
    <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-[#070d1d] border border-slate-800/80 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30 saturate-125 group-hover:scale-105 transition-transform duration-500"
        style={{
          backgroundImage:
            "url('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/3/3/3')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070d1d] via-transparent to-[#070d1d]/40" />

      <svg viewBox="0 0 260 120" className="relative z-10 w-full h-full">
        <path
          d="M 72 78 Q 130 22 188 54"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.5"
          strokeDasharray="6 5"
          strokeLinecap="round"
          className="opacity-90"
        />
        <g transform="translate(130, 32)">
          <rect
            x="-30"
            y="-12"
            width="60"
            height="22"
            rx="11"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fill="#34d399"
            fontSize="10"
            fontWeight="700"
            fontFamily="ui-monospace, monospace"
          >
            +842 pts
          </text>
        </g>
        <g transform="translate(72, 78)">
          <circle r="10" fill="#f43f5e" opacity="0.2" className="animate-ping" />
          <circle r="6" fill="#f43f5e" stroke="#0f172a" strokeWidth="2" />
        </g>
        <g transform="translate(188, 54)">
          <circle r="12" fill="#10b981" opacity="0.22" />
          <circle r="6" fill="#10b981" stroke="#0f172a" strokeWidth="2" />
        </g>
      </svg>

      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-[11px] font-medium text-slate-200 shadow-lg">
        <MapPin className="w-3 h-3 text-emerald-400" />
        <span>Tokio</span>
      </div>
    </div>
  )
}

function CapitalsPreview() {
  return (
    <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-[#070d1d] border border-slate-800/80 p-3 flex flex-col justify-between">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20 saturate-125 group-hover:scale-105 transition-transform duration-500"
        style={{
          backgroundImage:
            "url('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/3/3/3')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070d1d] via-[#070d1d]/70 to-transparent" />

      {/* Cabecera simulada */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/90 border border-slate-700 text-[10px] font-mono font-bold text-sky-300">
          <Timer className="w-3 h-3" /> 60s
        </span>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-300">
          +1 pt
        </span>
      </div>

      {/* País y pin */}
      <div className="relative z-10 text-center my-auto">
        <div className="text-[10px] uppercase tracking-wider text-slate-400">
          ¿Capital de...?
        </div>
        <div className="text-lg font-black text-white">Japón</div>
      </div>

      {/* 4 opciones simuladas */}
      <div className="relative z-10 grid grid-cols-2 gap-1.5">
        <div className="py-1 px-2 rounded-lg bg-slate-900/90 border border-slate-700/80 text-[10px] text-slate-300 text-center">
          Osaka
        </div>
        <div className="py-1 px-2 rounded-lg bg-emerald-500/20 border border-emerald-400/70 text-[10px] text-emerald-300 font-bold text-center">
          Tokio
        </div>
        <div className="py-1 px-2 rounded-lg bg-slate-900/90 border border-slate-700/80 text-[10px] text-slate-300 text-center">
          Kioto
        </div>
        <div className="py-1 px-2 rounded-lg bg-slate-900/90 border border-slate-700/80 text-[10px] text-slate-300 text-center">
          Nagoya
        </div>
      </div>
    </div>
  )
}

function HigherOrLowerPreview() {
  return (
    <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-[#070d1d] border border-slate-800/80 p-3 flex flex-col justify-between">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-emerald-500/10" />

      <div className="relative z-10 flex items-center justify-between">
        <span className="px-2 py-0.5 rounded-full bg-slate-900/90 border border-slate-700 text-[10px] font-semibold text-amber-300">
          Área / Población
        </span>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-300">
          Racha
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-2 gap-2 my-auto items-center">
        <div className="rounded-xl bg-slate-900/90 border border-emerald-500/30 p-2 text-center">
          <div className="text-[11px] font-bold text-white">España</div>
          <div className="text-[10px] font-mono text-emerald-400 mt-0.5">
            505.990 km²
          </div>
        </div>
        <div className="rounded-xl bg-slate-900/90 border border-amber-500/30 p-2 text-center">
          <div className="text-[11px] font-bold text-white">Japón</div>
          <div className="text-[10px] font-mono text-amber-400 mt-0.5">
            ¿Mayor o menor?
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-2 gap-1.5">
        <div className="py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-[10px] text-emerald-300 font-bold flex items-center justify-center gap-1">
          <ArrowUp className="w-3 h-3" /> Mayor
        </div>
        <div className="py-1 rounded-lg bg-rose-500/15 border border-rose-500/40 text-[10px] text-rose-300 font-bold flex items-center justify-center gap-1">
          <ArrowDown className="w-3 h-3" /> Menor
        </div>
      </div>
    </div>
  )
}

const GAMES = [
  {
    id: 'pindrop',
    title: 'PinDrop',
    badge: '10 Rondas',
    description:
      'Localiza capitales y monumentos en un mapa satelital mudo. Cuanto más cerca y rápido, más puntos.',
    to: '/play/pindrop',
    icon: MapPin,
    accent: 'text-emerald-400',
    badgeStyle: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    buttonStyle:
      'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950',
    available: true,
    preview: <PinDropPreview />,
  },
  {
    id: 'capitals-quiz',
    title: 'Capitales Express',
    badge: '60 Segundos',
    description:
      'Acierta todas las capitales posibles en 1 minuto con refuerzo visual en mapa. Modo fácil o difícil.',
    to: '/play/capitals',
    icon: Globe2,
    accent: 'text-sky-400',
    badgeStyle: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
    buttonStyle:
      'bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-slate-950',
    available: true,
    preview: <CapitalsPreview />,
  },
  {
    id: 'size-compare',
    title: 'Higher or Lower',
    badge: '2 Modos',
    description:
      'Compara dos países y adivina cuál tiene mayor superficie o población.',
    to: '/play/higher-or-lower',
    icon: Scale,
    accent: 'text-amber-400',
    badgeStyle: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    buttonStyle:
      'bg-gradient-to-r from-amber-500 to-orange-400 hover:from-amber-400 hover:to-orange-300 text-slate-950',
    available: true,
    preview: <HigherOrLowerPreview />,
  },
]

function readScore(key) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    return typeof parsed === 'object' ? parsed.score || 0 : Number(raw) || 0
  } catch {
    return Number(localStorage.getItem(key)) || 0
  }
}

function getAllLocalScores() {
  return {
    pindropAll: readScore('geoplay_pindrop_record_all'),
    pindropCapitals: readScore('geoplay_pindrop_record_capitals'),
    pindropMonuments: readScore('geoplay_pindrop_record_monuments'),
    capitalsEasy: readScore('geoplay_capitals_best_easy'),
    capitalsHard: readScore('geoplay_capitals_best_hard'),
    holPopulation: readScore('geoplay_hol_best_population'),
    holArea: readScore('geoplay_hol_best_area'),
  }
}

export default function HomeHub() {
  const [showScores, setShowScores] = useState(false)
  const scores = getAllLocalScores()

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 sm:py-12">
      {/* Cabecera con botón de Mis Puntuaciones */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
        <div className="text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Elige un minijuego
          </h1>
          <p className="text-sm sm:text-base text-slate-400 mt-1.5">
            Supera tu récord local y compite en el ranking global
          </p>
        </div>

        <button
          onClick={() => setShowScores(true)}
          className="self-center sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-sm font-semibold shadow-lg transition-colors"
        >
          <Trophy className="w-4 h-4" />
          Mis puntuaciones
        </button>
      </div>

      {/* Grid de minijuegos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {GAMES.map((game) => {
          const Icon = game.icon
          return (
            <div
              key={game.id}
              className={`group flex flex-col rounded-3xl bg-slate-900/90 border border-slate-800 p-4 shadow-xl transition-all ${
                game.available ? 'hover:border-emerald-500/40' : 'opacity-70'
              }`}
            >
              {game.preview}

              <div className="flex items-center justify-between gap-2 mt-5 px-1">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${game.accent}`} />
                  <h2 className="text-xl font-bold text-white truncate">
                    {game.title}
                  </h2>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    game.available
                      ? game.badgeStyle
                      : 'bg-slate-800/80 text-slate-400 border-slate-700'
                  }`}
                >
                  {game.badge}
                </span>
              </div>

              <p className="mt-2.5 px-1 text-sm text-slate-400 leading-relaxed flex-1">
                {game.description}
              </p>

              <div className="mt-5">
                {game.available ? (
                  <Link
                    to={game.to}
                    className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-bold text-sm shadow-lg active:scale-[0.98] transition-all ${game.buttonStyle}`}
                  >
                    Jugar
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ) : (
                  <button
                    disabled
                    className="w-full py-3 px-4 rounded-2xl font-semibold text-sm bg-slate-800/70 text-slate-500 cursor-not-allowed"
                  >
                    Próximamente
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal de Mis Puntuaciones */}
      {showScores && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowScores(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-lg">
                <Trophy className="w-5 h-5" />
                <span>Mis récords locales</span>
              </div>
              <button
                onClick={() => setShowScores(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
                  PinDrop
                </h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">Todo</div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {scores.pindropAll}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">Capitales</div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {scores.pindropCapitals}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">Monumentos</div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {scores.pindropMonuments}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-2">
                  Capitales Express
                </h3>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">Modo Fácil</div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {scores.capitalsEasy} aciertos
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">Modo Difícil</div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {scores.capitalsHard} aciertos
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                  Higher or Lower
                </h3>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">Población</div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {scores.holPopulation} racha
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">Tamaño</div>
                    <div className="font-mono font-bold text-white text-sm mt-0.5">
                      {scores.holArea} racha
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}