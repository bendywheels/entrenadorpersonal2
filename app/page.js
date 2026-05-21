'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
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
  Check, Crown, Search, Building2,
} from 'lucide-react'

const FOX = process.env.NEXT_PUBLIC_FOX_MASCOT_URL || 'https://customer-assets.emergentagent.com/job_3e93a676-67cb-4f9e-969b-05c447190437/artifacts/hbg0enu4_image.png'

const SPORTS = [
  { id: 'halterofilia', name: 'Halterofília', emoji: '🏋️' },
  { id: 'atletisme', name: 'Atletisme', emoji: '🏃' },
  { id: 'boxa', name: 'Boxa', emoji: '🥊' },
  { id: 'judo', name: 'Judo', emoji: '🥋' },
  { id: 'karate', name: 'Karate', emoji: '🥋' },
  { id: 'taekwondo', name: 'Taekwondo', emoji: '🦵' },
  { id: 'natacio', name: 'Natació', emoji: '🏊' },
  { id: 'triatlo', name: 'Triatló', emoji: '🚴' },
  { id: 'ciclisme', name: 'Ciclisme', emoji: '🚲' },
  { id: 'gimnastica', name: 'Gimnàstica', emoji: '🤸' },
  { id: 'crosstraining', name: 'Cross Training', emoji: '🔥' },
  { id: 'callistenia', name: 'Cal·listènia', emoji: '🤾' },
  { id: 'powerlifting', name: 'Powerlifting', emoji: '💪' },
  { id: 'functional', name: 'Functional Training', emoji: '⚡' },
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
  const items = [
    { id: 'home', icon: Home, label: 'Descobreix' },
    { id: 'sports', icon: Trophy, label: 'Esports' },
    { id: 'fox', icon: Sparkles, label: 'Flam AI' },
    { id: 'matches', icon: MessageCircle, label: 'Matches' },
    { id: 'premium', icon: Crown, label: 'Premium' },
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
              <Icon className={`w-5 h-5 ${active ? 'drop-shadow-[0_0_8px_rgba(255,122,0,0.8)]' : ''}`} />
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
          { n: '14', l: 'Esports olímpics' },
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
          { icon: Trophy, t: 'Esports olímpics', d: 'Halterofília, boxa, atletisme, natació... 14 disciplines reconegudes.' },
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
  const [sport, setSport] = useState(SPORTS[0].id)
  const [city, setCity] = useState('Barcelona')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!name.trim()) return toast.error('Necessites un nom')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role, sport, city, bio })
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

        <div>
          <label className="text-xs font-bold text-white/70 uppercase tracking-wider">{role === 'trainer' ? 'Nom complet' : 'Nom del centre'}</label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder={role === 'trainer' ? 'Marc Puigdemont' : 'Olympus Sports Center'} className="mt-2 h-12 bg-white/[0.04] border-white/10 rounded-xl" />
        </div>

        <div>
          <label className="text-xs font-bold text-white/70 uppercase tracking-wider mb-2 block">Especialitat olímpica</label>
          <div className="grid grid-cols-2 gap-2">
            {SPORTS.map(s => (
              <button key={s.id} onClick={() => setSport(s.id)} className={`p-3 rounded-xl text-left transition no-tap-highlight ${sport === s.id ? 'bg-orange-500/15 border border-orange-500 text-orange-400' : 'glass border border-transparent'}`}>
                <div className="text-xl">{s.emoji}</div>
                <div className="text-xs font-semibold mt-1">{s.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-white/70 uppercase tracking-wider">Ciutat</label>
          <Input value={city} onChange={e => setCity(e.target.value)} className="mt-2 h-12 bg-white/[0.04] border-white/10 rounded-xl" />
        </div>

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
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-orange-500 text-black hover:bg-orange-500 font-bold">{profile.sportEmoji} {profile.sportName}</Badge>
            {profile.role === 'gym' && profile.hiringOpen && <Badge className="bg-green-500/20 text-green-400 border border-green-500/30">Contractant</Badge>}
          </div>
          <h2 className="text-3xl font-black">{profile.name}</h2>
          <div className="flex items-center gap-3 mt-1 text-sm text-white/80">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.city}</span>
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
          {profile.role === 'gym' && profile.disciplines && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {profile.disciplines.slice(0, 3).map(d => <Badge key={d.id} variant="outline" className="border-white/20 text-xs">{d.emoji} {d.name}</Badge>)}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}

// ================== HOME (SWIPE DECK) ==================
const HomeScreen = ({ user, onMatch, sportFilter, setSportFilter }) => {
  const [deck, setDeck] = useState([])
  const [loading, setLoading] = useState(true)
  const [matchedProfile, setMatchedProfile] = useState(null)

  const loadDeck = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/deck?userId=${user.id}&role=${user.role}&sport=${sportFilter || 'all'}`)
    const data = await res.json()
    setDeck(data.deck || [])
    setLoading(false)
  }, [user.id, user.role, sportFilter])

  useEffect(() => { loadDeck() }, [loadDeck])

  const handleSwipe = async (action) => {
    const top = deck[0]
    if (!top) return
    setDeck(prev => prev.slice(1))
    try {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromId: user.id, toId: top.id, action })
      })
      const data = await res.json()
      if (data.match) {
        setMatchedProfile({ ...top, matchId: data.match.id })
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
          <Avatar className="w-9 h-9 ring-2 ring-orange-500/50"><AvatarImage src={user.photo} /><AvatarFallback>{user.name?.[0]}</AvatarFallback></Avatar>
        </div>
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-1 scrollbar-hide">
            <button onClick={() => setSportFilter('all')} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${!sportFilter || sportFilter === 'all' ? 'bg-orange-500 text-black' : 'glass'}`}>Tots</button>
            {SPORTS.map(s => (
              <button key={s.id} onClick={() => setSportFilter(s.id)} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${sportFilter === s.id ? 'bg-orange-500 text-black' : 'glass'}`}>{s.emoji} {s.name}</button>
            ))}
          </div>
        </ScrollArea>
      </div>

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
    { role: 'assistant', content: `Ei ${user?.name?.split(' ')[0] || 'campió'}! 🦊 Sóc en Flam, el teu coach IA. Demana'm rutines, consells de nutrició, o què entrenar avui. Què vols petar?` }
  ])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [sid, setSid] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('foxSid') : null))
  const scrollRef = useRef()

  useEffect(() => { scrollRef.current?.scrollTo({ top: 9e9, behavior: 'smooth' }) }, [messages, loading])

  const send = async (override) => {
    const msg = (override ?? text).trim()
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
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Ups! Error de connexió 🦊' }])
    }
    setLoading(false)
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
          <div>
            <h1 className="font-bold text-base flex items-center gap-2">Flam <Badge className="bg-orange-500/15 text-orange-400 border border-orange-500/30 text-[10px]">AI COACH</Badge></h1>
            <p className="text-xs text-white/50">El teu mentor esportiu 24/7</p>
          </div>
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
        <div className="flex gap-2">
          <Input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Pregunta al Flam..." className="h-12 bg-white/[0.04] border-white/10 rounded-2xl" disabled={loading} />
          <Button onClick={() => send()} disabled={loading} className="h-12 w-12 rounded-2xl bg-orange-500 hover:bg-orange-600 text-black p-0"><Send className="w-5 h-5" /></Button>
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
        <p className="text-white/60 text-sm mt-3 max-w-xs mx-auto">Explora les 14 disciplines i descobreix entrenadors i gimnasos especialitzats.</p>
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

// ================== PREMIUM ==================
const Premium = () => (
  <div className="min-h-screen bg-black relative overflow-hidden">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-orange-500/20 blur-[120px] rounded-full pointer-events-none" />
    <TopBar title="Premium" />
    <div className="relative max-w-md mx-auto px-5 py-6">
      <div className="text-center mb-6">
        <Crown className="w-14 h-14 text-orange-400 mx-auto" />
        <h2 className="text-3xl font-black mt-3">Desbloca el potencial</h2>
        <p className="text-white/60 mt-2 text-sm">Per a entrenadors i gimnasos que volen anar més enllà.</p>
      </div>

      {[
        { name: 'Free', price: '0€', features: ['10 swipes/dia', 'Chat amb matches', 'Flam AI bàsic'], cta: 'Pla actual', active: true },
        { name: 'Pro', price: '9,99€', sub: '/ mes', features: ['Swipes il·limitats', 'Mostrat primer en cerques', 'Flam AI avançat (GPT-5)', 'Veure qui t\'ha donat like', 'Filtres avançats per certificació'], cta: 'Activar Pro', highlight: true },
        { name: 'Elit', price: '24,99€', sub: '/ mes', features: ['Tot del Pro', 'Verificació oficial', 'Vídeo presentació destacat', 'Suport prioritari', 'Analítica del perfil'], cta: 'Activar Elit' },
      ].map((p, i) => (
        <div key={i} className={`rounded-3xl p-5 mb-3 ${p.highlight ? 'glass-orange glow-orange' : 'glass'}`}>
          <div className="flex items-center justify-between">
            <h3 className="font-black text-xl">{p.name}</h3>
            {p.highlight && <Badge className="bg-orange-500 text-black hover:bg-orange-500">MÉS POPULAR</Badge>}
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-4xl font-black text-gradient">{p.price}</span>
            {p.sub && <span className="text-white/50 text-sm">{p.sub}</span>}
          </div>
          <ul className="mt-4 space-y-2">
            {p.features.map((f, j) => (
              <li key={j} className="flex items-start gap-2 text-sm text-white/80">
                <Check className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" /> {f}
              </li>
            ))}
          </ul>
          <Button disabled={p.active} onClick={() => toast.info('Aviat disponible')} className={`w-full mt-5 h-12 rounded-2xl font-bold ${p.highlight ? 'bg-orange-500 hover:bg-orange-600 text-black' : 'bg-white/5 hover:bg-white/10'}`}>
            {p.cta}
          </Button>
        </div>
      ))}
    </div>
  </div>
)

// ================== ROOT APP ==================
const App = () => {
  const [user, setUser] = useState(null)
  const [screen, setScreen] = useState('landing') // landing | choose | onboard | home | matches | chat | fox | sports | premium
  const [pendingRole, setPendingRole] = useState(null)
  const [activeMatchId, setActiveMatchId] = useState(null)
  const [sportFilter, setSportFilter] = useState('all')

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

  const showBottomNav = ['home', 'matches', 'fox', 'sports', 'premium'].includes(screen)

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="flex-1">
        {screen === 'home' && <HomeScreen user={user} onMatch={(mid) => { setActiveMatchId(mid); setScreen('chat') }} sportFilter={sportFilter} setSportFilter={setSportFilter} />}
        {screen === 'matches' && <MatchesScreen user={user} onOpen={(mid) => { setActiveMatchId(mid); setScreen('chat') }} />}
        {screen === 'chat' && activeMatchId && <MatchChat user={user} matchId={activeMatchId} onBack={() => setScreen('matches')} />}
        {screen === 'fox' && <FoxChat user={user} />}
        {screen === 'sports' && <SportsExplorer onPickSport={(s) => { setSportFilter(s); setScreen('home') }} />}
        {screen === 'premium' && <Premium />}
      </div>
      {showBottomNav && <BottomNav screen={screen} setScreen={setScreen} />}
      {/* hidden logout for testing */}
      {showBottomNav && (
        <button onClick={logout} className="fixed top-3 right-3 z-40 text-[10px] text-white/30 hover:text-white/70 px-2 py-1 rounded">⏻</button>
      )}
    </div>
  )
}

export default App
