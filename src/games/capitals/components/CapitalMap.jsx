import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'

const capitalPinIcon = L.divIcon({
  className: '',
  html: `
    <div style="position:relative;width:18px;height:18px;">
      <span style="position:absolute;inset:0;border-radius:9999px;background:#10b981;opacity:0.35;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>
      <span style="position:absolute;top:3px;left:3px;width:12px;height:12px;border-radius:9999px;background:#10b981;border:2px solid #020617;box-shadow:0 0 10px rgba(16,185,129,0.8);"></span>
    </div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

function MapController({ lat, lng }) {
  const map = useMap()

  useEffect(() => {
    map.setView([lat, lng], 4, { animate: false })
    map.invalidateSize()
  }, [lat, lng, map])

  useEffect(() => {
    const id = setTimeout(() => map.invalidateSize(), 100)
    return () => clearTimeout(id)
  }, [map])

  return null
}

export default function CapitalMap({ lat, lng }) {
  return (
    <div className="relative w-full h-[300px] sm:h-[360px] rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-inner">
      <div className="absolute inset-0">
        <MapContainer
          center={[lat, lng]}
          zoom={4}
          zoomControl={false}
          dragging={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          boxZoom={false}
          keyboard={false}
          attributionControl={false}
          className="w-full h-full pointer-events-none"
        >
          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
          <Marker position={[lat, lng]} icon={capitalPinIcon} />
          <MapController lat={lat} lng={lng} />
        </MapContainer>
      </div>
    </div>
  )
}