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
│       └── api.test.js            # 14 REST API + MongoDB integration tests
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

### Verified Test Coverage (14/14 Passing)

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

---

## AI Development Experience (Code0 VS Code Extension)

> **Important Note for Submission:** Before submitting your repository, open this project in VS Code with the [**Code0 VS Code Extension** (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0), execute the review/development tasks below yourself, verify the results independently, and update each **Outcome / Verification** note with your real experience. Do not submit placeholder text as completed usage.

### Planned / Recommended CodeZero (`frigga.code0`) Activities (Complete & Verify in VS Code)

1. **Architecture & Request Flow (`Functions` Trace / `Chat`)**
   - **File(s):** `server/src/app.js`, `server/src/routes/incidentRoutes.js`, `server/src/controllers/incidentController.js`
   - **Prompt to run in CodeZero:** *"Trace `listIncidents` and `getIncidentStats` end to end. Explain the Express middleware ordering, why `/stats` precedes `/:id`, and how error handling maps Mongoose errors to HTTP status codes."*
   - **What to independently verify:** Confirm `/api/incidents/stats` is matched before `validateObjectId` and verify invalid JSON triggers `entity.parse.failed` → HTTP `400`.
   - **Outcome:** *[Record your actual CodeZero findings and any changes made]*

2. **MongoDB Schema & Aggregation Review (`Code Graph` / `Bug Hunter`)**
   - **File(s):** `server/src/models/Incident.js`, `server/src/controllers/incidentController.js`
   - **Prompt to run in CodeZero:** *"Review the Incident Mongoose schema indexes and the `$facet` aggregation in `getIncidentStats` for edge cases when the collection is empty or large."*
   - **What to independently verify:** Confirm `resolutionRate` handles `total === 0` without `NaN`, and verify `$switch` severity sorting matches `critical > high > medium > low`.
   - **Outcome:** *[Record your actual CodeZero findings and any changes made]*

3. **Frontend Component & State Review (`PR Reviewer` specialist)**
   - **File(s):** `client/src/App.jsx`, `client/src/components/IncidentDrawer.jsx`, `client/src/components/IncidentModal.jsx`
   - **Prompt to run in CodeZero:** *"Review `IncidentModal` and `IncidentDrawer` for form validation edge cases, stale state bugs when switching between edit and create modes, and keyboard accessibility."*
   - **What to independently verify:** Create an incident with invalid fields, switch to editing an existing incident, press `Escape`, and verify form errors reset properly.
   - **Outcome:** *[Record your actual CodeZero findings and any changes made]*

4. **Security & Input Validation Audit (`Security Reviewer` specialist)**
   - **File(s):** `server/src/middleware/validate.js`, `server/src/middleware/errorHandler.js`, `server/src/controllers/incidentController.js`
   - **Prompt to run in CodeZero:** *"Audit `validateUpdateIncident`, `escapeRegex`, and CORS configuration for input validation gaps, injection risks, or unhandled types (arrays, nulls, regex characters)."*
   - **What to independently verify:** Test special characters like `(`, `[`, `.*` in the search box and confirm HTTP `200` with no regex error.
   - **Outcome:** *[Record your actual CodeZero findings and any changes made]*

5. **Test Coverage Expansion (`Test Writer` specialist)**
   - **File(s):** `server/tests/api.test.js`
   - **Prompt to run in CodeZero:** *"Suggest and write 2–3 additional integration tests covering severity sorting order, empty PATCH payload rejection, and clearing `resolvedAt` when reopening a resolved incident."*
   - **What to independently verify:** Run `npm run test:server` after adding tests and confirm all assertions pass against MongoDB.
   - **Outcome:** *[Record your actual CodeZero findings and any changes made]*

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

