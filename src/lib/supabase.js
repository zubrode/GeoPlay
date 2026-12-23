import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

/**
 * Obtiene el Top 10 de un modo, ordenado por mayor puntuación y, en empate, menor tiempo.
 */
export async function fetchLeaderboard(mode, limit = 10) {
  if (!supabase) return { data: [], error: new Error('Supabase no configurado') }

  const { data, error } = await supabase
    .from('leaderboard')
    .select('id, player_name, score, time_seconds, created_at')
    .eq('mode', mode)
    .order('score', { ascending: false })
    .order('time_seconds', { ascending: true })
    .limit(limit)

  return { data: data ?? [], error }
}

/**
 * Guarda una nueva puntuación en el ranking global.
 */
export async function submitScore({ playerName, mode, score, timeSeconds }) {
  if (!supabase) return { data: null, error: new Error('Supabase no configurado') }

  const { data, error } = await supabase
    .from('leaderboard')
    .insert([
      {
        player_name: playerName.trim(),
        mode,
        score,
        time_seconds: timeSeconds,
      },
    ])
    .select()
    .single()

  return { data, error }
}