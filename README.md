# CampusDrop — Swiggy Food for Thought 2.0

**Pooled hostel gate deliveries powered by the live Swiggy Food MCP.**

CampusDrop is a full-stack web app built for **Swiggy Food for Thought 2.0**. It solves high solo delivery fees and late-night hostel gate chaos by batching orders across **Hostels 1–13** into scheduled delivery windows with a **transparent delivery cost & discount engine**, **live location-based Swiggy Food MCP discovery**, **student login sessions**, **roommate bill splitting**, a **sticky one-tap order bar**, a **live animated route tracker**, and a **high-contrast scannable QR Gate Pickup Pass**.

> **Confidentiality Notice:** Per the Swiggy Food for Thought 2.0 competition rules, keep this repository **private** and do not publicly publish or showcase the prototype or materials without prior approval from Swiggy.

---

## Architecture Diagrams

### 1. System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (Vite + React :5173)"]
        Nav["Flow Stepper & Student Auth"]
        UI["Drop / Menu / Track / Ops"]
        Bar["StickyOrderBar & CartDrawer"]
        MCPUI["Swiggy MCP Live Drawer"]
        LS["localStorage Session & Cache"]
    end

    subgraph Server["Backend (Express API :3001)"]
        API["REST Routes (/api/*)"]
        Store["Pool, Orders & Auth (server/store.js)"]
        JSON["server/data/store.json"]
        Bridge["OAuth 2.1 MCP Client (server/mcpClient.js)"]
        AuthJSON["server/data/mcp-auth.json"]
    end

    subgraph External["External Live Services"]
        Swiggy["Swiggy Food MCP (mcp.swiggy.com/food)"]
        Geo["OpenStreetMap Nominatim"]
        Fallback["Structured Fallback Schema"]
    end

    Nav --> UI
    UI -->|"fetch /api/*"| API
    Bar -->|"POST /api/orders"| API
    UI -.->|"cached location, auth & hostels"| LS
    API --> Store
    Store <--> JSON
    API -->|"POST /api/mcp/invoke"| Bridge
    API -->|"POST /api/mcp/location/search"| Geo
    Bridge <--> AuthJSON
    Bridge -->|"OAuth 2.1 + PKCE (LIVE)"| Swiggy
    Bridge -->|"timeout / unauthenticated"| Fallback
    Bridge -->|"mode + latency + structuredContent"| MCPUI
```

### 2. End-to-End Student Journey

```mermaid
sequenceDiagram
    actor Student
    participant App as "CampusDrop UI"
    participant API as "Express API"
    participant MCP as "Swiggy Food MCP"
    participant Store as "store.json"

    Student->>App: Allow GPS or Enter City / Campus
    App->>API: POST /api/mcp/location (or /location/search)
    Student->>App: Select Hostel (H1-H13) & Slot
    App->>App: Step 1 complete -> Continue to Live Menu

    App->>MCP: POST /api/mcp/invoke (fetch_campus_menu)
    MCP-->>App: Real nearby restaurants & dishes (LIVE)
    Student->>App: Filter (Craving / Veg / Kitchen) & Add Dishes
    App-->>Student: StickyOrderBar slides up with live fee math & split

    Student->>App: Click Place Order
    opt Not logged in yet
        App-->>Student: Open AuthModal (Quick Demo Login / Student Details)
        Student->>API: POST /api/auth/login
        API->>Store: Save student profile & session token
    end

    App->>API: POST /api/orders (with student + pricing breakdown)
    API->>Store: Increment hostel pool, assign rider, save stageTimestamps
    Store-->>API: Batch Code (e.g. CD-H7-942)
    App->>App: Auto-route to Live Track + Animated Route + White QR Pass

    loop Auto-Simulate (5s) or Manual
        App->>API: PATCH /api/orders/:code/stage
        API->>Store: Record HH:MM timestamp
        App->>MCP: Log track_batch_stage
    end

    Student->>App: Confirm Pickup Received
    App->>API: POST /api/orders/:code/pickup
    API-->>App: Status = PICKED_UP (Celebration Banner)
```

### 3. Order & Delivery Lifecycle

```mermaid
stateDiagram-v2
    [*] --> BatchLocked: "POST /api/orders"
    BatchLocked --> KitchenPreparing: "PATCH stage = 1 (HH:MM)"
    KitchenPreparing --> RiderEnRoute: "PATCH stage = 2 (HH:MM)"
    RiderEnRoute --> AtHostelGate: "PATCH stage = 3 (HH:MM)"
    AtHostelGate --> PickedUp: "POST /pickup (QR Scanned)"
    PickedUp --> [*]
```

---

## Core Features

### 1. Step-by-Step User Flow & Top Navigation (`src/components/layout/TopNav.tsx`)
- **Flow Progress Stepper:** `1. Campus & Hostel` → `2. Menu & Cart` → `3. Live Track` with lime checkmarks for completed steps (plus compact mobile strip).
- **Active Selection Pill:** Displays `Hostel X · Slot Drop · City` and jumps back to Drop on click.
- **Secondary Pills:** Subtle `Ops`, `MCP`, **Student Profile / Login Pill**, and Cart counter on the right.

### 2. Student Login & Profile Session (`src/components/AuthModal.tsx`)
- Distinct from Swiggy MCP OAuth (**"Swiggy Live Data (OTP)"**).
- Fields: **Full Name**, **Phone / College Email**, **Default Hostel (`H1–H13`)**, and **Room Number**.
- 1-click **Quick Demo Student Login** for fast hackathon walkthroughs.
- Persists in `localStorage` + Zustand (`src/store/useCampusStore.ts`) and backend (`POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`).
- Automatically prompts before checkout if logged out and attaches `student: { name, phone, hostel, room }` to every order.

### 3. Live Location-Based Drop Selection (`src/pages/DropPage.tsx`, `src/components/mcp/SwiggyAddressBar.tsx`)
- **No hardcoded default city** — auto-detects browser GPS or lets users enter any city/campus name (geocoded via OpenStreetMap Nominatim).
- Shows live `mcp.swiggy.com/food` connection state, `addressId` or active location label, **`Use GPS`**, **`City / Campus + Enter`**, **`get_addresses`**, and **`Swiggy Live Data (OTP)`** / **`Inspect Swiggy Live Data`**.
- **Hostels 1–13 Grid** hydrated from `GET /api/hostels` with live fill counts, density bars, and overflow rider spawning.
- **3 Delivery Windows** (*Late Study 10:30 PM*, *Midnight Drop 12:00 AM*, *Dawn Bite 1:30 AM*) displaying persistent countdowns and **real dynamically calculated delivery fee badges** (e.g., `₹0 Fee`, `₹9 Fee`, `-%` off).
- Clear **"Continue to Live Menu →"** primary CTA.

### 4. Live Swiggy Food Menu & Sticky Order Bar (`src/pages/MenuPage.tsx`, `src/components/StickyOrderBar.tsx`)
- Pulls **real nearby Swiggy restaurants and dishes** directly from `https://mcp.swiggy.com/food` (`search_restaurants` + `search_menu`), reading `result.structuredContent`.
- Works even if the connected Swiggy account has `0` saved addresses by passing live `latitude` / `longitude`.
- **Quick Craving chips** (`Biryani`, `Pizza`, `Burger`, `Momos`, `Coffee`, `Dosa`), **Veg Only toggle** (`vegFilter: 1`), **Restaurants Near Campus carousel**, **Category pills**, **Kitchen pills**, and **Live Search + Enter**.
- Selected dish cards highlight with a `#C6F432` ring glow, active quantity badge, and `− qty +` stepper.
- **Sticky Bottom Order Bar** slides up whenever the cart has items — showing item count, hostel+slot, live total & discounted delivery badge, inline **Roommate Split (`1–4` + Copy Split icon)**, **Review Cart**, and Electric Lime **Place Order · ₹{total}**.

### 5. Transparent Delivery Cost & Discount Engine (`src/engine/pricing.ts`, `server/store.js`)
- **Solo Baseline Fee:**
  `Solo Fee = ₹25 (Base Fare) + round(Distance km × ₹6/km) + Slot Surge (₹0 Late Study, +₹10 Midnight/Dawn)`
  - Each hostel (`H1–H13`) has its campus distance (`2.8 km – 4.1 km`).
- **Pooled Batch Share:**
  `Raw Pooled Fee = round(Solo Fee / Orders in Batch)`
- **Progressive Discount Tiers:**

| Orders in Batch | Tier Name | Student Delivery Fee |
|---|---|---|
| `1` | **Solo** | Full solo fee (`0%` off) |
| `2 – 4` | **Pooling** | `max(₹12, round(Solo / N))` |
| `5 – 9` | **Half Pool** | `max(₹9, round(Solo / N) - ₹2)` |
| `10+` & Subtotal `< ₹199` | **Super Batch** | `min(₹5, round(Solo / N))` |
| `10+` & Subtotal `≥ ₹199` | **Zero-Fee Drop** | **`₹0 FREE` (`100%` off)** |

- Shown live inside **CartDrawer** (expandable *"How delivery fee is calculated"* + pool tier bar + `nextTierHint`), **StickyOrderBar**, **DropPage slot cards**, **TrackPage**, and an interactive **Ops Calculator**.

### 6. Live Order Tracking & High-Contrast QR Pass (`src/pages/TrackPage.tsx`)
- **Animated Campus Route Map:** `Kitchen ───🛵─── Campus Gate ─── Hostel H{X} Gate` with smoothly moving scooter icon, pulsing lime indicator, and live 1-second **Countdown ETA**.
- **4-Stage Interactive Timeline** with exact `HH:MM` timestamps persisted in `store.json` via `PATCH /api/orders/:code/stage`.
- **Auto-Simulate Live Delivery** toggle (advances stages every 5 seconds hands-free) + manual **Next Stage** button.
- **Assigned Pooled Rider Card:** Rider name, rating, bike number, batch fill (`X/15 pooled`), saved fee, plus working **Ping Rider** and **Share Live Status** buttons.
- **High-Contrast White QR Gate Pickup Pass** (`qrcode.react`) encoding `{ batch, student, room, hostel, slot, items, total }`, showing Student Name, Room No, Hostel Gate, Batch Code, Split Share, and **Copy Roommate Split**.
- **Confirm Pickup Received** (`POST /api/orders/:code/pickup`) triggers a clean **"Order Delivered · You saved ₹X!"** celebration banner + **"Start New Order →"**.
- **Recent Campus Batches** order history section from `GET /api/orders`.

### 7. Ops Unit Economics Dashboard (`src/pages/OpsPage.tsx`)
- 4 live KPI cards from `GET /api/ops/metrics`: **Delivery Cost / Order %**, **Avg Batch Size**, **Hostels Active (`13/13`)**, and **Rider Earnings / Hr %**.
- **13-Column Hostel Batch Intensity Visualizer** with hover telemetry strip, aligned `25%–100%` gridlines, `< 80%` / `≥ 80%` legend, horizontal mobile scroll, and click-to-switch hostel.
- **Simulate Peak Surge** calling `POST /api/mcp/invoke` (`optimize_rider_pool`).
- **Legacy Solo vs. CampusDrop Pooled** comparison card.
- **Interactive Delivery Cost & Discount Calculator** (sliders for `Batch Size 1–15`, `Distance 1–6 km`, and `Midnight Surge`).
- **Swiggy Food MCP Bridge strip** displaying live connection status, active region, **Total Calls**, and **Live Calls**.

### 8. Swiggy MCP Live Inspector & Demo Controls
- **Swiggy MCP Live Drawer** (`src/components/drawers/McpInspectorDrawer.tsx`): OAuth 2.1 + PKCE login button (`Swiggy Live Data (OTP)`), `Test get_addresses`, `Disconnect`, untruncated tool names, `LIVE` / `SIMULATED` badges, actual latency in `ms`, and raw JSON payloads.
- **Custom SVG Favicon** (`public/favicon.svg`): Obsidian + Electric Lime drop-pin mark.
- **Shortcuts:** `D` (toggle `DemoControlPanel`), `Shift + Alt + R` (`POST /api/demo/reset`).

---

## Tech Stack & Folder Structure

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS 3, `lucide-react`, `qrcode.react`, `zustand`
- **Backend:** Node.js, Express, CORS, `dotenv`, `@modelcontextprotocol/sdk` (v1.32.3)
- **Design:** Obsidian (`#060608`, `#0C0D10`, `#131418`) + Electric Lime (`#C6F432`), fonts `Cormorant Garamond` / `Inter` / `JetBrains Mono`
- **Tests:** Vitest (`10/10` unit tests passing)

```text
.
├── public/
│   └── favicon.svg                 # Custom Obsidian + Lime CampusDrop icon
├── server/
│   ├── index.js                    # Express API, OAuth 2.1, auth & order routes
│   ├── mcpClient.js                # Live Swiggy Food MCP client + fallback + geocoder
│   ├── store.js                    # Hostels, orders, pricing, riders, auth sessions
│   └── data/                       # Runtime JSON files (gitignored)
│       ├── store.json
│       └── mcp-auth.json
├── src/
│   ├── App.tsx                     # Root state, auto-GPS, auth, MCP & routing
│   ├── data/campusData.ts          # Shared TypeScript interfaces & constants
│   ├── engine/
│   │   ├── batching.ts             # Batch lifecycle & grouping helpers
│   │   ├── batching.test.ts        # 5 unit tests
│   │   ├── pricing.ts              # Transparent delivery fee & discount formula
│   │   ├── pricing.test.ts         # 5 unit tests
│   │   └── simulator.ts            # Time-stage simulation helpers
│   ├── services/api.ts             # Typed REST client for /api/*
│   ├── store/useCampusStore.ts     # Zustand store (student session + demo state)
│   ├── pages/
│   │   ├── DropPage.tsx            # Hero, address bar, Hostels 1–13 & slots
│   │   ├── MenuPage.tsx            # Live Swiggy restaurants, dishes & filters
│   │   ├── TrackPage.tsx           # Route map, ETA, rider card, QR pass & history
│   │   └── OpsPage.tsx             # KPIs, 13-bar chart, calculator & MCP telemetry
│   └── components/
│       ├── AuthModal.tsx           # Student Login modal + Quick Demo Login
│       ├── StickyOrderBar.tsx      # Slide-up bottom bar with inline split & CTA
│       ├── common/                 # GeometricQR, LayerLiftCard, ScrollReveal, SnowfallCanvas, ToastBanner
│       ├── demo/                   # DemoControlPanel (D)
│       ├── drawers/                # CartDrawer, McpInspectorDrawer
│       ├── layout/                 # TopNav (Flow Stepper + Active Pill + Auth)
│       └── mcp/                    # SwiggyAddressBar
├── .env.example
├── .gitignore
├── DEMO_RUNBOOK.md
├── vite.config.ts
└── package.json
```

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure `.env` (Optional)
Copy `.env.example` to `.env`:

```env
SWIGGY_MCP_URL=https://mcp.swiggy.com/food
SWIGGY_MCP_TOKEN=
SWIGGY_MCP_REDIRECT_URI=http://localhost:3001/api/mcp/oauth/callback
DEMO_FALLBACK_MODE=true
PORT=3001
```

You do **not** need a pre-registered Client ID on `http://localhost` — Dynamic Client Registration + OAuth 2.1 with PKCE works directly via the **`Swiggy Live Data (OTP)`** button inside the app.

### 3. Run Frontend + Backend (1 Command)
```bash
npm run dev
```
- **Frontend (Vite):** `http://localhost:5173`
- **Backend API & MCP Bridge:** `http://localhost:3001`

---

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/auth/login` | Save/update student profile & return session token |
| `GET` | `/api/auth/me` | Fetch active student profile by Bearer token |
| `POST` | `/api/auth/logout` | Clear active student session |
| `GET` | `/api/mcp/status` | Live/Fallback mode, active coords, tool list, call stats |
| `GET` | `/api/mcp/services` | Official Swiggy MCP service metadata |
| `POST` | `/api/mcp/location` | Set user GPS coordinates |
| `POST` | `/api/mcp/location/search` | Geocode city/campus name via Nominatim |
| `GET` | `/api/mcp/oauth/start` | Start OAuth 2.1 + PKCE + Dynamic Client Registration |
| `GET` | `/api/mcp/oauth/callback` | Exchange auth code for tokens & run `get_addresses` |
| `POST` | `/api/mcp/oauth/disconnect` | Clear saved Swiggy MCP OAuth tokens |
| `POST` | `/api/mcp/invoke` | Run live Swiggy MCP tool (or fallback) & measure latency |
| `GET` | `/api/hostels` | Current state of Hostels `H1–H13` and 3 batch slots |
| `POST` | `/api/hostels/:id/join` | Increment slot fill & auto-spawn overflow rider if full |
| `GET` | `/api/orders` | Recent campus batch order history |
| `POST` | `/api/orders` | Persist order with student, rider, pricing & `stageTimestamps` |
| `GET` | `/api/orders/latest` | Most recently committed order |
| `PATCH` | `/api/orders/:code/stage` | Update stage (`0–3`) & persist `HH:MM` timestamp |
| `POST` | `/api/orders/:code/pickup` | Mark order as `PICKED_UP` |
| `GET` | `/api/ops/metrics` | Live unit-economics KPIs & per-hostel utilization |
| `POST` | `/api/demo/reset` | Reset pools, surge, and orders to fresh demo baseline |

---

## Scripts & Shortcuts

| Command | Action |
|---|---|
| `npm run dev` | Starts Express API (`3001`) + Vite frontend (`5173`) |
| `npm run typecheck` | Runs TypeScript check (`tsc -b`) |
| `npm test` | Runs Vitest unit tests (`batching.test.ts` + `pricing.test.ts` — 10 tests) |
| `npm run build` | Builds production bundle into `dist/` |
| `npm run preview` | Previews production build locally |

| Shortcut | Action |
|---|---|
| `D` | Open / collapse Demo Control Panel |
| `Shift + Alt + R` | Reset backend + frontend demo state (`POST /api/demo/reset`) |
