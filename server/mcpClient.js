import {
  CAMPUS_META,
  DINEOUT_CATALOG,
  MENU_CATALOG,
  computeOpsMetrics,
  getHostelById,
  getHostels,
  getRestaurantsSummary,
} from './store.js'

const SWIGGY_MCP_TOKEN = process.env.SWIGGY_MCP_TOKEN?.trim() || ''
const DEMO_FALLBACK_MODE = process.env.DEMO_FALLBACK_MODE !== 'false'

/**
 * Official Swiggy MCP Builders servers (https://mcp.swiggy.com/builders/)
 * Transport: Streamable HTTP JSON-RPC 2.0 + OAuth 2.1 with PKCE
 */
export const SWIGGY_MCP_SERVERS = {
  food: {
    id: 'food',
    label: 'Swiggy Food',
    url: process.env.SWIGGY_MCP_FOOD_URL?.trim() || process.env.SWIGGY_MCP_URL?.trim() || 'https://mcp.swiggy.com/food',
    auth: 'OAuth 2.1 PKCE',
    toolCount: 20,
    tools: [
      { name: 'get_addresses', stage: 'Discover', description: 'List saved BIT Mesra hostel delivery addresses' },
      { name: 'create_address', stage: 'Discover', description: 'Create hostel gate drop-off address pin (835215)' },
      { name: 'search_restaurants', stage: 'Discover', description: 'Discover campus & nearby Ranchi restaurants by lat/lng' },
      { name: 'get_restaurant_menu', stage: 'Discover', description: 'Fetch full menu items for a restaurant ID' },
      { name: 'search_menu', stage: 'Discover', description: 'Search dishes across BIT Mesra, Mesra & Booty More' },
      { name: 'get_cart', stage: 'Cart', description: 'Read server-side Swiggy Food cart & bill breakdown' },
      { name: 'update_cart', stage: 'Cart', description: 'Add/update dish quantities, variants, and add-ons' },
      { name: 'clear_cart', stage: 'Cart', description: 'Clear active Food cart before switching hostel batch' },
      { name: 'fetch_coupons', stage: 'Offers', description: 'List eligible coupons including CAMPUSDROP_ZERO_FEE' },
      { name: 'apply_food_coupon', stage: 'Offers', description: 'Apply coupon / ₹45 delivery waiver to active cart' },
      { name: 'get_payment_options', stage: 'Payment', description: 'List UPI (GPay/PhonePe/Paytm), QR & COD options' },
      { name: 'check_payment_status', stage: 'Payment', description: 'Verify pending UPI/QR payment completion' },
      { name: 'confirm_order', stage: 'Payment', description: 'Commit order transition PENDING_PAYMENT → PLACED' },
      { name: 'get_orders', stage: 'Track', description: 'Fetch past and active hostel orders' },
      { name: 'track_order', stage: 'Track', description: 'Stream live kitchen/rider ETA to BIT Mesra gate' },
      { name: 'report_error', stage: 'Support', description: 'Report order or MCP tool fault' },
      // CampusDrop orchestration extensions
      { name: 'get_hostel_batch', stage: 'CampusDrop', description: 'Query live H1–H13 hostel pool fill & riders' },
      { name: 'optimize_rider_pool', stage: 'CampusDrop', description: 'Rebalance riders across H1–H13 during peak surge' },
    ],
  },
  im: {
    id: 'im',
    label: 'Swiggy Instamart',
    url: process.env.SWIGGY_MCP_IM_URL?.trim() || 'https://mcp.swiggy.com/im',
    auth: 'OAuth 2.1 PKCE',
    toolCount: 16,
    tools: [
      { name: 'get_addresses', stage: 'Discover', description: 'Resolve active BIT Mesra hostel pin' },
      { name: 'search_products', stage: 'Discover', description: 'Search 40k+ SKUs (snacks, Maggi, Red Bull, exam kits)' },
      { name: 'your_go_to_items', stage: 'Discover', description: 'Student repeat essentials for late-night study' },
      { name: 'get_cart', stage: 'Cart', description: 'Read active Instamart quick-commerce cart' },
      { name: 'update_cart', stage: 'Cart', description: 'Add/remove Instamart SKUs in pooled drop' },
      { name: 'clear_cart', stage: 'Cart', description: 'Empty Instamart cart' },
      { name: 'get_payment_options', stage: 'Payment', description: 'Fetch UPI/COD payment options' },
      { name: 'check_payment_status', stage: 'Payment', description: 'Poll payment completion state' },
      { name: 'confirm_order', stage: 'Payment', description: 'Confirm Instamart order placement' },
      { name: 'checkout', stage: 'Payment', description: 'Trigger Instamart Mesra dark-store checkout' },
      { name: 'get_orders', stage: 'Track', description: 'Retrieve recent Instamart drops' },
      { name: 'track_order', stage: 'Track', description: 'Track 10-min delivery partner to hostel gate' },
      { name: 'report_error', stage: 'Support', description: 'Report missing item or delivery issue' },
    ],
  },
  dineout: {
    id: 'dineout',
    label: 'Swiggy Dineout',
    url: process.env.SWIGGY_MCP_DINEOUT_URL?.trim() || 'https://mcp.swiggy.com/dineout',
    auth: 'OAuth 2.1 PKCE',
    toolCount: 11,
    tools: [
      { name: 'search_restaurants_dineout', stage: 'Find', description: 'Find hangout cafes near BIT Mesra & Booty More' },
      { name: 'get_restaurant_details', stage: 'Find', description: 'Read ratings, cost-for-two & Dineout offers' },
      { name: 'render_restaurants_dineout', stage: 'Find', description: 'UI-ready restaurant card payload' },
      { name: 'get_available_slots', stage: 'Reserve', description: 'Check table slots for group dinners' },
      { name: 'create_cart', stage: 'Reserve', description: 'Prepare paid pre-book deal cart' },
      { name: 'book_table', stage: 'Reserve', description: 'Reserve table at Mesra / Booty More restaurant' },
      { name: 'get_payment_options', stage: 'Payment', description: 'List UPI/card options for booking offer' },
      { name: 'confirm_order', stage: 'Payment', description: 'Confirm reservation & bill discount' },
      { name: 'get_booking_status', stage: 'Manage', description: 'Fetch confirmed reservation status' },
      { name: 'check_payment_status', stage: 'Manage', description: 'Verify pre-book deal payment' },
      { name: 'report_error', stage: 'Support', description: 'Report booking or venue issue' },
    ],
  },
  scenes: {
    id: 'scenes',
    label: 'Swiggy Scenes',
    url: process.env.SWIGGY_MCP_SCENES_URL?.trim() || 'https://mcp.swiggy.com/scenes',
    auth: 'OAuth 2.1 PKCE',
    toolCount: 15,
    tools: [
      { name: 'search_events', stage: 'Discover', description: 'Upcoming Ranchi concerts, fests & weekend events' },
      { name: 'get_event_details', stage: 'Discover', description: 'Venue, passes & student group timing' },
    ],
  },
}

const sessionIds = new Map()

function inferServerForTool(cleanTool, explicitServer) {
  if (explicitServer && SWIGGY_MCP_SERVERS[explicitServer]) {
    return explicitServer
  }
  if (['search_products', 'your_go_to_items', 'checkout'].includes(cleanTool)) return 'im'
  if (
    ['search_restaurants_dineout', 'get_restaurant_details', 'get_available_slots', 'book_table', 'get_booking_status'].includes(cleanTool)
  ) {
    return 'dineout'
  }
  if (['search_events', 'get_event_details'].includes(cleanTool)) return 'scenes'
  return 'food'
}

export function getMcpStatus() {
  // Live calls to https://mcp.swiggy.com/* require an OAuth 2.1 PKCE Bearer token
  const hasLiveToken = Boolean(SWIGGY_MCP_TOKEN)
  const servers = Object.values(SWIGGY_MCP_SERVERS).map((srv) => ({
    id: srv.id,
    label: srv.label,
    url: srv.url,
    auth: srv.auth,
    toolCount: srv.toolCount,
    listedTools: srv.tools.length,
    mode: hasLiveToken ? 'LIVE_READY' : 'SIMULATED_FALLBACK',
  }))

  return {
    connected: hasLiveToken,
    mode: hasLiveToken ? 'LIVE' : 'SIMULATED_FALLBACK',
    protocol: 'MCP Streamable HTTP · JSON-RPC 2.0',
    authStandard: 'OAuth 2.1 with PKCE',
    buildersDocsUrl: 'https://mcp.swiggy.com/builders/',
    endpointConfigured: hasLiveToken,
    fallbackEnabled: DEMO_FALLBACK_MODE,
    location: {
      campus: CAMPUS_META.shortName,
      city: `${CAMPUS_META.city}, ${CAMPUS_META.state}`,
      pincode: CAMPUS_META.pincode,
      lat: CAMPUS_META.lat,
      lng: CAMPUS_META.lng,
    },
    servers,
    tools: SWIGGY_MCP_SERVERS.food.tools.map((t) => t.name),
    timestamp: new Date().toISOString(),
  }
}

function parseJsonOrSse(rawText) {
  const trimmed = rawText.trim()
  if (!trimmed) return {}
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return JSON.parse(trimmed)
  }
  // Parse Streamable HTTP SSE format (`event: message\ndata: {...}`)
  const dataLines = trimmed
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trim())
    .filter((chunk) => chunk && chunk !== '[DONE]')
  if (dataLines.length > 0) {
    return JSON.parse(dataLines[dataLines.length - 1])
  }
  throw new Error('Unexpected MCP response format')
}

async function sendMcpRpc(serverId, method, params) {
  const server = SWIGGY_MCP_SERVERS[serverId] || SWIGGY_MCP_SERVERS.food
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 3500)

  try {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      Authorization: `Bearer ${SWIGGY_MCP_TOKEN}`,
    }
    const cachedSession = sessionIds.get(server.id)
    if (cachedSession) {
      headers['Mcp-Session-Id'] = cachedSession
    }

    const res = await fetch(server.url, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method,
        params,
      }),
    })

    const nextSession = res.headers.get('mcp-session-id')
    if (nextSession) {
      sessionIds.set(server.id, nextSession)
    }

    if (!res.ok) {
      throw new Error(`Swiggy MCP HTTP ${res.status} on ${server.url}`)
    }

    const text = await res.text()
    const payload = parseJsonOrSse(text)
    if (payload?.error) {
      throw new Error(payload.error.message || 'MCP JSON-RPC error')
    }
    return payload?.result ?? payload
  } finally {
    clearTimeout(timeoutId)
  }
}

async function ensureMcpSession(serverId) {
  if (sessionIds.has(serverId)) return
  await sendMcpRpc(serverId, 'initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: {
      name: 'campusdrop-bit-mesra',
      version: '2.0.0',
    },
  })
}

export async function listMcpTools(serverId = 'food') {
  const key = SWIGGY_MCP_SERVERS[serverId] ? serverId : 'food'
  const server = SWIGGY_MCP_SERVERS[key]

  if (SWIGGY_MCP_TOKEN) {
    try {
      await ensureMcpSession(key)
      const res = await sendMcpRpc(key, 'tools/list', {})
      if (Array.isArray(res?.tools) && res.tools.length > 0) {
        return {
          ok: true,
          mode: 'LIVE',
          server: key,
          url: server.url,
          tools: res.tools,
        }
      }
    } catch (err) {
      if (!DEMO_FALLBACK_MODE) {
        return { ok: false, mode: 'LIVE', server: key, url: server.url, error: err.message, tools: [] }
      }
      console.warn(`[mcpClient] tools/list fallback on ${key}: ${err.message}`)
    }
  }

  return {
    ok: true,
    mode: 'FALLBACK',
    server: key,
    url: server.url,
    auth: server.auth,
    tools: server.tools,
  }
}

function buildFallbackResponse(cleanTool, params = {}) {
  const hostel = getHostelById(params.hostel_id || params.hostelId || 'H7') || getHostels()[6]
  const loc = {
    campus: CAMPUS_META.shortName,
    pincode: CAMPUS_META.pincode,
    lat: CAMPUS_META.lat,
    lng: CAMPUS_META.lng,
  }

  switch (cleanTool) {
    case 'get_addresses':
      return {
        ...loc,
        addresses: getHostels().map((h) => ({
          id: `BIT-${h.id}`,
          label: `${h.name} Gate (${h.type})`,
          landmark: h.wing,
          pincode: CAMPUS_META.pincode,
          lat: CAMPUS_META.lat,
          lng: CAMPUS_META.lng,
        })),
      }

    case 'get_hostel_batch':
      return {
        ...loc,
        hostel_id: hostel.id,
        hostel_name: hostel.name,
        hostel_type: hostel.type,
        drop_point: hostel.wing,
        pool_fill: `${hostel.fill}/${hostel.cap}`,
        active_riders: hostel.riders,
        density_pct: hostel.density,
        delivery_fee_inr: 0,
      }

    case 'search_restaurants':
    case 'get_restaurants': {
      const restaurants = getRestaurantsSummary(params.zone || 'All', params.query || '')
      return {
        ...loc,
        hostel_id: hostel.id,
        zone_filter: params.zone || 'All',
        total_restaurants: restaurants.length,
        restaurants,
      }
    }

    case 'fetch_campus_menu':
    case 'get_restaurant_menu':
    case 'search_menu': {
      const q = String(params.query || '').trim().toLowerCase()
      const category = String(params.category || 'All')
      const zone = String(params.zone || 'All')
      const filtered = MENU_CATALOG.filter((item) => {
        const matchesCat = category === 'All' || item.category === category
        const matchesZone = zone === 'All' || item.zone === zone
        const matchesQ =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.restaurant.toLowerCase().includes(q) ||
          item.zone.toLowerCase().includes(q)
        return matchesCat && matchesZone && matchesQ
      })
      return {
        ...loc,
        hostel_id: hostel.id,
        batch_slot: params.batch_slot || `${hostel.slots[0].title} (${hostel.slots[0].time})`,
        eligible_kitchens: new Set(filtered.map((m) => m.restaurant)).size,
        fee_waived_inr: 45,
        items: filtered,
      }
    }

    case 'search_products':
    case 'your_go_to_items': {
      const q = String(params.query || '').trim().toLowerCase()
      const imItems = MENU_CATALOG.filter(
        (m) => m.source === 'im' && (!q || m.name.toLowerCase().includes(q))
      )
      return {
        ...loc,
        store: 'Swiggy Instamart · Mesra Dark Store',
        eta_mins: 10,
        sku_count: imItems.length,
        products: imItems,
      }
    }

    case 'search_restaurants_dineout':
    case 'get_available_slots': {
      const targetId = params.restaurant_id
      const matches = targetId
        ? DINEOUT_CATALOG.filter((d) => d.id === targetId)
        : DINEOUT_CATALOG
      return {
        ...loc,
        corridor: 'BIT Mesra · H.B. Road · Booty More',
        total_venues: matches.length,
        restaurants: matches,
      }
    }

    case 'update_cart':
    case 'update_food_cart':
    case 'update_batch_cart':
      return {
        ...loc,
        hostel_id: hostel.id,
        item: params.item || 'BIT Campus Dish',
        restaurant: params.restaurant || 'IC ARENA · INNER CANTEEN',
        price_inr: params.price_inr ?? 0,
        action: params.action || 'ADD',
        cart_eligible_for_free_drop: true,
        delivery_fee_inr: 0,
      }

    case 'fetch_coupons':
    case 'verify_cart_offers':
    case 'apply_food_coupon':
      return {
        ...loc,
        hostel_id: hostel.id,
        applied_offer: 'CAMPUSDROP_ZERO_FEE',
        description: 'BIT Mesra Pooled Batch — ₹45 delivery fee waived',
        delivery_fee_waived_inr: 45,
        status: 'VERIFIED',
      }

    case 'get_payment_options':
      return {
        hostel_id: hostel.id,
        options: ['UPI (GPay / PhonePe / Paytm)', 'Scan QR at Hostel Gate', 'Split UPI Link', 'COD Fallback'],
        payable_delivery_fee_inr: 0,
      }

    case 'confirm_order':
    case 'commit_batch_order':
    case 'place_food_order':
      return {
        ...loc,
        batch_code: params.batch_code || `CD-BIT-${hostel.id}-942`,
        hostel: `${hostel.name} (${hostel.type})`,
        slot: params.slot || hostel.slots[0].time,
        items: params.items ?? 1,
        total_inr: params.total_inr ?? 0,
        split_between: params.split_between ?? 1,
        delivery_fee_inr: 0,
        status: 'PLACED_BATCH_LOCKED',
      }

    case 'track_order':
    case 'track_food_order':
    case 'track_batch_stage':
      return {
        ...loc,
        batch_code: params.batch_code || `CD-BIT-${hostel.id}-942`,
        hostel_id: hostel.id,
        drop_point: hostel.wing,
        stage: params.stage ?? 0,
        stage_label: params.stage_label || 'Batch Locked',
        eta_mins: params.stage === 3 ? 0 : Math.max(0, 18 - (params.stage ?? 0) * 5),
      }

    case 'optimize_rider_pool': {
      const metrics = computeOpsMetrics()
      return {
        ...loc,
        mode: metrics.peakSurge ? 'MIDNIGHT_PEAK_SURGE' : 'STANDARD_EVENING',
        hostels_covered: 13,
        pooled_riders: metrics.ridersPooled,
        avg_batch_size: metrics.avgBatchSize,
        avg_cost_reduction: `-${metrics.deliveryCostReductionPct}%`,
        rider_earnings_lift: `+${metrics.riderEarningsLiftPct}%`,
      }
    }

    default:
      return {
        ...loc,
        tool: cleanTool,
        status: 'OK',
        echo: params,
      }
  }
}

export async function invokeMcpTool(tool, params = {}, explicitServer) {
  const start = performance.now()
  const cleanTool = String(tool || 'get_hostel_batch').replace(/^swiggy_(?:mcp|food|im|dineout)\./, '')
  const serverId = inferServerForTool(cleanTool, explicitServer)
  const server = SWIGGY_MCP_SERVERS[serverId]
  const canonicalTool = `swiggy_${serverId}.${cleanTool}`

  const enrichedParams = {
    lat: CAMPUS_META.lat,
    lng: CAMPUS_META.lng,
    pincode: CAMPUS_META.pincode,
    ...params,
  }

  // Only attempt live Swiggy MCP when an OAuth 2.1 token is provided
  if (SWIGGY_MCP_TOKEN && !['get_hostel_batch', 'optimize_rider_pool'].includes(cleanTool)) {
    try {
      await ensureMcpSession(serverId)
      const data = await sendMcpRpc(serverId, 'tools/call', {
        name: cleanTool,
        arguments: enrichedParams,
      })
      const latency = Math.max(1, Math.round(performance.now() - start))
      return {
        ok: true,
        mode: 'LIVE',
        server: serverId,
        endpoint: server.url,
        tool: canonicalTool,
        latency,
        data,
        timestamp: new Date().toISOString(),
      }
    } catch (err) {
      if (!DEMO_FALLBACK_MODE) {
        const latency = Math.max(1, Math.round(performance.now() - start))
        return {
          ok: false,
          mode: 'LIVE',
          server: serverId,
          endpoint: server.url,
          tool: canonicalTool,
          latency,
          error: err.message,
          timestamp: new Date().toISOString(),
        }
      }
      console.warn(`[mcpClient] Live ${server.url} unreachable (${err.message}), using structured fallback.`)
    }
  }

  await new Promise((r) => setTimeout(r, 18 + Math.floor(Math.random() * 28)))
  const data = buildFallbackResponse(cleanTool, enrichedParams)
  const latency = Math.max(1, Math.round(performance.now() - start))

  return {
    ok: true,
    mode: 'FALLBACK',
    server: serverId,
    endpoint: server.url,
    tool: canonicalTool,
    latency,
    data,
    timestamp: new Date().toISOString(),
  }
}
