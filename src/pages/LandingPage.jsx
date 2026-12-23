import { Link } from 'react-router-dom'
import { Globe, Play } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh w-full bg-[#020617] text-white overflow-hidden flex flex-col items-center justify-center p-6">
      {/* 1. Fondo del mapamundi completo sin cortes (cuadrícula 2x2 cuadrada y centrada) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center opacity-65 saturate-[1.2] brightness-[0.75]">
        <div className="grid grid-cols-2 grid-rows-2 aspect-square min-w-full min-h-full shrink-0 gap-0 translate-y-[12%]">
          <img
            src="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/1/0/0"
            alt=""
            className="w-full h-full block"
          />
          <img
            src="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/1/0/1"
            alt=""
            className="w-full h-full block"
          />
          <img
            src="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/1/1/0"
            alt=""
            className="w-full h-full block"
          />
          <img
            src="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/1/1/1"
            alt=""
            className="w-full h-full block"
          />
        </div>
      </div>

      {/* 2. Capa de atmósfera y degradados suaves para integrar el texto */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#020617]/40 via-slate-950/45 to-[#020617]/75" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.06)_0%,transparent_70%)]" />

      {/* 3. Brújula / Rosa de los vientos de fondo, más grande y sutilmente integrada */}
      <svg
        viewBox="0 0 200 200"
        className="pointer-events-none absolute w-[460px] h-[460px] sm:w-[640px] sm:h-[640px] text-emerald-400/10 animate-[spin_120s_linear_infinite]"
        fill="none"
      >
        {/* Círculos exteriores */}
        <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" />
        <circle cx="100" cy="100" r="82" stroke="currentColor" strokeWidth="1" />
        <circle cx="100" cy="100" r="66" stroke="currentColor" strokeWidth="0.5" />

        {/* Puntas cardinales */}
        <polygon points="100,12 110,90 100,100" fill="currentColor" className="text-emerald-400/15" />
        <polygon points="100,12 90,90 100,100" stroke="currentColor" strokeWidth="0.75" />
        <polygon points="100,188 90,110 100,100" fill="currentColor" className="text-emerald-400/10" />
        <polygon points="100,188 110,110 100,100" stroke="currentColor" strokeWidth="0.75" />
        <polygon points="188,100 110,110 100,100" fill="currentColor" className="text-emerald-400/10" />
        <polygon points="188,100 110,90 100,100" stroke="currentColor" strokeWidth="0.75" />
        <polygon points="12,100 90,90 100,100" fill="currentColor" className="text-emerald-400/10" />
        <polygon points="12,100 90,110 100,100" stroke="currentColor" strokeWidth="0.75" />

        {/* Diagonales */}
        <polygon points="155,45 107,93 100,100" stroke="currentColor" strokeWidth="0.5" />
        <polygon points="155,155 105,107 100,100" stroke="currentColor" strokeWidth="0.5" />
        <polygon points="45,155 93,105 100,100" stroke="currentColor" strokeWidth="0.5" />
        <polygon points="45,45 95,91 100,100" stroke="currentColor" strokeWidth="0.5" />

        <circle cx="100" cy="100" r="5" fill="currentColor" className="text-emerald-400/30" />
      </svg>

      {/* 4. Contenido flotante integrado directamente en el paisaje */}
      <div className="relative z-10 max-w-lg w-full text-center flex flex-col items-center">
        {/* Insignia superior */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-xs font-semibold text-emerald-300 mb-5 shadow-lg backdrop-blur-sm">
          <Globe className="w-3.5 h-3.5" />
          <span>395 ubicaciones en todo el planeta</span>
        </div>

        {/* Título principal con relieve */}
        <h1 className="text-6xl sm:text-7xl font-black tracking-tight text-white drop-shadow-[0_4px_30px_rgba(16,185,129,0.35)] select-none">
          Geo<span className="text-emerald-400">Play</span>
        </h1>

        {/* Descripción integrada */}
        <p className="mt-4 text-base sm:text-lg text-slate-200/90 max-w-md leading-relaxed font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
          Pon a prueba tu instinto geográfico. Localiza capitales y monumentos en un mapa satelital mudo y demuestra lo que sabes.
        </p>

        {/* Botón principal */}
        <Link
          to="/hub"
          className="mt-8 group inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:from-emerald-400 hover:to-teal-300 hover:shadow-[0_0_45px_rgba(16,185,129,0.6)] active:scale-[0.98] transition-all"
        >
          <Play className="w-5 h-5 fill-slate-950 transition-transform group-hover:translate-x-0.5" />
          Jugar ahora
        </Link>

        {/* Estadísticas rápidas abajo */}
        <div className="mt-8 flex items-center justify-center gap-3 text-xs text-slate-300/80 font-medium drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]">
          <span>195 capitales</span>
          <span className="text-slate-500">•</span>
          <span>200 monumentos</span>
        </div>
      </div>
    </div>
  )
}