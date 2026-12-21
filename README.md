# CampusDrop — Swiggy Food for Thought 2.0

**Zero-fee pooled hostel gate deliveries powered by Swiggy MCP.**

CampusDrop is a full-stack functional prototype built for **Swiggy Food for Thought 2.0**. It solves two core campus food-delivery problems — high solo delivery fees (`₹45`/order) and late-night hostel gate chaos — by pooling student orders across **Hostels 1–13** into scheduled delivery windows with roommate bill splitting, a scannable QR gate pass, live Swiggy MCP tool streaming, and real-time unit-economics telemetry.

> **Confidentiality Notice:** Per the Swiggy Food for Thought 2.0 competition rules, keep this repository **private** and do not publicly publish or showcase the prototype or materials without prior approval from Swiggy.

---

## Architecture Diagrams

### 1. System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (Vite + React :5173)"]
        UI["Drop / Menu / Track / Ops"]
        Cart["Cart & Roommate Split"]
        MCPUI["Swiggy MCP Live Drawer"]
        LS["localStorage Backup"]
    end

    subgraph Server["Backend (Express API :3001)"]
        API["REST Routes (/api/*)"]
        Store["Batch Pool Store (server/store.js)"]
        JSON["server/data/store.json"]
        Bridge["MCP Client (server/mcpClient.js)"]
    end

    subgraph External["Swiggy MCP Layer"]
        Live["Live Swiggy MCP Server (JSON-RPC)"]
        Fallback["Structured Fallback Schema"]
    end

    UI -->|"fetch /api/*"| API
    Cart -->|"POST /api/orders"| API
    UI -.->|"offline cache"| LS
    API --> Store
    Store <--> JSON
    API -->|"POST /api/mcp/invoke"| Bridge
    Bridge -->|"if SWIGGY_MCP_URL set"| Live
    Bridge -->|"timeout / unset"| Fallback
    Bridge -->|"latency + mode + payload"| MCPUI
```

### 2. End-to-End Student Order Journey

```mermaid
sequenceDiagram
    actor Student
    participant App as "CampusDrop UI"
    participant API as "Express API"
    participant MCP as "Swiggy MCP Bridge"
    participant Store as "store.json"

    Student->>App: Select Hostel (H1-H13) & Slot
    App->>MCP: POST /api/mcp/invoke (get_hostel_batch)
    MCP-->>App: Pool status + latency (LIVE / FALLBACK)

    Student->>App: Open Menu & Search Dishes
    App->>MCP: POST /api/mcp/invoke (fetch_campus_menu)
    MCP-->>App: Filtered campus dishes

    Student->>App: Split Bill (1-4) & Copy Link
    Student->>App: Click Join Hostel Batch
    App->>API: POST /api/orders
    API->>Store: Increment hostel pool & spawn overflow rider if full
    Store-->>API: Batch code (e.g. CD-H7-942)
    API-->>App: Committed order + updated hostels
    App->>MCP: POST /api/mcp/invoke (commit_batch_order)
    App->>App: Auto-route to Track + Scannable QR Pass

    Student->>App: Simulate Next Stage
    App->>API: PATCH /api/orders/:code/stage
    API->>Store: Persist stage (0 to 3)
    App->>MCP: POST /api/mcp/invoke (track_batch_stage)

    Student->>App: Open Ops / Toggle Peak Surge
    App->>API: GET /api/ops/metrics
    App->>MCP: POST /api/mcp/invoke (optimize_rider_pool)
```

### 3. Delivery Stage Lifecycle

```mermaid
stateDiagram-v2
    [*] --> BatchLocked: "POST /api/orders"
    BatchLocked --> KitchenPreparing: "PATCH stage = 1"
    KitchenPreparing --> RiderEnRoute: "PATCH stage = 2"
    RiderEnRoute --> AtHostelGate: "PATCH stage = 3 (ETA 0m)"
    AtHostelGate --> [*]: "QR Pass Scanned"
```

---

## Key Features

### 1. Drop — Hostel 1–13 Batch Pool Engine (`src/pages/DropPage.tsx`)
- Interactive selector for **all 13 campus hostels (`H1`–`H13`)** hydrated from `GET /api/hostels` with persistent JSON-file storage (`server/data/store.json`) and `localStorage` offline fallback.
- **3 Delivery Windows** per hostel:
  - **Late Study** (`10:30 PM`)
  - **Midnight Drop** (`12:00 AM`)
  - **Dawn Bite** (`1:30 AM`)
- Countdown timers calculated from persistent `targetTimestamp` values so switching tabs never resets clocks.
- Auto-spawns an overflow rider and expands capacity (`+5`) if a hostel pool exceeds its cap.
- Editorial obsidian (`#060608`, `#0C0D10`) and electric lime (`#C6F432`) UI with `SnowfallCanvas`, `LayerLiftCard` (rotating conic-gradient lime beam + 3D tilt), `ScrollReveal`, kinetic hero phrases, marquee strip, and directional tab transitions.

### 2. Menu — Dynamic Discovery & Instant Search (`src/pages/MenuPage.tsx`)
- Fetches dishes via `POST /api/mcp/invoke` (`fetch_campus_menu`) for the active hostel and batch slot, gracefully falling back to the 8 curated campus items when offline.
- Category filter pills (`All`, `Meals`, `Quick Bites`, `Drinks`) paired with a minimal single-line search bar filtering by dish name, restaurant, or tag in real time.
- Inline `+ Add` / `− qty +` controls logging `update_batch_cart` calls to the Swiggy MCP stream.

### 3. Batch Cart & Roommate Split (`src/components/drawers/CartDrawer.tsx`)
- Displays live subtotal and waived delivery fee (`₹45` → `₹0`).
- **Roommate Split** (`1–4` students) dynamically calculates per-person share (`₹X / each`).
- **Copy Split Link** copies a formatted campus summary (e.g., `CampusDrop H7 10:30 PM · ₹202/person · ₹0 Delivery Fee`) with lime checkmark confirmation.
- **Join Hostel X Batch** calls `POST /api/orders`, increments that hostel's live pool count, generates a unique batch code (e.g., `CD-H7-942`), clears the cart, logs `swiggy_mcp.commit_batch_order`, and auto-routes to **Track**.

### 4. Track — 4-Stage Gate Tracker & Scannable QR Pass (`src/pages/TrackPage.tsx`)
- Bound to the most recently committed order from `GET /api/orders/latest`.
- Interactive 4-stage timeline: **Batch Locked → Kitchen Preparing → Rider En Route → At Hostel Gate**.
- **Simulate Next Stage** calls `PATCH /api/orders/:code/stage` and pushes live `track_batch_stage` events into the MCP Live drawer.
- **Real Scannable QR Code** (`src/components/common/GeometricQR.tsx`, built with `qrcode.react`) styled in `#F5F5F0` and `#C6F432` on `#131418`, encoding:
  ```json
  { "batch": "CD-H7-942", "hostel": "H7", "slot": "10:30 PM", "items": 2, "total": 404 }
  ```

### 5. Ops — Swiggy Unit Economics Dashboard (`src/pages/OpsPage.tsx`)
- Live KPI cards backed by `GET /api/ops/metrics`:
  - **Delivery Cost / Order** reduction %
  - **Avg Batch Size** across all 13 hostels
  - **Hostels Active** (`13/13`)
  - **Rider Earnings / Hr** lift %
- **13-Column Hostel Batch Intensity Visualizer** with aligned gridlines (`25%–100%`), `< 80%` / `≥ 80%` legend, hover telemetry strip, horizontal mobile scrolling, and click-to-switch hostel selection.
- **Legacy Solo vs. CampusDrop Pooled** comparison card synced to live batch economics.
- **Simulate Peak Surge** calls `POST /api/mcp/invoke` (`optimize_rider_pool`), updating KPIs, pooled riders, and all 13 bars smoothly.

### 6. Swiggy MCP Bridge & Live Inspector (`server/mcpClient.js`, `src/components/drawers/McpInspectorDrawer.tsx`)
- Express backend bridge supporting real JSON-RPC `tools/call` requests with a `3.5s` timeout.
- Automatic graceful fallback (`DEMO_FALLBACK_MODE=true`) returning structured Swiggy-schema responses tagged `FALLBACK` / `SIMULATED` so demos never break.
- Live slide-over inspector drawer displaying full tool names, `LIVE` / `SIMULATED` badge per entry, real round-trip execution latency in `ms`, timestamps, and raw JSON payloads.

### 7. Demo Controls & Fail-Safes
- **`D`**: Toggle the floating **Demo Control Panel** (`src/components/demo/DemoControlPanel.tsx`) to simulate time stages, add `+1`/`+5` orders, edit the survey insight stat, or switch views.
- **`Shift + Alt + R`**: Hidden keyboard shortcut calling `POST /api/demo/reset` to reset all 13 hostel pools, cart, tracker, and Ops metrics cleanly between video takes.
- Full recording script available in [`DEMO_RUNBOOK.md`](./DEMO_RUNBOOK.md).

---

## Architecture & Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS 3, `lucide-react`, `qrcode.react`, `zustand`
- **Backend:** Node.js, Express, CORS, `dotenv` (ES Modules)
- **Persistence:** JSON file-backed store (`server/data/store.json`) + `localStorage` fallback
- **Typography:** `Cormorant Garamond`, `Inter`, `JetBrains Mono`
- **Color Palette:** Obsidian (`#060608`, `#0C0D10`, `#131418`), Warm White (`#F5F5F0`), Muted Slate (`#7A7E87`), Electric Lime (`#C6F432`)
- **Dev Tooling:** `concurrently`, Vitest (`vitest run`), TypeScript (`tsc -b`)

```text
.
├── server/
│   ├── index.js                # Express API server & REST routes (port 3001)
│   ├── mcpClient.js            # Swiggy MCP JSON-RPC client + graceful fallback
│   ├── store.js                # Stateful Hostels 1–13, slots, orders & ops math
│   └── data/store.json         # Auto-generated persistent state file
├── src/
│   ├── App.tsx                 # Root state, API hydration, MCP calls, tab routing
│   ├── main.tsx                # App entry point & global stylesheet imports
│   ├── index.css               # Base Tailwind styles
│   ├── styles/
│   │   ├── tokens.css          # CSS custom properties
│   │   └── campusdrop.css      # Fonts, @property --beam-angle & custom animations
│   ├── data/
│   │   └── campusData.ts       # Shared types, seeded hostels, menu & formatters
│   ├── services/
│   │   └── api.ts              # Typed frontend client for /api/* endpoints
│   ├── store/
│   │   └── useCampusStore.ts   # Zustand store powering DemoControlPanel
│   ├── engine/
│   │   ├── batching.ts         # Batch calculation utilities
│   │   ├── batching.test.ts    # Vitest unit tests (5 tests)
│   │   └── simulator.ts        # Time-stage simulation helpers
│   ├── pages/
│   │   ├── DropPage.tsx        # Hero, marquee, Hostel 1–13 grid & batch slots
│   │   ├── MenuPage.tsx        # Dynamic menu, category pills & instant search
│   │   ├── TrackPage.tsx       # 4-stage timeline & scannable QR pickup pass
│   │   └── OpsPage.tsx         # Live KPIs, 13-bar chart & unit-economics view
│   └── components/
│       ├── common/             # GeometricQR, LayerLiftCard, ScrollReveal, SnowfallCanvas
│       ├── layout/             # TopNav
│       ├── drawers/            # CartDrawer, McpInspectorDrawer
│       └── demo/               # DemoControlPanel
├── .env.example                # Swiggy MCP configuration template
├── DEMO_RUNBOOK.md             # 6-click video walkthrough script
├── vite.config.ts              # Vite config + /api proxy to localhost:3001
└── package.json                # Unified scripts & dependencies
```

---

## Quick Start

### Prerequisites
- Node.js `18+` (recommended for native `fetch` and `performance.now()`)
- npm `9+`

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional for Live Swiggy MCP)
Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```env
SWIGGY_MCP_URL=https://<your-swiggy-mcp-endpoint>
SWIGGY_MCP_TOKEN=<your-swiggy-mcp-token>
DEMO_FALLBACK_MODE=true
PORT=3001
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `SWIGGY_MCP_URL` | No | `""` | Live Swiggy MCP server endpoint (JSON-RPC `tools/call`). When blank, runs in `SIMULATED_FALLBACK` mode. |
| `SWIGGY_MCP_TOKEN` | No | `""` | Optional Bearer token sent in the `Authorization` header. |
| `DEMO_FALLBACK_MODE` | No | `true` | Automatically falls back to structured Swiggy-schema responses if the live server times out or is unreachable. |
| `PORT` | No | `3001` | Express API server port. |

> **Security Note:** Never commit `.env` or real tokens to Git. Add `.env` and `node_modules/` to `.gitignore` before pushing to a remote repository.

### 3. Start Full-Stack App (1 Command)
```bash
npm run dev
```

This starts both servers concurrently:
- **Frontend (Vite):** `http://localhost:5173` (proxies `/api` → `http://localhost:3001`)
- **Backend API & MCP Bridge:** `http://localhost:3001`

---

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/mcp/status` | Returns MCP connection mode (`LIVE` vs `SIMULATED_FALLBACK`) and available tool list |
| `POST` | `/api/mcp/invoke` | Executes `{ tool, params }`, measures execution latency in `ms`, returns `{ ok, mode, tool, latency, data, timestamp }` |
| `GET` | `/api/hostels` | Returns live state of Hostels `H1`–`H13` and their 3 batch slots |
| `POST` | `/api/hostels/:id/join` | Increments active slot fill count (`{ slotKey }`), auto-spawns overflow rider when full, recalculates density |
| `POST` | `/api/orders` | Creates a persisted order, generates batch code (`CD-H7-942`), updates hostel pool |
| `GET` | `/api/orders/latest` | Returns the most recently committed order for the Track tab |
| `PATCH` | `/api/orders/:code/stage` | Updates order stage (`0`–`3`) or cycles to the next stage |
| `GET` | `/api/ops/metrics` | Computes live delivery cost reduction %, avg batch size, active hostels, rider earnings lift %, and per-hostel utilization |
| `POST` | `/api/demo/reset` | Resets all 13 hostel pools, peak surge state, and committed orders back to demo baseline |

### Available Swiggy MCP Tools
- `get_hostel_batch` — returns pool fill, riders, density, and zero-fee status for a hostel
- `fetch_campus_menu` — returns eligible campus dishes and kitchens filtered by category/query
- `update_batch_cart` — logs cart additions and free-drop eligibility
- `verify_cart_offers` — verifies `CAMPUSDROP_ZERO_FEE` waiver (`₹45` saved)
- `commit_batch_order` — confirms locked batch order metadata
- `track_batch_stage` — emits live status & ETA updates across the 4 delivery stages
- `optimize_rider_pool` — toggles standard vs. midnight peak surge optimization across all 13 hostels

---

## Scripts

| Command | Action |
|---|---|
| `npm run dev` | Starts Express API (`3001`) and Vite frontend (`5173`) together |
| `npm run dev:client` | Starts only the Vite frontend |
| `npm run server` | Starts only the Express API & MCP bridge |
| `npm run typecheck` | Runs TypeScript check (`tsc -b`) |
| `npm test` | Runs Vitest unit tests (`src/engine/batching.test.ts`) |
| `npm run build` | Builds production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `D` | Open / collapse Demo Control Panel |
| `Shift + Alt + R` | Reset backend + frontend demo state (`POST /api/demo/reset`) |
