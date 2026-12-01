# Frontend: Production Order Dashboard

Vue 3 + TypeScript single-page dashboard. See the [project overview](../README.md) and the [backend guide](../backend/README.md).

## Setup

Requirements: Node.js 22.18+ and the backend running at `http://localhost:3000`.

```bash
cd frontend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm run dev                 # http://localhost:5173
```

The default API URL is `http://localhost:3000`. Set `VITE_API_URL` in `.env` to use another API URL. The backend's current CORS configuration allows `http://localhost:5173`, so keep the default Vite port for local development.

If `npm install` fails with `Cannot read properties of null (reading 'edgesOut')`, retry with `npm install --legacy-peer-deps`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the Vite development server. |
| `npm run build` | Type-checks and builds the app for production. |
| `npm run type-check` | Runs `vue-tsc`. |
| `npm run test:unit -- --run` | Runs unit tests once with Vitest and Vue Test Utils. |
| `npm run test:e2e` | Runs Playwright tests (no end-to-end test cases are currently included). |
| `npm run lint` | Runs ESLint checks. |
| `npm run format` | Formats files under `src/` with Prettier. |

## Features

- Order list with ID, product name, quantity, status, and due date.
- Summary counts for all orders and each status.
- Status filter and page-by-page navigation.
- Add-order dialog with client-side validation for product name, positive whole-number quantity, and due date.
- Status actions: **Start** (Pending → In Progress), **Complete** (In Progress → Completed), and **Reopen** (Completed → Pending).

## Structure

```text
src/
├── App.vue                    # application shell and navigation
├── views/DashboardView.vue    # dashboard, summary, filter, and pagination
├── components/
│   ├── OrderTable.vue         # presentational table
│   ├── OrderForm.vue          # add-order dialog
│   └── __tests__/OrderTable.spec.ts
├── stores/ordersStore.ts      # Pinia state and actions
├── api/ordersApi.ts           # HTTP requests to the backend
├── types/order.ts             # order and status types
├── router/index.ts
└── assets/main.css            # design tokens, responsive layout, and styles
```

Components call the Pinia store, which manages order state and calls the API client. The API client communicates with the backend. `OrderTable` stays presentational, taking props and emitting events so it can be tested without the store or network.

## Design and Accessibility

The layout uses an application sidebar, breadcrumb, page title, summary row, and order table card. CSS custom properties keep colors and spacing consistent; status badges use text and color, and the interface adapts for tablet and mobile widths.

Accessibility includes a skip link and page landmarks, visible labels for form fields, linked validation errors with `aria-describedby` and `aria-invalid`, a native dialog, alert and live regions, a captioned table with scoped column headers, keyboard-focusable table scrolling, descriptive status-action labels, visible focus rings, and reduced-motion support.

## Testing

The unit tests run in jsdom with Vitest and Vue Test Utils. `OrderTable` tests cover rendering order details, the next-status action and emitted event, and the empty state. The store, dialog form, and browser end-to-end behavior are not currently covered.

## Frontend Assumptions and Limitations

- The displayed order ID uses the final six characters of the MongoDB ObjectId; the full ID appears in a tooltip.
- Due dates are displayed in UTC to match the API's stored dates.
- Summary counts use one small request per status because the list endpoint is paginated; a dedicated statistics endpoint could replace these requests.
- Only status filtering is available; search and date-range filters are not supported by the API.
- Sidebar items other than Production orders are placeholders.

## Frontend AI Usage Log

Claude (Anthropic) was used as a coding and troubleshooting assistant. The developer reviewed the suggestions before using them.

### TypeScript choice (shared with the backend)

**Prompt (exact):** “for this project do i use typescript or javascript?”

**Relevant output:** Recommended TypeScript because the project has defined order and API contracts, Vue 3 and Pinia support it well, and typed contracts help keep the client and backend aligned. Suggested keeping types pragmatic and using Zod for runtime validation on the API.

**How it was used:** TypeScript was adopted in the Vue app and backend; frontend order types describe data passed between components, the Pinia store, and the API client. Zod is used on the backend boundary.

### Frontend dependency installation

**Prompt (exact):** The failing `npm install` output (`npm error Cannot read properties of null (reading 'edgesOut')`) and the npm debug log were provided.

**Relevant output:** Diagnosed the crash as occurring in npm's dependency resolver while resolving Vitest peer dependencies. Suggested trying `npm install --legacy-peer-deps`, updating Node/npm within supported versions, or using pnpm.

**How it was used:** The legacy peer dependency command was documented as a fallback for reviewers encountering the same install failure.
