# entrenadorpersonal.cat 🦊🔥

Plataforma de **matchmaking esportiu** entre **gimnasos** i **entrenadors personals** basada en disciplines olímpiques. Estil **Tinder + Nike + Strava** amb mascota IA (en **Flam**, la guineu atlètica).

## ✨ Funcionalitats MVP

- 🔥 Landing premium dark amb neó taronja
- 👤 Registre dual: Gimnàs o Entrenador (sense password, MVP)
- 🎯 14 disciplines olímpiques (Halterofília, Atletisme, Boxa, Judo, Karate, Taekwondo, Natació, Triatló, Ciclisme, Gimnàstica, Cross Training, Cal·listènia, Powerlifting, Functional Training)
- 💘 **Swipe matching** estil Tinder (drag-to-swipe, MATCH/PASS overlays)
- 🤝 Matches automàtics quan hi ha "like" recíproc
- 💬 Xat entre matches en temps real (poll)
- 🦊 **Flam · AI Coach** — chatbot amb **GPT-5** (Emergent Universal LLM) sempre en català
- 🏆 Explorador d'esports olímpics
- 👑 Pàgina Premium (Free / Pro 9,99€ / Elit 24,99€)
- 📱 Mobile-first UX amb bottom navigation
- 🌑 Dark mode premium + glassmorphism + animacions framer-motion

## 🛠 Stack

- **Next.js 14** (App Router) — corre amb Node.js
- **Tailwind CSS** + **shadcn/ui** + **lucide-react**
- **framer-motion** per animacions i swipe gestures
- **MongoDB** per persistència (users, swipes, matches, messages, ai_sessions)
- **OpenAI SDK** apuntant a l'endpoint Emergent (`https://integrations.emergentagent.com/llm/v1`) per a GPT-5
- **sonner** per toasts

## 🚀 Executar al teu servidor Node.js

### 1) Requisits
- Node.js ≥ 18
- MongoDB (local o Atlas)
- Yarn

### 2) Clona i instal·la
```bash
git clone <repo>
cd entrenadorpersonal
yarn install
```

### 3) Variables d'entorn (`.env`)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=entrenadorpersonal
EMERGENT_LLM_KEY=sk-emergent-XXXXXXXXXXX
EMERGENT_BASE_URL=https://integrations.emergentagent.com/llm/v1
NEXT_PUBLIC_FOX_MASCOT_URL=<url-pública-de-la-imatge-de-la-guineu>
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

> **EMERGENT_LLM_KEY** — Obtén-la des de [emergent.sh](https://emergent.sh) (compte → Universal LLM Key). Funciona amb GPT-5, Claude, Gemini.
>
> Si prefereixes OpenAI directe, canvia `EMERGENT_BASE_URL` a `https://api.openai.com/v1` i posa la teva clau d'OpenAI a `EMERGENT_LLM_KEY`.

### 4) Desenvolupament
```bash
yarn dev
# Obre http://localhost:3000
```

### 5) Producció
```bash
yarn build
yarn start
# Servidor escolta a :3000 amb Node.js (no edge runtime)
```

## 📡 API REST

| Mètode | Endpoint | Descripció |
|--------|----------|------------|
| GET | `/api/sports` | Llistat de disciplines olímpiques |
| POST | `/api/auth/register` | `{name, role, sport, city, bio}` → crea usuari |
| GET | `/api/deck?userId&role&sport` | Cartes per fer swipe (rol oposat) |
| POST | `/api/swipe` | `{fromId, toId, action}` action: `like` o `pass` → retorna `match` si recíproc |
| GET | `/api/matches?userId` | Llista matches enriquida amb últim missatge |
| GET | `/api/messages?matchId` | Missatges d'un match |
| POST | `/api/messages` | `{matchId, fromId, text}` → envia missatge |
| POST | `/api/ai-chat` | `{sessionId?, message, userContext?}` → resposta IA de Flam |
| GET | `/api/ai-history?sessionId` | Història d'una sessió amb Flam |
| POST | `/api/reseed` | Re-fa el seed de 12 trainers + 8 gimnasos demo |

## 📂 Estructura

```
app/
├── api/[[...path]]/route.js   # Backend (catch-all) + endpoints REST + AI
├── page.js                    # SPA: landing → choose → onboard → home/matches/chat/fox/sports/premium
├── layout.js                  # HTML lang=ca, dark, Toaster
└── globals.css                # Tailwind + theme premium dark + utils glass/glow

components/ui/                 # shadcn/ui
```

## 🦊 Sobre en Flam

El system prompt és en català natiu, l'orienta com a coach esportiu amb personalitat motivadora i futurista. Manté històric de fins a 16 missatges per sessió. Usa GPT-5 via Emergent Universal Key — pots canviar el model a `gpt-5-mini` per estalviar a `route.js`.

## 🎨 Personalització ràpida

- **Colors / neon**: edita els HSL primaris a `app/globals.css` (`--primary: 22 100% 55%`)
- **Mascota**: substitueix `NEXT_PUBLIC_FOX_MASCOT_URL` a `.env`
- **Catàleg d'esports**: array `SPORTS` a `route.js` i `page.js`
- **Sample data**: arrays `SAMPLE_TRAINER_PHOTOS`, `SAMPLE_GYM_PHOTOS`, noms a `seedIfEmpty()`

## ⚠️ MVP — Què falta (next steps)

- Login real amb email/password o OAuth (Google/Apple)
- Upload de fotos de perfil (S3 / Cloudinary)
- Vídeo presentació trainers
- Geolocalització real (Google Maps API)
- WebSockets per a xat en temps real (actualment poll on-load)
- Pagaments Stripe per Premium
- Notificacions push (PWA)

Fet a Catalunya 🔥
