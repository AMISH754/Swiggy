import {
  MENU_CATALOG,
  computeOpsMetrics,
  getHostelById,
  getHostels,
} from './store.js'

const SWIGGY_MCP_URL = process.env.SWIGGY_MCP_URL?.trim() || ''
const SWIGGY_MCP_TOKEN = process.env.SWIGGY_MCP_TOKEN?.trim() || ''
const DEMO_FALLBACK_MODE = process.env.DEMO_FALLBACK_MODE !== 'false'

const AVAILABLE_TOOLS = [
  'get_hostel_batch',
  'fetch_campus_menu',
  'update_batch_cart',
  'verify_cart_offers',
  'commit_batch_order',
  'track_batch_stage',
  'optimize_rider_pool',
]

export function getMcpStatus() {
  const hasLiveConfig = Boolean(SWIGGY_MCP_URL)
  return {
    connected: hasLiveConfig,
    mode: hasLiveConfig ? 'LIVE' : 'SIMULATED_FALLBACK',
    endpointConfigured: hasLiveConfig,
    fallbackEnabled: DEMO_FALLBACK_MODE,
    tools: AVAILABLE_TOOLS,
    timestamp: new Date().toISOString(),
  }
}

async function callLiveSwiggyMcp(tool, params) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 3500)

  try {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    }
    if (SWIGGY_MCP_TOKEN) {
      headers.Authorization = `Bearer ${SWIGGY_MCP_TOKEN}`
    }

    const res = await fetch(SWIGGY_MCP_URL, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'tools/call',
        params: {
          name: tool,
          arguments: params || {},
        },
      }),
    })

    if (!res.ok) {
      throw new Error(`Swiggy MCP HTTP ${res.status}`)
    }

    const data = await res.json()
    return data?.result ?? data
  } finally {
    clearTimeout(timeoutId)
  }
}

function buildFallbackResponse(tool, params = {}) {
  const cleanTool = String(tool).replace(/^swiggy_mcp\./, '')
  const hostel = getHostelById(params.hostel_id || params.hostelId || 'H7') || getHostels()[6]

  switch (cleanTool) {
    case 'get_hostel_batch':
      return {
        hostel_id: hostel.id,
        hostel_name: hostel.name,
        drop_point: hostel.wing,
        pool_fill: `${hostel.fill}/${hostel.cap}`,
        active_riders: hostel.riders,
        density_pct: hostel.density,
        delivery_fee_inr: 0,
      }

    case 'fetch_campus_menu':
    case 'search_restaurants': {
      const q = String(params.query || '').trim().toLowerCase()
      const category = String(params.category || 'All')
      const filtered = MENU_CATALOG.filter((item) => {
        const matchesCat = category === 'All' || item.category === category
        const matchesQ =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.restaurant.toLowerCase().includes(q)
        return matchesCat && matchesQ
      })
      return {
        hostel_id: hostel.id,
        batch_slot: params.batch_slot || `${hostel.slots[0].title} (${hostel.slots[0].time})`,
        eligible_kitchens: new Set(filtered.map((m) => m.restaurant)).size,
        fee_waived_inr: 45,
        items: filtered,
      }
    }

    case 'update_batch_cart':
      return {
        hostel_id: hostel.id,
        item: params.item || 'Campus Dish',
        price_inr: params.price_inr ?? 0,
        action: params.action || 'ADD',
        cart_eligible_for_free_drop: true,
        delivery_fee_inr: 0,
      }

    case 'verify_cart_offers':
      return {
        hostel_id: hostel.id,
        applied_offer: 'CAMPUSDROP_ZERO_FEE',
        delivery_fee_waived_inr: 45,
        status: 'VERIFIED',
      }

    case 'commit_batch_order':
      return {
        batch_code: params.batch_code || `CD-${hostel.id}-942`,
        hostel: hostel.name,
        slot: params.slot || hostel.slots[0].time,
        items: params.items ?? 1,
        total_inr: params.total_inr ?? 0,
        split_between: params.split_between ?? 1,
        delivery_fee_inr: 0,
        status: 'BATCH_LOCKED',
      }

    case 'track_batch_stage':
      return {
        batch_code: params.batch_code || `CD-${hostel.id}-942`,
        hostel_id: hostel.id,
        stage: params.stage ?? 0,
        stage_label: params.stage_label || 'Batch Locked',
        eta_mins: params.stage === 3 ? 0 : Math.max(0, 18 - (params.stage ?? 0) * 5),
      }

    case 'optimize_rider_pool': {
      const metrics = computeOpsMetrics()
      return {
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
        tool: cleanTool,
        status: 'OK',
        echo: params,
      }
  }
}

export async function invokeMcpTool(tool, params = {}) {
  const start = performance.now()
  const cleanTool = String(tool || 'get_hostel_batch').replace(/^swiggy_mcp\./, '')
  const canonicalTool = `swiggy_mcp.${cleanTool}`

  if (SWIGGY_MCP_URL) {
    try {
      const data = await callLiveSwiggyMcp(cleanTool, params)
      const latency = Math.max(1, Math.round(performance.now() - start))
      return {
        ok: true,
        mode: 'LIVE',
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
          tool: canonicalTool,
          latency,
          error: err.message,
          timestamp: new Date().toISOString(),
        }
      }
      console.warn(`[mcpClient] Live MCP unreachable (${err.message}), falling back cleanly.`)
    }
  }

  // Slight realistic simulated MCP delay so latency reflects actual backend execution
  await new Promise((r) => setTimeout(r, 18 + Math.floor(Math.random() * 28)))
  const data = buildFallbackResponse(cleanTool, params)
  const latency = Math.max(1, Math.round(performance.now() - start))

  return {
    ok: true,
    mode: 'FALLBACK',
    tool: canonicalTool,
    latency,
    data,
    timestamp: new Date().toISOString(),
  }
}
