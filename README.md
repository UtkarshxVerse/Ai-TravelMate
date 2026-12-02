# AI TravelMate – Intelligent Travel Planning Platform

A complete, production-style **MERN + AI** platform that creates personalized travel plans using AI.

## Features
- **AI-generated itineraries** – Day-by-day plans tailored to destination, budget, interests, pace, group size
- **Budget-based planning** – Budget breakdown (stay / food / transport / activities / misc), per-day cost, tiers
- **Group trip collaboration** – Trips have members with roles (owner/editor/viewer), shared itinerary, comments & votes on activities
- **Hotel & destination recommendations** – Scored by budget, interests, season, ratings, popularity
- **Weather-aware suggestions** – Mock weather service (`server/services/weatherService.js`); rainy/stormy days swap outdoor → indoor activities automatically with a `weatherNote`
- **Travel expense management** – Full CRUD per trip, categories, paidBy
- **Expense splitter** – Equal & custom splits, balances, *who owes whom* settlement via greedy debt simplification (`server/services/expenseSplitter.js`)
- **Trip Expenses has its own page** – Expenses moved out of Trip Detail into a dedicated **`/expenses`** page, linked as **Trip Expenses** in the header bar: pick any of your trips (cards, or deep-link `/expenses?trip=<id>` — Trip Detail's "Manage expenses →" button uses it) and add/list/delete its expenses, with total spent and spend-by-category. Trip Detail no longer contains the expenses section; it keeps only *Split & Settle Up* (`#split` — per-person paid/share/net balances and who-owes-whom settlements, on a dark-teal band). Both pages share the one `useTripExpenses` hook in `client/src/components/ExpenseSplitter.jsx`, so the split always reflects the recorded expenses.
- **Interactive maps** – Leaflet / react-leaflet `MapView` component with coordinates on destinations & itinerary stops, OpenStreetMap tiles, graceful placeholder fallback
- **Interactive images** – Auto-rotating hero carousel on Home, full image galleries with lightbox on destination pages, hover-zoom / mini-slideshow cards (see *Interactive Images* below)
- **Reviews & ratings** – For destinations & hotels, aggregate rating recalculation, helpful votes
- **Flight booking search** – Search round-trip or one-way flights through Booking.com RapidAPI, with traveller, cabin, and date filters
- **Airport suggestions** – The From and To fields suggest matching airports and locations while typing
- **🌍 Worldwide search — any place on Earth** – Search is NOT limited to the seeded list. Type Kyoto, Reykjavik, Cape Town, Queenstown, or any town/village on the planet and plan a trip there (see next section)

## 🌍 Worldwide Search (any place in the entire world)

The 15 seeded destinations are **just featured examples** — curated cards with photos, hotels and reviews to show the platform off. They are not the catalogue.

**How it works**
- `server/services/placesService.js` geocodes free-text queries against **OpenStreetMap Nominatim** (`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=10&q=…`, no API key), with **Open-Meteo Geocoding** as a fallback when Nominatim returns < 3 results. Results are normalized to a Destination-like shape: `{ name, country, city, region, lat, lng, coordinates, displayName, source:'worldwide' }`.
- `GET /api/destinations/worldwide?q=Kyoto` returns those worldwide results. **Explore** shows them in a separate *Worldwide results* section with **Plan trip here / View** buttons; **Planner** has a searchable destination input (featured + worldwide dropdown, debounced) plus a free-text *"Or type any place in the world"* field; **Home** search routes into the same flow.
- `POST /api/destinations/resolve` with `{ query:"Kyoto" }` or `{ place:{…worldwide result…} }` **finds-or-creates a real Destination document** for that place. From then on it behaves exactly like a seeded destination: trips (`customDestination` / `worldwidePlace` are also accepted directly by `POST /api/trips` and itinerary generation), AI itineraries, hotels, reviews, expense splitting, maps (its coordinates) and weather all work.
- Normal search (`?search=`) and **semantic search** fall back to worldwide results — clearly tagged `source:'worldwide'` — whenever the local DB has fewer than 3 matches, so a place-name search never dead-ends at the featured list.
- **Weather is coordinate-based** (`weatherService.js` only needs lat/lng), so resolved worldwide places work unchanged; also see `GET /api/weather/by-coords?lat=&lng=&name=` and `GET /api/weather/by-place?q=`.
- **Place covers for every place (incl. My Trips)** — seeded destinations have curated galleries, but worldwide-resolved places are created with no photos, so their My Trips cards used to show no image. `server/services/placeCoverService.js` now fetches a **real photo for any place name** from **Wikimedia Commons** first (`generator=search` + `imageinfo`, JPEG only, maps/logos/diagrams filtered out) with **Wikipedia pageimages** as fallback. When a worldwide destination is resolved/created, its cover is stored on the Destination doc (`coverUrl` + `coverSourceUrl`, also pushed as `images[0]` when the gallery is empty); `GET /api/trips` and `GET /api/trips/:id` return `coverUrl`/`coverSourceUrl` per trip and **lazily backfill** the destination the first time a coverless trip is listed/opened. `GET /api/destinations/cover?q=Munnar` returns a cover for any place name on demand. On the client, My Trips cards and the Trip Detail header always render a cover header — the photo when there is one (with a Wikimedia credit link on the trip page), otherwise a gradient banner with the place name, never a blank/broken image.

**Nominatim usage policy & caching (important)**
- Nominatim is a free community service with a strict policy: send an identifying `User-Agent` (the service does — `AI-TravelMate/1.0 …`), stay at ~1 request/second, and **cache** results. `placesService` keeps an in-memory cache (10 min TTL per query) and the client debounces typing (400 ms) — do not remove either, and never use this endpoint for bulk scraping. Results are © OpenStreetMap contributors (ODbL) — the Explore UI keeps that attribution. For heavy production traffic, self-host Nominatim or switch to a paid geocoder behind the same `placesService` interface.


## 🖼️ Interactive Images

The site is photo-first — no heavy image libraries, just two reusable React components plus CSS transitions in `client/src/index.css` (`.img-zoom`, `.card-hover`, `.gallery-fade`, `prefers-reduced-motion` respected):

- **`client/src/components/HeroCarousel.jsx`** (Home) – Auto-rotating hero built from the featured destinations' photos: 1.2 s cross-fades with a slow zoom, pause-on-hover, prev/next arrows, progress dots, keyboard ←/→, and clickable slides / CTAs that go to the destination or straight into the AI Planner for it. Falls back to the gradient banner until destinations load.
- **`client/src/components/ImageGallery.jsx`** (Destination detail) – Main image with mouse-tracking **hover zoom**, thumbnail strip (hover or click to switch), prev/next arrows, image counter, captions, optional autoplay (pauses on hover), and a **lightbox modal** on click with keyboard navigation (**Esc** close, **←/→** browse) and body scroll-lock. Broken image URLs are removed from the gallery automatically.
- **Cards** – `DestinationCard` zooms its photo on hover and previews the gallery (hover cycles to photo 2, dots peek through up to 4, 📷 count badge); `HotelCard` (Hotels page + destination pages) does the same with hover arrows and a `1/3` counter. Whole cards lift on hover (`.card-hover`).
- **Data** – `Destination.images[]` and `Hotel.images[]` (Mongoose `[String]`, first entry = hero, kept for backwards compatibility) now seed **3 photos per destination** (curated per place) and **3 per hotel** (rotated from a 10-photo pool). Older / worldwide records with a single photo are topped up on the client by `client/src/utils/gallery.js` (`ensureGallery()`), which derives a themed gallery from the place's name/tags (or the hotel's type/name) so every page still looks rich.

## 🎨 Design

The client uses an original TravelMate design system (in the genre of modern AI trip planners — clean, light, photo-first — with its own name, copy, palette and layout; no third-party branding or assets):

- **Same website as the live preview** – The client UI matches the live preview design (white background, mint-green section bands, vivid-green primary/accent, dark-green footer; **Outfit** ExtraBold headings + **Caveat** script accents). The old teal/amber scales in `client/tailwind.config.js` are remapped to the preview green scale, so every page renders in the preview look. Home is: 1) full-bleed rotating photo hero showcase with script accent, giant destination name, EXPLORE pill and slide counter, 2) Plan Your Trip planner card overlapping the hero, 3) Our Services on a mint band, 4) Popular Destinations as tall portrait cards, then the dark-green footer.

- **Palette & type** – Vivid-green primary/accent (`brand` scale in `client/tailwind.config.js`; the legacy `teal`/`amber` utility scales are remapped to the same preview greens), white page background with mint section bands and a dark-green footer, and *Outfit* (headings/UI, ExtraBold) + *Caveat* (script accents) from `client/index.html`.
- **Primitives** – Shared classes in `client/src/index.css`: `.card` (rounded-2xl, soft shadow), `.btn` / `.btn-accent` / `.btn-outline` / `.btn-ghost` (pill buttons), `.input` (teal focus ring), `.chip`, `.section-title` / `.section-eyebrow`, `.page-wrap`. Every page is composed from these, so restyling the app means editing one file.
- **Layout** – Sticky glass navbar (logo left, links centre — **Explore**, **Services** and **About Us** are each their own page/route, never Home anchors — CTA right, mobile menu), a Home hero with headline + photo carousel and a **planner card overlapping the hero** (destination, start date, travellers, budget text input → deep-links into the Planner with those values pre-filled). Mobile-first throughout; no horizontal overflow.
- **Pages & Home sections** – Routes: `/` Home, `/explore` Explore, `/services` **Services** (standalone page: the six Our Services cards linking to the real feature pages, plus a Planner CTA), `/about` **About Us** (standalone page: what TravelMate is, its mission, how it differs, a transparent "what the AI does and doesn't do" note, and a facts row using product facts only), `/planner`, `/hotels`, `/flights`, `/reviews`, `/trips`, `/expenses` (**Trip Expenses** — own page linked from the header bar; pick a trip and manage its expenses there, not on Trip Detail), plus destination detail, login and register. **Home keeps only the necessary sections** (each with its own heading + intro, alternating backgrounds, and a consistent gap — `py-16 md:py-24` on every section): 1) Hero showcase (full-bleed rotating destination photos + planner card overlapping it), 2) Plan Your Trip (the planner card), 3) **Our Services** (the six service cards plus a "View all services" link to `/services`, on a mint band), 4) Popular Destinations (tall portrait cards), then the dark-green footer. The Our Services section is rendered by the shared `client/src/components/ServicesSection.jsx` component (single `SERVICES` list) used both as this Home preview and on the standalone `/services` page, which remains the detailed version. About Us is **not** a Home section — Services and About Us open as their own pages from the navbar and footer. The footer has **Explore / Services / Company** columns linking to those pages. Copy is deliberately genuine: no invented awards, partner logos, traveller counts or years-in-business claims, and the footer carries a clearly-marked placeholder where the site owner should add a real support email before launch.

## AI Implementation
| Module | File | How it works |
|---|---|---|
| LLM Itinerary Generation | `server/services/ai/itineraryGenerator.js` | If `OPENAI_API_KEY` is set → OpenAI Chat Completions with a destination-specific place guide. Otherwise → deterministic fallback using curated landmark and restaurant data for featured destinations, or nearby named OpenStreetMap POIs for other places, alongside budget and weather logic. |
| Recommendation Engine | `server/services/ai/recommender.js` | Weighted scoring: budgetFit 25%, interestMatch 30%, rating 20%, popularity 15%, seasonFit 10%. Returns reasons for each pick. Hotels scored similarly. |
| Semantic Destination Search | `server/services/ai/semanticSearch.js` | TF-IDF vectors over name/tags/description/highlights + cosine similarity + synonym expansion. Understands "peaceful romantic beach" beyond exact keywords. **Swap in real embeddings:** embed each destination with OpenAI `text-embedding-3-small` or Voyage, store vectors in Mongo, embed the query the same way, cosine / Atlas Vector Search / Pinecone — full instructions in the file header. TF-IDF stays as offline fallback. |

## Tech Stack
- Frontend: React 18, Vite, Tailwind CSS, React Router, Axios, Leaflet / react-leaflet
- Backend: Node.js, Express, MongoDB, Mongoose, JWT (jsonwebtoken), bcryptjs, cors, helmet, morgan, dotenv
- AI: OpenAI API (optional), TF-IDF semantic search, rule-based recommender & weather engine

## Quick Start
### Prerequisites
Node.js 18+, MongoDB running locally or a MongoDB Atlas URI.

```bash
cp server/.env.example server/.env   # set MONGO_URI, JWT_SECRET, and RapidAPI credentials for hotel search
cp client/.env.example client/.env

cd server && npm install
cd ../client && npm install

cd ../server && npm run seed
# Demo login: demo@travelmate.ai / password123
# Admin:      admin@travelmate.ai / password123

# Terminal 1
cd server && npm run dev    # http://localhost:5000
# Terminal 2
cd client && npm run dev    # http://localhost:5173
```

Seed data: **15 featured destinations** (Goa, Manali, Jaipur, Kerala, Varanasi, Rishikesh, Udaipur, Bali, Dubai, Paris, Tokyo, Maldives, Singapore, Bangkok, Switzerland — with coordinates, tags, avg costs, ratings, image URLs), **12 hotels**, 4 sample users, a sample group trip with members/comments, expenses, and reviews. These are **only featured examples** — with worldwide search (below) users can find and plan trips to any place on Earth, seeded or not.

## Get the exact itineraries from the live preview

The live preview's itineraries were generated by the preview platform's AI and saved per trip, so a fresh local install won't regenerate them word-for-word. To get those exact trips locally:

```bash
cd server && npm run seed                  # first, if you haven't seeded yet
node scripts/importPreviewTrips.js          # then import the preview trips
```

This imports the **Goa ("Mannaur")** and **Scotland ("Scotland trip")** trips — with their exact preview itineraries (16 activities each, word for word), members and expenses — for the demo user (`demo@travelmate.ai`). It is **safe to re-run**: trips that are already imported (same title + start date) are skipped, and nothing is ever deleted or overwritten.

For NEW trips you generate locally: with an `OPENAI_API_KEY` set in `server/.env`, the generator uses the same style as the preview (4 activities a day in Morning/Lunch/Afternoon/Evening slots, real named places, per-person ₹ costs, one indoor option per day). Without a key, the built-in template fallback generates a simpler plan.

## API Reference
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register |
| POST | `/api/auth/login` | No | Login → JWT |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/destinations` | No | List featured + filters; `?search=` falls back to worldwide |
| GET | `/api/destinations/worldwide?q=` | No | 🌍 Search ANY place in the world (Nominatim + Open-Meteo) |
| POST | `/api/destinations/resolve` | No | Find-or-create a Destination for `{query}` or `{place}` |
| GET | `/api/destinations/cover?q=` | No | 🖼️ Real cover photo for ANY place name (Wikimedia Commons → Wikipedia) |
| GET | `/api/destinations/:id/cover` | No | 🖼️ A destination's cover, lazily backfilled when missing |
| GET | `/api/destinations/:id` | No | Detail |
| GET | `/api/destinations/search/semantic?q=` | No | Semantic search (+ worldwide fallback when < 3 local matches) |
| GET | `/api/destinations/recommendations/me` | Optional | Personalized recommendations |
| GET/POST | `/api/hotels` | No/Yes | List / create hotels |
| GET | `/api/hotels?city=Jaipur&checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&adults=2` | No | Search Booking.com stays through RapidAPI |
| GET | `/api/hotels/destination/:destinationId` | No | Hotels by destination |
| GET | `/api/flights/suggest?q=Delhi` | No | Suggest matching airports and locations for autocomplete |
| GET | `/api/flights/search?from=Delhi&to=London&departDate=YYYY-MM-DD&adults=1` | No | Search Booking.com flights; optional `returnDate` and `cabinClass` |
| GET/POST | `/api/trips` | Yes | My trips / create — POST also accepts `customDestination:"Kyoto"` or `worldwidePlace:{...}` for any place on Earth |
| GET/PUT/DELETE | `/api/trips/:id` | Yes | Trip CRUD |
| POST | `/api/trips/:id/members` | Yes | Add member |
| POST | `/api/trips/:id/comments` | Yes | Comment |
| POST | `/api/trips/:id/vote` | Yes | Vote on activity |
| POST | `/api/itineraries/generate` | Yes | AI-generate itinerary — accepts `destinationId`, `customDestination`, or `worldwidePlace` |
| GET | `/api/itineraries/trip/:tripId` | Yes | Itineraries for a trip |
| GET/POST | `/api/expenses/trip/:tripId` | Yes | Expenses CRUD |
| GET | `/api/expenses/trip/:tripId/split` | Yes | Split summary |
| GET | `/api/expenses/trip/:tripId/settlements` | Yes | Who owes whom |
| GET/POST | `/api/reviews` | No/Yes | Reviews |
| GET | `/api/weather/:destinationId` | No | Forecast + weather-aware tips (seeded or resolved worldwide) |
| GET | `/api/weather/by-coords?lat=&lng=&name=` | No | Coordinate-based forecast for any place on Earth |
| GET | `/api/weather/by-place?q=` | No | Resolve a place name, then its forecast |
| POST | `/api/ai/itinerary` | Yes | AI itinerary |
| POST | `/api/ai/recommend` | Optional | Recommendations |
| POST/GET | `/api/ai/semantic-search` | No | Semantic search |
| GET | `/api/health` | No | Health check |

## Project Structure
```
ai-travelmate-mern/
├── server/
│   ├── server.js, package.json, .env.example
│   ├── config/db.js
│   ├── models/        User, Trip, Itinerary, Destination, Hotel, Expense, Review
│   ├── routes/        auth, trips, itineraries, destinations, hotels, flights, expenses, reviews, weather, ai
│   ├── middleware/    auth (protect/optionalAuth), errorHandler
│   ├── services/
│   │   ├── ai/        itineraryGenerator, recommender, semanticSearch
│   │   ├── placesService.js   🌍 worldwide geocoding (Nominatim + Open-Meteo) + resolve-to-Destination
│   │   ├── placeCoverService.js 🖼️ real cover photo for any place (Wikimedia Commons/Wikipedia)
│   │   ├── weatherService.js, expenseSplitter.js, bookingHotelsService.js, bookingFlightsService.js
│   ├── utils/         generateToken, budget, resolveDestination
│   └── seed/seed.js
├── client/
│   ├── index.html, vite.config.js, tailwind.config.js, package.json
│   └── src/
│       ├── main.jsx, App.jsx, index.css
│       ├── api/client.js, context/AuthContext.jsx
│       ├── components/ Navbar, DestinationCard, HotelCard, ItineraryDay,
│       │               ExpenseSplitter, BudgetChart, WeatherWidget, MapView,
│       │               ServicesSection, ScrollToTop,
│       │               ImageGallery, HeroCarousel (+ utils/gallery.js fallbacks)
│       └── pages/      Home, Explore, Services, About, DestinationDetail,
│                       Planner, MyTrips, TripDetail, TripExpenses, Hotels, Flights,
│                       Reviews, Login, Register
└── README.md
```

## Screenshots (described)
- **Home/Dashboard:** Gradient hero with semantic search, trending destination grid, feature cards
- **Explore:** Semantic search bar ("romantic hill station under 30000"), AI Search / Recommend buttons, scored DestinationCards
- **Destination Detail:** Hero image, tags, Leaflet map + weather widget side-by-side, hotels, reviews
- **Trip Planner:** Form (destination, days, budget, travelers, interests, pace, date) → day-by-day timeline with BudgetChart and map
- **Trip Detail:** Itinerary timeline with vote buttons, map, weather, the *Split & Settle Up* section (balances/settlements) and a "Manage expenses →" link — plus members/comments panels
- **Trip Expenses (`/expenses`):** Header-linked page with a trip selector; the selected trip's expense list with add/delete, total spent and spend-by-category
- **Hotels:** HotelCards with price/night, amenities, AI-recommend filter, and live Booking.com hotel search
- **Flights:** Round-trip or one-way search, live airport autocomplete, traveller/cabin filters, and Booking.com flight results

## Environment Variables
`server/.env`: `PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRE, OPENAI_API_KEY, OPENAI_MODEL, RAPIDAPI_KEY, RAPIDAPI_HOST, CLIENT_URL, NODE_ENV`
`client/.env`: `VITE_API_URL`

For Booking.com hotel and flight search, set `RAPIDAPI_KEY` and `RAPIDAPI_HOST` in `server/.env`. The server also accepts the `X-RapidAPI-Key` and `X-RapidAPI-Host` names. Your RapidAPI account must have access to the `booking-com15` API. Keep credentials server-side and never expose the key to the React client.

## Notes / Caveats
- No `npm install` was run during scaffolding — run it in both folders first.
- Weather is a deterministic **mock** service; swap `weatherService.js` for OpenWeatherMap in production.
- Without `OPENAI_API_KEY`, itinerary generation uses the deterministic fallback — fully functional offline.

## License
MIT — built for Utkarsh, for learning & portfolio use.
