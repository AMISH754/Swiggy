# CampusDrop · BIT Mesra, Ranchi — Swiggy Food for Thought 2.0

**Zero-fee pooled hostel gate deliveries across BIT Mesra (Ranchi, Jharkhand · `835215`) powered by the official [Swiggy MCP Builders](https://mcp.swiggy.com/builders/) multi-server ecosystem.**

CampusDrop solves high solo delivery fees (`₹45`/order) and late-night hostel gate congestion by pooling student orders across **BIT Mesra Hostels 1–13 (`H1–H13`)** into scheduled delivery windows — spanning on-campus canteens, Mesra / BIT More eateries, and the Booty More / Neori Swiggy corridor — with **Swiggy Food**, **Instamart**, and **Dineout** MCP integration, roommate bill splitting, a scannable QR gate pass, and live unit-economics telemetry.

> **Confidentiality Notice:** Per the Swiggy Food for Thought 2.0 competition rules, keep this repository **private** and do not publicly publish or showcase the prototype or materials without prior approval from Swiggy.

---

## Swiggy MCP Builders Integration (`https://mcp.swiggy.com/builders/`)

Built against Swiggy's **Streamable HTTP JSON-RPC 2.0** MCP specification (`initialize` with `Mcp-Session-Id`, `tools/list`, `tools/call`, SSE & JSON parsing, **OAuth 2.1 with PKCE**):

| Server | Endpoint | Integration in CampusDrop |
|---|---|---|
| **Swiggy Food** | `https://mcp.swiggy.com/food` | `get_addresses`, `search_restaurants`, `search_menu`, `update_cart`, `fetch_coupons`, `get_payment_options`, `confirm_order`, `track_order`, plus CampusDrop pooling extensions (`get_hostel_batch`, `optimize_rider_pool`) |
| **Swiggy Instamart** | `https://mcp.swiggy.com/im` | `search_products`, `your_go_to_items`, `update_cart` — late-night study essentials (`Maggi 4-Pack`, `Red Bull`, `Nescafé Can`, exam stationery) under the **Instamart** tab |
| **Swiggy Dineout** | `https://mcp.swiggy.com/dineout` | `search_restaurants_dineout`, `get_available_slots` — nearby cafes & group dinner venues around BIT Mesra & Booty More |
| **Swiggy Scenes** | `https://mcp.swiggy.com/scenes` | Registered in the MCP console for future Ranchi campus fest / weekend discovery |

> **Live vs. Fallback:** When `SWIGGY_MCP_TOKEN` is unset (no OAuth 2.1 Bearer token), `DEMO_FALLBACK_MODE=true` transparently returns structured BIT Mesra (`23.41667°N, 85.44028°E`, PIN `835215`) Swiggy-schema responses tagged `SIMULATED`.

---

## BIT Mesra, Ranchi Campus Coverage

- **Location Context:** Birla Institute of Technology, Mesra, Ranchi, Jharkhand — `835215` (`23.41667° N, 85.44028° E`)
- **Hostels Covered (`H1–H13`):**
  - `H1–H4` (Boys' — Older Quad, Architecture Rd, Main Academic Cluster, Sports & Canteen Rd)
  - `H5–H7` (Boys' / PG — Mid-Campus Athletic Field, Workshops & Labs Wing, Student Corridor / Dispensary)
  - `H8–H9` (Girls' Cluster — Co-op Store & Library Path)
  - `H10–H13` (Outer Grid / East Field, Periphery Rd, North-East Residential, Lecture Hall / CSE Wing)
  - *Phase 2 expansion ready for Hostel 14 (Reshma Patel Girls' Hostel).*
- **Curated Campus & Nearby Restaurants / Cafes:**
  - **On Campus:** IC Arena · Inner Canteen, Outer Canteen, Sharma Ji Canteen, Nescafé BIT Mesra, Night Canteen BIT, Apni Rasoi Campus
  - **Mesra / BIT More (`1.1–2.2 km`):** Attitude Cafe & Restaurant Nxt, Mesra Food Corner, Amal Kolkata Royal Biryani, Kabab E Biryani, Desi Chaap Di Hatti, Wok Republic Mesra, Italian Pizza Hub, Dev Misthan Mesra, Johar Restaurant, Khalsa Punjabi Hotel
  - **Booty More & Neori (`4.3–6.4 km`):** Biryani By Kilo, Biryani 360, Wow! Momo, One Bite (Booty More & Neori), Taste Ride Cafe & Restro, Jungli Restaurant
  - **Dineout Nearby (`mcp.swiggy.com/dineout`):** Attitude Cafe & Restaurant Nxt, Jungli Restaurant, Hari Ratan Restaurant, Wooden Spoon Restaurant, Hotel Ashoka

---

## Quick Start

```bash
npm install
cp .env.example .env   # Optional: add SWIGGY_MCP_TOKEN for live OAuth 2.1 calls
npm run dev            # Boots Express API (:3001) + Vite frontend (:5173)
```

### Scripts
- `npm run dev` — Full-stack dev server (`:3001` + `:5173`)
- `npm run typecheck` — TypeScript check (`tsc -b`)
- `npm test` — Vitest unit tests (`src/engine/batching.test.ts`)
- `npm run build` — Production build into `dist/`

### REST API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check (`campus: "BIT Mesra"`) |
| `GET` | `/api/campus` | BIT Mesra coordinates, zones, restaurant directory, Dineout & Instamart counts |
| `GET` | `/api/restaurants?zone=&q=` | Live zone/keyword search across campus & nearby Ranchi eateries |
| `GET` | `/api/mcp/status` | Multi-server Swiggy MCP Builders registry, protocol & BIT Mesra location context |
| `GET` | `/api/mcp/tools?server=food|im|dineout|scenes` | `tools/list` catalog discovery (live when tokenized, manifest fallback otherwise) |
| `POST` | `/api/mcp/invoke` | JSON-RPC `tools/call` across Food, Instamart, Dineout, and CampusDrop tools |
| `GET` | `/api/hostels` | Live state of BIT Mesra Hostels `H1–H13` |
| `POST` | `/api/hostels/:id/join` | Increment pool fill & spawn overflow rider if full |
| `POST` | `/api/orders` | Commit order (`CD-BIT-H7-942`) & update hostel pool |
| `GET` | `/api/orders/latest` | Latest committed order for the Gate Pickup Pass |
| `PATCH` | `/api/orders/:code/stage` | Persist 4-stage delivery timeline updates |
| `GET` | `/api/ops/metrics` | Unit economics & per-hostel utilization metrics |
| `POST` | `/api/demo/reset` | Reset all 13 BIT Mesra pools, orders, and surge state |

### Demo Controls
- **`D`**: Toggle floating Demo Control Panel (time simulation, `+1`/`+5` orders, view switcher).
- **`Shift + Alt + R`**: Reset backend + frontend state cleanly between takes.
- **Dummy Student Auth (zero DB):** Seeded `btech10247.23@bitmesra.ac.in` / `campus123` (`H7`), plus **Sign Up** for any `H1–H13` hostel with **Quick Fill**.
