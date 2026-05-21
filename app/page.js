'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { toast } from 'sonner'
import {
  Flame, MapPin, Star, Heart, X as XIcon, MessageCircle, Send, Home, Users,
  Sparkles, Trophy, Dumbbell, ChevronRight, ArrowLeft, Award, Clock, Zap,
  Check, Search, Building2, Mic, MicOff, Volume2, VolumeX, Map, LayoutGrid,
  Camera, Edit3, Loader2,
} from 'lucide-react'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false, loading: () => (
  <div className="w-full h-full flex items-center justify-center text-white/40">
    <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
  </div>
) })

// Helper: resize + convert file to data URL
const fileToDataUrl = (file, maxSize = 600, quality = 0.85) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      let w = img.width, h = img.height
      if (w > h) { if (w > maxSize) { h = h * maxSize / w; w = maxSize } }
      else { if (h > maxSize) { w = w * maxSize / h; h = maxSize } }
      canvas.width = w; canvas.height = h
      canvas.getContext('2d').drawImage(img, 0, 0, w, h)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = reject
    img.src = e.target.result
  }
  reader.onerror = reject
  reader.readAsDataURL(file)
})

const requestGeo = () => new Promise((resolve) => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return resolve(null)
  navigator.geolocation.getCurrentPosition(
    (pos) => resolve({ lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) }),
    () => resolve(null),
    { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
  )
})

const FOX = process.env.NEXT_PUBLIC_FOX_MASCOT_URL || 'https://customer-assets.emergentagent.com/job_3e93a676-67cb-4f9e-969b-05c447190437/artifacts/hbg0enu4_image.png'

// Esports olímpics Paris 2024 (32 esports + disciplines) + fitness modernes
const SPORTS = [
  // Atletisme i aquàtics
  { id: 'atletisme', name: 'Atletisme', emoji: '🏃' },
  { id: 'natacio', name: 'Natació', emoji: '🏊' },
  { id: 'salts', name: 'Salts', emoji: '🤿' },
  { id: 'waterpolo', name: 'Waterpolo', emoji: '🤽' },
  { id: 'sincronitzada', name: 'Nat. Artística', emoji: '🩰' },
  { id: 'maratonatic', name: 'Aigües obertes', emoji: '🌊' },
  // Combat
  { id: 'boxa', name: 'Boxa', emoji: '🥊' },
  { id: 'judo', name: 'Judo', emoji: '🥋' },
  { id: 'taekwondo', name: 'Taekwondo', emoji: '🦵' },
  { id: 'lluita', name: 'Lluita', emoji: '🤼' },
  { id: 'esgrima', name: 'Esgrima', emoji: '🤺' },
  { id: 'karate', name: 'Karate', emoji: '🥋' },
  // Força
  { id: 'halterofilia', name: 'Halterofília', emoji: '🏋️' },
  // Gimnàstica
  { id: 'gimnastica', name: 'Gim. artística', emoji: '🤸' },
  { id: 'gimnasticaritmica', name: 'Gim. rítmica', emoji: '🎀' },
  { id: 'trampoli', name: 'Trampolí', emoji: '🤾' },
  // Pilota
  { id: 'futbol', name: 'Futbol', emoji: '⚽' },
  { id: 'basquet', name: 'Bàsquet', emoji: '🏀' },
  { id: 'basquet3x3', name: 'Bàsquet 3x3', emoji: '🏀' },
  { id: 'handbol', name: 'Handbol', emoji: '🤾' },
  { id: 'voleibol', name: 'Voleibol', emoji: '🏐' },
  { id: 'voleiplatja', name: 'Voley platja', emoji: '🏖️' },
  { id: 'hoquei', name: 'Hoquei herba', emoji: '🏑' },
  { id: 'rugbi7', name: 'Rugbi 7', emoji: '🏉' },
  { id: 'tennis', name: 'Tennis', emoji: '🎾' },
  { id: 'tennistaula', name: 'Tennis taula', emoji: '🏓' },
  { id: 'badminton', name: 'Bàdminton', emoji: '🏸' },
  { id: 'golf', name: 'Golf', emoji: '⛳' },
  // Ciclisme i triatló
  { id: 'ciclisme', name: 'Ciclisme', emoji: '🚴' },
  { id: 'bmx', name: 'BMX', emoji: '🚵' },
  { id: 'mountainbike', name: 'Mountain Bike', emoji: '🚵‍♂️' },
  { id: 'triatlo', name: 'Triatló', emoji: '🏊‍♂️' },
  { id: 'pentatlomodern', name: 'Pentatló modern', emoji: '🎯' },
  // Tir i precisió
  { id: 'tirambarc', name: 'Tir amb arc', emoji: '🏹' },
  { id: 'tir', name: 'Tir esportiu', emoji: '🎯' },
  // Aire lliure i nous
  { id: 'escalada', name: 'Escalada', emoji: '🧗' },
  { id: 'skateboard', name: 'Skateboard', emoji: '🛹' },
  { id: 'surf', name: 'Surf', emoji: '🏄' },
  { id: 'breaking', name: 'Breaking', emoji: '🕺' },
  // Aigua i vent
  { id: 'rem', name: 'Rem', emoji: '🚣' },
  { id: 'canoa', name: 'Canoa', emoji: '🛶' },
  { id: 'vela', name: 'Vela', emoji: '⛵' },
  // Eqüestre
  { id: 'hipica', name: 'Hípica', emoji: '🐎' },
  // Fitness modern (no olímpics)
  { id: 'crosstraining', name: 'Cross Training', emoji: '🔥' },
  { id: 'callistenia', name: 'Cal·listènia', emoji: '💪' },
  { id: 'powerlifting', name: 'Powerlifting', emoji: '🏋️‍♂️' },
  { id: 'functional', name: 'Functional', emoji: '⚡' },
]

// ================== UI HELPERS ==================
const FoxMascot = ({ size = 80, glow = true, animate = true }) => (
  <div className={`relative ${animate ? 'animate-float' : ''}`} style={{ width: size, height: size }}>
    {glow && <div className="absolute inset-0 rounded-full bg-orange-500/30 blur-2xl" />}
    <img src={FOX} alt="Flam la guineu" className="relative w-full h-full object-contain drop-shadow-2xl" />
  </div>
)

const TopBar = ({ title, onBack, right }) => (
  <div className="sticky top-0 z-30 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
    <div className="flex items-center gap-3">
      {onBack && (
        <button onClick={onBack} className="w-9 h-9 rounded-full glass flex items-center justify-center no-tap-highlight active:scale-95 transition">
          <ArrowLeft className="w-4 h-4" />
        </button>
      )}
      <h1 className="font-bold text-lg">{title}</h1>
    </div>
    {right}
  </div>
)

const BottomNav = ({ screen, setScreen }) => {
  const FoxNavIcon = ({ active }) => (
    <div className={`relative w-7 h-7 rounded-full flex items-center justify-center transition ${active ? 'bg-orange-500 glow-orange' : 'bg-white/5'}`}>
      <img src={FOX} alt="" className="w-6 h-6 object-contain" />
    </div>
  )
  const items = [
    { id: 'home', icon: Home, label: 'Descobreix' },
    { id: 'sports', icon: Trophy, label: 'Esports' },
    { id: 'fox', icon: null, label: 'Flam', isFox: true },
    { id: 'matches', icon: MessageCircle, label: 'Matches' },
    { id: 'profile-me', icon: Users, label: 'Tu' },
  ]
  return (
    <div className="sticky bottom-0 z-30 glass border-t border-white/5 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {items.map(it => {
          const Icon = it.icon
          const active = screen === it.id || (it.id === 'home' && screen === 'home')
          return (
            <button
              key={it.id}
              onClick={() => setScreen(it.id)}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl no-tap-highlight transition ${active ? 'text-orange-500' : 'text-white/60'}`}
            >
              {it.isFox ? (
                <FoxNavIcon active={active} />
              ) : (
                <Icon className={`w-5 h-5 ${active ? 'drop-shadow-[0_0_8px_rgba(255,122,0,0.8)]' : ''}`} />
              )}
              <span className="text-[10px] font-semibold">{it.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ================== LANDING ==================
const Landing = ({ onStart }) => (
  <div className="min-h-screen bg-black bg-grid relative overflow-hidden">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-orange-500/20 blur-[120px] rounded-full pointer-events-none" />
    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-orange-600/10 blur-[100px] rounded-full pointer-events-none" />

    <div className="relative max-w-md mx-auto px-6 pt-12 pb-6">
      <nav className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-2">
          <Flame className="w-6 h-6 text-orange-500" />
          <span className="font-bold text-sm">entrenadorpersonal<span className="text-orange-500">.cat</span></span>
        </div>
        <button onClick={onStart} className="text-xs font-semibold text-white/70 hover:text-white">Entrar →</button>
      </nav>

      <div className="text-center mb-10">
        <FoxMascot size={140} />
        <Badge className="mt-6 bg-orange-500/10 text-orange-400 border border-orange-500/30 hover:bg-orange-500/20">
          <Sparkles className="w-3 h-3 mr-1" /> NOVA APP · 2025
        </Badge>
        <h1 className="mt-5 text-5xl font-black tracking-tight leading-[1.05]">
          Connecta. <br />
          <span className="text-gradient">Entrena.</span> <br />
          Domina.
        </h1>
        <p className="mt-4 text-white/60 text-base leading-relaxed">
          La primera plataforma de <b className="text-white">matchmaking esportiu</b> entre gimnasos i entrenadors personals. Fes match com a Tinder — entrena com un olímpic.
        </p>
      </div>

      <div className="space-y-3 mb-8">
        <Button onClick={onStart} className="w-full h-14 text-base font-bold bg-orange-500 hover:bg-orange-600 text-black glow-orange rounded-2xl">
          Comença ara · És gratis <ChevronRight className="ml-1 w-5 h-5" />
        </Button>
        <Button onClick={onStart} variant="outline" className="w-full h-14 text-base font-bold rounded-2xl border-white/15 bg-white/[0.02]">
          Ja tinc compte
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-10">
        {[
          { n: '40+', l: 'Esports olímpics' },
          { n: '500+', l: 'Coaches' },
          { n: 'AI', l: 'Coach Flam' },
        ].map((s, i) => (
          <div key={i} className="glass rounded-2xl p-3 text-center">
            <div className="text-2xl font-black text-gradient">{s.n}</div>
            <div className="text-[10px] text-white/50 uppercase font-semibold mt-1">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {[
          { icon: Heart, t: 'Swipe & Match', d: 'Sistema de matching estil Tinder. Troba el coach o gimnàs perfecte amb un gest.' },
          { icon: Sparkles, t: 'Flam · IA Coach', d: 'La nostra guineu atlètica et guia 24/7 amb plans, motivació i consells.' },
          { icon: Trophy, t: 'Esports olímpics', d: 'Atletisme, natació, boxa, gimnàstica, escalada, breaking... 40+ disciplines de Paris 2024.' },
          { icon: Zap, t: 'Geolocalització', d: 'Descobreix talent al teu barri. Filtra per ciutat i especialitat.' },
        ].map((f, i) => {
          const Icon = f.icon
          return (
            <div key={i} className="glass rounded-2xl p-4 flex gap-4">
              <div className="w-12 h-12 rounded-xl glass-orange flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <h3 className="font-bold text-sm">{f.t}</h3>
                <p className="text-xs text-white/55 mt-1 leading-relaxed">{f.d}</p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-12 pt-8 border-t border-white/5 text-center">
        <FoxMascot size={60} animate={false} />
        <p className="text-xs text-white/40 mt-3">© 2025 entrenadorpersonal.cat · Fet a Catalunya 🔥</p>
      </div>
    </div>
  </div>
)

// ================== CHOOSE ROLE ==================
const ChooseRole = ({ onPick, onBack }) => (
  <div className="min-h-screen bg-black flex flex-col">
    <TopBar title="Qui ets?" onBack={onBack} />
    <div className="flex-1 max-w-md mx-auto w-full px-5 py-8">
      <div className="text-center mb-8">
        <FoxMascot size={90} />
        <h2 className="mt-4 text-3xl font-black">Com vols entrar?</h2>
        <p className="text-white/55 mt-2 text-sm">Tria el teu rol. Després podràs fer match amb l'altra banda.</p>
      </div>

      <div className="space-y-4">
        <button
          onClick={() => onPick('trainer')}
          className="group w-full rounded-3xl overflow-hidden relative h-48 glass border-2 border-transparent hover:border-orange-500/50 transition no-tap-highlight active:scale-[0.99]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-orange-600/40 via-orange-500/10 to-transparent" />
          <img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=900&q=85" alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition" />
          <div className="relative p-6 h-full flex flex-col justify-between">
            <Dumbbell className="w-9 h-9 text-orange-400" />
            <div className="text-left">
              <div className="text-2xl font-black">Sóc Entrenador</div>
              <div className="text-sm text-white/70 mt-1">Vull trobar gimnasos on treballar</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => onPick('gym')}
          className="group w-full rounded-3xl overflow-hidden relative h-48 glass border-2 border-transparent hover:border-orange-500/50 transition no-tap-highlight active:scale-[0.99]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-orange-600/40 via-orange-500/10 to-transparent" />
          <img src="https://images.pexels.com/photos/29392546/pexels-photo-29392546.jpeg?auto=compress&w=900" alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition" />
          <div className="relative p-6 h-full flex flex-col justify-between">
            <Building2 className="w-9 h-9 text-orange-400" />
            <div className="text-left">
              <div className="text-2xl font-black">Sóc Gimnàs</div>
              <div className="text-sm text-white/70 mt-1">Vull contractar entrenadors qualificats</div>
            </div>
          </div>
        </button>
      </div>
    </div>
  </div>
)

// ================== ONBOARD ==================
const Onboard = ({ role, onComplete, onBack }) => {
  const [name, setName] = useState('')
  const [selectedSports, setSelectedSports] = useState([])
  const [city, setCity] = useState('Barcelona')
  const [bio, setBio] = useState('')
  const [photoDataUrl, setPhotoDataUrl] = useState(null)
  const [photoLoading, setPhotoLoading] = useState(false)
  const [coords, setCoords] = useState(null)
  const [geoLoading, setGeoLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef(null)

  const maxSports = role === 'trainer' ? 3 : 6
  const minSports = 1

  const toggleSport = (id) => {
    setSelectedSports(prev => {
      if (prev.includes(id)) return prev.filter(s => s !== id)
      if (prev.length >= maxSports) {
        toast.info(`Màxim ${maxSports} esports`)
        return prev
      }
      return [...prev, id]
    })
  }

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) return toast.error('Foto massa gran (>10MB)')
    setPhotoLoading(true)
    try {
      const url = await fileToDataUrl(file, 700, 0.85)
      setPhotoDataUrl(url)
    } catch (e) { toast.error('Error processant foto') }
    setPhotoLoading(false)
  }

  const detectLocation = async () => {
    setGeoLoading(true)
    const c = await requestGeo()
    if (c) {
      setCoords(c)
      toast.success(`Ubicació detectada 📍`)
    } else {
      toast.error('No s\'ha pogut detectar la ubicació')
    }
    setGeoLoading(false)
  }

  const submit = async () => {
    if (!name.trim()) return toast.error('Necessites un nom')
    if (selectedSports.length < minSports) return toast.error(`Tria almenys ${minSports} esport`)
    setLoading(true)
    try {
      const payload = { name, role, sports: selectedSports, city, bio }
      if (photoDataUrl) payload.photo = photoDataUrl
      if (coords) { payload.lat = coords.lat; payload.lng = coords.lng }
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user))
        toast.success(`Benvingut/da, ${data.user.name}! 🔥`)
        onComplete(data.user)
      }
    } catch (e) { toast.error('Error en registrar-se') }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <TopBar title={role === 'trainer' ? 'Perfil entrenador' : 'Perfil gimnàs'} onBack={onBack} />
      <div className="flex-1 max-w-md mx-auto w-full px-5 py-6 space-y-5">
        <div className="text-center mb-2">
          <FoxMascot size={70} />
          <p className="text-white/60 text-sm mt-3">Posa't els colors. Crea el teu perfil en 30 segons.</p>
        </div>

        {/* Photo upload */}
        <div className="flex flex-col items-center">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
          <button onClick={() => fileRef.current?.click()} className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-dashed border-orange-500/50 hover:border-orange-500 transition active:scale-95 group">
            {photoLoading ? (
              <div className="w-full h-full flex items-center justify-center bg-white/5">
                <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
              </div>
            ) : photoDataUrl ? (
              <>
                <img src={photoDataUrl} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-orange-500/5 text-orange-400">
                <Camera className="w-7 h-7" />
                <span className="text-[10px] font-bold mt-1">PUJA FOTO</span>
              </div>
            )}
          </button>
          <p className="text-[11px] text-white/40 mt-2">{role === 'trainer' ? 'La teva foto de coach' : 'Foto principal del centre'}</p>
        </div>

        <div>
          <label className="text-xs font-bold text-white/70 uppercase tracking-wider">{role === 'trainer' ? 'Nom complet' : 'Nom del centre'}</label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder={role === 'trainer' ? 'Marc Puigdemont' : 'Olympus Sports Center'} className="mt-2 h-12 bg-white/[0.04] border-white/10 rounded-xl" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-white/70 uppercase tracking-wider">
              Especialitats {role === 'trainer' ? '(tria fins a 3)' : '(tria fins a 6)'}
            </label>
            <span className="text-xs text-orange-400 font-bold">{selectedSports.length}/{maxSports}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 max-h-[280px] overflow-y-auto pr-1 scrollbar-hide">
            {SPORTS.map(s => {
              const sel = selectedSports.includes(s.id)
              return (
                <button key={s.id} onClick={() => toggleSport(s.id)} className={`relative p-2.5 rounded-xl text-left transition no-tap-highlight ${sel ? 'bg-orange-500/15 border border-orange-500 text-orange-400' : 'glass border border-transparent'}`}>
                  {sel && <Check className="absolute top-1 right-1 w-3 h-3 text-orange-400" />}
                  <div className="text-lg">{s.emoji}</div>
                  <div className="text-[11px] font-semibold mt-0.5 leading-tight">{s.name}</div>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-white/70 uppercase tracking-wider">Ciutat</label>
          <Input value={city} onChange={e => setCity(e.target.value)} className="mt-2 h-12 bg-white/[0.04] border-white/10 rounded-xl" />
        </div>

        <button onClick={detectLocation} disabled={geoLoading} className="w-full glass rounded-2xl p-3 flex items-center justify-between active:scale-[0.98] transition">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl glass-orange flex items-center justify-center">
              {geoLoading ? <Loader2 className="w-4 h-4 animate-spin text-orange-400" /> : <MapPin className="w-4 h-4 text-orange-400" />}
            </div>
            <div className="text-left">
              <div className="text-sm font-bold">{coords ? 'Ubicació detectada' : 'Detectar la meva ubicació'}</div>
              <div className="text-[11px] text-white/50">{coords ? `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}` : 'Per aparèixer al mapa de proximitat'}</div>
            </div>
          </div>
          {coords && <Check className="w-5 h-5 text-green-400" />}
        </button>

        <div>
          <label className="text-xs font-bold text-white/70 uppercase tracking-wider">Bio breu</label>
          <Textarea value={bio} onChange={e => setBio(e.target.value)} placeholder={role === 'trainer' ? 'Coach amb 8 anys d\'experiència...' : 'Centre d\'alt rendiment al cor de la ciutat...'} className="mt-2 bg-white/[0.04] border-white/10 rounded-xl min-h-[80px]" />
        </div>

        <Button onClick={submit} disabled={loading} className="w-full h-14 text-base font-bold bg-orange-500 hover:bg-orange-600 text-black glow-orange rounded-2xl">
          {loading ? 'Creant perfil...' : 'Crear i començar 🔥'}
        </Button>
      </div>
    </div>
  )
}

// ================== SWIPE CARD ==================
const SwipeCard = ({ profile, onSwipe, isTop }) => {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 0, 300], [-25, 0, 25])
  const likeOp = useTransform(x, [20, 140], [0, 1])
  const nopeOp = useTransform(x, [-140, -20], [1, 0])

  return (
    <motion.div
      className="absolute inset-0"
      style={{ x, rotate, zIndex: isTop ? 10 : 1 }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 120) onSwipe('like')
        else if (info.offset.x < -120) onSwipe('pass')
      }}
      whileTap={{ cursor: 'grabbing' }}
    >
      <Card className="w-full h-full rounded-3xl overflow-hidden border border-white/10 bg-black relative">
        <img src={profile.photo} alt={profile.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

        <motion.div style={{ opacity: likeOp }} className="absolute top-8 left-6 px-4 py-2 border-4 border-green-500 rounded-xl text-green-500 font-black text-3xl rotate-[-15deg]">
          MATCH
        </motion.div>
        <motion.div style={{ opacity: nopeOp }} className="absolute top-8 right-6 px-4 py-2 border-4 border-red-500 rounded-xl text-red-500 font-black text-3xl rotate-[15deg]">
          PASS
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-center gap-1.5 flex-wrap mb-2">
            {((profile.sports && profile.sports.length) ? profile.sports : [{ id: profile.sport, name: profile.sportName, emoji: profile.sportEmoji }]).slice(0, 4).map((s, i) => (
              <Badge key={i} className="bg-orange-500 text-black hover:bg-orange-500 font-bold text-[10px]">{s.emoji} {s.name}</Badge>
            ))}
            {profile.role === 'gym' && profile.hiringOpen && <Badge className="bg-green-500/20 text-green-400 border border-green-500/30">Contractant</Badge>}
          </div>
          <h2 className="text-3xl font-black">{profile.name}</h2>
          <div className="flex items-center gap-3 mt-1 text-sm text-white/80 flex-wrap">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.city}{profile.distanceKm != null ? ` · ${profile.distanceKm}km` : ''}</span>
            <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" /> {profile.rating}</span>
            {profile.experience && <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" /> {profile.experience} anys</span>}
          </div>
          <p className="text-sm text-white/75 mt-3 line-clamp-2">{profile.bio}</p>
          {profile.role === 'trainer' && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {profile.certifications && <Badge variant="outline" className="border-white/20 text-xs">{profile.certifications}</Badge>}
              {profile.availability && <Badge variant="outline" className="border-white/20 text-xs">{profile.availability}</Badge>}
              {profile.pricePerSession && <Badge variant="outline" className="border-orange-500/30 text-orange-400 text-xs">{profile.pricePerSession}€ / sessió</Badge>}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}

// ================== HOME (SWIPE DECK + MAP) ==================
const HomeScreen = ({ user, onMatch, sportFilter, setSportFilter, viewMode, setViewMode }) => {
  const [deck, setDeck] = useState([])
  const [nearbyData, setNearbyData] = useState({ profiles: [], me: null })
  const [loading, setLoading] = useState(true)
  const [matchedProfile, setMatchedProfile] = useState(null)
  const [selectedFromMap, setSelectedFromMap] = useState(null)

  const loadDeck = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/deck?userId=${user.id}&role=${user.role}&sport=${sportFilter || 'all'}`)
    const data = await res.json()
    setDeck(data.deck || [])
    setLoading(false)
  }, [user.id, user.role, sportFilter])

  const loadNearby = useCallback(async () => {
    const res = await fetch(`/api/nearby?userId=${user.id}&role=${user.role}`)
    const data = await res.json()
    setNearbyData({ profiles: data.profiles || [], me: data.me })
  }, [user.id, user.role])

  useEffect(() => { loadDeck() }, [loadDeck])
  useEffect(() => { if (viewMode === 'map') loadNearby() }, [viewMode, loadNearby])

  const handleSwipe = async (action, targetProfile) => {
    const top = targetProfile || deck[0]
    if (!top) return
    if (!targetProfile) setDeck(prev => prev.slice(1))
    setSelectedFromMap(null)
    try {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromId: user.id, toId: top.id, action })
      })
      const data = await res.json()
      if (data.match) {
        setMatchedProfile({ ...top, matchId: data.match.id })
      } else if (targetProfile && action === 'like') {
        toast.success(`Like enviat a ${top.name} 🔥`)
      }
    } catch (e) { console.error(e) }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="sticky top-0 z-20 glass border-b border-white/5 px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="font-bold">entrenadorpersonal<span className="text-orange-500">.cat</span></span>
          </div>
          <div className="flex items-center gap-2">
            <div className="glass rounded-full p-1 flex items-center">
              <button onClick={() => setViewMode('cards')} className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition ${viewMode === 'cards' ? 'bg-orange-500 text-black' : 'text-white/60'}`}>
                <LayoutGrid className="w-3 h-3" /> Cartes
              </button>
              <button onClick={() => setViewMode('map')} className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition ${viewMode === 'map' ? 'bg-orange-500 text-black' : 'text-white/60'}`}>
                <Map className="w-3 h-3" /> Mapa
              </button>
            </div>
            <Avatar className="w-9 h-9 ring-2 ring-orange-500/50"><AvatarImage src={user.photo} /><AvatarFallback>{user.name?.[0]}</AvatarFallback></Avatar>
          </div>
        </div>
        {viewMode === 'cards' && (
          <ScrollArea className="w-full">
            <div className="flex gap-2 pb-1 scrollbar-hide">
              <button onClick={() => setSportFilter('all')} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${!sportFilter || sportFilter === 'all' ? 'bg-orange-500 text-black' : 'glass'}`}>Tots</button>
              {SPORTS.map(s => (
                <button key={s.id} onClick={() => setSportFilter(s.id)} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${sportFilter === s.id ? 'bg-orange-500 text-black' : 'glass'}`}>{s.emoji} {s.name}</button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>

      {viewMode === 'map' ? (
        <div className="flex-1 relative">
          <div className="absolute inset-3 rounded-2xl overflow-hidden">
            <MapView profiles={nearbyData.profiles} me={nearbyData.me} onSelect={setSelectedFromMap} />
          </div>
          {nearbyData.me === null && (
            <div className="absolute bottom-6 left-6 right-6 glass-orange rounded-2xl p-3 text-xs text-center">
              ⚠️ Activa la geolocalització al teu perfil per veure el mapa centrat en tu
            </div>
          )}
          <AnimatePresence>
            {selectedFromMap && (
              <motion.div initial={{ y: 200 }} animate={{ y: 0 }} exit={{ y: 200 }} className="absolute bottom-0 left-0 right-0 glass-orange border-t border-orange-500/30 p-4 z-10">
                <div className="flex items-center gap-3 max-w-md mx-auto">
                  <Avatar className="w-14 h-14 ring-2 ring-orange-500"><AvatarImage src={selectedFromMap.photo} /></Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold truncate">{selectedFromMap.name}</div>
                    <div className="text-xs text-white/70 flex items-center gap-1"><MapPin className="w-3 h-3" /> {selectedFromMap.city} · {selectedFromMap.distanceKm}km</div>
                    <div className="text-xs mt-0.5 truncate">
                      {(selectedFromMap.sports || []).slice(0, 3).map(s => `${s.emoji} ${s.name}`).join(' · ')}
                    </div>
                  </div>
                  <button onClick={() => handleSwipe('pass', selectedFromMap)} className="w-10 h-10 rounded-full glass border border-red-500/30 flex items-center justify-center"><XIcon className="w-4 h-4 text-red-500" /></button>
                  <button onClick={() => handleSwipe('like', selectedFromMap)} className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center"><Heart className="w-5 h-5 text-black fill-black" /></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-4">
        <div className="relative w-full max-w-sm aspect-[3/4.5]">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center text-white/40">
              <div className="text-center"><FoxMascot size={60} /><p className="mt-3 text-sm">Buscant matches...</p></div>
            </div>
          )}
          {!loading && deck.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-white/60 glass rounded-3xl">
              <div className="text-center p-6"><FoxMascot size={80} animate={false} /><h3 className="font-bold mt-3 text-lg">Has vist tothom!</h3><p className="text-sm text-white/50 mt-2">Prova canviar el filtre d'esport o torna més tard 🔥</p></div>
            </div>
          )}
          <AnimatePresence>
            {deck.slice(0, 3).reverse().map((p, idx, arr) => (
              <SwipeCard key={p.id} profile={p} onSwipe={handleSwipe} isTop={idx === arr.length - 1} />
            ))}
          </AnimatePresence>
        </div>

        {deck.length > 0 && !loading && (
          <div className="flex items-center justify-center gap-6 mt-6">
            <button onClick={() => handleSwipe('pass')} className="w-16 h-16 rounded-full glass border border-red-500/30 flex items-center justify-center active:scale-95 transition">
              <XIcon className="w-7 h-7 text-red-500" />
            </button>
            <button onClick={() => handleSwipe('like')} className="w-20 h-20 rounded-full bg-orange-500 glow-orange flex items-center justify-center active:scale-95 transition animate-pulse-orange">
              <Heart className="w-9 h-9 text-black fill-black" />
            </button>
            <button onClick={loadDeck} className="w-16 h-16 rounded-full glass border border-blue-500/30 flex items-center justify-center active:scale-95 transition">
              <Sparkles className="w-7 h-7 text-blue-400" />
            </button>
          </div>
        )}
      </div>
      )}

      <AnimatePresence>
        {matchedProfile && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.5, y: 50 }} animate={{ scale: 1, y: 0 }} className="text-center max-w-sm">
              <div className="text-6xl font-black text-gradient mb-4">MATCH!</div>
              <FoxMascot size={100} />
              <p className="text-lg mt-4">Tu i <b className="text-orange-400">{matchedProfile.name}</b> heu fet match 🔥</p>
              <div className="flex items-center justify-center gap-4 mt-6">
                <Avatar className="w-20 h-20 ring-4 ring-orange-500"><AvatarImage src={user.photo} /><AvatarFallback>{user.name?.[0]}</AvatarFallback></Avatar>
                <Heart className="w-8 h-8 text-orange-500 fill-orange-500" />
                <Avatar className="w-20 h-20 ring-4 ring-orange-500"><AvatarImage src={matchedProfile.photo} /><AvatarFallback>{matchedProfile.name?.[0]}</AvatarFallback></Avatar>
              </div>
              <div className="mt-6 space-y-2">
                <Button onClick={() => { onMatch(matchedProfile.matchId); setMatchedProfile(null) }} className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-2xl">Envia un missatge</Button>
                <Button variant="ghost" onClick={() => setMatchedProfile(null)} className="w-full">Continua buscant</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ================== MATCHES LIST ==================
const MatchesScreen = ({ user, onOpen }) => {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/matches?userId=${user.id}`).then(r => r.json()).then(d => { setMatches(d.matches || []); setLoading(false) })
  }, [user.id])

  return (
    <div className="min-h-screen bg-black">
      <TopBar title="Els teus matches" />
      <div className="max-w-md mx-auto px-4 py-4">
        {loading && <p className="text-white/40 text-center py-12">Carregant...</p>}
        {!loading && matches.length === 0 && (
          <div className="text-center py-16 glass rounded-3xl">
            <FoxMascot size={80} animate={false} />
            <h3 className="font-bold mt-3">Encara cap match</h3>
            <p className="text-sm text-white/50 mt-2 px-6">Ves a Descobreix i comença a fer swipe 🔥</p>
          </div>
        )}
        <div className="space-y-2">
          {matches.map(m => (
            <button key={m.id} onClick={() => onOpen(m.id)} className="w-full glass rounded-2xl p-3 flex items-center gap-3 active:scale-[0.99] transition no-tap-highlight">
              <Avatar className="w-14 h-14 ring-2 ring-orange-500/50"><AvatarImage src={m.other?.photo} /><AvatarFallback>{m.other?.name?.[0]}</AvatarFallback></Avatar>
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold truncate">{m.other?.name}</span>
                  <span className="text-xs">{m.other?.sportEmoji}</span>
                </div>
                <p className="text-xs text-white/50 truncate">{m.lastMessage?.text || `Match nou · digues hola!`}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/30 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ================== MATCH CHAT ==================
const MatchChat = ({ user, matchId, onBack }) => {
  const [messages, setMessages] = useState([])
  const [other, setOther] = useState(null)
  const [text, setText] = useState('')
  const scrollRef = useRef()

  const load = useCallback(async () => {
    const [msgsRes, matchesRes] = await Promise.all([
      fetch(`/api/messages?matchId=${matchId}`).then(r => r.json()),
      fetch(`/api/matches?userId=${user.id}`).then(r => r.json()),
    ])
    setMessages(msgsRes.messages || [])
    const m = (matchesRes.matches || []).find(x => x.id === matchId)
    if (m) setOther(m.other)
  }, [matchId, user.id])

  useEffect(() => { load() }, [load])
  useEffect(() => { scrollRef.current?.scrollTo({ top: 9e9, behavior: 'smooth' }) }, [messages])

  const send = async () => {
    if (!text.trim()) return
    const t = text; setText('')
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId, fromId: user.id, text: t })
    })
    const data = await res.json()
    if (data.message) setMessages(prev => [...prev, data.message])
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <TopBar
        title={other?.name || 'Chat'}
        onBack={onBack}
        right={other && <Avatar className="w-9 h-9 ring-2 ring-orange-500/50"><AvatarImage src={other.photo} /></Avatar>}
      />
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-2 max-w-md mx-auto w-full">
        {messages.length === 0 && (
          <div className="text-center text-white/40 py-8 text-sm">És un match nou! Trenca el gel 🔥</div>
        )}
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.fromId === user.id ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${m.fromId === user.id ? 'bg-orange-500 text-black rounded-br-md' : 'glass rounded-bl-md'}`}>
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 glass border-t border-white/5 p-3 max-w-md mx-auto w-full">
        <div className="flex gap-2">
          <Input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Escriu un missatge..." className="h-12 bg-white/[0.04] border-white/10 rounded-2xl" />
          <Button onClick={send} className="h-12 w-12 rounded-2xl bg-orange-500 hover:bg-orange-600 text-black p-0"><Send className="w-5 h-5" /></Button>
        </div>
      </div>
    </div>
  )
}

// ================== FOX AI CHAT ==================
const FoxChat = ({ user }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Ei ${user?.name?.split(' ')[0] || 'campió'}! 🦊 Sóc en Flam, el teu coach IA. Demana'm rutines, consells de nutrició, o què entrenar avui. Pots escriure'm o parlar-me prement el micròfon 🎤. Què vols petar?` }
  ])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [sid, setSid] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('foxSid') : null))
  const [isListening, setIsListening] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  const scrollRef = useRef()
  const recognitionRef = useRef(null)
  const sendRef = useRef(null)

  // Setup Web Speech Recognition (Catalan) once
  useEffect(() => {
    if (typeof window === 'undefined') return
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setVoiceSupported(false)
      return
    }
    setVoiceSupported(true)
    const rec = new SR()
    rec.lang = 'ca-ES'
    rec.continuous = false
    rec.interimResults = true
    rec.maxAlternatives = 1
    let finalTranscript = ''
    rec.onresult = (e) => {
      let interim = ''
      finalTranscript = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) finalTranscript += t
        else interim += t
      }
      setText(finalTranscript || interim)
    }
    rec.onend = () => {
      setIsListening(false)
      const t = (finalTranscript || '').trim()
      if (t && sendRef.current) {
        setTimeout(() => sendRef.current(t), 50)
      }
    }
    rec.onerror = (e) => {
      console.warn('Speech recognition error:', e.error)
      setIsListening(false)
      if (e.error === 'not-allowed') toast.error('Permís de micròfon denegat')
      else if (e.error === 'no-speech') toast.info('No t\'he sentit, torna a provar')
    }
    recognitionRef.current = rec
    return () => { try { rec.abort() } catch {} }
  }, [])

  useEffect(() => { scrollRef.current?.scrollTo({ top: 9e9, behavior: 'smooth' }) }, [messages, loading])

  const speak = useCallback((textToSpeak) => {
    if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return
    try {
      window.speechSynthesis.cancel()
      const clean = textToSpeak.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/—/g, '').trim()
      if (!clean) return
      const utter = new SpeechSynthesisUtterance(clean)
      utter.lang = 'ca-ES'
      utter.rate = 1.05
      utter.pitch = 1.05
      utter.volume = 1
      // Prefer a Catalan voice if available
      const voices = window.speechSynthesis.getVoices()
      const cat = voices.find(v => v.lang?.startsWith('ca')) || voices.find(v => v.lang?.startsWith('es'))
      if (cat) utter.voice = cat
      window.speechSynthesis.speak(utter)
    } catch (e) { console.warn('TTS error', e) }
  }, [voiceEnabled])

  const send = useCallback(async (override) => {
    const msg = (typeof override === 'string' ? override : text).trim()
    if (!msg || loading) return
    setText('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, message: msg, userContext: user ? { role: user.role, sport: user.sportName, city: user.city } : null })
      })
      const data = await res.json()
      if (data.sessionId) { setSid(data.sessionId); localStorage.setItem('foxSid', data.sessionId) }
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
      speak(data.reply)
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Ups! Error de connexió 🦊' }])
    }
    setLoading(false)
  }, [text, loading, sid, user, speak])

  sendRef.current = send

  const toggleVoice = () => {
    if (!voiceSupported) {
      toast.error('El teu navegador no suporta reconeixement de veu. Prova Chrome o Safari.')
      return
    }
    const rec = recognitionRef.current
    if (!rec) return
    if (isListening) {
      try { rec.stop() } catch {}
      setIsListening(false)
    } else {
      setText('')
      try {
        rec.start()
        setIsListening(true)
      } catch (e) {
        console.warn('start error', e)
        setIsListening(false)
      }
    }
  }

  const suggestions = [
    'Rutina HIIT 20 min',
    'Què menjar abans d\'entrenar?',
    'Recomana\'m un esport',
    'Pla setmanal de força',
  ]

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="sticky top-0 z-20 glass border-b border-white/5 px-4 py-3">
        <div className="flex items-center gap-3">
          <FoxMascot size={42} animate={false} />
          <div className="flex-1">
            <h1 className="font-bold text-base flex items-center gap-2">Flam <Badge className="bg-orange-500/15 text-orange-400 border border-orange-500/30 text-[10px]">AI COACH</Badge></h1>
            <p className="text-xs text-white/50">El teu mentor esportiu 24/7</p>
          </div>
          <button
            onClick={() => {
              setVoiceEnabled(v => !v)
              if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
            }}
            title={voiceEnabled ? 'Veu de Flam activada' : 'Activar veu de Flam'}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition no-tap-highlight ${voiceEnabled ? 'bg-orange-500 text-black glow-orange' : 'glass text-white/60'}`}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-w-md mx-auto w-full">
        {messages.map((m, i) => (
          <div key={i} className={`flex items-end gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && <img src={FOX} alt="" className="w-8 h-8 rounded-full bg-orange-500/10 p-1" />}
            <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${m.role === 'user' ? 'bg-orange-500 text-black rounded-br-md' : 'glass rounded-bl-md'}`}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-end gap-2">
            <img src={FOX} alt="" className="w-8 h-8 rounded-full bg-orange-500/10 p-1" />
            <div className="glass rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>
            </div>
          </div>
        )}
        {messages.length <= 1 && !loading && (
          <div className="grid grid-cols-2 gap-2 mt-4">
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => send(s)} className="glass rounded-xl p-3 text-xs text-left text-white/70 hover:text-white hover:border-orange-500/30 border border-transparent transition no-tap-highlight">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="sticky bottom-0 glass border-t border-white/5 p-3 max-w-md mx-auto w-full">
        {isListening && (
          <div className="flex items-center justify-center gap-2 mb-2 text-orange-400 text-xs font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
            ESCOLTANT... parla en català
          </div>
        )}
        <div className="flex gap-2">
          <button
            onClick={toggleVoice}
            disabled={loading}
            className={`h-12 w-12 rounded-2xl flex items-center justify-center transition shrink-0 no-tap-highlight ${isListening ? 'bg-red-500 text-white animate-pulse-orange' : 'glass border border-orange-500/30 text-orange-400 hover:bg-orange-500/10'}`}
            title="Parla amb en Flam"
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <Input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder={isListening ? 'Escoltant...' : 'Pregunta al Flam...'} className="h-12 bg-white/[0.04] border-white/10 rounded-2xl" disabled={loading} />
          <Button onClick={() => send()} disabled={loading} className="h-12 w-12 rounded-2xl bg-orange-500 hover:bg-orange-600 text-black p-0 shrink-0"><Send className="w-5 h-5" /></Button>
        </div>
      </div>
    </div>
  )
}

// ================== SPORTS EXPLORER ==================
const SportsExplorer = ({ onPickSport }) => (
  <div className="min-h-screen bg-black">
    <TopBar title="Esports olímpics" />
    <div className="max-w-md mx-auto px-4 py-6">
      <div className="text-center mb-6">
        <FoxMascot size={70} />
        <p className="text-white/60 text-sm mt-3 max-w-xs mx-auto">Explora les 40+ disciplines de Paris 2024 i descobreix entrenadors i gimnasos especialitzats.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {SPORTS.map((s, i) => (
          <button key={s.id} onClick={() => onPickSport(s.id)} className="glass rounded-2xl p-5 text-left active:scale-95 transition no-tap-highlight relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 text-7xl opacity-10 group-hover:opacity-20 transition">{s.emoji}</div>
            <div className="text-3xl mb-2">{s.emoji}</div>
            <div className="font-bold text-sm">{s.name}</div>
            <div className="text-[10px] text-orange-400 font-bold mt-1 flex items-center gap-1">EXPLORA <ChevronRight className="w-3 h-3" /></div>
          </button>
        ))}
      </div>
    </div>
  </div>
)

// ================== MY PROFILE ==================
const MyProfile = ({ user, onLogout, onUserUpdate }) => {
  const [editing, setEditing] = useState(false)
  const [photoSaving, setPhotoSaving] = useState(false)
  const [savingSports, setSavingSports] = useState(false)
  const fileRef = useRef(null)
  const sports = user.sports?.length ? user.sports : (user.sportName ? [{ id: user.sport, name: user.sportName, emoji: user.sportEmoji }] : [])
  const [selSports, setSelSports] = useState(sports.map(s => s.id))
  const maxSports = user.role === 'trainer' ? 3 : 6

  const updateUser = async (patch) => {
    const res = await fetch('/api/profile/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, ...patch }),
    })
    const data = await res.json()
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user))
      onUserUpdate?.(data.user)
    }
    return data.user
  }

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) return toast.error('Foto massa gran')
    setPhotoSaving(true)
    try {
      const dataUrl = await fileToDataUrl(file, 700, 0.85)
      await updateUser({ photo: dataUrl })
      toast.success('Foto actualitzada 🔥')
    } catch (e) { toast.error('Error') }
    setPhotoSaving(false)
  }

  const toggleSport = (id) => {
    setSelSports(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id)
      if (prev.length >= maxSports) { toast.info(`Màxim ${maxSports}`); return prev }
      return [...prev, id]
    })
  }

  const saveSports = async () => {
    if (selSports.length === 0) return toast.error('Tria almenys un esport')
    setSavingSports(true)
    await updateUser({ sports: selSports })
    toast.success('Esports actualitzats')
    setEditing(false)
    setSavingSports(false)
  }

  return (
    <div className="min-h-screen bg-black">
      <TopBar title="El meu perfil" right={
        <button onClick={() => setEditing(v => !v)} className="text-xs font-bold text-orange-400 flex items-center gap-1 px-3 py-1.5 rounded-full glass">
          <Edit3 className="w-3 h-3" /> {editing ? 'Tancar' : 'Editar'}
        </button>
      } />
      <div className="max-w-md mx-auto px-5 py-6">
        <div className="text-center">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
          <button onClick={() => fileRef.current?.click()} className="relative inline-block group">
            <Avatar className="w-32 h-32 ring-4 ring-orange-500/50">
              <AvatarImage src={user.photo} />
              <AvatarFallback className="text-3xl">{user.name?.[0]}</AvatarFallback>
            </Avatar>
            <div className={`absolute inset-0 rounded-full bg-black/60 flex items-center justify-center transition ${photoSaving ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              {photoSaving ? <Loader2 className="w-6 h-6 animate-spin text-orange-500" /> : <Camera className="w-6 h-6 text-white" />}
            </div>
            <div className="absolute -bottom-1 -right-1 bg-orange-500 rounded-full px-2 py-0.5 text-[10px] font-black text-black">{user.role === 'trainer' ? 'COACH' : 'GYM'}</div>
          </button>
          <h2 className="text-2xl font-black mt-4">{user.name}</h2>
          <div className="flex items-center justify-center gap-3 mt-2 text-sm text-white/70">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {user.city}</span>
            <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" /> {user.rating}</span>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {sports.map((s, i) => (
              <Badge key={i} className="bg-orange-500/15 text-orange-400 border border-orange-500/30">{s.emoji} {s.name}</Badge>
            ))}
          </div>
        </div>

        {editing && (
          <div className="mt-6 glass rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400">Edita els teus esports</span>
              <span className="text-xs text-white/50">{selSports.length}/{maxSports}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 max-h-[260px] overflow-y-auto pr-1 scrollbar-hide">
              {SPORTS.map(s => {
                const sel = selSports.includes(s.id)
                return (
                  <button key={s.id} onClick={() => toggleSport(s.id)} className={`relative p-2.5 rounded-xl text-left transition no-tap-highlight ${sel ? 'bg-orange-500/15 border border-orange-500 text-orange-400' : 'bg-white/[0.03] border border-transparent'}`}>
                    {sel && <Check className="absolute top-1 right-1 w-3 h-3 text-orange-400" />}
                    <div className="text-lg">{s.emoji}</div>
                    <div className="text-[11px] font-semibold mt-0.5 leading-tight">{s.name}</div>
                  </button>
                )
              })}
            </div>
            <Button onClick={saveSports} disabled={savingSports} className="w-full mt-3 h-11 bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-xl">
              {savingSports ? 'Guardant...' : 'Guardar esports'}
            </Button>
          </div>
        )}

        <div className="mt-6 space-y-3">
          <div className="glass rounded-2xl p-4">
            <div className="text-xs font-bold text-white/50 uppercase tracking-wider mb-1">Bio</div>
            <p className="text-sm text-white/90">{user.bio}</p>
          </div>
          {user.role === 'trainer' && user.experience && (
            <div className="glass rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3"><Award className="w-5 h-5 text-orange-400" /><span className="text-sm">Experiència</span></div>
              <span className="font-bold">{user.experience} anys</span>
            </div>
          )}
          {user.role === 'trainer' && user.certifications && (
            <div className="glass rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3"><Trophy className="w-5 h-5 text-orange-400" /><span className="text-sm">Certificacions</span></div>
              <span className="font-bold text-xs">{user.certifications}</span>
            </div>
          )}
          {user.role === 'gym' && user.equipment && (
            <div className="glass rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3"><Dumbbell className="w-5 h-5 text-orange-400" /><span className="text-sm">Equipament</span></div>
              <span className="font-bold text-xs">{user.equipment}</span>
            </div>
          )}
          {user.lat && user.lng && (
            <div className="glass rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3"><MapPin className="w-5 h-5 text-orange-400" /><span className="text-sm">Coordenades</span></div>
              <span className="font-mono text-xs text-white/60">{user.lat.toFixed(3)}, {user.lng.toFixed(3)}</span>
            </div>
          )}
        </div>

        <div className="mt-8 glass-orange rounded-2xl p-4 flex items-center gap-3">
          <FoxMascot size={50} animate={false} />
          <div className="text-sm">
            <div className="font-bold">100% gratuït · sense pagaments</div>
            <div className="text-white/60 text-xs">entrenadorpersonal.cat és lliure i obert per a tota la comunitat catalana 🔥</div>
          </div>
        </div>

        <Button onClick={onLogout} variant="outline" className="w-full mt-6 h-12 rounded-2xl border-white/15 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30">
          Tancar sessió
        </Button>
      </div>
    </div>
  )
}

// ================== ROOT APP ==================
const App = () => {
  const [user, setUser] = useState(null)
  const [screen, setScreen] = useState('landing') // landing | choose | onboard | home | matches | chat | fox | sports | profile-me
  const [pendingRole, setPendingRole] = useState(null)
  const [activeMatchId, setActiveMatchId] = useState(null)
  const [sportFilter, setSportFilter] = useState('all')
  const [viewMode, setViewMode] = useState('cards') // 'cards' or 'map'

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      try { const u = JSON.parse(stored); setUser(u); setScreen('home') } catch {}
    }
  }, [])

  const logout = () => { localStorage.removeItem('user'); localStorage.removeItem('foxSid'); setUser(null); setScreen('landing') }

  if (!user) {
    if (screen === 'landing') return <Landing onStart={() => setScreen('choose')} />
    if (screen === 'choose') return <ChooseRole onPick={(r) => { setPendingRole(r); setScreen('onboard') }} onBack={() => setScreen('landing')} />
    if (screen === 'onboard') return <Onboard role={pendingRole} onComplete={(u) => { setUser(u); setScreen('home') }} onBack={() => setScreen('choose')} />
  }

  const showBottomNav = ['home', 'matches', 'fox', 'sports', 'profile-me'].includes(screen)

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="flex-1">
        {screen === 'home' && <HomeScreen user={user} onMatch={(mid) => { setActiveMatchId(mid); setScreen('chat') }} sportFilter={sportFilter} setSportFilter={setSportFilter} viewMode={viewMode} setViewMode={setViewMode} />}
        {screen === 'matches' && <MatchesScreen user={user} onOpen={(mid) => { setActiveMatchId(mid); setScreen('chat') }} />}
        {screen === 'chat' && activeMatchId && <MatchChat user={user} matchId={activeMatchId} onBack={() => setScreen('matches')} />}
        {screen === 'fox' && <FoxChat user={user} />}
        {screen === 'sports' && <SportsExplorer onPickSport={(s) => { setSportFilter(s); setScreen('home') }} />}
        {screen === 'profile-me' && <MyProfile user={user} onLogout={logout} onUserUpdate={setUser} />}
      </div>
      {showBottomNav && <BottomNav screen={screen} setScreen={setScreen} />}
    </div>
  )
}

export default App
