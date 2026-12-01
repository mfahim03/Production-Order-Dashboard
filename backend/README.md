# Backend: Production Orders API

Express + TypeScript REST API backed by MongoDB. See the [project overview](../README.md) and the [frontend guide](../frontend/README.md).

## Setup

Requirements: Node.js 22.18+ and a running MongoDB instance. For a local MongoDB container:

```bash
docker run -d -p 27017:27017 --name orders-mongo mongo:7
```

Then from the repository root:

```bash
cd backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm run dev                 # http://localhost:3000
```

`.env.example` configures `PORT=3000` and `MONGODB_URI=mongodb://127.0.0.1:27017/production-orders`. For an authenticated database, set the URI and its `authSource` to match your MongoDB user. Use `127.0.0.1` rather than `localhost` when a local MongoDB instance listens on IPv4. Keep credentials in `.env`; do not commit that file.

The health endpoint is `GET /api/health` and returns `{ "status": "ok" }`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the API with automatic reload. |
| `npm run build` | Compiles TypeScript into `dist/`. |
| `npm start` | Runs the compiled server. |
| `npm test` | Runs the Vitest suite. The first run may download a MongoDB binary for the in-memory database. |
| `npm run seed` | Inserts sample orders into the configured database. |

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders?page=1&limit=20&status=Pending` | Lists orders sorted by due date. Returns `{ items, total, page, limit }`; `status` is optional and `limit` is capped at 100. |
| POST | `/api/orders` | Creates an order from `{ productName, quantity, dueDate }`. Returns the created order with HTTP 201. |
| PATCH | `/api/orders/:id` | Updates status using `{ status }`. Valid statuses are `Pending`, `In Progress`, and `Completed`. |

Validation requires a non-empty product name (up to 200 characters), a positive integer quantity, a valid due date, and a valid status. Errors are JSON: HTTP 400 for validation errors or malformed IDs, 404 for a well-formed ID that does not exist, and 500 for unexpected errors.

Example:

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"productName":"Widget A","quantity":50,"dueDate":"2026-12-20"}'
```

## Structure and Design

```text
src/
├── app.ts                      # Express app, importable without listening
├── server.ts                   # connects to MongoDB and starts the server
├── db.ts                       # database connection helpers
├── seed.ts                     # sample order data
├── models/Order.ts             # Mongoose schema and indexes
├── schemas/order.ts            # Zod request schemas
├── services/orderService.ts    # order queries and business logic
├── routes/orders.ts            # HTTP routes
└── middleware/errorHandler.ts  # consistent JSON errors
tests/orders.test.ts
```

MongoDB and Mongoose provide document storage, schema validation, and indexes. Zod validates requests before they reach the service layer. The `app.ts` and `server.ts` split lets tests import the Express app without opening a port or requiring a real database. One error handler maps validation and application errors to HTTP responses.

## Testing

Tests use Vitest and Supertest against `mongodb-memory-server`, so they exercise the real Mongoose schema and queries without requiring a separate database. Coverage includes order creation and its default status, invalid quantity and date validation, status updates, and a missing order. Each test starts with an empty collection. List pagination/filter parameters and load behavior are not currently covered.

Run with:

```bash
npm test
```

## Scalability

The `{ status, dueDate }` compound index supports status filtering and due-date ordering. Server-side pagination caps response size, list queries use `.lean()`, and the API is stateless so multiple instances can run behind a load balancer.

For larger collections, replace offset pagination with cursor pagination, add Redis caching for frequently requested lists with invalidation on writes, and consider a stats endpoint. For a microservice architecture, extract the existing routes, schemas, model, and service into an Order Service with its own database; route traffic through an API gateway and publish order events through a broker so inventory, scheduling, and notification services can react independently.

## Backend AI Usage Log

Claude (Anthropic) was used for backend design, implementation scaffolding, and troubleshooting. The developer reviewed and adapted the generated suggestions and manually checked endpoint behavior.

### Database and API setup

**Prompts:** “for the backend how do i setup”; “mongodb”; “already connected”; “PS ...\backend> npm run dev — npm error Missing script: \"dev\"”.

**Relevant output:** Suggested Express with TypeScript and routes → services → data layering, an importable `app.ts`/`server.ts` split, Zod validation, and MongoDB/Mongoose setup with indexes, pagination, and an in-memory database for tests. It also proposed backend files after setup gaps were found.

**How it was used:** The layered structure and generated code were used as a starting point. The developer debugged missing scripts/dependencies, missing source files, a malformed MongoDB URI, and an incorrect router export, then verified the endpoints.

### MongoDB authentication troubleshooting

**Prompts:** “do i need something like this because the app_user@localhost and playhub can connect but whenever i try to add new table it cannot connect to localhost”; “MongoServerError[Unauthorized]: Command createUser requires authentication”; “You'd have to restart `mongod` with auth temporarily disabled, create the admin user, then re-enable it. It works, but it's fiddly and easy to get wrong on a Windows service install, so I'd only do it if you specifically want to keep using that instance. hwo to do this”.

**Relevant output:** Clarified that MongoDB creates collections on first write, explained database-scoped user privileges and `authSource`, and recommended a least-privilege project user or a separate database instance.

**How it was used:** A dedicated project user was created with access limited to this project's database. Credentials were kept in a git-ignored `.env`, with a credential-free `.env.example` for setup.
