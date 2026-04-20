# NicoBuddy

Personlig vane-tracker på web. Next.js 15 + Firebase Firestore + Anthropic's API, deployed på Vercel.

## Stack

- **Frontend:** Next.js 15 App Router, React 19, Tailwind v4
- **Data:** Firebase Firestore (Admin SDK, server-side only)
- **Auth:** Password-gate med signed JWT-cookie (via `jose`)
- **AI:** Anthropic `claude-opus-4-7` via serverless API route
- **Host:** Vercel (gratis tier er rigeligt)

## Lokal udvikling

```bash
npm install
cp .env.example .env.local
# udfyld .env.local med dine værdier — se "Setup" nedenfor
npm run dev
```

Åbn http://localhost:3000.

## Setup-guide (én gang)

### 1. Firebase-projekt

1. [console.firebase.google.com](https://console.firebase.google.com/) → **Add project**
2. Navngiv det (fx `nicobuddy`), slå Analytics **fra** (unødvendigt)
3. I projektet: **Build → Firestore Database → Create database**
   - **Production mode** (vi går ALT igennem Admin SDK server-side, så reglerne kan være låste)
   - Region: `eur3` (Europa)
4. **Rules** tab → replace indhold med dette (blokerer alt client-side, server bruger Admin SDK som omgår regler):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```
5. **Project settings (⚙️) → Service accounts → Generate new private key**
   - Download JSON-filen. Du får brug for tre felter: `project_id`, `client_email`, `private_key`

### 2. Anthropic API-nøgle

1. [console.anthropic.com](https://console.anthropic.com) → **API Keys → Create Key**
2. Kopiér (vises kun én gang)
3. Under **Billing** anbefales det at sætte et **spend limit** (fx $10/måned)

### 3. GitHub

```bash
git init
git add .
git commit -m "Initial NicoBuddy web"
git branch -M main
git remote add origin git@github.com:DIN_BRUGER/DIT_REPO.git
git push -u origin main
```

### 4. Vercel

1. [vercel.com/new](https://vercel.com/new) → Import fra GitHub → vælg repo
2. Framework preset: **Next.js** (auto-detected)
3. **Environment Variables** — tilføj disse (brug "Production, Preview, Development" for alle):

   | Key | Værdi |
   |---|---|
   | `ANTHROPIC_API_KEY` | din nøgle fra trin 2 |
   | `APP_PASSWORD` | password du vil bruge til login (vælg noget langt) |
   | `SESSION_SECRET` | 32+ tilfældige tegn (fx `openssl rand -hex 32`) |
   | `FIREBASE_PROJECT_ID` | fra service-account JSON |
   | `FIREBASE_CLIENT_EMAIL` | fra service-account JSON |
   | `FIREBASE_PRIVATE_KEY` | fra service-account JSON — PASTE HELE værdien inkl. `-----BEGIN` linjer. Vercel håndterer newlines automatisk |

4. **Deploy**

### 5. Domæne

1. Vercel projekt → **Settings → Domains → Add**
2. Indtast dit domæne → Vercel giver dig enten CNAME eller A-records
3. Peg domænet via din DNS-provider → vent på propagation (typisk få minutter)
4. Vercel udsteder automatisk SSL-certifikat

### 6. Første login

1. Åbn sitet → login-side
2. Indtast dit `APP_PASSWORD`
3. Du er inde

### 7. Add to Home Screen (iPhone)

1. Åbn sitet i Safari
2. Share-knap → **Føj til hjemmeskærm**
3. Navn "NicoBuddy" → Tilføj
4. Nu er den et ikon på din iPhone og åbner fullscreen ligesom en native app

## Arkitektur

```
app/
  page.tsx              # I dag — Server Component fetcher, Dashboard renderer
  history/page.tsx      # 30 dages liste
  history/[date]/...    # Dag-detalje
  settings/page.tsx     # Indstillinger
  login/page.tsx        # Login-gate
  actions.ts            # Server Actions for alle mutations
  api/login, logout, ...# Login- og logout-routes
components/             # Client-komponenter (Dashboard, modaler, etc)
lib/
  firebase-admin.ts     # Admin SDK init
  firestore.ts          # Read/write abstraktioner
  anthropic.ts          # Coach check-in
  auth.ts               # JWT-cookie helpers
  coachPrompt.ts        # System-prompt
  types.ts              # Delte typer
middleware.ts           # Auth-gate for alle routes undtagen /login og /api/login
```

Al data-adgang går gennem server-side code. Browser ser aldrig Firebase-credentials eller Anthropic-nøglen.

## Fase 2 backlog

Ting der er droppet i Fase 1:
- Grafer / statistikker
- Web push-notifikationer (kræver PWA-service worker + VAPID)
- Email-påmindelser
- HealthKit-import (kan ikke på web)
- Eksport af data
- Multi-user support
- Offline-support
- Mønster-detection (Claude klarer det i teksten)

## Ikoner

Der er ingen PNG-ikoner i `public/` endnu. Enten:
1. Eksporter 192×192 og 512×512 PNGs som `public/icon-192.png` og `public/icon-512.png`, eller
2. Slet `"icons"`-feltet fra `public/manifest.json` — iOS Safari bruger så et skærmbillede

## Prisestimat

Én check-in ≈ $0,02 (~14 øre).  
Daglig brug ≈ $0,60/måned (~4 kr).  
Vercel + Firebase er gratis på denne skala.
