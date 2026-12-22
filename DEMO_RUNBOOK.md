# CampusDrop — BIT Mesra, Ranchi · Demo Video Runbook

Swiggy Food for Thought 2.0 · Full-stack functional prototype integrated with **Swiggy MCP Builders** (`https://mcp.swiggy.com/builders/`).

## 1-Command Startup

```bash
npm run dev
```

This boots both:
- **Express API + Swiggy MCP Builders Bridge**: `http://localhost:3001`
- **Vite React Frontend**: `http://localhost:5173` (proxies `/api` to port `3001`)

To enable live Swiggy MCP calls (`mcp.swiggy.com/food`, `/im`, `/dineout`), copy `.env.example` to `.env` and populate `SWIGGY_MCP_TOKEN` with an OAuth 2.1 PKCE Bearer token. When unset (or unreachable), `DEMO_FALLBACK_MODE=true` automatically serves structured BIT Mesra (`23.41667, 85.44028`, `835215`) Swiggy-schema responses tagged `SIMULATED`.

## Reset Between Video Takes

Press **`Shift + Alt + R`** anywhere in the app to call `POST /api/demo/reset` and cleanly restore all 13 BIT Mesra hostel pools, cart, tracker, and Ops metrics.

## Walkthrough Script (2–3 min)

1. **Student Login / Sign Up** — Sign up with `@bitmesra.ac.in` (e.g., Priya Nair · `H8`, Girls' Cluster) or click **Quick Fill** to sign in as Aarav Sharma (`btech10247.23@bitmesra.ac.in` · `H7`).
2. **Select Hostel 7 on Drop** — Highlight BIT Mesra `H1–H13` (Boys' / Girls' clusters, `23.4167°N, 85.4403°E`), click **Hostel 7**, then choose **Late Study (10:30 PM)** -> triggers `swiggy_food.search_menu`.
3. **Explore Campus & Nearby Kitchens** — Filter by area (`On Campus`, `Mesra / BIT More`, `Booty More`, `Neori`), show **IC Arena**, **Sharma Ji Canteen**, **Nescafé BIT Mesra**, **Amal Kolkata Royal Biryani**, **Attitude Cafe**, **Biryani By Kilo**, **Wow! Momo**, click **Instamart** (`mcp.swiggy.com/im`), and toggle **Dineout Nearby** (`mcp.swiggy.com/dineout`) to check table slots.
4. **Batch Cart & Roommate Split** — Open **Batch Cart**, pick `2` students (`₹X / each`), click **Copy Split Link**, then click **Join Hostel 7 Batch** (`POST /api/orders`, generates `CD-BIT-H7-942`, invokes `swiggy_food.confirm_order`, routes to **Track**).
5. **Show Scannable QR & Advance Stages** — Highlight **BIT Mesra Gate Pickup Pass** QR code + Pass Holder, click **Simulate Next Stage** across all 4 stages (`swiggy_food.track_order`).
6. **Ops & Swiggy MCP Builders Console** — Switch to **Ops**, toggle **Simulate Peak Surge** (`optimize_rider_pool`), then open **Swiggy MCP Live** drawer to show the 4 official Swiggy MCP Builders servers (`Food`, `Instamart`, `Dineout`, `Scenes`), `Tools` discovery (`tools/list`), and live JSON event stream with round-trip latency in `ms`.
