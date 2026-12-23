# YieldShare 🌾

YieldShare is a full-stack MERN equipment-sharing marketplace for farming communities. It enables farmers to list agricultural equipment they own, discover equipment offered by others, and exchange agricultural produce for temporary equipment access.

The platform manages exchange requests, booking availability and reservation conflicts without requiring monetary transactions.

## Try this release

Extract the archive and open **Try YieldShare/index.html**. The demo runs locally with five fictional profiles and eight illustrated listings. Use the initials menu to switch roles. It is a single-browser simulation and cannot make real reservations. Run `npm ci` and `npm run demo` inside client to rebuild the demo. Use `npm run build` for the separate API-backed frontend.

![New marketplace](docs/screenshots/marketplace.png)

### Changes in this version

- Public marketplace with combined keyword, category, location and availability filtering, plus alphabetical sorting.
- Device-local saved listings scoped by account or guest. Compare up to three machines side by side.
- Weekly availability selector and date handoff to the offer form. The API checks reservations again on submission.
- Live listing preview and owner management. Keep equipment descriptions and image URLs public-safe.
- Download confirmed dates as all-day ICS calendar events. Remove imported events manually if you cancel later.
- Withdraw a pending offer or cancel a future confirmed booking. A cancellation releases the reservation and stays in the exchange history.

The hero and sample equipment illustrations are AI-generated. The demo uses local storage for sample data. Real account authorization remains on the Express server. Rebuild and deploy both production components together for the new filters and cancellation behavior.

## Original deployment references

These links point to the earlier version. This ZIP has not been published.

- **Live Application:** https://yield-share.vercel.app
- **GitHub Repository:** https://github.com/codepool1437/YieldShare

| Component | Hosting Platform |
|-----------|-----------------|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

> The backend is hosted on Render's free tier. The initial API request may experience a cold-start delay after periods of inactivity.

## Problem Statement

Agricultural equipment can be expensive to purchase and maintain, particularly for small-scale farmers. At the same time, equipment owned by other farmers may remain unused for extended periods.

YieldShare addresses this problem by providing a platform where farmers can discover available equipment and offer agricultural produce in exchange for equipment access.

The application focuses on resource sharing, request management and reservation consistency.

## Core Features

### Authentication and Authorization

- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Protected routes and session restoration
- Ownership-based authorization
- Logout and expired-session handling

### Equipment Management

- Create, view and update equipment listings
- Soft-deactivate equipment
- Manage personal equipment listings
- Equipment categorization
- Optional equipment images

### Marketplace

- Browse available agricultural equipment
- Search by equipment name, description and location
- Category-based filtering
- Server-side pagination
- Equipment details and booking availability

### Exchange Management

- Request equipment for a specific calendar date
- Offer agricultural produce, quantity and unit
- Manage sent and received exchange requests
- Accept or reject pending offers
- Track exchange request status
- Preserve historical exchange information

### Booking Management

- Prevent self-booking
- Prevent booking unavailable equipment
- Prevent multiple accepted bookings for the same equipment and date
- Handle concurrent booking acceptance requests
- Preserve accepted bookings when equipment is deactivated

### Dashboard

- Active equipment listings
- Pending sent requests
- Pending received requests
- Upcoming accepted bookings
- Live statistics retrieved from the backend

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, CSS, Lucide React |
| Routing | React Router DOM 7 |
| HTTP Client | Axios |
| Backend | Node.js, Express.js 4 |
| Database | MongoDB Atlas |
| ODM | Mongoose 9 |
| Validation | Zod 4 |
| Authentication | JWT, bcryptjs |
| Testing | Vitest, Supertest, Node.js native Fetch API |
| Version Control | Git, GitHub |
| AI Development | Code0, ChatGPT |
| Deployment | Vercel, Render |

## Application Architecture

YieldShare follows a layered architecture that separates presentation, HTTP request handling, business logic and database operations.

```mermaid
flowchart TD
    A[React Frontend] --> B[API Service Layer]
    B --> C[Express Routes]
    C --> D[Authentication and Validation Middleware]
    D --> E[Controllers]
    E --> F[Business Service Layer]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
    D --> I[Centralized Error Handler]
    E --> I
```

### Project Structure

```text
YieldShare/
├── client/
│   ├── src/
│   │   ├── components/     Reusable UI components
│   │   ├── contexts/       Authentication state
│   │   ├── hooks/          Reusable React hooks
│   │   ├── pages/          Application pages
│   │   ├── services/       Typed API services
│   │   ├── types/          TypeScript interfaces
│   │   └── utils/          Validation and helper functions
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/         Database configuration
│   │   ├── controllers/    HTTP request handling
│   │   ├── middlewares/    Authentication and validation
│   │   ├── models/         Mongoose schemas and indexes
│   │   ├── routes/         REST API endpoints
│   │   ├── services/       Business logic
│   │   ├── validators/     Zod request schemas
│   │   └── utils/          Error and date utilities
│   ├── scripts/            Live API smoke tests
│   ├── tests/              Automated test suites
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   ├── API.md
│   ├── AI_DEVELOPMENT.md
│   ├── DEMO.md
│   └── INTEGRATION.md
│
├── .gitignore
└── README.md
```

## Database Design

The application uses three primary MongoDB collections:

| Collection | Purpose |
|------------|---------|
| Users | Stores user profiles and authentication information |
| Equipment | Stores equipment listings and ownership information |
| ExchangeRequests | Stores produce offers, requested dates and booking decisions |

```mermaid
erDiagram
    USER ||--o{ EQUIPMENT : owns
    USER ||--o{ EXCHANGE_REQUEST : submits
    USER ||--o{ EXCHANGE_REQUEST : receives
    EQUIPMENT ||--o{ EXCHANGE_REQUEST : referenced_by
```

Exchange request documents retain equipment and user-name snapshots to preserve historical information even when equipment details are updated or listings are deactivated.

## Booking Consistency and Concurrency

One of the key technical challenges in YieldShare is preventing multiple users from reserving the same equipment for the same date.

The application addresses this through:

- MongoDB transactions
- A compound partial unique index
- Conditional status updates
- Equipment document writes for transaction coordination
- Conflict responses using HTTP status code 409

Multiple pending requests can exist for the same equipment and date. However, only one request can be accepted.

The database enforces this restriction through a unique index on `equipmentId` and `requestedDate` for requests with an accepted status.

Transactions also coordinate booking operations with equipment deactivation, reducing the risk of race conditions.

Booking dates represent full calendar days in the Asia/Kolkata timezone and are stored using the `YYYY-MM-DD` format.

Rejected and cancelled requests are final. Either participant can cancel an accepted booking before its scheduled day in India. Deactivating equipment removes it from the public marketplace without deleting historical exchange records.

## Application Screenshots

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Equipment availability

![Equipment details](docs/screenshots/details.png)

### My Equipment Listings

![My Listings](docs/screenshots/my-listings.png)

### Add Equipment

![Add Equipment](docs/screenshots/add-equipment.png)

### Exchange Management

![Exchanges](docs/screenshots/exchanges.png)

## Local Installation and Setup

### Prerequisites

- Node.js 22 LTS (22.12 or later)
- npm
- Git
- MongoDB Atlas or a local MongoDB replica set

A standalone MongoDB instance is insufficient because booking operations require transaction support.

### 1. Clone the Repository

```bash
git clone https://github.com/codepool1437/YieldShare.git
cd YieldShare
```

### 2. Configure the Backend

```bash
cd server
npm ci
```

Create a `.env` file using `.env.example` as a template.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Configure the following environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Replace the placeholder values with your MongoDB connection URI and generated secret.

Never commit environment variables or database credentials.

### 3. Start the Backend

```bash
npm run dev
```

The server connects to MongoDB and initializes database indexes before accepting requests.

Health check:

```text
http://localhost:5000/api/health
```

### 4. Configure the Frontend

Open a separate terminal from the project root:

```bash
cd client
npm ci
```

Create a `.env` file using `.env.example` as a template.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | API health check |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve the current user |
| GET | `/api/equipment` | Browse equipment |
| GET | `/api/equipment/mine` | Retrieve owned equipment |
| GET | `/api/equipment/:id` | Retrieve equipment details |
| POST | `/api/equipment` | Create equipment |
| PATCH | `/api/equipment/:id` | Update equipment |
| DELETE | `/api/equipment/:id` | Deactivate equipment |
| GET | `/api/exchanges` | Retrieve exchange requests |
| POST | `/api/exchanges` | Create an exchange request |
| PATCH | `/api/exchanges/:id/status` | Accept, reject or cancel a request |
| GET | `/api/exchanges/availability/:equipmentId` | Retrieve booked dates |
| GET | `/api/exchanges/summary` | Retrieve dashboard statistics |

See the [complete API reference](docs/API.md) for additional information about request payloads, authorization and response formats.

## Testing and Quality Assurance

YieldShare uses automated tests and live API smoke tests to verify application functionality.

### Automated Backend Tests

Run from the `server` directory:

```bash
npm test
```

| Test Suite | Tests Passed |
|------------|-------------:|
| Authentication routes | 10 |
| Authentication schemas | 3 |
| Equipment routes | 9 |
| Equipment schemas | 8 |
| Equipment services | 6 |
| Exchange routes | 7 |
| Exchange business logic | 15 |
| Health endpoint | 2 |
| **Total** | **60/60** |

The automated suite uses Vitest and Supertest, with mocked dependencies where appropriate.

### Live API Smoke Tests

With the backend running locally on port 5000 and connected to a development database, execute:

```bash
node scripts/auth-smoke.mjs
node scripts/equipment-smoke.mjs
node scripts/exchange-smoke.mjs
```

Reported successful smoke-test runs during development:

| Module | Checks Passed |
|--------|--------------:|
| Authentication | 13/13 |
| Equipment management | 12/12 |
| Exchange and booking | 20/20 |
| **Total** | **45/45** |

The live exchange smoke test verifies that concurrent acceptance requests for competing offers result in exactly one successful reservation.

Other checks include:

- Authentication requirements
- Resource ownership
- Invalid request handling
- Self-booking prevention
- Booking availability
- Duplicate reservation prevention
- Terminal status enforcement
- Equipment deactivation
- Dashboard statistics

The smoke scripts create synthetic records. Run them against a disposable development database rather than a production database containing real user information.

### Frontend Production Build

From the `client` directory:

```bash
npm run build
```

This performs TypeScript compilation and generates an optimized Vite production build.

### Dependency Security

Production dependencies were audited during deployment using:

```bash
npm audit --omit=dev
```

Reported vulnerabilities were addressed through targeted dependency upgrades, including Mongoose, Zod and React Router.

Following the backend upgrades, the production dependency audit reported zero vulnerabilities and all 56 automated backend tests passed.

Dependency audits and regression tests should be repeated regularly as security advisories evolve.

## AI-Assisted Development

Code0 was used as an AI development assistant throughout the initial development of YieldShare. ChatGPT was also used during subsequent code review, implementation, integration and deployment assistance.

### Code0 Development Activities

| Activity | How Code0 Helped | Verification |
|----------|-----------------|--------------|
| Project scaffolding | Generated the initial MERN project structure and package configuration | Reviewed the folder structure, installed dependencies and verified the development environment |
| Authentication API | Assisted with registration, login, request validation and centralized error handling | Checked API responses and reviewed automated test results |
| Authentication debugging | Identified missing imports and malformed JWT handling issues | Ran authentication smoke tests and verified protected routes |
| Frontend authentication | Generated initial React authentication components and API integration | Reviewed and refined the frontend and verified the production build |
| Equipment management | Assisted with equipment feature implementation | Reviewed authorization, validation, CRUD operations and equipment smoke tests |

ChatGPT additionally assisted with exchange request implementation, transaction-based booking consistency, frontend refinements, testing, documentation and deployment troubleshooting.

AI-generated changes were reviewed through feature branches, automated tests, live application checks and pull requests.

Detailed activity descriptions and verification notes are available in [AI Development Experience](docs/AI_DEVELOPMENT.md).

## Development Workflow

The project uses a feature-branch-based Git workflow.

The development and integration process includes:

1. Creating a dedicated feature branch.
2. Implementing or integrating feature changes.
3. Reviewing modified files.
4. Running automated and manual tests.
5. Creating meaningful commits.
6. Opening pull requests.
7. Merging verified changes into the main branch.

Separate branches were used for project setup, authentication, marketplace backend, frontend integration, documentation, dependency security updates and deployment configuration.

The GitHub repository preserves the actual development and integration history.

## Deployment

YieldShare is deployed using:

- **Vercel:** React and TypeScript frontend
- **Render:** Node.js and Express.js backend
- **MongoDB Atlas:** Cloud database

Production deployment includes:

- Environment-based application configuration
- CORS configuration for the deployed frontend
- MongoDB network access restrictions
- HTTPS communication
- SPA rewrite configuration for React Router
- GitHub-based deployments

Both frontend and backend deployments are connected to the GitHub repository.

## Known Limitations

YieldShare is a functional MVP intended for demonstration and further development.

Current limitations include:

- Reservations are limited to single calendar days.
- No same-day cancellation or automatic rescheduling.
- No integrated chat or notification system.
- No payment or delivery logistics.
- No account recovery or refresh tokens.
- No production-grade rate limiting.
- Location is manually entered rather than geographically verified.
- Equipment and produce quality are not independently verified.
- Equipment images use external URLs rather than an integrated file upload service.
- JWTs are stored in browser sessionStorage for this MVP.
- Marketplace search uses escaped substring matching rather than full-text indexing.
- Render's free hosting tier may introduce cold-start delays.
- Automated tests using mocks do not replace live database and browser regression testing.

## Future Enhancements

- Multi-day equipment reservations
- Rescheduling
- Farmer profiles and reputation systems
- Equipment and user reviews
- Distance-based equipment discovery
- Real-time messaging and notifications
- Image uploads using cloud storage
- Exchange completion and handover tracking
- Administrative monitoring
- Refresh-token or secure cookie-based authentication
- Production-grade rate limiting
- CI/CD pipelines for automated testing

## Documentation

Additional project documentation:

- [API Reference](docs/API.md)
- [AI Development Experience](docs/AI_DEVELOPMENT.md)
- [Application Demonstration](docs/DEMO.md)
- [Integration Guide](docs/INTEGRATION.md)

## Author

**Jaydip Chavan**

GitHub: [codepool1437](https://github.com/codepool1437)

---

Developed as a practical software development assessment
for the Software Developer Intern position at Frigga Cloud Labs.