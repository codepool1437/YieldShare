# YieldShare

YieldShare is a MERN equipment-sharing marketplace for farming communities. Farmers can list equipment they own, search equipment offered by others, and offer agricultural produce in exchange for a day of equipment access. Owners decide whether to accept an offer. The application records the booking, not payment or physical delivery.

## Core features

- Registration, login, JWT-authenticated requests, session restoration and logout.
- Equipment listings: create, view, edit and soft-deactivate your own listings.
- Marketplace search, category filters, pagination, equipment details and availability.
- Exchange offers: requested calendar day, produce type, quantity, unit and optional message.
- Separate sent and received requests; equipment owners accept or reject pending offers.
- One accepted booking per equipment per day, enforced by MongoDB.
- Dashboard with live counts for active listings, pending offers and upcoming bookings.
- Responsive React UI, loading/error/empty states, accessible form labels and server-side validation.

## Technologies

React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios and Lucide; Node.js, Express 4, MongoDB, Mongoose, Zod, bcryptjs and JWT; Vitest and Supertest.

## Architecture

```text
client/src/
  components/       Reusable forms, cards and layouts
  contexts/         Authentication state
  hooks/            Auth and cancellable data fetching
  pages/            User workflows
  services/         Typed API calls and Axios configuration
  types/            Data contracts
  utils/            Session, validation and date helpers
server/src/
  config/           Database connection
  controllers/      HTTP request/response handling
  middlewares/      JWT, validation, centralized errors
  models/           Mongoose schemas and indexes
  routes/           API endpoints
  services/         Authorization and business rules
  validators/       Zod request schemas
  utils/            Application error and booking-date helpers
server/tests/       Automated tests (mocked persistence)
server/scripts/     Live localhost smoke tests
docs/               API, demo, integration and AI development notes
```

Request flow: React page → API service → Express route → middleware → controller → business service → Mongoose → MongoDB. Controllers forward errors to the centralized error middleware. Models include User, Equipment and ExchangeRequest. Exchange records retain listing and user-name snapshots to preserve historical details.

### Booking consistency

A requested date is a string in YYYY-MM-DD format, representing a full day in Asia/Kolkata, rather than a UTC timestamp. Multiple pending offers may coexist. Accepting one creates a reservation and leaves competing requests pending for explicit rejection. The database uses a partial unique index on equipmentId + requestedDate for accepted requests. Creation and acceptance use transactions and an internal equipment write to coordinate competing requests and equipment archival. A conflict returns HTTP 409. Accepted/rejected states are terminal; deactivation hides the equipment but preserves history.

## Application Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Equipment Marketplace
![Marketplace](docs/screenshots/marketplace.png)

### My Equipment Listings
![My Listings](docs/screenshots/my-listings.png)

### Add Equipment
![Add Equipment](docs/screenshots/add-equipment.png)

### Exchange Management
![Exchanges](docs/screenshots/exchanges.png)

## Local setup

Prerequisites: Node.js 22 LTS (22.12+), npm, and **MongoDB Atlas or a MongoDB replica set**. A standalone local MongoDB is not sufficient for the exchange transactions. For Atlas, make a cluster, database user and allow your current IP; copy the Node.js connection URI and specify a database name such as yieldshare. Use a separate disposable database for tests. Never commit credentials.

1. From the project root:

   ```powershell
   cd server
   npm ci
   Copy-Item .env.example .env
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Set MONGODB_URI in server/.env to your Atlas database URI (URL-encode credentials as needed). Replace JWT_SECRET with the generated value. Keep PORT=5000 and CLIENT_URL=http://localhost:5173 for default local setup.

2. Start backend from server:

   ```powershell
   npm run dev
   ```

   The server connects and initializes indexes before listening. Open http://localhost:5000/api/health to check connectivity.

3. In a second terminal from the project root:

   ```powershell
   cd client
   npm ci
   Copy-Item .env.example .env
   npm run dev
   ```

   VITE_API_URL defaults to http://localhost:5000/api. Open http://localhost:5173. On macOS/Linux use cp in place of Copy-Item.

## Testing and demonstration

From server:

```sh
npm test
```

From client:

```sh
npm run build
```

The automated backend suite covers schema validation, health, auth, equipment ownership, service branches, JWT and exchange routes. The production frontend build compiles TypeScript and bundles assets. These tests do not connect to MongoDB. With the backend running on localhost:5000 and a disposable database, run the following from server:

```sh
node scripts/auth-smoke.mjs
node scripts/equipment-smoke.mjs
node scripts/exchange-smoke.mjs
```

The scripts create synthetic records and leave them in the database. Exchange smoke verifies competing acceptances against the real database. See [demo walkthrough](docs/DEMO.md) for a two-account demonstration and screenshot checklist, and [API reference](docs/API.md) for endpoints and error formats. No live deployment or screenshots are included in this source package; capture these after local verification before submission.

## AI-assisted development

Code0 was used during the initial scaffold, authentication implementation and testing, as well as frontend and equipment work. See [documented AI activities](docs/AI_DEVELOPMENT.md) for the reported steps and verification status. ChatGPT assisted with final integration and exchange workflows. The developer must independently run and understand the final application before submitting.

## Known limitations and future scope

- Single-day reservations, no cancellation/rescheduling, handover confirmation, chat, payments or delivery logistics.
- No notification delivery, admin dashboard, account recovery, refresh tokens, or production rate limiting.
- JWTs expire after one hour and are stored in browser localStorage for this MVP; a production system should consider secure cookie-based sessions, CSRF controls and stronger hardening.
- Location is a manually entered string; no map, proximity search or verification of equipment/produce quality.
- Equipment images use optional externally hosted HTTP(S) URLs with category fallbacks. No file upload service.
- Mocked tests do not prove database transaction behavior; the live smoke test is provided for that. Browser interaction and final Atlas smoke must be verified locally.
- Marketplace search is simple escaped substring matching, not a full-text search engine.

## License

No third-party image assets are bundled. Choose an appropriate license before making the repository public.
