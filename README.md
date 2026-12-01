# Production Order Dashboard

A simplified production-order module for an AI-driven ERP/MES platform. Manufacturing managers can view, create, and update production orders.

> **Status:** Backend API implemented. Frontend, tests and optional features are marked `TODO` below. Update this file as each part is completed.

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Vue 3 + TypeScript + Vite | Vue 3 is preferred by the brief; TypeScript gives typed API contracts |
| State | Pinia | Official Vue 3 store, first-class TypeScript support |
| Backend | Node.js + Express + TypeScript | Lightweight, matches the brief's recommendation |
| Database | MongoDB + Mongoose | Flexible order documents, built-in schema validation and indexes, straightforward horizontal scaling later |
| Validation | Zod | Runtime validation of request bodies and query strings, one source of truth for input rules |
| Testing | Vitest + Supertest + mongodb-memory-server | One test runner across frontend and backend; tests run against a throwaway in-memory MongoDB, so no real database is needed |

## Architecture Overview

```
┌────────────────┐   HTTP/JSON   ┌──────────────────────────────────────┐   ┌──────────┐
│  Vue 3 SPA     │ ────────────▶ │  Express API                         │──▶│ MongoDB  │
│  Pinia store   │ ◀──────────── │  routes → services → Mongoose model  │   │ orders   │
└────────────────┘               │  Zod validation · error middleware   │   └──────────┘
                                 └──────────────────────────────────────┘
```

Backend layout:

```
backend/src/
├── app.ts                  # Express app (no listen, so tests can import it)
├── server.ts               # connects to MongoDB, then listens
├── db.ts                   # connection helpers
├── models/Order.ts         # Mongoose schema + indexes
├── schemas/order.ts        # Zod schemas (create, status update, list query)
├── services/orderService.ts# business logic and queries
├── routes/orders.ts        # HTTP layer only
└── middleware/errorHandler.ts  # consistent JSON errors
```

Routes stay thin and delegate to services, and services own all database access. That separation is what makes the order logic easy to extract into its own service later (see Scalability).

## Setup

### Prerequisites

- Node.js 22+
- A MongoDB instance (any one of these):
  - Docker: `docker run -d -p 27017:27017 --name orders-mongo mongo:7`
  - MongoDB Atlas free tier
  - Local MongoDB Community Server

### Backend

```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run dev                 # http://localhost:3000
```

`backend/.env.example`:

```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/production-orders
```

If your MongoDB requires authentication, add credentials and `?authSource=<db>` to the URI, and URL-encode special characters in the password. Use `127.0.0.1` rather than `localhost`, since Node 17+ can resolve `localhost` to IPv6 while MongoDB listens on IPv4 only.

Health check: `GET http://localhost:3000/api/health`

### Frontend (TODO: confirm once built)

```bash
cd frontend
npm install                 # if npm crashes with "Cannot read properties of null (reading 'edgesOut')", use: npm install --legacy-peer-deps
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm run dev                 # http://localhost:5173
```

### Tests

```bash
cd backend && npm test      # first run downloads a MongoDB binary for the in-memory server
cd frontend && npm run test:unit   # TODO
```

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders?page=1&limit=20&status=Pending` | Paginated list, sorted by due date. Returns `{ items, total, page, limit }` |
| POST | `/api/orders` | Create an order. Body: `{ productName, quantity, dueDate }` |
| PATCH | `/api/orders/:id` | Update status. Body: `{ status }` where status is `Pending`, `In Progress` or `Completed` |

Error responses are JSON:

| Status | When |
|---|---|
| 400 | Validation failed (non-positive quantity, invalid date, bad status, malformed id) |
| 404 | Order id is well-formed but does not exist |
| 500 | Unexpected error (details logged server-side only) |

## Testing Strategy

- **Backend (Vitest + Supertest):** integration-style unit tests that call the Express app directly against an in-memory MongoDB. They cover creating an order (default `Pending` status), rejecting a non-positive quantity, rejecting an invalid due date, updating status, and 404 for an unknown id. Each test starts from an empty collection.
- **Why in-memory MongoDB rather than mocks:** it exercises the real Mongoose schema, validation and queries, so the tests catch the mistakes mocks would hide, while staying fast and needing no external setup.
- **Frontend (TODO):** Vue Test Utils test that the order table renders rows from store data.
- **Not covered (prototype scope):** end-to-end browser tests and load tests.

## Scalability and Architecture

Designed in from the start:

- **Compound index** on `{ status, dueDate }` supports the dashboard's main query (filter by status, sort by due date).
- **Server-side pagination** with `page` and `limit` (capped at 100), so response size does not grow with the collection.
- **Lean reads** (`.lean()`) avoid hydrating full Mongoose documents on list queries.
- **Stateless API**, so multiple instances can run behind a load balancer.

Next steps for thousands of orders and beyond:

- **Cursor-based pagination** on `_id` or `(dueDate, _id)` instead of `skip`, which slows down at large offsets.
- **Caching** of hot list queries (Redis) with invalidation on create and update.
- **Replica set** for read scaling and failover; **sharding** (for example by factory or tenant id) for write scaling.
- **Rate limiting and request logging** at the gateway.

### Extending to microservices

The order logic already sits behind a service layer, so extraction is mostly mechanical:

1. Move `routes/`, `services/`, `models/` and `schemas/` into an independent **Order Service** that owns its own database (no shared collections).
2. Put an **API gateway** in front for routing, authentication and rate limiting.
3. Publish domain events (`order.created`, `order.status_changed`) to a message broker (Kafka or RabbitMQ) so other services (inventory, scheduling, notifications, AI prioritisation) react without tight coupling.
4. Add health and readiness endpoints, containerise each service, and deploy behind an orchestrator for independent scaling.

## Assumptions

- **Order ID** is MongoDB's `_id` (ObjectId). A human-friendly order number could be added later.
- **Status values** are limited to `Pending`, `In Progress` and `Completed`. The brief's "toggle" is implemented as a status update through `PATCH`; the API accepts any of the three values.
- **Quantity** is a positive integer.
- **Due date** may be in the past (no restriction), so overdue orders can still be recorded.
- **Single user role.** No authentication in the base version (see Optional Features).
- **No deletion** of orders, since it is not in the brief.

## How This Supports SuDu AI's Goal of Automating 80% of Routine Operations

*(For non-technical stakeholders.)* Today, tracking what needs to be built, by when, and what stage each job is in often lives in spreadsheets, phone calls and memory, which means managers spend hours each week chasing updates instead of making decisions. The Production Order Dashboard puts every order, its status and its deadline in one shared place that updates the moment something changes, removing the manual follow-up and double entry that make up much of that routine work. Because every order is captured as clean, structured data, it is also the foundation the AI features depend on: once the system knows quantities and due dates, it can automatically rank which jobs need attention first, flag orders at risk of running late, and eventually schedule work with minimal human input. In short, this module replaces repetitive coordination with accurate, real-time information, which is the first step toward automating the large share of routine operations that does not need human judgement.

## Optional Features

| Feature | Status |
|---|---|
| JWT authentication | TODO |
| Mock priority score (quantity and days until due) | TODO |
| Deployment (Vercel + Render + MongoDB Atlas) | TODO. Live URL: _not deployed_ |

## Known Limitations

- `skip`/`limit` pagination is adequate for the prototype but not for very large collections.
- No authentication or authorisation yet.
- CORS is restricted to `http://localhost:5173`; configure it for deployed environments.

---

## AI Usage Log

AI tool used: **Claude (Anthropic)**, via the claude.ai chat interface. I used it as a pair-programming and troubleshooting assistant. This log includes the significant interactions only; minor follow-ups (for example "what's next" and one-line confirmations) are omitted. Where a response was long, the relevant output is excerpted rather than reproduced in full.

### 1. Language choice: TypeScript vs JavaScript

**Prompt (exact):**
> for this project do i use typescript or javascript?

**Relevant output:** Recommended TypeScript for a senior-level submission: the task is contract-heavy (an `Order` entity, three endpoints, validation), Vue 3 and Pinia are TypeScript-first, and typed contracts support the "extract an order service later" scalability story. Cautioned that the 4-6 hour budget means keeping types pragmatic (`strict: true`, no over-engineered generics), and suggested Zod for runtime validation with inferred types.

**How I used it:** Adopted TypeScript for both frontend and backend and Zod for validation. Kept types simple to protect the time budget.

### 2. Frontend install failure (`edgesOut`)

**Prompt (exact):** Pasted the failing `npm install` output (`npm error Cannot read properties of null (reading 'edgesOut')`), then the full npm debug log.

**Relevant output:** Identified from the log that the crash occurs in npm 11.4.2's dependency resolver (Arborist) right after resolving Vitest's peer dependencies, not in the project files. Suggested, in order: `npm install --legacy-peer-deps`, upgrading Node to a current 22 LTS, or using pnpm. Noted that `npm install -g npm@latest` fails on Node 22.16.0 because npm 12 requires a newer Node.

**How I used it:** Followed its guidance and documented the `--legacy-peer-deps` workaround in the Setup section so reviewers on older toolchains don't hit the same error.

### 3. Backend setup and database choice

**Prompts (exact):**
> for the backend how do i setup

> mongodb

**Relevant output:** First response proposed Express + TypeScript with a routes → services → data layering, an `app.ts`/`server.ts` split so Supertest can import the app without opening a port, and a Zod validation layer. After I chose MongoDB, it swapped SQLite for Mongoose, supplied the model with a compound `{ status, dueDate }` index, a `connectDb` helper, a test setup using `mongodb-memory-server`, and notes on invalid ObjectId handling and pagination.

**How I used it:** Used the structure and layering largely as proposed. The `app.ts`/`server.ts` split and the compound index are reflected in the Architecture and Scalability sections. I made the database decision myself (MongoDB) and the assistant adapted to it.

### 4. MongoDB authentication errors

**Prompts (exact):**
> do i need something like this because the app_user@localhost and playhub can connect but whenever i try to add new table it cannot connect to localhost

> MongoServerError[Unauthorized]: Command createUser requires authentication

> You'd have to restart `mongod` with auth temporarily disabled, create the admin user, then re-enable auth. It works, but it's fiddly and easy to get wrong on a Windows service install, so I'd only do it if you specifically want to keep using that instance. hwo to do this

**Relevant output:** Explained that MongoDB has no tables (collections are created on first write), that an existing user scoped to another database lacks rights on a new one, and that `authSource` must be the database where the user was created. Recommended a dedicated least-privilege user (`readWrite` on this project's database only) and, as alternatives, a separate Docker instance or temporarily disabling `authorization` in `mongod.cfg` to create an admin user, then re-enabling it.

**How I used it:** Created a dedicated project user with `readWrite` on the orders database only, kept the other project's user untouched, and kept credentials in a git-ignored `.env`, with a credential-free `.env.example` for reviewers.

### 5. Generating the backend files

**Prompts (exact):**
> already connected

> PS ...\backend> npm run dev — npm error Missing script: "dev"

**Relevant output:** Supplied the Zod schemas, error-handling middleware (`HttpError`, `ZodError` to 400), service layer (`listOrders`, `createOrder`, `updateOrderStatus` with ObjectId validation and 404 handling), router, and updated `app.ts`. Later supplied a single PowerShell script that creates the full `src/` tree after I found the files had never been created.

**How I used it:** Used the generated code as the starting point for the API. Debugging steps were mine, guided by its diagnoses: a missing `scripts` block, a `package.json` missing most dependencies, a missing `src/` folder, a malformed `MONGODB_URI` in `.env`, and a router file lacking the `ordersRouter` export. I verified each endpoint manually afterwards.

### 6. Repository hygiene

**Prompt (exact):**
> write the gitignore

**Relevant output:** A root `.gitignore` covering `node_modules`, build output, `.env` files (while keeping `.env.example` tracked), logs, local databases and test artifacts, with advice to untrack and rotate any credential that was committed.

**How I used it:** Used it as provided and confirmed with `git status` that no secrets or `node_modules` were tracked.

### Reflection

AI sped up boilerplate and troubleshooting considerably. Its suggestions needed verification: several issues came from files that were described in chat but never actually created in my project, which I only found by running the code. I made the architectural decisions (TypeScript, MongoDB, layering, least-privilege database access) and checked behaviour with manual requests and tests rather than trusting generated code as-is.