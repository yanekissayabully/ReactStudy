# BOO! Ghost Agency (БУ! Агентство призраков)

A management game about a staffing agency for ghosts. Hire ghosts from a catalog of 150, register problem
places with nervous residents, and run a "night of horror": the simulation changes your money, reputation,
staff fatigue and experience, the state of the place and your night history.

End-term React project. Stack: Next.js (App Router), TypeScript, Redux Toolkit, Firebase Authentication,
Cloud Firestore, CSS Modules, a hand-written Service Worker.

- Deployed application: https://boo-ghost-agency.vercel.app
- Repository: https://github.com/yanekissayabully/ReactStudy/tree/main/endterm

## Languages

The interface is available in English and Russian. The first visit follows the browser language
(Russian browsers get Russian, everyone else English); the EN/RU switch in the header saves the choice.
The ghost catalog, night reports, validation and error messages are bilingual. Text typed by users
(place names, nicknames) stays as typed.

## Implemented features

- **Ghost catalog (150 records):** API search, 8 filters, sorting, pagination, all kept in URL query parameters;
  debounced search, protection from duplicate and stale requests; details page.
- **Places:** create, read, update and delete with validation, loading, error and success states.
- **Night of horror:** a business operation that connects ghosts and places and updates money, reputation,
  staff, the place and the history in one transaction.
- **Accounts:** email/password and Google sign-in, persistent session, protected routes, private data per user.
- **Staff and favorites:** hiring, firing, nicknames, rest; guest favorites move into the account on login.
- **Dashboard:** statistics, breakdowns by outcome and place kind, interactive filtering and navigation.
- **Routing:** nested layouts, dynamic routes, 404, lazy loading with `React.lazy` and `Suspense`.
- **PWA:** installable, service worker, offline page and cached data, online status, update prompt.
- **Interface:** responsive layout, English and Russian.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in the Firebase web app config
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build, required to test the PWA
npm test                     # catalog, query, validation and simulation tests
npm run lint && npm run typecheck
```

### Environment variables

| Name |
| --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` |

### Firebase console

1. **Authentication → Sign-in method:** enable Email/Password and Google.
2. **Firestore Database:** create the database.
3. **Firestore → Rules:** paste [`firestore.rules`](firestore.rules) and publish
   (or `npx firebase-tools deploy --only firestore:rules`).
4. After deployment add the domain in **Authentication → Settings → Authorized domains**.

### Deployment (Vercel)

From this folder (the project is linked with the Vercel CLI):

```bash
npm run vercel:env      # copies the six variables from .env.local to Vercel and redeploys
vercel deploy --prod    # later deployments
```

When importing the Git repository in the Vercel dashboard instead, set the root directory to `endterm`.

## Pages

| URL | Page | Access |
| --- | --- | --- |
| `/` | Home | public |
| `/about` | About and game rules | public |
| `/login`, `/signup` | Authentication | public |
| `/ghosts` | Items list: search, filters, sorting, pagination | public |
| `/ghosts/[id]` | Item details, hiring, favorites | public |
| `/places`, `/places/new`, `/places/[id]/edit` | Secondary entity CRUD | signed in |
| `/night` | Business operation | signed in |
| `/nights/[id]` | Night report with replay | signed in |
| `/dashboard` | Statistics and breakdowns | signed in |
| `/profile` | Account, staff, favorites, history | signed in |
| `/offline` | Offline fallback | public |
| anything else | 404 | public |

## Architecture

```
app/          routes and layouts only
views/        one component per page, loaded with React.lazy (views/lazyViews.tsx)
components/   reusable UI, no data access
hooks/        custom hooks
services/     API client, Firebase Auth, Firestore, localStorage
lib/          types, pure business rules, simulation, Redux store
lib/server/   ghost catalog and query logic used by the API
styles/       global styles and CSS Modules
```

- **Routing:** nested layouts (`app/ghosts/layout.tsx`, `app/(private)/layout.tsx`,
  `app/(private)/places/layout.tsx`), dynamic routes, custom `not-found.tsx`. Next.js App Router is used
  instead of React Router.
- **Global state:** Redux Toolkit. `ghosts` caches the catalog (one copy of each ghost, lists keep ids).
  `workspace` holds the signed-in user's agency, places and nights. Authentication lives in `AuthContext`.
  Form fields and UI toggles stay local.
- **Stale responses:** each request has an id and older answers are ignored; a changed query also aborts the
  previous request. Answers belonging to a previous user are dropped.
- **Redundant requests:** the same list query is fresh for 60 s; a loaded ghost is not requested again.
- **Cache invalidation:** after reconnecting, the visible list and the user data are requested again; every
  mutation writes its result into the store.

### Custom hooks

| Hook | Purpose |
| --- | --- |
| `useDebounce` | delayed search value |
| `useGhostList`, `useGhost`, `useGhostsByIds`, `useCatalogStats` | data fetching with data, loading and error |
| `useGhostSearchParams` | search, filters, sorting and paging in the URL |
| `useAgency`, `useFavorites`, `usePlaces` | business logic |
| `useAction` | busy, error and success feedback, double-click protection |
| `useNightPlayback`, `useOnline`, `useServiceWorker`, `useInstallPrompt`, `useWorkspace` | UI and PWA behavior |

## API

All endpoints are Next.js route handlers deployed with the application.

### `GET /api/ghosts`

| Parameter | Values | Default |
| --- | --- | --- |
| `search` | text matched against name, bio, catchphrase, cause of death | |
| `type` | `poltergeist spirit phantom banshee domovoi glitch` | all |
| `rarity` | `common rare epic legendary` | all |
| `era` | `ancient medieval imperial soviet nineties digital` | all |
| `temperament` | `shy mischievous dramatic grumpy polite` | all |
| `specialty` | `sounds cold objects tech visions whispers` | all |
| `weakness` | `salt light cat icon vacuum mirror` | all |
| `minSpook` | 0–100 | 0 |
| `maxFee` | number, 0 = no limit | 0 |
| `sort` | `name spookiness stealth hireFee yearOfDeath` | `name` |
| `order` | `asc desc` | `asc` |
| `page` | positive integer, clamped to the last page | 1 |
| `pageSize` | `12 24 48` | 12 |
| `lang` | `en ru`, language of the name sort (search covers both) | `en` |

Ghost text fields (`name`, `bio`, `catchphrase`, `causeOfDeath`) are objects: `{ "en": "…", "ru": "…" }`.

Response: `{ items: Ghost[], total, page, pageSize, totalPages }`. Invalid values fall back to defaults.

### Other endpoints

- `GET /api/ghosts?ids=1,2,3` → `{ items: Ghost[] }`
- `GET /api/ghosts/:id` → `Ghost`, or `404 { error }`
- `GET /api/ghosts/stats` → `{ total, byType, byRarity }`

## Data models

Full definitions with comments are in [`lib/types.ts`](lib/types.ts).

| Resource | Storage | Main fields | Operations |
| --- | --- | --- | --- |
| `Ghost` | API (150 records) | name, type, rarity, era, temperament, specialty, weakness, spookiness, stealth, hireFee, salary, yearOfDeath, causeOfDeath, catchphrase, bio | read |
| `Agency` | `users/{uid}` | money, reputation, favorites, staff contracts | hire, fire, rename, rest, favorites |
| `Place` | `users/{uid}/places` | name, kind, description, residents, bravery, skepticism, protections | create, read, update, delete |
| `Night` | `users/{uid}/nights` | placeId, ghostIds, outcome, panic, suspicion, reward, salaries, penalty, log | create, read, delete |

### Business operation: a night of horror

`runNight` runs one Firestore transaction: it checks that the chosen ghosts are hired and rested, simulates the
night (`lib/haunt/engine.ts`), then writes the agency (money, reputation, fatigue, experience), the place
(haunt count, last outcome) and a new night record together.

Fear depends on spookiness against bravery and skepticism, the match between talent and place, wards that block
a ghost's weakness, level, fatigue and team combinations. A larger or noisier team raises suspicion; at 100 the
residents call an exorcist.

## Security

Private data is protected by Firestore rules: a user can access only `users/{their uid}`. The protected route
only improves navigation. The simulation runs in the browser, so a user could alter their own game balance;
preventing that would require running the operation on a server.

## PWA and offline

| Resource | Strategy |
| --- | --- |
| Pages, JS, CSS, icons | precached on install, versioned per build |
| Navigation | network first, then cached page, then `/offline` |
| `/api/ghosts*` | network first with a 4 s timeout, cached response offline |
| Images, fonts | cache first |
| User data | Firestore IndexedDB cache (read only offline) |
| Guest favorites, page size, language | localStorage through `services/guestStorage.ts` |

The header shows the online status, a banner appears offline, changes are disabled until the connection returns,
and a new application version is offered through an update prompt.
