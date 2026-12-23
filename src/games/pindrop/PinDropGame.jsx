import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, RotateCcw, Home, Clock, Zap, Globe, Landmark, Building2, Play } from 'lucide-react'
import locations from '../../data/locations.json'
import GameMap from './components/GameMap'
import { calculateHaversineDistance, calculateScore } from './utils/geoMath'

const TOTAL_ROUNDS = 10
const SPEED_BONUS_LIMIT_SEC = 60
const SPEED_BONUS_POINTS = 500

const GAME_MODES = [
  {
    id: 'all',
    label: 'Todo',
    description: 'Mezcla aleatoria de capitales y monumentos',
    icon: Globe,
  },
  {
    id: 'capital',
    label: 'Solo Capitales',
    description: 'Las 195 capitales de países del mundo',
    icon: Building2,
  },
  {
    id: 'landmark',
    label: 'Solo Monumentos',
    description: 'Maravillas, edificios y lugares icónicos',
    icon: Landmark,
  },
]

function getRecordKey(mode) {
  return `geoplay_pindrop_record_${mode}`
}

function getSavedBestRecord(mode) {
  try {
    const saved = localStorage.getItem(getRecordKey(mode))
    if (!saved) return { score: 0, time: null }
    return JSON.parse(saved)
  } catch {
    return { score: 0, time: null }
  }
}

function getShuffledLocations(mode) {
  const pool =
    mode === 'all'
      ? locations
      : locations.filter((loc) => loc.category === mode)

  return [...pool].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS)
}

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export default function PinDropGame() {
  const [selectedMode, setSelectedMode] = useState(null) // null | 'all' | 'capital' | 'landmark'
  const [gameLocations, setGameLocations] = useState([])
  const [roundIndex, setRoundIndex] = useState(0)
  const [selectedPin, setSelectedPin] = useState(null)
  const [result, setResult] = useState(null) // { distanceKm, score }
  const [history, setHistory] = useState([]) // [{ name, distanceKm, score }]
  const [isFinished, setIsFinished] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [bestRecord, setBestRecord] = useState({ score: 0, time: null })

  const currentTarget = gameLocations[roundIndex]
  const baseScore = history.reduce((sum, item) => sum + item.score, 0)
  const isLastRound = roundIndex + 1 >= TOTAL_ROUNDS

  // Temporizador global: solo corre cuando hay un modo activo y estás adivinando
  useEffect(() => {
    if (!selectedMode || isFinished || result) return

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [selectedMode, isFinished, result])

  function startGame(mode) {
    setSelectedMode(mode)
    setGameLocations(getShuffledLocations(mode))
    setBestRecord(getSavedBestRecord(mode))
    setRoundIndex(0)
    setSelectedPin(null)
    setResult(null)
    setHistory([])
    setElapsedSeconds(0)
    setIsFinished(false)
  }

  function handleConfirm() {
    if (!selectedPin || result || !currentTarget) return

    const distanceKm = calculateHaversineDistance(
      selectedPin.lat,
      selectedPin.lng,
      currentTarget.lat,
      currentTarget.lng
    )
    const score = calculateScore(distanceKm, 'world')

    setResult({ distanceKm, score })
    setHistory((prev) => [
      ...prev,
      { name: currentTarget.name, distanceKm, score },
    ])
  }

  function handleNext() {
    if (isLastRound) {
      const earnedSpeedBonus = elapsedSeconds < SPEED_BONUS_LIMIT_SEC ? SPEED_BONUS_POINTS : 0
      const finalScore = baseScore + earnedSpeedBonus

      const isBetterScore = finalScore > bestRecord.score
      const isSameScoreFaster =
        finalScore === bestRecord.score &&
        (bestRecord.time === null || elapsedSeconds < bestRecord.time)

      if (isBetterScore || isSameScoreFaster) {
        const newRecord = { score: finalScore, time: elapsedSeconds }
        setBestRecord(newRecord)
        localStorage.setItem(getRecordKey(selectedMode), JSON.stringify(newRecord))
      }

      setIsFinished(true)
      return
    }

    setSelectedPin(null)
    setResult(null)
    setRoundIndex((prev) => prev + 1)
  }

  function handleChangeMode() {
    setSelectedMode(null)
    setGameLocations([])
    setResult(null)
    setSelectedPin(null)
    setIsFinished(false)
  }

  // 1. Pantalla de selección de modo
  if (!selectedMode) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-white">PinDrop</h1>
            <p className="text-sm text-slate-400 mt-1">
              Elige un modo para tu partida de {TOTAL_ROUNDS} rondas
            </p>
          </div>

          <div className="space-y-3">
            {GAME_MODES.map((mode) => {
              const Icon = mode.icon
              const record = getSavedBestRecord(mode.id)

              return (
                <button
                  key={mode.id}
                  onClick={() => startGame(mode.id)}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-emerald-500 transition-colors text-left group"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                      {mode.label}
                    </h2>
                    <p className="text-xs text-slate-400 truncate">
                      {mode.description}
                    </p>
                    {record.score > 0 && (
                      <p className="text-[11px] text-amber-400 mt-1">
                        Récord: {record.score.toLocaleString('es-ES')} pts
                        {record.time !== null ? ` (${formatTime(record.time)})` : ''}
                      </p>
                    )}
                  </div>
                  <Play className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 shrink-0" />
                </button>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // 2. Pantalla de resumen final
  if (isFinished) {
    const speedBonus = elapsedSeconds < SPEED_BONUS_LIMIT_SEC ? SPEED_BONUS_POINTS : 0
    const finalScore = baseScore + speedBonus
    const isNewRecord = finalScore === bestRecord.score && elapsedSeconds === bestRecord.time

    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
          <div className="text-center mb-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-3">
              <Trophy className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-white">¡Partida terminada!</h2>
            <p className="text-4xl font-extrabold text-emerald-400 mt-2">
              {finalScore.toLocaleString('es-ES')} <span className="text-lg font-medium text-slate-400">pts</span>
            </p>

            <div className="flex items-center justify-center gap-3 mt-2 text-sm text-slate-300">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-sky-400" />
                {formatTime(elapsedSeconds)}
              </span>
              {speedBonus > 0 && (
                <span className="flex items-center gap-1 text-amber-400 font-semibold">
                  <Zap className="w-4 h-4" />
                  +{speedBonus} bonus velocidad
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400 mt-2">
              {isNewRecord
                ? '¡Nuevo récord personal!'
                : `Mejor marca: ${bestRecord.score.toLocaleString('es-ES')} pts${bestRecord.time !== null ? ` (${formatTime(bestRecord.time)})` : ''}`}
            </p>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-2 mb-6 pr-1">
            {history.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-center justify-between bg-slate-950/60 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm"
              >
                <div className="truncate pr-2">
                  <span className="text-slate-500 mr-2">{idx + 1}.</span>
                  <span className="text-slate-200 font-medium">{item.name}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-slate-400 text-xs">{Math.round(item.distanceKm)} km</span>
                  <span className="text-emerald-400 font-semibold w-14 text-right">+{item.score}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <button
              onClick={handleChangeMode}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors"
            >
              Modos
            </button>
            <button
              onClick={() => startGame(selectedMode)}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Jugar otra
            </button>
          </div>
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            <Home className="w-4 h-4" />
            Volver al inicio
          </Link>
        </div>
      </div>
    )
  }

  // 3. Pantalla de juego
  return (
    <div className="flex-1 w-full relative">
      {/* Tarjeta superior con ronda, tiempo, puntos y objetivo */}
      <div className="fixed top-18 left-1/2 -translate-x-1/2 z-[1000] w-[calc(100%-2rem)] max-w-sm">
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-2xl px-4 py-3 shadow-xl">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 mb-1">
            <span>Ronda {roundIndex + 1} / {TOTAL_ROUNDS}</span>
            <span className={`flex items-center gap-1 font-mono ${elapsedSeconds < SPEED_BONUS_LIMIT_SEC ? 'text-sky-400' : 'text-slate-400'}`}>
              <Clock className="w-3.5 h-3.5" />
              {formatTime(elapsedSeconds)}
            </span>
            <span className="text-emerald-400">{baseScore.toLocaleString('es-ES')} pts</span>
          </div>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {currentTarget.category === 'capital' ? 'Capital' : 'Monumento'}
            </span>
            <h2 className="text-lg font-bold text-white truncate">
              {currentTarget.name}
            </h2>
          </div>
        </div>
      </div>

      <GameMap
        selectedPin={selectedPin}
        targetLocation={currentTarget}
        isRevealed={Boolean(result)}
        onSelectLocation={setSelectedPin}
      />

      {/* Panel inferior flotante */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[1000] w-[calc(100%-2rem)] max-w-sm">
        {!result ? (
          <button
            onClick={handleConfirm}
            disabled={!selectedPin}
            className="w-full py-3.5 px-6 rounded-2xl font-semibold text-base shadow-lg transition-all
              bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:scale-[0.98]
              disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed"
          >
            {selectedPin ? 'Confirmar ubicación' : 'Toca el mapa para poner un pin'}
          </button>
        ) : (
          <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-2xl p-4 shadow-xl text-center">
            <p className="text-sm text-slate-300">
              Distancia: <span className="font-bold text-amber-400">{Math.round(result.distanceKm)} km</span>
            </p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              +{result.score} pts
            </p>
            <button
              onClick={handleNext}
              className="mt-3 w-full py-2.5 px-4 rounded-xl font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              {isLastRound ? 'Ver resumen final' : 'Siguiente lugar'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}