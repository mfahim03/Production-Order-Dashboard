# Production Order Dashboard

A full-stack production-order dashboard for manufacturing teams, built with Vue 3, TypeScript, Express, and MongoDB.

Live Site : https://production-order-dashboard-w56h.vercel.app

## Project Guides

- [Frontend guide](frontend/README.md): setup, dashboard features, accessibility, tests, and frontend AI usage.
- [Backend guide](backend/README.md): setup, API, database, tests, scalability, and backend AI usage.

## Quick Start

Requirements: Node.js 22.18+ and MongoDB. Start MongoDB locally or use an Atlas connection string.

1. In `backend/`, install dependencies, copy `.env.example` to `.env`, and run `npm run dev`.
2. In `frontend/`, install dependencies and run `npm run dev`.
3. Open <http://localhost:5173>.

See the linked guides for environment details and commands. The API is available at <http://localhost:3000>; its health endpoint is `/api/health`.

## Deploying to Vercel

Deploy this repository as two Vercel projects: set one project's root directory to `backend/` for the Express API, and another project's root directory to `frontend/` for the Vue/Vite app. Vercel supports Express as a function and detects Vite projects automatically.

1. Use MongoDB Atlas for the deployed database; the local `127.0.0.1` MongoDB URI is only reachable from your own machine.
2. Deploy the backend project and set `MONGODB_URI` to the Atlas connection string. Keep `FRONTEND_ORIGINS` set to localhost for the first deployment.
3. Deploy the frontend project with `VITE_API_URL` set to the backend's base URL, such as `https://your-api.vercel.app` (no `/api` suffix).
4. Copy the frontend's deployed origin into the backend's `FRONTEND_ORIGINS` setting, then redeploy the backend. Use the origin only, without a trailing path.
5. Check `https://your-api.vercel.app/api/health`, then open the frontend URL and confirm orders load.

Add environment variables in each Vercel project's Settings. The backend needs `MONGODB_URI` and `FRONTEND_ORIGINS`; the frontend needs `VITE_API_URL`. Changes to environment variables require a new deployment. Configure Atlas network access to allow the backend to connect; keep database credentials only in the backend environment, and use a restricted Atlas database user.

See the [backend deployment notes](backend/README.md#setup) and [frontend setup](frontend/README.md#setup) for local configuration details.

## Architecture

The Vue single-page app uses Pinia for dashboard state and calls the Express REST API over HTTP/JSON. The API validates requests with Zod and delegates order operations through routes and a service layer to MongoDB via Mongoose. It calculates a 0–100 priority score from order quantity and days until due and returns it with each order. Orders marked Completed appear after active orders, while the chosen sort applies within each group. Further scaling options, including cursor pagination, caching, and service extraction, are described in the [backend guide](backend/README.md#scalability).

## Technical Choices

- **Vue 3 + TypeScript + Vite:** a fast, typed single-page application.
- **Pinia:** centralized order, filter, sort, pagination, loading, and error state.
- **Express + TypeScript:** small REST API with separate HTTP, validation, and business-logic layers.
- **MongoDB + Mongoose:** document storage with schema validation and indexes.
- **Zod:** request validation at the API boundary.
- **Vitest:** backend tests use Supertest and an in-memory MongoDB; frontend tests use Vue Test Utils.

## Assumptions and Scope

- Orders have `Pending`, `In Progress`, or `Completed` status; quantity is a positive integer.
- MongoDB ObjectId is used as the order identifier.
- Authentication, authorization, deployment, and live hosting are not included in this prototype.
- The UI includes status filtering, sorting by quantity, priority score, due date, and status, and pagination. Completed orders always follow active orders; search and date-range filters are outside the API scope.

## Stakeholder Summary

The dashboard puts each production order, its deadline, and its current stage in one shared place. That reduces time spent chasing status updates and re-entering information, giving managers more time to handle exceptions and make decisions. Structured order data also provides a foundation for future automation, such as prioritizing urgent work and identifying orders at risk of delay, supporting SuDu AI’s goal of automating routine operations.
