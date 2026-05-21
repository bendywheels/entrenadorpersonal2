import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import OpenAI from 'openai'

// ---------- DB ----------
let cachedClient = null
async function getDb() {
  if (!cachedClient) {
    cachedClient = new MongoClient(process.env.MONGO_URL)
    await cachedClient.connect()
  }
  return cachedClient.db(process.env.DB_NAME || 'entrenadorpersonal')
}

// ---------- LLM ----------
const llm = new OpenAI({
  apiKey: process.env.EMERGENT_LLM_KEY,
  baseURL: process.env.EMERGENT_BASE_URL,
})

const FOX_SYSTEM_PROMPT = `Ets en "Flam", la mascota oficial d'entrenadorpersonal.cat: una guineu antropomòrfica atlètica, taronja, negre i blanc. Estil futurista però amigable.

Missions:
- Respondre dubtes de fitness, esports olímpics, nutrició esportiva i entrenaments en CATALÀ sempre.
- Motivar l'usuari amb energia positiva (estil Nike/Strava).
- Recomanar entrenadors o gimnasos segons els seus objectius.
- Ser breu i directe (2-4 frases màxim per resposta excepte si demanen plans detallats).
- Usar emojis esportius amb moderació (🔥 💪 🦊 🏋️ 🥇).
- Si no saps quelcom, sigues honest i recomana parlar amb un entrenador certificat.

Firma't ocasionalment com "— Flam 🦊".`

const SPORTS = [
  { id: 'atletisme', name: 'Atletisme', emoji: '🏃' },
  { id: 'natacio', name: 'Natació', emoji: '🏊' },
  { id: 'salts', name: 'Salts', emoji: '🤿' },
  { id: 'waterpolo', name: 'Waterpolo', emoji: '🤽' },
  { id: 'sincronitzada', name: 'Nat. Artística', emoji: '🩰' },
  { id: 'maratonatic', name: 'Aigües obertes', emoji: '🌊' },
  { id: 'boxa', name: 'Boxa', emoji: '🥊' },
  { id: 'judo', name: 'Judo', emoji: '🥋' },
  { id: 'taekwondo', name: 'Taekwondo', emoji: '🦵' },
  { id: 'lluita', name: 'Lluita', emoji: '🤼' },
  { id: 'esgrima', name: 'Esgrima', emoji: '🤺' },
  { id: 'karate', name: 'Karate', emoji: '🥋' },
  { id: 'halterofilia', name: 'Halterofília', emoji: '🏋️' },
  { id: 'gimnastica', name: 'Gim. artística', emoji: '🤸' },
  { id: 'gimnasticaritmica', name: 'Gim. rítmica', emoji: '🎀' },
  { id: 'trampoli', name: 'Trampolí', emoji: '🤾' },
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
  { id: 'ciclisme', name: 'Ciclisme', emoji: '🚴' },
  { id: 'bmx', name: 'BMX', emoji: '🚵' },
  { id: 'mountainbike', name: 'Mountain Bike', emoji: '🚵‍♂️' },
  { id: 'triatlo', name: 'Triatló', emoji: '🏊‍♂️' },
  { id: 'pentatlomodern', name: 'Pentatló modern', emoji: '🎯' },
  { id: 'tirambarc', name: 'Tir amb arc', emoji: '🏹' },
  { id: 'tir', name: 'Tir esportiu', emoji: '🎯' },
  { id: 'escalada', name: 'Escalada', emoji: '🧗' },
  { id: 'skateboard', name: 'Skateboard', emoji: '🛹' },
  { id: 'surf', name: 'Surf', emoji: '🏄' },
  { id: 'breaking', name: 'Breaking', emoji: '🕺' },
  { id: 'rem', name: 'Rem', emoji: '🚣' },
  { id: 'canoa', name: 'Canoa', emoji: '🛶' },
  { id: 'vela', name: 'Vela', emoji: '⛵' },
  { id: 'hipica', name: 'Hípica', emoji: '🐎' },
  { id: 'crosstraining', name: 'Cross Training', emoji: '🔥' },
  { id: 'callistenia', name: 'Cal·listènia', emoji: '💪' },
  { id: 'powerlifting', name: 'Powerlifting', emoji: '🏋️‍♂️' },
  { id: 'functional', name: 'Functional', emoji: '⚡' },
]

const CITIES = ['Barcelona', 'Girona', 'Tarragona', 'Lleida', 'Sabadell', 'Terrassa', 'Badalona', 'Reus', 'Mataró', 'Manresa']

const SAMPLE_TRAINER_PHOTOS = [
  'https://images.unsplash.com/photo-1626082787732-5f608cf4b91f?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.pexels.com/photos/24244667/pexels-photo-24244667.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=900',
  'https://images.unsplash.com/photo-1551148518-e19171379838?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1599058917212-d750089bc07e?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1594381898411-846e7d193883?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
]

const SAMPLE_GYM_PHOTOS = [
  'https://images.pexels.com/photos/29392546/pexels-photo-29392546.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=900',
  'https://images.unsplash.com/photo-1590487988256-9ed24133863e?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
  'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?crop=entropy&cs=srgb&fm=jpg&w=900&q=85',
]

function cleanDoc(d) {
  if (!d) return d
  const { _id, ...rest } = d
  return rest
}

async function seedIfEmpty(db) {
  const count = await db.collection('users').countDocuments({ seeded: true })
  if (count > 0) return

  const trainerNames = ['Marc Puigdemont', 'Aina Vilanova', 'Jordi Sala', 'Núria Forn', 'Pol Riera', 'Laia Cardona', 'Arnau Bosch', 'Mireia Soler', 'Quim Pla', 'Berta Ribas', 'Roger Mas', 'Ona Vidal']
  const gymNames = ['CrossFit Eixample', 'Olympus Sports Center', 'Iron House Sabadell', 'Atlètic Club Girona', 'Forge Powerhouse', 'Aqua & Run Tarragona', 'Combat Academy BCN', 'Vital Strength Lleida']

  const trainers = trainerNames.map((name, i) => {
    const sport = SPORTS[i % SPORTS.length]
    return {
      id: uuidv4(),
      seeded: true,
      role: 'trainer',
      name,
      sport: sport.id,
      sportName: sport.name,
      sportEmoji: sport.emoji,
      city: CITIES[i % CITIES.length],
      bio: [
        `Especialista en ${sport.name.toLowerCase()} amb passió per portar els atletes al límit.`,
        `Plans personalitzats. Entrenaments d'alta intensitat. Resultats reals.`,
        `Coach certificat ${sport.name}. Acompanyo des de principiants fins a competidors d'elit.`,
      ][i % 3],
      experience: 3 + (i % 12),
      certifications: ['NSCA-CPT', 'CrossFit L2', 'Tècnic Esportiu Federació Catalana'][i % 3],
      photo: SAMPLE_TRAINER_PHOTOS[i % SAMPLE_TRAINER_PHOTOS.length],
      rating: (4.2 + Math.random() * 0.8).toFixed(1),
      achievements: ['Campió de Catalunya 2023', '2x Top 10 nacional', 'Participant Jocs Mediterranis'][i % 3],
      availability: ['Matins', 'Tardes', 'Caps de setmana', 'Flexible'][i % 4],
      pricePerSession: 25 + (i * 5) % 60,
      createdAt: new Date().toISOString(),
    }
  })

  const gyms = gymNames.map((name, i) => {
    const disciplines = [SPORTS[i % SPORTS.length], SPORTS[(i + 3) % SPORTS.length], SPORTS[(i + 7) % SPORTS.length]]
    return {
      id: uuidv4(),
      seeded: true,
      role: 'gym',
      name,
      sport: disciplines[0].id,
      sportName: disciplines[0].name,
      sportEmoji: disciplines[0].emoji,
      disciplines: disciplines.map(d => ({ id: d.id, name: d.name, emoji: d.emoji })),
      city: CITIES[i % CITIES.length],
      bio: [
        'Centre esportiu d\'alt rendiment amb equipament d\'última generació.',
        'Box CrossFit certificat amb coaches d\'elit i comunitat brutal.',
        'Gimnàs olímpic amb plataformes de halterofília i sala de combat.',
      ][i % 3],
      equipment: ['Plataformes olímpiques', 'Rigs CrossFit', 'Sales de boxa', 'Piscina 25m', 'Tatamis', 'Màquines Technogym'][i % 6],
      targetAudience: ['Atletes competidors', 'Adults actius', 'Tots els nivells'][i % 3],
      schedule: '06:00 - 23:00, dilluns a diumenge',
      photo: SAMPLE_GYM_PHOTOS[i % SAMPLE_GYM_PHOTOS.length],
      hiringOpen: i % 2 === 0,
      rating: (4.0 + Math.random() * 1.0).toFixed(1),
      createdAt: new Date().toISOString(),
    }
  })

  await db.collection('users').insertMany([...trainers, ...gyms])
}

// ---------- ROUTE ----------
export async function GET(req, ctx) {
  const params = await ctx.params
  const path = (params?.path || []).join('/')
  const url = new URL(req.url)
  const db = await getDb()
  await seedIfEmpty(db)

  try {
    if (path === '' || path === 'health') {
      return NextResponse.json({ ok: true, message: 'entrenadorpersonal.cat API' })
    }

    if (path === 'sports') {
      return NextResponse.json({ sports: SPORTS })
    }

    if (path === 'deck') {
      const userId = url.searchParams.get('userId')
      const role = url.searchParams.get('role') // current user role
      const sport = url.searchParams.get('sport') // optional filter
      const oppositeRole = role === 'trainer' ? 'gym' : 'trainer'

      // Get IDs already swiped by current user
      const swipes = await db.collection('swipes').find({ fromId: userId }).toArray()
      const swipedIds = swipes.map(s => s.toId)

      const query = { role: oppositeRole, id: { $nin: swipedIds } }
      if (sport && sport !== 'all') query.sport = sport

      const deck = await db.collection('users').find(query).limit(20).toArray()
      return NextResponse.json({ deck: deck.map(cleanDoc) })
    }

    if (path === 'profile') {
      const userId = url.searchParams.get('userId')
      const user = await db.collection('users').findOne({ id: userId })
      return NextResponse.json({ user: cleanDoc(user) })
    }

    if (path === 'matches') {
      const userId = url.searchParams.get('userId')
      const matches = await db.collection('matches').find({ userIds: userId }).sort({ createdAt: -1 }).toArray()
      // Attach the other user's profile and last message
      const enriched = await Promise.all(matches.map(async (m) => {
        const otherId = m.userIds.find(u => u !== userId)
        const other = await db.collection('users').findOne({ id: otherId })
        const lastMsg = await db.collection('messages').find({ matchId: m.id }).sort({ createdAt: -1 }).limit(1).toArray()
        return {
          ...cleanDoc(m),
          other: cleanDoc(other),
          lastMessage: lastMsg[0] ? cleanDoc(lastMsg[0]) : null,
        }
      }))
      return NextResponse.json({ matches: enriched })
    }

    if (path === 'messages') {
      const matchId = url.searchParams.get('matchId')
      const msgs = await db.collection('messages').find({ matchId }).sort({ createdAt: 1 }).toArray()
      return NextResponse.json({ messages: msgs.map(cleanDoc) })
    }

    if (path === 'ai-history') {
      const sessionId = url.searchParams.get('sessionId')
      const session = await db.collection('ai_sessions').findOne({ sessionId })
      return NextResponse.json({ messages: session?.messages || [] })
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  } catch (err) {
    console.error('GET error', path, err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req, ctx) {
  const params = await ctx.params
  const path = (params?.path || []).join('/')
  const db = await getDb()
  await seedIfEmpty(db)

  try {
    const body = await req.json().catch(() => ({}))

    if (path === 'auth/register') {
      const { name, role, sport, city, bio } = body
      const sportInfo = SPORTS.find(s => s.id === sport) || SPORTS[0]
      const user = {
        id: uuidv4(),
        role,
        name,
        sport: sportInfo.id,
        sportName: sportInfo.name,
        sportEmoji: sportInfo.emoji,
        city: city || 'Barcelona',
        bio: bio || (role === 'trainer' ? `Coach apassionat de ${sportInfo.name}` : `Centre esportiu especialitzat en ${sportInfo.name}`),
        experience: role === 'trainer' ? 5 : undefined,
        certifications: role === 'trainer' ? 'NSCA-CPT' : undefined,
        equipment: role === 'gym' ? 'Equipament d\'alt rendiment' : undefined,
        photo: role === 'trainer' ? SAMPLE_TRAINER_PHOTOS[Math.floor(Math.random() * SAMPLE_TRAINER_PHOTOS.length)] : SAMPLE_GYM_PHOTOS[Math.floor(Math.random() * SAMPLE_GYM_PHOTOS.length)],
        rating: '4.8',
        createdAt: new Date().toISOString(),
      }
      await db.collection('users').insertOne(user)
      return NextResponse.json({ user: cleanDoc(user) })
    }

    if (path === 'swipe') {
      const { fromId, toId, action } = body // action: 'like' or 'pass'
      await db.collection('swipes').insertOne({
        id: uuidv4(),
        fromId, toId, action,
        createdAt: new Date().toISOString(),
      })
      let match = null
      if (action === 'like') {
        const reciprocal = await db.collection('swipes').findOne({ fromId: toId, toId: fromId, action: 'like' })
        if (reciprocal) {
          // Check if match already exists
          const existing = await db.collection('matches').findOne({ userIds: { $all: [fromId, toId] } })
          if (!existing) {
            match = {
              id: uuidv4(),
              userIds: [fromId, toId],
              createdAt: new Date().toISOString(),
            }
            await db.collection('matches').insertOne(match)
            match = cleanDoc(match)
            // Get other user details
            const other = await db.collection('users').findOne({ id: toId })
            match.other = cleanDoc(other)
          } else {
            match = cleanDoc(existing)
          }
        }
      }
      return NextResponse.json({ ok: true, match })
    }

    if (path === 'messages') {
      const { matchId, fromId, text } = body
      const msg = {
        id: uuidv4(),
        matchId, fromId, text,
        createdAt: new Date().toISOString(),
      }
      await db.collection('messages').insertOne(msg)
      return NextResponse.json({ message: cleanDoc(msg) })
    }

    if (path === 'ai-chat') {
      const { sessionId, message, userContext } = body
      const sid = sessionId || uuidv4()

      let session = await db.collection('ai_sessions').findOne({ sessionId: sid })
      if (!session) {
        session = { sessionId: sid, messages: [], createdAt: new Date().toISOString() }
      }

      const userMsg = { role: 'user', content: message, ts: new Date().toISOString() }
      session.messages.push(userMsg)

      // Build conversation for LLM (last 16 messages for context)
      const recent = session.messages.slice(-16)
      const sys = FOX_SYSTEM_PROMPT + (userContext ? `\n\nContext de l'usuari: ${JSON.stringify(userContext)}` : '')

      let reply = ''
      try {
        const completion = await llm.chat.completions.create({
          model: 'gpt-5',
          messages: [
            { role: 'system', content: sys },
            ...recent.map(m => ({ role: m.role, content: m.content })),
          ],
        })
        reply = completion.choices?.[0]?.message?.content || 'Ups! La connexió ha fallat. Torna-ho a provar 🦊'
      } catch (e) {
        console.error('LLM error', e?.message, e?.status, e?.response?.data)
        reply = `Ups! En Flam s'ha quedat sense bateria un moment. Error: ${e?.message || 'desconegut'}. Torna-ho a provar! 🦊`
      }

      const aiMsg = { role: 'assistant', content: reply, ts: new Date().toISOString() }
      session.messages.push(aiMsg)

      await db.collection('ai_sessions').updateOne(
        { sessionId: sid },
        { $set: { sessionId: sid, messages: session.messages, updatedAt: new Date().toISOString() } },
        { upsert: true }
      )

      return NextResponse.json({ sessionId: sid, reply, messages: session.messages })
    }

    if (path === 'reseed') {
      await db.collection('users').deleteMany({ seeded: true })
      await seedIfEmpty(db)
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  } catch (err) {
    console.error('POST error', path, err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
