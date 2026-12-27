# OpsDesk — Incident & Service Task Tracker (MERN)

**OpsDesk** is a clean, full-stack **Incident & Service Task Tracker** built with **MongoDB, Express.js, React.js, and Node.js (MERN)**. It solves a common engineering and DevOps problem: tracking production incidents, service outages, and maintenance tasks in one structured workspace instead of scattered chat threads and spreadsheets.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Core Features & Workflows](#core-features--workflows)
- [Tech Stack](#tech-stack)
- [Application Architecture](#application-architecture)
- [REST API Reference](#rest-api-reference)
- [Setup & Installation](#setup--installation)
- [Running the Application](#running-the-application)
- [Testing & Verification](#testing--verification)
- [AI Development Experience (Code0 VS Code Extension)](#ai-development-experience-code0-vs-code-extension)
- [Screenshots](#screenshots)
- [Known Limitations & Future Improvements](#known-limitations--future-improvements)

---

## Problem Statement

Small engineering and cloud/DevOps teams frequently lose visibility into:
- Which **critical production incidents** are actively open right now.
- Which **service** and **environment** are impacted and **who owns** investigation.
- What **resolution steps and status transitions** occurred during triage.

**OpsDesk** provides a lightweight, fast, database-backed workspace with dashboard analytics, filterable incident lists, a 4-stage status board, and an embedded activity timeline.

---

## Core Features & Workflows

1. **Overview Dashboard**
   - Live KPI cards: **Total Incidents**, **Active Queue**, **Critical Active**, and **Resolved Rate (%)**.
   - Interactive **Status Distribution** segmented bar and **Severity Breakdown** bars (click any bucket to jump straight to the filtered list).
   - **Active High & Critical Priority** queue highlighting urgent unresolved items.

2. **Full Incident Management (CRUD)**
   - Create incidents with validation for Title, Affected Service, Severity (`low`, `medium`, `high`, `critical`), Status (`open`, `investigating`, `resolved`, `closed`), Environment (`production`, `staging`, `development`), Owner, Description, and Tags.
   - Auto-generated human-readable incident keys (e.g., `OPS-101A`).
   - Edit existing incidents and delete records with a confirmation dialog.

3. **Search, Multi-Facet Filtering, Sorting & Pagination**
   - Server-side MongoDB search across key, title, description, service, owner, and tags (debounced input + `Ctrl/Cmd + K` shortcut).
   - Filter by status, severity, environment, and dynamically aggregated service list.
   - Sort by newest, oldest, last updated, or true severity priority (`critical > high > medium > low` via MongoDB `$switch` aggregation).
   - Server-driven pagination metadata (`page`, `limit`, `total`, `totalPages`, `hasNext`, `hasPrev`).

4. **Status Board (Kanban View)**
   - Four workflow columns (**Open**, **Investigating**, **Resolved**, **Closed**) with one-click left/right status progression.
   - Automatically records status transitions in the incident timeline and sets/clears `resolvedAt` timestamps.

5. **Slide-Over Detail Drawer & Activity Timeline**
   - Inspect full description, metadata, tags, and timestamps without losing table/board context.
   - Switch status inline or post investigation/resolution notes persisted as MongoDB subdocuments.

6. **Modern UI/UX & Accessibility**
   - Clean, responsive design with **Light & Dark mode** (persisted in `localStorage`).
   - Loading skeletons, helpful empty states, inline client + server field validation, toast notifications, and `Escape` key overlay dismissal.
   - Live API / MongoDB health indicator in the sidebar.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Database** | MongoDB + Mongoose ODM |
| **Backend** | Node.js (ESM), Express.js v5, Helmet, CORS, Morgan, dotenv |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, Lucide Icons |
| **Testing** | Node built-in test runner (`node:test`) + `node:assert/strict` |

---

## Application Architecture

```text
frigga/
├── client/                        # React + Vite + Tailwind CSS frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js             # Dev proxy (/api -> http://localhost:5000)
│   └── src/
│       ├── api/
│       │   ├── client.js          # Fetch wrapper & uniform ApiError parsing
│       │   └── incidents.js       # Typed API calls for every endpoint
│       ├── components/
│       │   ├── Badge.jsx          # Severity, status, environment pills & avatars
│       │   ├── ConfirmDialog.jsx  # Delete confirmation modal
│       │   ├── EmptyState.jsx     # Friendly zero-data / zero-filter state
│       │   ├── IncidentBoard.jsx  # 4-column status Kanban board
│       │   ├── IncidentDrawer.jsx # Detail slide-over + notes timeline
│       │   ├── IncidentFilters.jsx# Search, filter dropdowns, sort bar
│       │   ├── IncidentModal.jsx  # Create / edit modal with validation
│       │   ├── IncidentTable.jsx  # Data table + inline status + pagination
│       │   ├── LoadingSkeleton.jsx# KPI & table skeletons
│       │   ├── Sidebar.jsx        # Responsive navigation, queue summary, theme
│       │   ├── StatsOverview.jsx  # KPI cards + breakdown charts
│       │   └── Toast.jsx          # Bottom-right toast stack
│       ├── utils/
│       │   └── formatters.js      # Relative time, avatars, enum constants
│       ├── App.jsx                # Root state & workflow orchestration
│       ├── index.css              # Tailwind v4 tokens & animations
│       └── main.jsx
│
├── server/                        # Node.js + Express + MongoDB backend
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js              # MongoDB connection & graceful disconnect
│   │   ├── controllers/
│   │   │   └── incidentController.js # CRUD, stats $facet, filtering, notes
│   │   ├── middleware/
│   │   │   ├── errorHandler.js    # Centralized 404 + Mongoose/HTTP error mapper
│   │   │   └── validate.js        # ObjectId & request payload validation
│   │   ├── models/
│   │   │   └── Incident.js        # Schema, indexes, key generator, hooks
│   │   ├── routes/
│   │   │   └── incidentRoutes.js  # RESTful route definitions
│   │   ├── scripts/
│   │   │   └── seed.js            # Idempotent sample DevOps incidents seeder
│   │   ├── app.js                 # Express app factory (testable)
│   │   └── server.js              # Entry point & graceful shutdown
│   └── tests/
│       └── api.test.js            # 18 REST API + MongoDB integration tests
│
├── docs/
│   └── screenshots/               # Application UI screenshots
├── .gitignore
├── package.json                   # Root convenience scripts
└── README.md
```

### Data Flow

```text
React UI (client/)
   │  fetch('/api/...') via Vite proxy (dev) or VITE_API_URL (prod)
   ▼
Express Router (server/src/routes/incidentRoutes.js)
   │  Validation middleware (ObjectId, payload rules)
   ▼
Controller (server/src/controllers/incidentController.js)
   │  Mongoose models & MongoDB aggregation ($facet, $switch)
   ▼
MongoDB (opsdesk.incidents collection)
   │
   ▼
Uniform JSON response { success, data, pagination? } or { success: false, message, details? }
```

---

## REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health and MongoDB connection state |
| `GET` | `/api/incidents/stats` | Aggregated KPI counts, status/severity breakdown, service counts, priority queue |
| `GET` | `/api/incidents` | List incidents (`search`, `status`, `severity`, `service`, `environment`, `sort`, `page`, `limit`) |
| `GET` | `/api/incidents/:id` | Fetch a single incident with full activity timeline |
| `POST` | `/api/incidents` | Create a new incident (validates body, generates `OPS-*` key) |
| `PATCH` | `/api/incidents/:id` | Update fields; auto-logs status/severity transitions & manages `resolvedAt` |
| `POST` | `/api/incidents/:id/notes` | Append a comment/resolution note to an incident's timeline |
| `DELETE` | `/api/incidents/:id` | Permanently remove an incident |

---

## Setup & Installation

### Prerequisites

- **Node.js** v20+ (tested on Node v24.16.0)
- **npm** v10+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection URI

### 1. Clone the repository

```bash
git clone https://github.com/anshkumar7542/opsdesk-mern.git
cd opsdesk-mern
```

### 2. Install dependencies

```bash
npm run install:all
```

*(Or run `npm install` separately inside `server/` and `client/`.)*

### 3. Configure environment variables

Copy the example environment file:

```bash
cp server/.env.example server/.env
```

*(On Windows PowerShell: `Copy-Item server/.env.example server/.env`)*

Default values in `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/opsdesk
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### 4. Seed sample data (optional, recommended)

The seed script is **idempotent** — running it multiple times will not duplicate records.

```bash
npm run seed
```

---

## Running the Application

Open **two terminals** from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`)**
```bash
npm run dev:server
```

**Terminal 2 — Frontend UI (`http://localhost:5173`)**
```bash
npm run dev:client
```

Open **http://localhost:5173** in your browser. Vite proxies `/api` requests automatically to `http://localhost:5000`.

### Production Frontend Build

```bash
npm run build:client
```

---

## Testing & Verification

Run the automated backend integration test suite (uses an isolated `opsdesk_test` database and drops it after running):

```bash
npm run test:server
```

### Verified Test Coverage (18/18 Passing)

1. `GET /api/health` returns service status and `database: "connected"`.
2. `POST /api/incidents` rejects invalid payloads with structured HTTP `400` field errors.
3. `GET /api/incidents/stats` returns zeroed counts cleanly on an empty collection (`resolutionRate: 0`, no `NaN`).
4. `POST /api/incidents` creates an incident, normalizes/deduplicates tags, generates `OPS-*` key, and initializes the system timeline note.
5. `GET /api/incidents` filters by severity/search and returns accurate pagination metadata.
6. `GET /api/incidents/:id` returns HTTP `400` for malformed MongoDB ObjectIds.
7. `PATCH /api/incidents/:id` updates status, sets `resolvedAt`, and logs a `status_change` note.
8. `PATCH /api/incidents/:id` rejects empty update payloads with HTTP `400`.
9. `PATCH /api/incidents/:id` clears `resolvedAt` back to `null` when reopening a resolved incident.
10. `GET /api/incidents` sorts accurately by severity rank (`critical > high > medium > low`) and escapes special regex search characters safely.
11. `POST /api/incidents/:id/notes` appends a comment note to the timeline subdocument array.
12. `GET /api/incidents/stats` verifies `$facet` aggregation totals, active critical count, and resolution rate.
13. `DELETE /api/incidents/:id` deletes the document and returns `404` on subsequent fetch.
14. Unknown routes return structured HTTP `404` JSON instead of HTML.
15. `POST /api/incidents` rejects malformed JSON payloads with HTTP `400` (`Malformed JSON in request body`).
16. `DELETE /api/incidents/:id` and `POST /api/incidents/:id/notes` reject malformed ObjectIds with HTTP `400`.
17. `POST /api/incidents` rejects non-string tag elements (`[42, null]`) and `PATCH` rejects non-object array bodies (`[]`) with HTTP `400`.
18. `POST /api/incidents` trims, lowercases, and deduplicates tags consistently across create and read.

---

## AI Development Experience (Code0 / CodeZero VS Code Extension)

I installed and used the [**CodeZero (`frigga.code0` v2.3.9)**](https://marketplace.visualstudio.com/items?itemName=frigga.code0) VS Code extension directly on this repository for architectural tracing, database/aggregation review, frontend accessibility review, security auditing, and test-case generation.

Every suggestion from CodeZero was **independently checked against the actual source code and verified with automated tests** — including catching several subtle inaccuracies in the AI output before accepting any changes.

### 5 Specific Tasks Performed with CodeZero

1. **Architecture & Request Flow Tracing (`Functions` / `Chat`)**
   - **File(s):** `server/src/app.js`, `server/src/routes/incidentRoutes.js`, `server/src/controllers/incidentController.js`, `server/src/middleware/errorHandler.js`
   - **How CodeZero helped:** Mapped the full request path for `listIncidents` and `getIncidentStats`, clearly explained why `/stats` must be registered before `/:id`, and summarized the error-handler mapping (`ValidationError` → `400`, `CastError` → `400`, `11000` → `409`, `entity.parse.failed` → `400`, fallback → `500`).
   - **Independent verification:** Confirmed route order in `incidentRoutes.js` and caught one minor inaccuracy in CodeZero's reply — it suggested `countDocuments(filter)` could throw `ValidationError`, whereas Mongoose `ValidationError` is thrown on `save()`/`validate()`.
   - **Outcome:** Confirmed middleware and route ordering are correct; documented accurate error-mapping behavior in this README.

2. **MongoDB Schema Indexes & `$facet` Aggregation Review**
   - **File(s):** `server/src/models/Incident.js`, `server/src/controllers/incidentController.js`
   - **How CodeZero helped:** Verified empty-collection guarding across every `$facet` bucket (`totals`, `byStatus`, `bySeverity`, `byService`, `criticalActive`, `recentCritical`) and recommended caching/splitting stats endpoints if the collection grows very large.
   - **Independent verification:** Added and ran an empty-collection integration test confirming `total: 0` and `resolutionRate: 0` (no `NaN`). Independently caught two inaccuracies in CodeZero's output: (a) `listIncidents` uses case-insensitive `$regex` `$or` rather than the text index (`$text`), and (b) MongoDB uses indexes *before* `$facet` rather than running 6 separate index scans inside an unfiltered `$facet` (also noted DB name is `opsdesk`, not `opsdesk-mern`).
   - **Outcome:** Verified empty-DB safety via automated test #3 and captured `$regex` vs `$text` scaling trade-off in [Known Limitations](#known-limitations--future-improvements).

3. **Frontend Modal & Drawer Review (Validation, State & Accessibility)**
   - **File(s):** `client/src/components/IncidentModal.jsx`, `client/src/components/IncidentDrawer.jsx`, `client/src/App.jsx`
   - **How CodeZero helped:** Identified that residual field errors could linger if a submit failed without `err.details`, and flagged missing accessibility attributes (`aria-describedby`, `aria-invalid`, `aria-disabled`, and initial focus).
   - **Independent verification:** Caught two glitches in CodeZero's suggested snippet (`err.details` from our backend is flat strings rather than `{ message }` objects, and `'isEditing'` was quoted as a literal string).
   - **Outcome:** Implemented the verified improvements in `IncidentModal.jsx`: `setErrors(err?.details || {})` reset on submit failure, `autoFocus` on Title, `aria-describedby="incident-modal-desc"` with screen-reader helper text, `aria-invalid`, and `aria-disabled={submitting}` on the submit button. Verified with a clean `npm run build:client`.

4. **Security & Input Validation Audit**
   - **File(s):** `server/src/middleware/validate.js`, `server/src/controllers/incidentController.js`, `server/src/app.js`
   - **How CodeZero helped:** Audited `validateUpdateIncident`, `escapeRegex`, and CORS configuration. Confirmed `escapeRegex` covers all JS regex metacharacters and flagged three real hardening gaps: (1) `normalizeTags` silently coerced non-string elements via `String()`, (2) `validateUpdateIncident` lacked an explicit plain-object guard for `req.body`, and (3) CORS `origin` callback called `new Error(...)`, causing HTTP `500` instead of cleanly omitting CORS headers.
   - **Independent verification:** Verified each gap against the source code and noted that `callback(null, false)` omits `Access-Control-Allow-Origin` cleanly rather than sending a custom `403` body.
   - **Outcome:** Applied all three fixes in `validate.js` and `app.js`, and added automated test #17 verifying non-string tag elements and non-object `PATCH` bodies return HTTP `400`.

5. **Edge-Case Integration Test Expansion**
   - **File(s):** `server/tests/api.test.js`
   - **How CodeZero helped:** Proposed three additional edge-case tests covering malformed JSON payloads, invalid ObjectId on `DELETE`, and case-insensitive/trimmed duplicate tag normalization.
   - **Independent verification:** Caught an inaccurate assertion in CodeZero's generated test — it expected malformed JSON to return HTTP `500` (`Unexpected token`), whereas our `errorHandler.js` explicitly maps `entity.parse.failed` to HTTP **`400` (`Malformed JSON in request body`)**.
   - **Outcome:** Added the corrected tests (plus `POST /notes` invalid ObjectId check and strict non-string tag / non-object body tests). Re-ran `npm run test:server` — **18/18 tests passed**.

---

## Screenshots

### Overview Dashboard (Light Mode)
![OpsDesk Overview Dashboard — Light Mode](docs/screenshots/overview-light.png)

### Overview Dashboard (Dark Mode)
![OpsDesk Overview Dashboard — Dark Mode](docs/screenshots/overview-dark.png)

### Incidents Table (Search, Multi-Facet Filters & Pagination)
![OpsDesk Incidents Table](docs/screenshots/incidents-table.png)

### Status Board (Kanban Workflow View)
![OpsDesk Status Board](docs/screenshots/status-board.png)

### Incident Detail Drawer & Activity Timeline
![OpsDesk Incident Detail Drawer](docs/screenshots/incident-drawer.png)

---

## Known Limitations & Future Improvements

- **No Authentication / RBAC:** Intentionally omitted to keep the scope focused and easy to review. Production use would add JWT/session authentication, user accounts, and role-based permissions.
- **No Real-Time WebSockets:** Dashboard refreshes automatically after mutations and via the manual refresh button; live multi-user sync could be added with Socket.IO or Server-Sent Events (SSE).
- **Single-Collection Model:** Assignees and services are stored as strings rather than normalized reference collections to keep setup lightweight and querying simple.
- **Local Test DB Dependency:** Running `npm run test:server` requires a reachable MongoDB instance (`TEST_MONGODB_URI` defaults to `mongodb://127.0.0.1:27017/opsdesk_test`).
- **Key Uniqueness Generation:** Incident keys (`OPS-XXXXYY`) use a random 4-digit prefix plus a timestamp suffix; under extremely high concurrency, an atomic MongoDB counter collection would be more deterministic.
- **Regex Search Scaling:** Free-text search uses escaped case-insensitive `$regex` (`$or`) for intuitive substring matching; on very large collections, migrating search to MongoDB's `$text` index (or Atlas Search) would improve scan performance.

