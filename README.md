# ✈️ Wandr — AI Travel Planner

> A full-stack, multi-user AI travel planner that generates personalised day-by-day itineraries, realistic budget estimates, hotel suggestions, and weather-aware packing lists — all powered by Google Gemini.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Setup Instructions](#setup-instructions)
  - [Prerequisites](#prerequisites)
  - [Local Development](#local-development)
  - [Deployed / Production](#deployed--production)
- [High-Level Architecture](#high-level-architecture)
- [Authentication & Authorization](#authentication--authorization)
- [AI Agent Design & Purpose](#ai-agent-design--purpose)
- [Creative / Custom Feature — Weather-Aware Packing Assistant](#creative--custom-feature--weather-aware-packing-assistant)
- [Key Design Decisions & Trade-offs](#key-design-decisions--trade-offs)
- [Known Limitations](#known-limitations)

---

## Project Overview

**Wandr** is a secure, responsive web application that lets users create, customise, and save interactive travel itineraries through a conversational AI workflow. A user provides a destination, trip duration, budget preference, and interests; the application then calls Google Gemini to produce:

- **Structured day-by-day itinerary** — activities grouped by Morning / Afternoon / Evening with per-activity cost estimates.
- **Hotel recommendations** — matched to the selected budget tier with nightly rate estimates.
- **Full budget breakdown** — transport, accommodation, food, activities, and a grand total.
- **Weather-aware packing checklist** — an interactive, categorised list of items the traveller should pack, generated contextually based on the destination climate and planned activities.

Users can also:

- **Regenerate individual days** with custom instructions (e.g., _"Make it more relaxing"_ or _"Add a museum visit"_).
- **Remove individual activities** from any day.
- **Check off packing items** as they pack, with state persisted to the database.
- **Manage multiple trips** from a personal dashboard.

---

## Tech Stack

| Layer          | Technology                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------- |
| **Frontend**   | [Next.js 16](https://nextjs.org/) (App Router), React 19, TypeScript                              |
| **Styling**    | [Tailwind CSS 4](https://tailwindcss.com/)                                                        |
| **Icons**      | [Lucide React](https://lucide.dev/)                                                               |
| **HTTP Client**| [Axios](https://axios-http.com/) with request interceptor for JWT                                  |
| **Backend**    | [Express 5](https://expressjs.com/) on Node.js, TypeScript                                        |
| **Database**   | [MongoDB Atlas](https://www.mongodb.com/atlas) via [Mongoose 9](https://mongoosejs.com/) ODM      |
| **Auth**       | JSON Web Tokens ([jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)) + [bcryptjs](https://github.com/dcodeIO/bcrypt.js) password hashing |
| **AI / LLM**   | [Google Gemini 2.5 Flash](https://ai.google.dev/) via `@google/genai` SDK                         |
| **Dev Tools**  | nodemon, ts-node, ESLint                                                                          |

---

## Setup Instructions

### Prerequisites

- **Node.js** ≥ 18.x (LTS recommended)
- **npm** (bundled with Node)
- A **MongoDB Atlas** cluster (free tier works) — [create one here](https://www.mongodb.com/cloud/atlas/register)
- A **Google AI Studio API key** for Gemini — [get one here](https://aistudio.google.com/app/apikey)

### Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/<your-username>/ai-travel-planner.git
   cd ai-travel-planner
   ```

2. **Set up the backend**

   ```bash
   cd backend
   npm install
   ```

   Create a `.env` file in `backend/` with the following variables:

   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>
   JWT_SECRET=<your-jwt-secret>
   GEMINI_API_KEY=<your-gemini-api-key>
   ```

   Start the dev server:

   ```bash
   npm run dev
   ```

   The API will run at `http://localhost:5000`.

3. **Set up the frontend**

   ```bash
   cd ../frontend
   npm install
   ```

   Optionally create a `.env.local` in `frontend/` to point to a custom API URL:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

   Start the dev server:

   ```bash
   npm run dev
   ```

   The UI will be available at `http://localhost:3000`.

### Deployed / Production

1. **Build the backend**

   ```bash
   cd backend
   npm run build    # compiles TypeScript → dist/
   npm run start    # runs node dist/server.js
   ```

   Deploy to any Node.js host (Render, Railway, Fly.io, AWS EC2, etc.). Ensure the environment variables from `.env` are configured in the host's dashboard.

2. **Build the frontend**

   ```bash
   cd frontend
   npm run build    # produces optimised .next output
   npm run start    # starts the Next.js production server
   ```

   Deploy to Vercel (recommended for Next.js), Netlify, or any platform that supports Node.js. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL (e.g., `https://api.your-domain.com/api`).

3. **Post-deploy checklist**
   - Whitelist your backend server's IP in MongoDB Atlas → Network Access.
   - Ensure CORS on the backend allows requests from the deployed frontend origin.
   - Use HTTPS in production for both frontend and backend.

---

## High-Level Architecture

```
┌────────────────────────────────────────────────────────┐
│                   Next.js Client (UI)                  │
│   (Auth State, Trip Form, Dynamic Itinerary Board)     │
└───────────┬────────────────────────────────▲───────────┘
            │                                │
     REST API Calls                   JSON Responses
 (JWT in Authorization Header)    (User-Isolated Data)
            │                                │
┌───────────▼────────────────────────────────┴───────────┐
│               Express.js REST API Server               │
│   ┌────────────────────────────────────────────────┐   │
│   │               Auth Middleware                  │   │
│   │   (Decodes JWT → attaches req.user.id)         │   │
│   └───────────────────────┬────────────────────────┘   │
│                           │                            │
│           ┌───────────────┴───────────────┐            │
│           ▼                               ▼            │
│   ┌───────────────┐               ┌───────────────┐   │
│   │  Trip Routes  │               │  Auth Routes  │   │
│   │  (Protected)  │               │   (Public)    │   │
│   └───────┬───────┘               └───────┬───────┘   │
└───────────┼───────────────────────────────┼────────────┘
            │                               │
            ├───────────────┐               │
            ▼               ▼               ▼
 ┌───────────────────┐ ┌─────────┐ ┌─────────────────┐
 │ Google Gemini API │ │ MongoDB │ │  MongoDB Users  │
 │  (LLM Generation) │ │  Trips  │ │  (Hashed Pass)  │
 └───────────────────┘ └─────────┘ └─────────────────┘
```

**Data flow summary:**

1. The **Next.js frontend** manages client-side auth state via React Context and stores the JWT + user info in `localStorage`.
2. Every API call passes through an **Axios interceptor** that auto-attaches the `Authorization: Bearer <token>` header.
3. The **Express backend** runs a `protect` middleware on all trip routes that verifies the JWT, decodes the user ID, and attaches it to `req.user`.
4. **Trip creation** sends user preferences to the Gemini API, parses the structured JSON response, sanitises it against known enum values, and persists the result in MongoDB.
5. **Trip queries** filter by `userId` to guarantee strict data isolation between users.

---

## Authentication & Authorization

| Aspect              | Implementation                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Registration**    | `POST /api/auth/register` — validates required fields, checks for duplicate email, hashes password with `bcryptjs` (salt rounds: 10), creates user, returns JWT. |
| **Login**           | `POST /api/auth/login` — looks up user by email, compares password hash, returns JWT on success.                                                        |
| **Token format**    | JWT signed with `HS256` using a server-side secret (`JWT_SECRET`). Payload contains `{ id }` (the MongoDB user `_id`). Tokens expire after **30 days**. |
| **Route protection**| A `protect` middleware intercepts all `/api/trips/*` routes. It extracts the Bearer token, verifies it with `jwt.verify()`, and attaches the decoded payload to `req.user`. Requests without a valid token receive a `401 Unauthorized` response. |
| **Data isolation**  | Every trip query is scoped with `{ userId: req.user.id }`. When fetching or modifying a specific trip, the backend verifies `trip.userId === req.user.id` before proceeding. |
| **Client-side auth**| An `AuthContext` (React Context) stores the current user and exposes `login()` / `logout()` helpers. On login, the user object (including token) is persisted to `localStorage`; on logout, it is cleared and the user is redirected to `/login`. |

**Security notes:**

- Passwords are **never** stored in plain text — only bcrypt hashes.
- JWT secrets and API keys are stored in `.env` and excluded from version control via `.gitignore`.
- The application does **not** implement role-based access control (RBAC) — all authenticated users have equal permissions over their own data.

---

## AI Agent Design & Purpose

The AI agent is powered by **Google Gemini 2.5 Flash** and serves as the core intelligence behind trip planning. It operates in two modes:

### 1. Full Trip Generation (`POST /api/trips`)

When a user submits a trip form, the backend constructs a detailed **structured prompt** that includes:

- Destination, duration, and budget tier
- User interests (e.g., Food, Hiking, Museums)
- An explicit JSON schema that Gemini must follow
- Constraints on enum values (`timeOfDay` must be Morning/Afternoon/Evening; `category` must be Documents/Clothing/Gear/Other)

Gemini returns a single JSON object containing the itinerary, hotel recommendations, budget breakdown, and packing list. The backend then:

- Strips any markdown code fences from the response
- Parses and validates the JSON
- Sanitises enum fields with fallback mappers (`sanitizeTimeOfDay`, `sanitizePackingCategory`) to handle LLM inconsistencies
- Persists the complete trip to MongoDB

A **retry mechanism** (up to 3 attempts with 2-second delays) handles transient API failures.

### 2. Day Regeneration (`POST /api/trips/:id/regenerate-day`)

Users can regenerate any single day's activities by providing optional natural-language instructions. The prompt includes the existing trip context (destination, budget tier) and the user's custom instructions. Only the targeted day's activities are replaced — the rest of the trip remains untouched.

**Why Gemini 2.5 Flash?**

- Fast inference latency suitable for real-time user interactions
- Strong structured-output capabilities (JSON mode)
- Generous free-tier quota for development and low-traffic deployments

---

## Creative / Custom Feature — Weather-Aware Packing Assistant

The **Weather-Aware Packing Assistant** is Wandr's standout creative feature. Rather than providing a generic packing list, the AI generates a contextually intelligent checklist by cross-referencing:

- **Destination climate** — tropical, arctic, temperate, desert, etc.
- **Trip duration** — scaling quantities appropriately
- **Planned activities** — hiking gear for outdoor trips, formal wear for city itineraries, etc.
- **Budget tier** — luxury travellers may need different items than backpackers

### How it works

1. The Gemini prompt explicitly requests a `packingList` array as part of the trip JSON output, with each item containing a name, category, and `isPacked` boolean.
2. Items are categorised into **Documents**, **Clothing**, **Gear**, and **Other** — with server-side sanitisation to normalise any non-standard categories the LLM might produce.
3. The frontend renders the list in an interactive **PackingList component** with:
   - Category-based grouping with distinct icons (Briefcase, Shirt, Umbrella, Glasses)
   - Click-to-toggle checkboxes that visually strike through packed items
   - Optimistic UI updates with background API persistence
4. Packing state is **persisted per trip** — users can close the browser, come back later, and see their progress.

### Why this feature matters

Most travel planning tools ignore packing entirely, leaving it as an afterthought. By integrating it directly into the AI-generated itinerary, Wandr creates a **complete travel preparation experience** — from planning activities to packing the right gear for them.

---

## Key Design Decisions & Trade-offs

| Decision                                        | Rationale                                                                                                                                                                          | Trade-off                                                                                               |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Monorepo with separate `backend/` and `frontend/` directories** | Keeps the codebase co-located for easy development while allowing independent deployment.                                                                                           | No shared type definitions between frontend and backend (types are duplicated).                          |
| **JWT stored in `localStorage`**                | Simple to implement; works across page reloads without additional server infrastructure.                                                                                            | Vulnerable to XSS attacks. A production app should use HTTP-only cookies with CSRF protection.           |
| **Single Gemini call for entire trip**           | Produces a cohesive, internally consistent itinerary in one round-trip.                                                                                                             | Response times can be 5–15 seconds for longer trips; no streaming or partial rendering.                  |
| **Server-side enum sanitisation**               | LLMs can return unexpected string values even when instructed to use specific enums. Fallback sanitisers (`sanitizeTimeOfDay`, `sanitizePackingCategory`) ensure data consistency.   | Adds coupling between prompt instructions and backend validation; must be updated in sync.               |
| **Optimistic UI for packing list toggles**      | Instantly responsive UX — the checkbox toggles before the API call completes.                                                                                                       | If the API call fails, the UI and server state can temporarily diverge.                                  |
| **Express 5 + TypeScript**                      | TypeScript provides type safety and better developer experience; Express 5 offers modern async error handling.                                                                      | Requires a build step (`tsc`) for production; slightly slower dev feedback loop than plain JavaScript.   |
| **Tailwind CSS for styling**                     | Rapid prototyping with utility classes; consistent design system without writing custom CSS.                                                                                         | Larger initial learning curve; HTML can become verbose with many utility classes.                        |
| **No state management library (e.g., Redux)**   | React Context + local state is sufficient for this app's complexity. Avoids unnecessary abstraction layers.                                                                          | May become unwieldy if the app grows significantly in state complexity.                                  |
| **30-day JWT expiry**                            | Reduces friction for returning users — they stay logged in for a month.                                                                                                             | Longer window of exposure if a token is compromised. No refresh token mechanism is implemented.          |

---

## Known Limitations

1. **No real-time weather API integration** — The packing list is based on Gemini's pre-trained knowledge of destination climates rather than live weather forecasts. Integrating an API like OpenWeatherMap would improve accuracy.

2. **No input validation on the frontend for trip duration** — While the HTML input has `min="1"` and `max="14"`, there is no backend validation enforcing the maximum, so a crafted request could create an arbitrarily long trip.

3. **JWT in localStorage** — Susceptible to XSS. A more secure approach would use HTTP-only, Secure, SameSite cookies.

4. **No refresh token flow** — If the 30-day token expires, the user is silently logged out with no graceful re-authentication mechanism.

5. **No rate limiting** — The API has no rate limiting on auth or trip generation endpoints, making it vulnerable to brute-force or abuse attacks in production.

6. **No email verification** — Users can register with any email without verifying ownership.

7. **Single LLM call latency** — Generating a full trip can take 5–15 seconds. There is no streaming, progress indicator beyond a spinner, or partial rendering while the user waits.

8. **No image generation** — The itinerary is text-only. Destination images, maps, or activity photos would significantly enhance the experience.

9. **No collaborative features** — Trips are single-user only; there is no sharing or co-editing capability.

10. **No test suite** — The project currently lacks unit tests, integration tests, and end-to-end tests.

---

## API Endpoints

| Method   | Endpoint                          | Auth     | Description                          |
| -------- | --------------------------------- | -------- | ------------------------------------ |
| `POST`   | `/api/auth/register`              | Public   | Register a new user                  |
| `POST`   | `/api/auth/login`                 | Public   | Login and receive JWT                |
| `GET`    | `/api/trips`                      | Protected| Get all trips for the logged-in user |
| `POST`   | `/api/trips`                      | Protected| Create a new AI-generated trip       |
| `GET`    | `/api/trips/:id`                  | Protected| Get a specific trip by ID            |
| `PUT`    | `/api/trips/:id`                  | Protected| Update a trip (itinerary, packing)   |
| `DELETE` | `/api/trips/:id`                  | Protected| Delete a trip                        |
| `POST`   | `/api/trips/:id/regenerate-day`   | Protected| Regenerate a specific day's activities|

---

## Project Structure

```
ai-travel-planner/
├── backend/
│   ├── config/
│   │   └── db.ts                 # MongoDB connection setup
│   ├── controllers/
│   │   ├── authController.ts     # Register & login logic
│   │   └── tripController.ts     # CRUD + AI generation logic
│   ├── middleware/
│   │   └── auth.ts               # JWT verification middleware
│   ├── models/
│   │   ├── User.ts               # Mongoose User schema
│   │   └── Trip.ts               # Mongoose Trip schema (itinerary, hotels, budget, packing)
│   ├── routes/
│   │   ├── authRoutes.ts         # /api/auth/* routes
│   │   └── tripRoutes.ts         # /api/trips/* routes
│   ├── server.ts                 # Express app entry point
│   ├── .env                      # Environment variables (not committed)
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/        # Login page
│   │   │   │   └── register/     # Registration page
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx      # Main dashboard — trip list, create, view
│   │   │   ├── layout.tsx        # Root layout with AuthProvider
│   │   │   ├── page.tsx          # Landing / marketing page
│   │   │   └── globals.css       # Global styles
│   │   ├── components/
│   │   │   ├── CreateTripForm.tsx # Trip creation form
│   │   │   ├── ItineraryBoard.tsx # Full trip view with day regeneration
│   │   │   └── PackingList.tsx    # Interactive packing checklist
│   │   ├── context/
│   │   │   └── AuthContext.tsx    # React Context for auth state
│   │   ├── types/
│   │   │   └── index.ts          # Shared TypeScript interfaces
│   │   └── utils/
│   │       └── api.ts            # Axios instance with JWT interceptor
│   ├── public/                   # Static assets (logo, favicon)
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## License

This project was built as a learning / portfolio project. Feel free to fork and extend it.
