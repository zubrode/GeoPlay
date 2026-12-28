import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  Timer,
  Trophy,
  RotateCcw,
  Home,
  CheckCircle2,
  XCircle,
  Send,
  Zap,
  Keyboard,
  ListChecks,
  Loader2,
} from 'lucide-react'
import capitalsData from '../../data/capitals.json'
import { fetchLeaderboard, submitScore } from '../../lib/supabase'
import CapitalMap from './components/CapitalMap'

const GAME_DURATION = 60

function normalize(str = '') {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickRandomCapital(capitalsList, currentUsed = []) {
  let pool = capitalsList.filter((c) => !currentUsed.includes(c.id ?? c.name))
  let nextUsed = currentUsed
  if (pool.length === 0) {
    pool = capitalsList
    nextUsed = []
  }
  const picked = pool[Math.floor(Math.random() * pool.length)]
  const pickedKey = picked.id ?? picked.name
  const distractors = shuffle(
    capitalsList.filter((c) => (c.id ?? c.name) !== pickedKey)
  ).slice(0, 3)

  return {
    picked,
    nextUsedIds: [...nextUsed, pickedKey],
    options: shuffle([picked, ...distractors]),
  }
}

export default function CapitalsGame() {
  const capitals = capitalsData

  const [mode, setMode] = useState(null) // 'easy' | 'hard'
  const [status, setStatus] = useState('menu') // 'menu' | 'playing' | 'finished'
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [score, setScore] = useState(0)
  const [current, setCurrent] = useState(null)
  const [options, setOptions] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [usedIds, setUsedIds] = useState([])
  const [bestScore, setBestScore] = useState(() => ({
    easy: Number(localStorage.getItem('geoplay_capitals_best_easy') || 0),
    hard: Number(localStorage.getItem('geoplay_capitals_best_hard') || 0),
  }))

  // Estados para Supabase
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem('geoplay_player_name') || ''
  )
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [loadingBoard, setLoadingBoard] = useState(false)

  const inputRef = useRef(null)
  const feedbackTimeoutRef = useRef(null)

  const loadLeaderboard = useCallback(async (selectedMode) => {
    setLoadingBoard(true)
    const boardMode = `capitals_${selectedMode}` // 'capitals_easy' o 'capitals_hard'
    const { data } = await fetchLeaderboard(boardMode)
    setLeaderboard(data || [])
    setLoadingBoard(false)
  }, [])

  const finishGame = useCallback(() => {
    clearTimeout(feedbackTimeoutRef.current)
    setStatus('finished')
    if (mode) {
      const storageKey = `geoplay_capitals_best_${mode}`
      const prev = Number(localStorage.getItem(storageKey) || 0)
      if (score > prev) {
        localStorage.setItem(storageKey, String(score))
        setBestScore((b) => ({ ...b, [mode]: score }))
      }
      loadLeaderboard(mode)
    }
  }, [mode, score, loadLeaderboard])

  useEffect(() => {
    if (status !== 'playing') return

    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id)
          setTimeout(() => finishGame(), 0)
          return 0
        }
        return t - 1
      })
    }, 1000)

    return () => clearInterval(id)
  }, [status, finishGame])

  useEffect(() => {
    if (status === 'playing' && mode === 'hard' && !feedback) {
      inputRef.current?.focus()
    }
  }, [status, mode, current, feedback])

  function getNextQuestion(currentUsed = []) {
    const { picked, nextUsedIds, options: nextOptions } = pickRandomCapital(
      capitals,
      currentUsed
    )
    setCurrent(picked)
    setUsedIds(nextUsedIds)
    setInputValue('')
    setFeedback(null)
    setOptions(nextOptions)
  }

  function startGame(selectedMode) {
    clearTimeout(feedbackTimeoutRef.current)
    setMode(selectedMode)
    setScore(0)
    setTimeLeft(GAME_DURATION)
    setUsedIds([])
    setSubmitted(false)
    setSubmitError(null)
    setStatus('playing')
    getNextQuestion([])
  }

  async function handleSaveScore(e) {
    e.preventDefault()
    if (!playerName.trim() || submitting || submitted) return
    setSubmitting(true)
    setSubmitError(null)
    localStorage.setItem('geoplay_player_name', playerName.trim())

    const { error } = await submitScore({
      playerName: playerName.trim(),
      score,
      mode: `capitals_${mode}`,
      timeSeconds: GAME_DURATION, // 60 segundos
    })

    setSubmitting(false)
    if (error) {
      setSubmitError('Error al guardar. Inténtalo de nuevo.')
    } else {
      setSubmitted(true)
      loadLeaderboard(mode)
    }
  }

  function handleAnswer(isCorrect) {
    if (feedback || status !== 'playing') return
    if (isCorrect) setScore((s) => s + 1)

    setFeedback({ ok: isCorrect, answer: current.name })
    feedbackTimeoutRef.current = setTimeout(() => {
      getNextQuestion(usedIds)
    }, isCorrect ? 380 : 850)
  }

  function handleOptionClick(opt) {
    handleAnswer((opt.id ?? opt.name) === (current.id ?? current.name))
  }

  function handleHardSubmit(e) {
    e.preventDefault()
    if (!inputValue.trim() || feedback) return
    const isCorrect = normalize(inputValue) === normalize(current.name)
    handleAnswer(isCorrect)
  }

  // --- MENÚ ---
  if (status === 'menu') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 max-w-md mx-auto w-full">
        <div className="w-full rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 mb-4">
            <Zap className="w-6 h-6" />
          </div>

          <h1 className="text-2xl font-black text-white">Capitales Express</h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Tienes <strong className="text-white">60 segundos</strong> para acertar todas las capitales posibles. Cada acierto suma +1.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              onClick={() => startGame('easy')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-left transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <ListChecks className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold text-white text-sm">Modo Fácil</div>
                  <div className="text-xs text-slate-400">4 opciones por capital</div>
                </div>
              </div>
              <span className="text-xs font-mono text-emerald-300">
                Récord: {bestScore.easy}
              </span>
            </button>

            <button
              onClick={() => startGame('hard')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-left transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <Keyboard className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="font-bold text-white text-sm">Modo Difícil</div>
                  <div className="text-xs text-slate-400">Escribe el nombre exacto</div>
                </div>
              </div>
              <span className="text-xs font-mono text-amber-300">
                Récord: {bestScore.hard}
              </span>
            </button>
          </div>

          <Link
            to="/hub"
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Volver al hub
          </Link>
        </div>
      </div>
    )
  }

  // --- FINAL DE PARTIDA ---
  if (status === 'finished') {
    const currentBest = bestScore[mode] ?? 0
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 max-w-md mx-auto w-full">
        <div className="w-full rounded-3xl bg-slate-900/90 border border-slate-800 p-5 shadow-2xl text-center flex flex-col gap-3">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
            <Trophy className="w-5 h-5" />
          </div>

          <div>
            <h2 className="text-xl font-black text-white">¡Tiempo agotado!</h2>
            <p className="text-xs text-slate-400">
              Modo {mode === 'easy' ? 'Fácil (4 opciones)' : 'Difícil (escribir)'} · Récord local: {currentBest}
            </p>
          </div>

          <div className="flex items-baseline justify-center gap-1.5">
            <span className="text-4xl font-black text-emerald-400">{score}</span>
            <span className="text-sm text-slate-400 font-medium">aciertos</span>
          </div>

          {/* Formulario Supabase */}
          {!submitted ? (
            <form onSubmit={handleSaveScore} className="flex gap-2">
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Tu nombre para el ranking"
                maxLength={20}
                className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                disabled={submitting || !playerName.trim()}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-sm inline-flex items-center gap-1.5"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Subir
              </button>
            </form>
          ) : (
            <div className="py-2 px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> ¡Puntuación guardada en el ranking global!
            </div>
          )}
          {submitError && <p className="text-xs text-rose-400">{submitError}</p>}

          {/* Top 10 Global */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 max-h-40 overflow-y-auto text-left">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" /> Top 10 Global ({mode === 'easy' ? 'Fácil' : 'Difícil'})
            </div>
            {loadingBoard ? (
              <div className="py-4 text-center text-xs text-slate-500">Cargando...</div>
            ) : leaderboard.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-500">Aún no hay puntuaciones.</div>
            ) : (
              <div className="flex flex-col gap-1">
                {leaderboard.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/80 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`font-mono font-bold w-4 ${idx < 3 ? 'text-amber-400' : 'text-slate-500'}`}>
                        {idx + 1}
                      </span>
                      <span className="text-white truncate font-medium">{entry.player_name}</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-400">{entry.score}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setStatus('menu')}
              className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors"
            >
              Modos
            </button>
            <button
              onClick={() => startGame(mode)}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Jugar otra
            </button>
          </div>

          <Link
            to="/hub"
            className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Volver al hub
          </Link>
        </div>
      </div>
    )
  }

  // --- EN JUEGO (OCUPA CASI TODA LA PANTALLA SIN SCROLL) ---
  const progress = (timeLeft / GAME_DURATION) * 100
  const isLowTime = timeLeft <= 10

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 w-full min-h-[calc(100dvh-4.5rem)]">
      <div className="w-full max-w-xl rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 shadow-2xl flex flex-col gap-3">
        {/* Cabecera */}
        <div className="flex items-center justify-between shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-sm font-bold border ${
              isLowTime
                ? 'bg-rose-500/15 text-rose-400 border-rose-500/40 animate-pulse'
                : 'bg-slate-800/80 text-white border-slate-700'
            }`}
          >
            <Timer className="w-4 h-4" />
            {timeLeft}s
          </div>

          <div className="text-center">
            <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
              ¿Capital de...?
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
              {current?.country || 'País'}
            </h2>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-sm font-bold">
            <Trophy className="w-3.5 h-3.5" />
            {score}
          </div>
        </div>

        {/* Barra de tiempo */}
        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden shrink-0">
          <div
            className={`h-full transition-all duration-1000 linear ${
              isLowTime ? 'bg-rose-500' : 'bg-emerald-400'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Refuerzo visual grande (ocupa todo el espacio central libre) */}
        {current && <CapitalMap lat={current.lat} lng={current.lng} />}

        {/* Feedback */}
        <div className="h-5 flex items-center justify-center text-xs font-semibold shrink-0">
          {feedback?.ok && (
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> ¡Correcto! +1
            </span>
          )}
          {feedback && !feedback.ok && (
            <span className="inline-flex items-center gap-1 text-rose-400">
              <XCircle className="w-4 h-4" /> Era {feedback.answer}
            </span>
          )}
        </div>

        {/* Controles */}
        <div className="shrink-0">
          {mode === 'easy' ? (
            <div className="grid grid-cols-2 gap-2.5">
              {options.map((opt) => {
                const isSelectedAnswer =
                  feedback && (opt.id ?? opt.name) === (current.id ?? current.name)
                return (
                  <button
                    key={opt.id ?? opt.name}
                    onClick={() => handleOptionClick(opt)}
                    disabled={!!feedback}
                    className={`py-3 sm:py-3.5 px-3 rounded-xl font-semibold text-sm border transition-all active:scale-[0.98] truncate ${
                      isSelectedAnswer
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-white'
                    }`}
                  >
                    {opt.name}
                  </button>
                )
              })}
            </div>
          ) : (
            <form onSubmit={handleHardSubmit} className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={!!feedback}
                placeholder="Escribe la capital..."
                autoComplete="off"
                className="flex-1 min-w-0 px-4 py-3.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                disabled={!!feedback || !inputValue.trim()}
                className="px-5 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-sm inline-flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}