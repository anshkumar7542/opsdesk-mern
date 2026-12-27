# OpsDesk

A small full-stack incident and service task tracker built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js).

When small engineering or DevOps teams track outages and maintenance work across chat threads and spreadsheets, it gets hard to answer basic questions quickly: what is broken right now, how bad is it, which service is affected, and who is looking into it. I built **OpsDesk** to put that workflow in one straightforward app.

## What You Can Do

- **Overview dashboard:** Shows total incidents, active queue count, open critical incidents, and resolution rate. Includes clickable status and severity charts that jump straight into the filtered list, plus a priority queue for urgent items.
- **Create, edit, and delete incidents:** Supports title, affected service, severity (`low`, `medium`, `high`, `critical`), status (`open`, `investigating`, `resolved`, `closed`), environment (`production`, `staging`, `development`), assignee, description, and up to 6 tags. Each record gets a short key like `OPS-101A`. Deleting asks for confirmation first.
- **Search, filter, sort, and paginate:** All handled on the server through MongoDB. Search runs across key, title, description, service, assignee, and tags (debounced, with a `Ctrl/Cmd + K` shortcut). Sorting by severity uses a numeric rank inside MongoDB aggregation instead of alphabetical order.
- **Status board view:** A 4-column board (`Open`, `Investigating`, `Resolved`, `Closed`) where you can move incidents left or right with one click. Status changes automatically append a timeline entry and set or clear `resolvedAt`.
- **Detail drawer and notes:** Click any row or card to open a side drawer with the full description, metadata, tags, status buttons, and a notes timeline stored as MongoDB subdocuments.
- **Light and dark mode:** Toggle in the sidebar (saved in `localStorage`), responsive mobile menu, loading skeletons, empty states, toast feedback, inline form errors, and `Escape` key support to close modals and drawers. The sidebar also pings `/api/health` to show whether MongoDB is connected.

## Tech Stack

| Part | What I Used |
| --- | --- |
| Database | MongoDB + Mongoose |
| Backend | Node.js (ESM), Express.js v5, Helmet, CORS, Morgan, dotenv |
| Frontend | React 19, Vite 6, Tailwind CSS v4, Lucide Icons |
| Testing | Node's built-in `node:test` and `node:assert/strict` |

## Screenshots

### Overview (Light Mode)
![OpsDesk Overview — Light Mode](docs/screenshots/overview-light.png)

### Overview (Dark Mode)
![OpsDesk Overview — Dark Mode](docs/screenshots/overview-dark.png)

### Incidents Table
![OpsDesk Incidents Table](docs/screenshots/incidents-table.png)

### Status Board
![OpsDesk Status Board](docs/screenshots/status-board.png)

### Incident Detail Drawer & Timeline
![OpsDesk Incident Detail Drawer](docs/screenshots/incident-drawer.png)

## How It Is Structured

```text
opsdesk-mern/
├── client/                         # React + Vite + Tailwind CSS frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js              # Proxies /api to http://localhost:5000 in dev
│   └── src/
│       ├── api/
│       │   ├── client.js           # Shared fetch wrapper + ApiError handling
│       │   └── incidents.js        # API helper functions
│       ├── components/
│       │   ├── Badge.jsx           # Severity, status, env badges and avatars
│       │   ├── ConfirmDialog.jsx   # Delete confirmation prompt
│       │   ├── EmptyState.jsx      # Empty list / no filter match state
│       │   ├── IncidentBoard.jsx   # 4-column status board
│       │   ├── IncidentDrawer.jsx  # Side drawer with notes timeline
│       │   ├── IncidentFilters.jsx # Search bar, filter dropdowns, sort selector
│       │   ├── IncidentModal.jsx   # Create / edit form with validation
│       │   ├── IncidentTable.jsx   # Table view with inline status + pagination
│       │   ├── LoadingSkeleton.jsx # Skeleton placeholders while loading
│       │   ├── Sidebar.jsx         # Nav menu, live queue summary, theme switch
│       │   ├── StatsOverview.jsx   # KPI cards and distribution bars
│       │   └── Toast.jsx           # Toast notifications
│       ├── utils/
│       │   └── formatters.js       # Relative dates, initials, shared options
│       ├── App.jsx                 # App state and handlers
│       ├── index.css               # Tailwind setup and small animations
│       └── main.jsx
│
├── server/                         # Node.js + Express + MongoDB backend
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── config/db.js            # Connect / disconnect helpers
│   │   ├── controllers/incidentController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js     # 404 + Mongoose/JSON error mapper
│   │   │   └── validate.js         # ObjectId and request body checks
│   │   ├── models/Incident.js      # Schema, indexes, key hook, resolvedAt hook
│   │   ├── routes/incidentRoutes.js
│   │   ├── scripts/seed.js         # Idempotent seed script (10 sample incidents)
│   │   ├── app.js                  # Express app factory (exported for tests)
│   │   └── server.js               # Startup and graceful shutdown
│   └── tests/api.test.js           # 18 API integration tests
│
├── docs/screenshots/
├── .gitignore
├── package.json                    # Shortcut scripts for root
└── README.md
```

**Request flow:** React calls `/api/...` → Express router → validation middleware → controller → Mongoose/MongoDB (`opsdesk.incidents`) → JSON response (`{ success, data, pagination? }` on success, or `{ success: false, message, details? }` on error).

## API Endpoints

| Method | Endpoint | What it does |
| --- | --- | --- |
| `GET` | `/api/health` | Returns server status and MongoDB connection state |
| `GET` | `/api/incidents/stats` | Returns KPI totals, status/severity counts, service counts, and urgent active items |
| `GET` | `/api/incidents` | Lists incidents with `search`, `status`, `severity`, `service`, `environment`, `sort`, `page`, `limit` |
| `GET` | `/api/incidents/:id` | Gets one incident with its full notes timeline |
| `POST` | `/api/incidents` | Creates a new incident and adds an initial system note |
| `PATCH` | `/api/incidents/:id` | Updates fields, logs status/severity changes, and manages `resolvedAt` |
| `POST` | `/api/incidents/:id/notes` | Adds a comment note to the incident timeline |
| `DELETE` | `/api/incidents/:id` | Deletes an incident |

## Setup

You will need **Node.js v20+** (built and tested on v24.16.0), **npm v10+**, and **MongoDB** running locally or on Atlas.

```bash
git clone https://github.com/anshkumar7542/opsdesk-mern.git
cd opsdesk-mern
npm run install:all
```

Create `server/.env` from the example file:

```bash
# macOS / Linux / Git Bash
cp server/.env.example server/.env

# Windows PowerShell
Copy-Item server/.env.example server/.env
```

Default values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/opsdesk
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Optional (recommended so the dashboard isn't empty on first load):

```bash
npm run seed
```

The seed script checks incident keys before inserting, so running it twice won't create duplicates.

## Running Locally

Open two terminals from the project root:

```bash
# Terminal 1 (API on http://localhost:5000)
npm run dev:server

# Terminal 2 (UI on http://localhost:5173)
npm run dev:client
```

Then visit `http://localhost:5173`. Vite proxies `/api` requests to the backend on port `5000`.

To build the frontend for production:

```bash
npm run build:client
```

## Testing

```bash
npm run test:server
```

The test suite spins up the Express app against a temporary `opsdesk_test` database and drops it when finished. All **18 tests** currently pass:

1. Health endpoint reports `status: "ok"` and `database: "connected"`.
2. Creating an incident with invalid fields returns `400` with per-field errors.
3. Stats endpoint returns zeros (and `resolutionRate: 0`, not `NaN`) on an empty collection.
4. Creating an incident generates an `OPS-*` key, cleans up tags, and adds a system note.
5. Listing supports search, severity filtering, and pagination metadata.
6. `GET /api/incidents/:id` returns `400` for an invalid ObjectId.
7. `PATCH` to `resolved` sets `resolvedAt` and appends a `status_change` note.
8. Empty `PATCH` body returns `400`.
9. Reopening a resolved incident clears `resolvedAt` back to `null`.
10. Sorting by severity puts `critical` before `low`, and regex characters in search are escaped safely.
11. `POST /api/incidents/:id/notes` appends a comment note.
12. Stats aggregation returns accurate counts, active critical count, and resolution rate.
13. `DELETE` removes an incident and a follow-up `GET` returns `404`.
14. Unknown routes return JSON `404`.
15. Malformed JSON returns `400` (`Malformed JSON in request body`).
16. `DELETE` and `POST /notes` reject invalid ObjectIds with `400`.
17. Non-string tags (`[42, null]`) and non-object `PATCH` bodies (`[]`) return `400`.
18. Duplicate, padded, or uppercase tags are trimmed, lowercased, and deduplicated across create and read.

I also tested the live UI end to end in headless Edge (create modal validation, creating an incident, adding a note, changing status, deleting with the confirmation dialog, regex search, and light/dark mode) with zero console or page errors.

## Using Code0 (CodeZero VS Code Extension)

I installed **CodeZero (`frigga.code0` v2.3.9)** in VS Code and ran 5 review and testing prompts against this repo. Rather than accepting responses blindly, I checked each claim against the actual code and ran tests to verify what changed. In a few places CodeZero got details wrong, which was a good reminder to always double-check AI output.

### 1. Tracing `listIncidents` and `getIncidentStats`
- **Files:** `server/src/app.js`, `server/src/routes/incidentRoutes.js`, `server/src/controllers/incidentController.js`, `server/src/middleware/errorHandler.js`
- **How it helped:** Walked through the full request flow, confirmed why `/stats` has to be registered before `/:id`, and summarized how Mongoose and JSON errors map to HTTP status codes.
- **What I checked:** Verified the route order in `incidentRoutes.js` myself. CodeZero also mentioned `countDocuments(filter)` throwing a `ValidationError`, whereas Mongoose throws `ValidationError` during `save()` / `validate()`, not on `countDocuments`.
- **Outcome:** Route order and centralized error mapping checked out; no code changes needed.

### 2. Schema Indexes and `$facet` Edge Cases
- **Files:** `server/src/models/Incident.js`, `server/src/controllers/incidentController.js`
- **How it helped:** Checked how every bucket in `$facet` behaves when the collection is empty and suggested splitting or caching stats if data grows very large.
- **What I checked:** Wrote a test against an empty collection to confirm `total: 0` and `resolutionRate: 0` with no `NaN`. I also noticed two inaccuracies in CodeZero's reply: `listIncidents` currently uses escaped `$regex` (`$or`) rather than the text index (`$text`), and MongoDB uses indexes before `$facet` rather than running six separate index scans inside an unfiltered `$facet`. (It also wrote the DB name as `opsdesk-mern` instead of `opsdesk`.)
- **Outcome:** Confirmed empty-DB safety via test #3 and noted the `$regex` scaling trade-off in Known Limitations below.

### 3. Reviewing `IncidentModal` and `IncidentDrawer`
- **Files:** `client/src/components/IncidentModal.jsx`, `client/src/components/IncidentDrawer.jsx`, `client/src/App.jsx`
- **How it helped:** Pointed out that old field errors could stay visible if a submit failed without `err.details`, and flagged missing accessibility attributes (`aria-describedby`, `aria-invalid`, `aria-disabled`, and initial focus).
- **What I checked:** Caught two mistakes in the snippet it suggested (`err.details` from this backend is flat strings rather than `{ message }` objects, and `'isEditing'` was quoted as a string literal).
- **Outcome:** Updated `IncidentModal.jsx` to reset errors cleanly (`setErrors(err?.details || {})`), added `autoFocus` on the title field, added a screen-reader description with `aria-describedby`, plus `aria-invalid` and `aria-disabled={submitting}`. Rebuilt the frontend with `npm run build:client` cleanly.

### 4. Security and Validation Audit
- **Files:** `server/src/middleware/validate.js`, `server/src/controllers/incidentController.js`, `server/src/app.js`
- **How it helped:** Checked `validateUpdateIncident`, `escapeRegex`, and CORS setup. It confirmed `escapeRegex` escapes JS regex metacharacters, and caught three real issues: `normalizeTags` converted non-strings using `String()`, `validateUpdateIncident` didn't explicitly reject non-object JSON bodies like arrays, and the CORS callback threw `new Error(...)` (which turned into HTTP `500`).
- **What I checked:** Confirmed all three in the code. Also verified that `callback(null, false)` simply omits the CORS header so browsers block the request without causing a server `500` (it doesn't return a custom `403` JSON body).
- **Outcome:** Fixed all three in `validate.js` and `app.js`, and added automated tests covering non-string tags and array `PATCH` bodies returning `400`.

### 5. Adding Edge-Case API Tests
- **Files:** `server/tests/api.test.js`
- **How it helped:** Suggested tests for malformed JSON, invalid ObjectId on `DELETE`, and duplicate/trimmed tag normalization.
- **What I checked:** CodeZero's malformed JSON test expected HTTP `500`, but our `errorHandler.js` maps `entity.parse.failed` to HTTP **`400` (`Malformed JSON in request body`)**.
- **Outcome:** Fixed that assertion and added the tests (plus `POST /notes` invalid ObjectId and strict tag/body checks). All **18/18** tests pass.

## Known Limitations

- **No authentication or roles:** Left out to keep the scope small and easy to review. In production, I would add login, sessions/JWTs, and role checks.
- **No live WebSockets:** The UI refreshes right after any change and has a manual refresh button, but two open tabs won't sync automatically.
- **Flat string fields for owners and services:** Assignees and services live directly on incident documents instead of separate collections to keep setup simple.
- **Test database required:** `npm run test:server` needs MongoDB running (`TEST_MONGODB_URI` defaults to `mongodb://127.0.0.1:27017/opsdesk_test`).
- **Random key prefix:** Keys (`OPS-XXXXYY`) combine a random 4-digit number with a short timestamp suffix. Under heavy concurrent writes, an atomic counter collection would be safer.
- **Regex search at scale:** Substring search uses escaped `$regex` across several fields. For very large collections, switching to MongoDB `$text` search or Atlas Search would perform better.
