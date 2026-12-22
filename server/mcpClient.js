import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { auth, UnauthorizedError } from '@modelcontextprotocol/sdk/client/auth.js'
import {
  MENU_CATALOG,
  computeOpsMetrics,
  getHostelById,
  getHostels,
} from './store.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const AUTH_PATH = path.join(DATA_DIR, 'mcp-auth.json')

const DEFAULT_COORDS =
  process.env.CAMPUS_LAT && process.env.CAMPUS_LNG
    ? {
        latitude: Number(process.env.CAMPUS_LAT),
        longitude: Number(process.env.CAMPUS_LNG),
        label: process.env.CAMPUS_LABEL || `${Number(process.env.CAMPUS_LAT).toFixed(3)}, ${Number(process.env.CAMPUS_LNG).toFixed(3)}`,
        source: 'env',
      }
    : null

export const SWIGGY_MCP_SERVICES = {
  food: {
    id: 'food',
    label: 'Swiggy Food',
    shortLabel: 'Food',
    url: process.env.SWIGGY_MCP_URL?.trim() || 'https://mcp.swiggy.com/food',
    description: 'Live restaurant search, real menus & pooled hostel orders',
    primaryTools: ['get_addresses', 'search_restaurants', 'search_menu', 'get_restaurant_menu'],
  },
  im: {
    id: 'im',
    label: 'Instamart',
    shortLabel: 'Instamart',
    url: 'https://mcp.swiggy.com/im',
    description: 'Late-night study essentials & instant hostel drops',
    primaryTools: ['get_addresses', 'search_products', 'update_batch_cart'],
  },
  dineout: {
    id: 'dineout',
    label: 'Dineout',
    shortLabel: 'Dineout',
    url: 'https://mcp.swiggy.com/dineout',
    description: 'Student group table offers & wing dinners nearby',
    primaryTools: ['search_dineout_restaurants', 'get_table_offers'],
  },
  scenes: {
    id: 'scenes',
    label: 'Scenes',
    shortLabel: 'Scenes',
    url: 'https://mcp.swiggy.com/scenes',
    description: 'Campus nights, open mics & weekend group events',
    primaryTools: ['search_events', 'get_event_details'],
  },
}

const INSTAMART_CATALOG = [
  { id: 'im1', name: 'Red Bull Energy Drink (4 Pack)', restaurant: 'INSTAMART · 8 MIN', category: 'Drinks', price: 420, tag: 'Exam Fuel', service: 'im', source: 'SIMULATED' },
  { id: 'im2', name: 'Maggi Hot Heads Cup Noodles', restaurant: 'INSTAMART · 8 MIN', category: 'Quick Bites', price: 65, tag: '2 AM Classic', service: 'im', source: 'SIMULATED' },
  { id: 'im3', name: 'Dark Fantasy Choco Fills', restaurant: 'INSTAMART · 8 MIN', category: 'Quick Bites', price: 110, tag: 'Hostel Pack', service: 'im', source: 'SIMULATED' },
  { id: 'im4', name: 'Sleepy Owl Cold Brew Cans', restaurant: 'INSTAMART · 8 MIN', category: 'Drinks', price: 199, tag: 'Strong Brew', service: 'im', source: 'SIMULATED' },
  { id: 'im5', name: 'Lay’s Classic + Dip Combo', restaurant: 'INSTAMART · 8 MIN', category: 'Quick Bites', price: 135, tag: 'Shareable', service: 'im', source: 'SIMULATED' },
  { id: 'im6', name: 'A4 Spiral Study Notebook', restaurant: 'INSTAMART · 8 MIN', category: 'Essentials', price: 149, tag: 'Stationery', service: 'im', source: 'SIMULATED' },
]

const DINEOUT_CATALOG = [
  { id: 'do1', name: 'The Bier Library · Wing Night', restaurant: 'DINEOUT · 1.2 KM', category: 'Group Deals', price: 699, tag: 'Flat 25% Off', service: 'dineout', source: 'SIMULATED' },
  { id: 'do2', name: 'Truffles Campus Table', restaurant: 'DINEOUT · 0.8 KM', category: 'Casual', price: 399, tag: 'Free Mocktail', service: 'dineout', source: 'SIMULATED' },
  { id: 'do3', name: 'Barbeque Nation Hostel Pass', restaurant: 'DINEOUT · 2.1 KM', category: 'Buffet', price: 799, tag: '4+1 Student', service: 'dineout', source: 'SIMULATED' },
  { id: 'do4', name: 'Third Wave Study Corner', restaurant: 'DINEOUT · 0.6 KM', category: 'Cafe', price: 249, tag: '20% Off Bill', service: 'dineout', source: 'SIMULATED' },
]

const SCENES_CATALOG = [
  { id: 'sc1', name: 'Rooftop Acoustic Night', restaurant: 'SCENES · FRIDAY 8 PM', category: 'Music', price: 199, tag: 'Open Mic', service: 'scenes', source: 'SIMULATED' },
  { id: 'sc2', name: 'Midnight Stand-up Showcase', restaurant: 'SCENES · SAT 9:30 PM', category: 'Comedy', price: 299, tag: 'Student ID', service: 'scenes', source: 'SIMULATED' },
  { id: 'sc3', name: 'FIFA Hostel Watch Party', restaurant: 'SCENES · SUN 10 PM', category: 'Screening', price: 149, tag: 'Free Fries', service: 'scenes', source: 'SIMULATED' },
  { id: 'sc4', name: 'Campus Creators Mixer', restaurant: 'SCENES · THU 6 PM', category: 'Community', price: 99, tag: 'Limited Spots', service: 'scenes', source: 'SIMULATED' },
]

const SWIGGY_MCP_TOKEN = process.env.SWIGGY_MCP_TOKEN?.trim() || ''
const SWIGGY_MCP_REDIRECT_URI =
  process.env.SWIGGY_MCP_REDIRECT_URI?.trim() || 'http://localhost:3001/api/mcp/oauth/callback'
const DEMO_FALLBACK_MODE = process.env.DEMO_FALLBACK_MODE !== 'false'

const FALLBACK_TOOLS = [
  'get_addresses',
  'search_restaurants',
  'search_menu',
  'get_restaurant_menu',
  'search_products',
  'search_dineout_restaurants',
  'search_events',
  'get_hostel_batch',
  'fetch_campus_menu',
  'update_batch_cart',
  'verify_cart_offers',
  'commit_batch_order',
  'track_batch_stage',
  'optimize_rider_pool',
]

let mcpClient = null
let activeServiceId = 'food'
let cachedRemoteTools = []
let lastAuthUrl = null
let lastDefaultAddressId = null
let currentCoords = DEFAULT_COORDS ? { ...DEFAULT_COORDS } : null
let totalToolCalls = 0
let liveToolCalls = 0

function resolveService(serviceId) {
  return SWIGGY_MCP_SERVICES[serviceId] || SWIGGY_MCP_SERVICES.food
}

function getActiveUrl() {
  return resolveService(activeServiceId).url
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

function loadAuthStore() {
  try {
    ensureDataDir()
    if (fs.existsSync(AUTH_PATH)) {
      return JSON.parse(fs.readFileSync(AUTH_PATH, 'utf-8'))
    }
  } catch (err) {
    console.warn('[mcpClient] Failed to read mcp-auth.json:', err.message)
  }
  return {}
}

function saveAuthStore(data) {
  try {
    ensureDataDir()
    fs.writeFileSync(AUTH_PATH, JSON.stringify(data, null, 2), 'utf-8')
  } catch (err) {
    console.warn('[mcpClient] Failed to save mcp-auth.json:', err.message)
  }
}

function clearAuthStore() {
  try {
    if (fs.existsSync(AUTH_PATH)) {
      fs.unlinkSync(AUTH_PATH)
    }
  } catch (err) {
    console.warn('[mcpClient] Failed to delete mcp-auth.json:', err.message)
  }
  lastAuthUrl = null
  lastDefaultAddressId = null
  cachedRemoteTools = []
}

function hasStoredAccessToken() {
  if (SWIGGY_MCP_TOKEN) return true
  const store = loadAuthStore()
  return Boolean(store.tokens?.access_token)
}

function resolveLocationArgs(params = {}) {
  const lat = Number(params.latitude)
  const lng = Number(params.longitude)
  if (Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
    currentCoords = {
      latitude: lat,
      longitude: lng,
      label: params.locationLabel || `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
      source: 'user',
    }
    return { latitude: lat, longitude: lng }
  }
  if (params.addressId && !String(params.addressId).startsWith('addr-')) {
    return { addressId: String(params.addressId) }
  }
  if (currentCoords) {
    return {
      latitude: currentCoords.latitude,
      longitude: currentCoords.longitude,
    }
  }
  if (lastDefaultAddressId) {
    return { addressId: String(lastDefaultAddressId) }
  }
  return null
}

function normalizeLiveMenuItems(rawItems = [], query = 'Popular') {
  const inferredCat = /coffee|tea|shake|drink|juice|lassi|cola/i.test(query)
    ? 'Drinks'
    : /momo|roll|shawarma|burger|fries|maggi|snack|sandwich/i.test(query)
      ? 'Quick Bites'
      : 'Meals'

  return rawItems
    .filter((it) => it && it.name && Number(it.price) > 0)
    .slice(0, 20)
    .map((it) => ({
      id: `live-${it.menu_item_id || `${it.restaurant_id}-${it.name}`}`,
      name: String(it.name),
      restaurant: String(it.restaurant_name || 'SWIGGY PARTNER').toUpperCase(),
      restaurantId: it.restaurant_id ? String(it.restaurant_id) : undefined,
      category: inferredCat,
      price: Math.round(Number(it.price)),
      tag: it.isBestseller ? 'Bestseller' : it.isVeg ? 'Pure Veg' : 'Live Drop',
      rating: it.rating || it.restaurant_rating || undefined,
      deliveryTime: it.deliveryTimeRange || (it.deliveryTimeMinutes ? `${it.deliveryTimeMinutes} MINS` : undefined),
      isVeg: Boolean(it.isVeg),
      imageUrl: it.imageUrl || undefined,
      area: it.restaurant_area || undefined,
      service: 'food',
      source: 'LIVE',
    }))
}

function normalizeLiveRestaurants(rawRestaurants = []) {
  return rawRestaurants
    .filter((r) => r && r.id && r.name)
    .slice(0, 12)
    .map((r) => ({
      id: String(r.id),
      name: String(r.name).replace(/\s*\(Ad\)\s*/i, '').trim(),
      cuisines: Array.isArray(r.cuisines) ? r.cuisines.slice(0, 3) : [],
      rating: r.avgRating ? String(r.avgRating) : undefined,
      totalRatings: r.totalRatings || undefined,
      costForTwo: r.costForTwo || undefined,
      areaName: r.areaName || undefined,
      deliveryTimeRange: r.deliveryTimeRange || undefined,
      imageUrl: r.imageUrl || undefined,
      availabilityStatus: r.availabilityStatus || 'OPEN',
    }))
}

function createOAuthProvider(onRedirect) {
  return {
    get redirectUrl() {
      return SWIGGY_MCP_REDIRECT_URI
    },
    get clientMetadata() {
      return {
        client_name: 'CampusDrop (Swiggy Food for Thought 2.0)',
        redirect_uris: [SWIGGY_MCP_REDIRECT_URI],
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        token_endpoint_auth_method: 'none',
      }
    },
    clientInformation() {
      return loadAuthStore().clientInformation
    },
    saveClientInformation(info) {
      const store = loadAuthStore()
      saveAuthStore({ ...store, clientInformation: info })
    },
    tokens() {
      if (SWIGGY_MCP_TOKEN) {
        return { access_token: SWIGGY_MCP_TOKEN, token_type: 'Bearer' }
      }
      return loadAuthStore().tokens
    },
    saveTokens(tokens) {
      const store = loadAuthStore()
      saveAuthStore({ ...store, tokens })
    },
    redirectToAuthorization(authorizationUrl) {
      lastAuthUrl = authorizationUrl.toString()
      if (onRedirect) onRedirect(authorizationUrl)
    },
    saveCodeVerifier(codeVerifier) {
      const store = loadAuthStore()
      saveAuthStore({ ...store, codeVerifier })
    },
    codeVerifier() {
      const verifier = loadAuthStore().codeVerifier
      if (!verifier) {
        throw new Error('Missing PKCE code verifier — restart OAuth flow')
      }
      return verifier
    },
  }
}

async function resetMcpConnection() {
  try {
    await mcpClient?.close()
  } catch {
    // ignore close errors
  }
  mcpClient = null
}

async function ensureConnectedClient() {
  if (!hasStoredAccessToken()) {
    throw new UnauthorizedError('Swiggy MCP not authenticated yet')
  }
  if (mcpClient) return mcpClient

  const provider = createOAuthProvider()
  const serverUrl = new URL(getActiveUrl())

  const transport = new StreamableHTTPClientTransport(serverUrl, {
    authProvider: provider,
    requestInit: SWIGGY_MCP_TOKEN
      ? { headers: { Authorization: `Bearer ${SWIGGY_MCP_TOKEN}` } }
      : undefined,
  })

  const client = new Client({
    name: 'campusdrop-client',
    version: '1.0.0',
  })

  await client.connect(transport)
  mcpClient = client

  try {
    const listed = await client.listTools()
    cachedRemoteTools = (listed.tools || []).map((t) => t.name)
  } catch (err) {
    console.warn('[mcpClient] listTools warning:', err.message)
  }

  return client
}

export async function startSwiggyOAuth(serviceId = 'food') {
  activeServiceId = resolveService(serviceId).id
  lastAuthUrl = null
  const provider = createOAuthProvider((url) => {
    lastAuthUrl = url.toString()
  })

  const result = await auth(provider, { serverUrl: new URL(getActiveUrl()) })
  if (result === 'AUTHORIZED') {
    await resetMcpConnection()
    await ensureConnectedClient()
    return { status: 'AUTHORIZED', service: activeServiceId, authorizationUrl: null }
  }

  if (!lastAuthUrl) {
    throw new Error('OAuth flow redirected but no authorization URL was captured')
  }
  return { status: 'REDIRECT', service: activeServiceId, authorizationUrl: lastAuthUrl }
}

export async function completeSwiggyOAuth(code) {
  if (!code) {
    throw new Error('Missing OAuth authorization code')
  }
  const provider = createOAuthProvider()
  await auth(provider, { serverUrl: new URL(getActiveUrl()), authorizationCode: code })
  await resetMcpConnection()
  const client = await ensureConnectedClient()

  let addresses = null
  try {
    const res = await client.callTool({ name: 'get_addresses', arguments: {} })
    addresses = res.structuredContent ?? res.content ?? null
    const list = addresses?.addresses || addresses?.data?.addresses || []
    if (Array.isArray(list) && list.length > 0) {
      lastDefaultAddressId = list[0].id || list[0].addressId || null
    }
  } catch (err) {
    console.warn('[mcpClient] Initial get_addresses check failed:', err.message)
  }

  return {
    ok: true,
    service: activeServiceId,
    tools: cachedRemoteTools,
    defaultAddressId: lastDefaultAddressId,
    addresses,
  }
}

export async function disconnectSwiggyMcp() {
  await resetMcpConnection()
  clearAuthStore()
  return { ok: true, mode: 'SIMULATED_FALLBACK' }
}

export function setCampusCoords({ latitude, longitude, label }) {
  const lat = Number(latitude)
  const lng = Number(longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  currentCoords = {
    latitude: lat,
    longitude: lng,
    label: label || `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
    source: 'user',
  }
  return currentCoords
}

export async function geocodeAndSetLocation(placeQuery) {
  const q = String(placeQuery || '').trim()
  if (!q) return null
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'CampusDrop-Swiggy-Hackathon/1.0' },
  })
  if (!res.ok) {
    throw new Error(`Geocoding HTTP ${res.status}`)
  }
  const results = await res.json()
  if (!Array.isArray(results) || results.length === 0) {
    return null
  }
  const top = results[0]
  const shortLabel = String(top.display_name || q)
    .split(',')
    .slice(0, 2)
    .map((s) => s.trim())
    .join(', ')
  return setCampusCoords({
    latitude: Number(top.lat),
    longitude: Number(top.lon),
    label: shortLabel || q,
  })
}

export function getMcpServices() {
  const authenticated = hasStoredAccessToken()
  return Object.values(SWIGGY_MCP_SERVICES).map((svc) => ({
    ...svc,
    active: svc.id === activeServiceId,
    mode: authenticated && svc.id === activeServiceId ? 'LIVE' : 'SIMULATED_FALLBACK',
    discoveredTools:
      svc.id === activeServiceId && cachedRemoteTools.length > 0
        ? cachedRemoteTools
        : svc.primaryTools,
  }))
}

export function getMcpStatus() {
  const authenticated = hasStoredAccessToken()
  return {
    connected: authenticated,
    authenticated,
    activeService: activeServiceId,
    mode: authenticated ? 'LIVE' : 'SIMULATED_FALLBACK',
    serverUrl: getActiveUrl(),
    endpointConfigured: Boolean(getActiveUrl()),
    redirectUri: SWIGGY_MCP_REDIRECT_URI,
    fallbackEnabled: DEMO_FALLBACK_MODE,
    defaultAddressId: lastDefaultAddressId,
    coords: currentCoords,
    stats: {
      totalToolCalls,
      liveToolCalls,
    },
    services: getMcpServices(),
    tools: cachedRemoteTools.length > 0 ? cachedRemoteTools : FALLBACK_TOOLS,
    timestamp: new Date().toISOString(),
  }
}

export function getCatalogForService(serviceId = 'food') {
  switch (serviceId) {
    case 'im':
      return INSTAMART_CATALOG
    case 'dineout':
      return DINEOUT_CATALOG
    case 'scenes':
      return SCENES_CATALOG
    case 'food':
    default:
      return MENU_CATALOG.map((item) => ({ ...item, service: 'food', source: 'SIMULATED' }))
  }
}

async function callLiveSwiggyMcp(cleanTool, params = {}) {
  const client = await ensureConnectedClient()

  const withTimeout = (promise) =>
    Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Swiggy MCP call timed out')), 8000)
      ),
    ])

  // Direct live get_addresses
  if (cleanTool === 'get_addresses') {
    const addrRes = await withTimeout(client.callTool({ name: 'get_addresses', arguments: {} }))
    const addrData = addrRes.structuredContent ?? addrRes.content ?? {}
    const list = addrData?.addresses || []
    if (Array.isArray(list) && list.length > 0) {
      lastDefaultAddressId = list[0].id || list[0].addressId || null
    }
    return {
      ...addrData,
      default_address_id: lastDefaultAddressId,
      fallback_coords: currentCoords,
    }
  }

  // Live search_menu / fetch_campus_menu (strictly uses user's real location or saved addressId)
  if (
    cleanTool === 'search_menu' ||
    (cleanTool === 'fetch_campus_menu' && (params.service || 'food') === 'food')
  ) {
    const query = String(params.query || 'biryani').trim() || 'biryani'
    const loc = resolveLocationArgs(params)
    if (!loc) {
      return {
        service: 'food',
        source: 'LIVE',
        needsLocation: true,
        query,
        location: null,
        totalItems: 0,
        restaurants: [],
        items: [],
      }
    }
    const menuArgs = {
      ...loc,
      query,
      ...(params.vegFilter === 1 ? { vegFilter: 1 } : {}),
      ...(params.restaurantIdOfAddedItem ? { restaurantIdOfAddedItem: String(params.restaurantIdOfAddedItem) } : {}),
    }
    const restArgs = { ...loc, query }

    const [menuRes, restRes] = await Promise.all([
      withTimeout(client.callTool({ name: 'search_menu', arguments: menuArgs })),
      withTimeout(client.callTool({ name: 'search_restaurants', arguments: restArgs })).catch(() => null),
    ])

    const menuData = menuRes.structuredContent ?? {}
    const restData = restRes?.structuredContent ?? {}
    const normalizedItems = normalizeLiveMenuItems(menuData.items || [], query)
    const normalizedRestaurants = normalizeLiveRestaurants(restData.restaurants || [])

    return {
      service: 'food',
      source: 'LIVE',
      needsLocation: false,
      query,
      location: currentCoords?.label || 'Saved Swiggy Address',
      coords: loc,
      totalItems: menuData.totalItems ?? normalizedItems.length,
      restaurants: normalizedRestaurants,
      items: normalizedItems,
    }
  }

  // Live search_restaurants
  if (cleanTool === 'search_restaurants' && (params.service || 'food') === 'food') {
    const query = String(params.query || 'biryani').trim() || 'biryani'
    const loc = resolveLocationArgs(params)
    if (!loc) {
      return {
        service: 'food',
        source: 'LIVE',
        needsLocation: true,
        query,
        location: null,
        totalRestaurants: 0,
        restaurants: [],
        items: [],
      }
    }
    const restRes = await withTimeout(
      client.callTool({ name: 'search_restaurants', arguments: { ...loc, query } })
    )
    const restData = restRes.structuredContent ?? {}
    const normalizedRestaurants = normalizeLiveRestaurants(restData.restaurants || [])

    let normalizedItems = []
    try {
      const menuRes = await withTimeout(
        client.callTool({
          name: 'search_menu',
          arguments: {
            ...loc,
            query,
            ...(params.vegFilter === 1 ? { vegFilter: 1 } : {}),
          },
        })
      )
      normalizedItems = normalizeLiveMenuItems(menuRes.structuredContent?.items || [], query)
    } catch {
      // ignore menu sub-call failure
    }

    return {
      service: 'food',
      source: 'LIVE',
      needsLocation: false,
      query,
      location: currentCoords?.label || 'Saved Swiggy Address',
      totalRestaurants: restData.totalRestaurants ?? normalizedRestaurants.length,
      restaurants: normalizedRestaurants,
      items: normalizedItems,
    }
  }

  // Live pass-through for any other real tool exposed by the connected MCP server
  if (cachedRemoteTools.includes(cleanTool)) {
    const res = await withTimeout(client.callTool({ name: cleanTool, arguments: params }))
    return res.structuredContent ?? res.content ?? res
  }

  throw new Error(`Tool "${cleanTool}" not exposed by connected Swiggy MCP server`)
}

function buildFallbackResponse(tool, params = {}) {
  const cleanTool = String(tool).replace(/^swiggy_mcp\./, '')
  const hostel = getHostelById(params.hostel_id || params.hostelId || 'H7') || getHostels()[6]
  const serviceId = params.service || 'food'

  switch (cleanTool) {
    case 'get_addresses':
      return {
        addresses: [
          {
            id: `addr-${hostel.id.toLowerCase()}`,
            label: `${hostel.name} · ${hostel.wing}`,
            tag: 'Hostel Gate',
            city: 'Campus',
          },
        ],
        default_address_id: `addr-${hostel.id.toLowerCase()}`,
        fallback_coords: currentCoords,
      }

    case 'get_hostel_batch':
      return {
        service: 'food',
        hostel_id: hostel.id,
        hostel_name: hostel.name,
        drop_point: hostel.wing,
        coords: currentCoords,
        pool_fill: `${hostel.fill}/${hostel.cap}`,
        active_riders: hostel.riders,
        density_pct: hostel.density,
        delivery_fee_inr: 0,
      }

    case 'fetch_campus_menu':
    case 'search_menu':
    case 'search_restaurants':
    case 'search_products':
    case 'search_dineout_restaurants':
    case 'search_events': {
      const targetService =
        cleanTool === 'search_products'
          ? 'im'
          : cleanTool === 'search_dineout_restaurants'
            ? 'dineout'
            : cleanTool === 'search_events'
              ? 'scenes'
              : serviceId
      const catalog = getCatalogForService(targetService)
      const q = String(params.query || '').trim().toLowerCase()
      const filtered = catalog.filter((item) => {
        const matchesQ =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.restaurant.toLowerCase().includes(q) ||
          item.tag.toLowerCase().includes(q)
        return matchesQ
      })
      return {
        service: targetService,
        source: 'SIMULATED',
        endpoint: resolveService(targetService).url,
        hostel_id: hostel.id,
        batch_slot: params.batch_slot || `${hostel.slots[0].title} (${hostel.slots[0].time})`,
        eligible_kitchens: new Set(filtered.map((m) => m.restaurant)).size,
        fee_waived_inr: 45,
        restaurants: [],
        items: filtered,
      }
    }

    case 'update_batch_cart':
      return {
        service: serviceId,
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
  totalToolCalls += 1

  if (hasStoredAccessToken()) {
    try {
      const data = await callLiveSwiggyMcp(cleanTool, params)
      const latency = Math.max(1, Math.round(performance.now() - start))
      liveToolCalls += 1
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
      console.warn(`[mcpClient] Live Swiggy MCP fallback (${cleanTool}): ${err.message}`)
    }
  }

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
