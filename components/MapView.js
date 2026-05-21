'use client'

import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useMemo } from 'react'

// Custom marker icon (orange neon)
const makeIcon = (photo, role) => {
  const ring = role === 'trainer' ? '#FF7A00' : '#FFB700'
  const html = `
    <div style="position:relative;width:48px;height:48px;">
      <div style="position:absolute;inset:0;border-radius:50%;background:${ring};box-shadow:0 0 20px ${ring}aa;opacity:0.85"></div>
      <img src="${photo}" style="position:absolute;inset:3px;width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #000"/>
    </div>
  `
  return L.divIcon({ html, className: '', iconSize: [48, 48], iconAnchor: [24, 24], popupAnchor: [0, -24] })
}

const myIcon = L.divIcon({
  html: `<div style="width:22px;height:22px;border-radius:50%;background:#fff;border:4px solid #FF7A00;box-shadow:0 0 16px #FF7A00"></div>`,
  className: '',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

export default function MapView({ profiles = [], me, onSelect }) {
  const center = useMemo(() => {
    if (me?.lat && me?.lng) return [me.lat, me.lng]
    if (profiles.length && profiles[0].lat) return [profiles[0].lat, profiles[0].lng]
    return [41.3851, 2.1734] // Barcelona
  }, [me, profiles])

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10">
      <MapContainer center={center} zoom={11} className="w-full h-full" style={{ background: '#0a0a0a' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {me?.lat && me?.lng && (
          <>
            <Marker position={[me.lat, me.lng]} icon={myIcon}>
              <Popup>📍 Tu ets aquí</Popup>
            </Marker>
            <Circle center={[me.lat, me.lng]} radius={5000} pathOptions={{ color: '#FF7A00', fillColor: '#FF7A00', fillOpacity: 0.05, weight: 1 }} />
          </>
        )}
        {profiles.filter(p => p.lat && p.lng).map(p => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={makeIcon(p.photo, p.role)} eventHandlers={{ click: () => onSelect?.(p) }}>
            <Popup>
              <div style={{ minWidth: 180, fontFamily: 'inherit' }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: '#000' }}>{p.name}</div>
                <div style={{ fontSize: 11, color: '#666' }}>{p.city} {p.distanceKm != null ? `· ${p.distanceKm} km` : ''}</div>
                <div style={{ fontSize: 11, marginTop: 4 }}>
                  {(p.sports || [{ name: p.sportName, emoji: p.sportEmoji }]).slice(0, 3).map((s, i) => (
                    <span key={i} style={{ marginRight: 4 }}>{s.emoji} {s.name}</span>
                  ))}
                </div>
                <button onClick={() => onSelect?.(p)} style={{ marginTop: 8, background: '#FF7A00', color: '#000', border: 'none', padding: '6px 12px', borderRadius: 8, fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>
                  Veure perfil →
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
