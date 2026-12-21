# CampusDrop — Demo Video Runbook

Swiggy Food for Thought 2.0 · Full-stack functional prototype walkthrough.

## 1-Command Startup

```bash
npm run dev
```

This boots both:
- **Express API + Swiggy MCP Bridge**: `http://localhost:3001`
- **Vite React Frontend**: `http://localhost:5173` (proxies `/api` to port `3001`)

To enable live Swiggy MCP calls, copy `.env.example` to `.env` and populate `SWIGGY_MCP_URL` and `SWIGGY_MCP_TOKEN`. When unset (or if unreachable), `DEMO_FALLBACK_MODE=true` automatically serves structured Swiggy-schema responses tagged `SIMULATED`.

## Reset Between Video Takes

Press **`Shift + Alt + R`** anywhere in the app to call `POST /api/demo/reset` and cleanly restore all 13 hostel pools, cart, tracker, and Ops metrics.

## 6-Click Walkthrough Script (2–3 min)

1. **Select Hostel 7** on the **Drop** tab (`13/15 →` live pool status) — opens the Swiggy MCP event stream with `swiggy_mcp.get_hostel_batch`.
2. **Click Late Study (10:30 PM)** batch slot — routes to **Menu** and calls `fetch_campus_menu`.
3. **Search & Add Dishes** — filter via the minimal search bar (e.g., `Biryani`), add items, and open the **Batch Cart** drawer.
4. **Split with Roommates & Copy Link** — select `2` students (`₹X / each`), click **Copy Split Link** (lime checkmark confirmation), then click **Join Hostel 7 Batch** (`POST /api/orders`, persists pool increment `13/15 → 14/15`, generates batch code `CD-H7-942`, routes to **Track**).
5. **Show Scannable QR & Advance Stages** — scan the Gate Pickup Pass QR code with a phone camera, then click **Simulate Next Stage** (`PATCH /api/orders/:code/stage`) to walk through the 4-stage timeline.
6. **Open Ops & Simulate Peak Surge** — switch to **Ops** to show Hostel 7's updated bar & live unit-economics KPIs, then toggle **Simulate Peak Surge** (`optimize_rider_pool`). Open **Swiggy MCP Live** drawer to show the full real backend JSON stream and latencies.
