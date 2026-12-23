import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import { getGeodesicPoints } from '../utils/geoMath'

const MAP_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'

const ATTRIBUTION = 'Tiles &copy; Esri'

// Pin del usuario (verde con pulso)
const userPinIcon = L.divIcon({
  className: 'custom-user-pin',
  html: `
    <div class="relative flex items-center justify-center w-8 h-8">
      <span class="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-60 animate-ping"></span>
      <span class="relative inline-flex w-5 h-5 rounded-full bg-emerald-500 border-[3px] border-white shadow-[0_0_12px_rgba(0,0,0,0.6)]"></span>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

// Pin real del objetivo (rojo/rosa)
const targetPinIcon = L.divIcon({
  className: 'custom-target-pin',
  html: `
    <div class="relative flex items-center justify-center w-8 h-8">
      <span class="relative inline-flex w-5 h-5 rounded-full bg-rose-500 border-[3px] border-white shadow-[0_0_12px_rgba(0,0,0,0.7)]"></span>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

function MapClickHandler({ onSelectLocation, disabled }) {
  useMapEvents({
    click(e) {
      if (disabled) return
      onSelectLocation({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      })
    },
  })
  return null
}

// Controla la cámara: encuadra los dos pines al revelar y vuelve al mundo en la siguiente ronda
function MapViewController({ selectedPin, targetLocation, isRevealed }) {
  const map = useMap()

  useEffect(() => {
    if (isRevealed && selectedPin && targetLocation) {
      let targetLng = targetLocation.lng
      const diff = targetLng - selectedPin.lng
      if (diff > 180) targetLng -= 360
      if (diff < -180) targetLng += 360

      const bounds = L.latLngBounds(
        [selectedPin.lat, selectedPin.lng],
        [targetLocation.lat, targetLng]
      )
      map.flyToBounds(bounds, {
        paddingTopLeft: [40, 120],
        paddingBottomRight: [40, 180],
        maxZoom: 6,
        duration: 1.0,
      })
    } else if (!isRevealed && !selectedPin) {
      map.flyTo([25, 10], 2, { duration: 0.8 })
    }
  }, [isRevealed, selectedPin, targetLocation, map])

  return null
}

export default function GameMap({ selectedPin, targetLocation, isRevealed, onSelectLocation }) {
  const geodesicPoints =
    isRevealed && selectedPin && targetLocation
      ? getGeodesicPoints(selectedPin, targetLocation)
      : []

  return (
    <div className="w-full h-[calc(100dvh-3.5rem)] relative">
      <MapContainer
        center={[25, 10]}
        zoom={2}
        minZoom={2}
        maxZoom={7}
        worldCopyJump={true}
        className="w-full h-full z-0 bg-slate-950"
      >
        <TileLayer url={MAP_TILE_URL} attribution={ATTRIBUTION} />

        <MapClickHandler onSelectLocation={onSelectLocation} disabled={isRevealed} />

        <MapViewController
          selectedPin={selectedPin}
          targetLocation={targetLocation}
          isRevealed={isRevealed}
        />

        {isRevealed && geodesicPoints.length > 0 && (
          <Polyline
            positions={geodesicPoints}
            pathOptions={{
              color: '#fbbf24',
              weight: 3,
              dashArray: '8, 8',
            }}
          />
        )}

        {selectedPin && (
          <Marker
            position={[selectedPin.lat, selectedPin.lng]}
            icon={userPinIcon}
          />
        )}

        {isRevealed && targetLocation && (
          <Marker
            position={[targetLocation.lat, targetLocation.lng]}
            icon={targetPinIcon}
          />
        )}
      </MapContainer>
    </div>
  )
}