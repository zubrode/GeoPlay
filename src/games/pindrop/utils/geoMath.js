const EARTH_RADIUS_KM = 6371

const toRad = (deg) => (deg * Math.PI) / 180
const toDeg = (rad) => (rad * 180) / Math.PI

/**
 * Calcula la distancia real en km entre dos coordenadas usando Haversine.
 */
export function calculateHaversineDistance(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return EARTH_RADIUS_KM * c
}

export const SCORE_CONFIG = {
  world: {
    scale: 1500,        // A 500 km -> ~741 pts | A 1500 km -> ~380 pts
    perfectRadiusKm: 50 // Dentro de 50 km cuenta como 1000 pts
  },
  europe: {
    scale: 400,
    perfectRadiusKm: 25
  },
  spain: {
    scale: 120,
    perfectRadiusKm: 10
  },
}

/**
 * Puntuación exponencial (0 a 1000) con margen de "tiro perfecto" adaptable al modo.
 */
export function calculateScore(distanceKm, mode = 'world') {
  const config = SCORE_CONFIG[mode] ?? SCORE_CONFIG.world

  if (distanceKm <= config.perfectRadiusKm) return 1000

  const effectiveDistance = Math.max(0, distanceKm - config.perfectRadiusKm)
  const rawScore = 1000 * Math.exp(-effectiveDistance / config.scale)

  return Math.round(Math.max(0, Math.min(1000, rawScore)))
}
/**
 * Genera puntos intermedios para dibujar una línea geodésica (curva) en Leaflet.
 */
export function getGeodesicPoints(start, end, segments = 40) {
  const lat1 = toRad(start.lat)
  const lng1 = toRad(start.lng)
  const lat2 = toRad(end.lat)
  const lng2 = toRad(end.lng)

  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((lat2 - lat1) / 2) ** 2 +
          Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2
      )
    )

  if (d === 0) return [[start.lat, start.lng], [end.lat, end.lng]]

  const points = []
  let prevLng = null

  for (let i = 0; i <= segments; i++) {
    const f = i / segments
    const A = Math.sin((1 - f) * d) / Math.sin(d)
    const B = Math.sin(f * d) / Math.sin(d)

    const x = A * Math.cos(lat1) * Math.cos(lng1) + B * Math.cos(lat2) * Math.cos(lng2)
    const y = A * Math.cos(lat1) * Math.sin(lng1) + B * Math.cos(lat2) * Math.sin(lng2)
    const z = A * Math.sin(lat1) + B * Math.sin(lat2)

    const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)))
    let lng = toDeg(Math.atan2(y, x))

    // Evitar el salto de 360° al cruzar el antimeridiano (±180°)
    if (prevLng !== null) {
      while (lng - prevLng > 180) lng -= 360
      while (lng - prevLng < -180) lng += 360
    }
    prevLng = lng

    points.push([lat, lng])
  }
  return points
}