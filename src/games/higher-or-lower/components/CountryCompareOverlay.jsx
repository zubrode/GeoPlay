import { useEffect, useState, useMemo } from 'react'

// Caché en memoria para descargar el GeoJSON solo una vez por sesión
let cachedGeoJson = null
let fetchPromise = null

const GEOJSON_URL =
  'https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json'

async function loadWorldGeoJson() {
  if (cachedGeoJson) return cachedGeoJson
  if (!fetchPromise) {
    fetchPromise = fetch(GEOJSON_URL)
      .then((res) => res.json())
      .then((data) => {
        cachedGeoJson = data
        return data
      })
      .catch(() => null)
  }
  return fetchPromise
}

// Convierte coordenadas lon/lat a kilómetros relativos al centro del país (proyección equiárea local)
function projectGeometryToLocalKm(geometry) {
  const rings = []
  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates]
      : geometry.type === 'MultiPolygon'
        ? geometry.coordinates
        : []

  // Calcular bounding box simple para centrar el país
  let minLat = 90
  let maxLat = -90
  let minLon = 180
  let maxLon = -180

  for (const poly of polygons) {
    for (const ring of poly) {
      for (const [lon, lat] of ring) {
        if (lat < minLat) minLat = lat
        if (lat > maxLat) maxLat = lat
        if (lon < minLon) minLon = lon
        if (lon > maxLon) maxLon = lon
      }
    }
  }

  const centerLat = (minLat + maxLat) / 2
  const centerLon = (minLon + maxLon) / 2
  const cosLat = Math.cos((centerLat * Math.PI) / 180)
  const kmPerDegLat = 111.32

  let maxAbsX = 1
  let maxAbsY = 1

  for (const poly of polygons) {
    for (const ring of poly) {
      const pts = ring.map(([lon, lat]) => {
        // Manejar países que cruzan el antimeridiano (ej. Rusia, Fiyi)
        let dLon = lon - centerLon
        if (dLon > 180) dLon -= 360
        if (dLon < -180) dLon += 360

        const x = dLon * kmPerDegLat * cosLat
        const y = -(lat - centerLat) * kmPerDegLat // SVG Y crece hacia abajo

        if (Math.abs(x) > maxAbsX) maxAbsX = Math.abs(x)
        if (Math.abs(y) > maxAbsY) maxAbsY = Math.abs(y)
        return [x, y]
      })
      rings.push(pts)
    }
  }

  return { rings, maxAbsX, maxAbsY }
}

function ringsToSvgPath(rings, scale, cx, cy) {
  return rings
    .map(
      (ring) =>
        ring
          .map(
            ([x, y], i) =>
              `${i === 0 ? 'M' : 'L'}${(cx + x * scale).toFixed(1)},${(
                cy +
                y * scale
              ).toFixed(1)}`
          )
          .join(' ') + ' Z'
    )
    .join(' ')
}

// Busca la geometría por código ISO-3/nombre aproximado si el GeoJSON usa ISO-3
const ISO2_TO_ISO3 = {
  ad: 'AND', ae: 'ARE', af: 'AFG', ag: 'ATG', al: 'ALB', am: 'ARM', ao: 'AGO',
  ar: 'ARG', at: 'AUT', au: 'AUS', az: 'AZE', ba: 'BIH', bb: 'BRB', bd: 'BGD',
  be: 'BEL', bf: 'BFA', bg: 'BGR', bh: 'BHR', bi: 'BDI', bj: 'BEN', bn: 'BRN',
  bo: 'BOL', br: 'BRA', bs: 'BHS', bt: 'BTN', bw: 'BWA', by: 'BLR', bz: 'BLZ',
  ca: 'CAN', cd: 'COD', cf: 'CAF', cg: 'COG', ch: 'CHE', ci: 'CIV', cl: 'CHL',
  cm: 'CMR', cn: 'CHN', co: 'COL', cr: 'CRI', cu: 'CUB', cv: 'CPV', cy: 'CYP',
  cz: 'CZE', de: 'DEU', dj: 'DJI', dk: 'DNK', dm: 'DMA', do: 'DOM', dz: 'DZA',
  ec: 'ECU', ee: 'EST', eg: 'EGY', er: 'ERI', es: 'ESP', et: 'ETH', fi: 'FIN',
  fj: 'FJI', fm: 'FSM', fr: 'FRA', ga: 'GAB', gb: 'GBR', gd: 'GRD', ge: 'GEO',
  gh: 'GHA', gm: 'GMB', gn: 'GIN', gq: 'GNQ', gr: 'GRC', gt: 'GTM', gw: 'GNB',
  gy: 'GUY', hn: 'HND', hr: 'HRV', ht: 'HTI', hu: 'HUN', id: 'IDN', ie: 'IRL',
  il: 'ISR', in: 'IND', iq: 'IRQ', ir: 'IRN', is: 'ISL', it: 'ITA', jm: 'JAM',
  jo: 'JOR', jp: 'JPN', ke: 'KEN', kg: 'KGZ', kh: 'KHM', ki: 'KIR', km: 'COM',
  kn: 'KNA', kp: 'PRK', kr: 'KOR', kw: 'KWT', kz: 'KAZ', la: 'LAO', lb: 'LBN',
  lc: 'LCA', li: 'LIE', lk: 'LKA', lr: 'LBR', ls: 'LSO', lt: 'LTU', lu: 'LUX',
  lv: 'LVA', ly: 'LBY', ma: 'MAR', mc: 'MCO', md: 'MDA', me: 'MNE', mg: 'MDG',
  mh: 'MHL', mk: 'MKD', ml: 'MLI', mm: 'MMR', mn: 'MNG', mr: 'MRT', mt: 'MLT',
  mu: 'MUS', mv: 'MDV', mw: 'MWI', mx: 'MEX', my: 'MYS', mz: 'MOZ', na: 'NAM',
  ne: 'NER', ng: 'NGA', ni: 'NIC', nl: 'NLD', no: 'NOR', np: 'NPL', nr: 'NRU',
  nz: 'NZL', om: 'OMN', pa: 'PAN', pe: 'PER', pg: 'PNG', ph: 'PHL', pk: 'PAK',
  pl: 'POL', pt: 'PRT', pw: 'PLW', py: 'PRY', qa: 'QAT', ro: 'ROU', rs: 'SRB',
  ru: 'RUS', rw: 'RWA', sa: 'SAU', sb: 'SLB', sc: 'SYC', sd: 'SDN', se: 'SWE',
  sg: 'SGP', si: 'SVN', sk: 'SVK', sl: 'SLE', sm: 'SMR', sn: 'SEN', so: 'SOM',
  sr: 'SUR', ss: 'SSD', st: 'STP', sv: 'SLV', sy: 'SYR', sz: 'SWZ', td: 'TCD',
  tg: 'TGO', th: 'THA', tj: 'TJK', tl: 'TLS', tm: 'TKM', tn: 'TUN', to: 'TON',
  tr: 'TUR', tt: 'TTO', tv: 'TUV', tz: 'TZA', ua: 'UKR', ug: 'UGA', us: 'USA',
  uy: 'URY', uz: 'UZB', va: 'VAT', vc: 'VCT', ve: 'VEN', vn: 'VNM', vu: 'VUT',
  ws: 'WSM', ye: 'YEM', za: 'ZAF', zm: 'ZMB', zw: 'ZWE', ps: 'PSE', xk: 'XKX',
  tw: 'TWN'
}

function findFeatureByCountry(features, country) {
  if (!features || !country) return null
  const code2 = (country.code || '').toLowerCase()
  const code3 = ISO2_TO_ISO3[code2]
  const targetName = (country.name || '').toLowerCase()

  return (
    (code3 && features.find((f) => f.id?.toUpperCase() === code3)) ||
    features.find((f) => f.id?.toUpperCase() === code2.toUpperCase()) ||
    features.find((f) => f.properties?.name?.toLowerCase() === targetName) ||
    null
  )
}

export default function CountryCompareOverlay({ baseCountry, challengerCountry }) {
  const [features, setFeatures] = useState(cachedGeoJson?.features || null)

  useEffect(() => {
    if (features) return
    let mounted = true
    loadWorldGeoJson().then((data) => {
      if (mounted && data?.features) setFeatures(data.features)
    })
    return () => {
      mounted = false
    }
  }, [features])

  const paths = useMemo(() => {
    if (!features || !baseCountry || !challengerCountry) return null

    const baseFeat = findFeatureByCountry(features, baseCountry)
    const chalFeat = findFeatureByCountry(features, challengerCountry)

    if (!baseFeat && !chalFeat) return null

    const baseProj = baseFeat ? projectGeometryToLocalKm(baseFeat.geometry) : null
    const chalProj = chalFeat ? projectGeometryToLocalKm(chalFeat.geometry) : null

    const maxHalfKm = Math.max(
      baseProj?.maxAbsX || 1,
      baseProj?.maxAbsY || 1,
      chalProj?.maxAbsX || 1,
      chalProj?.maxAbsY || 1
    )

    const size = 240
    const cx = size / 2
    const cy = size / 2
    const padding = 18
    const scale = (size / 2 - padding) / maxHalfKm

    return {
      basePath: baseProj ? ringsToSvgPath(baseProj.rings, scale, cx, cy) : null,
      chalPath: chalProj ? ringsToSvgPath(chalProj.rings, scale, cx, cy) : null,
    }
  }, [features, baseCountry, challengerCountry])

  return (
    <div className="w-full rounded-2xl bg-slate-950/90 border border-slate-800 p-3 flex flex-col items-center gap-2">
      <div className="flex items-center justify-center gap-4 text-[11px] font-medium">
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/40 border border-emerald-400" />
          {baseCountry.name}
        </span>
        <span className="inline-flex items-center gap-1.5 text-amber-300">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/40 border border-amber-400" />
          {challengerCountry.name}
        </span>
      </div>

      {paths ? (
        <svg viewBox="0 0 240 240" className="w-full max-w-[190px] h-[150px] sm:h-[165px]">
          {paths.basePath && (
            <path
              d={paths.basePath}
              fill="rgba(16, 185, 129, 0.28)"
              stroke="#34d399"
              strokeWidth="1.5"
            />
          )}
          {paths.chalPath && (
            <path
              d={paths.chalPath}
              fill="rgba(245, 158, 11, 0.32)"
              stroke="#fbbf24"
              strokeWidth="1.5"
            />
          )}
        </svg>
      ) : (
        <div className="h-[180px] flex items-center justify-center text-xs text-slate-500 text-center px-4">
          Comparación visual de superficie real ({baseCountry.area.toLocaleString('es-ES')} km² vs{' '}
          {challengerCountry.area.toLocaleString('es-ES')} km²)
        </div>
      )}
    </div>
  )
}