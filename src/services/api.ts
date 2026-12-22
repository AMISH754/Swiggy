import type {
  CartEntry,
  CommittedOrder,
  DineoutSpot,
  Hostel,
  MenuItem,
  OpsMetrics,
  SlotKey,
} from '@/data/campusData'

export interface McpServerInfo {
  id: 'food' | 'im' | 'dineout' | 'scenes'
  label: string
  url: string
  auth: string
  toolCount: number
  listedTools: number
  mode: 'LIVE_READY' | 'SIMULATED_FALLBACK'
}

export interface McpToolSpec {
  name: string
  stage?: string
  description?: string
}

export interface McpStatusResponse {
  connected: boolean
  mode: 'LIVE' | 'SIMULATED_FALLBACK'
  protocol?: string
  authStandard?: string
  buildersDocsUrl?: string
  endpointConfigured: boolean
  fallbackEnabled: boolean
  location?: {
    campus: string
    city: string
    pincode: string
    lat: number
    lng: number
  }
  servers?: McpServerInfo[]
  tools: string[]
  timestamp: string
}

export interface McpToolsResponse {
  ok: boolean
  mode: 'LIVE' | 'FALLBACK'
  server: string
  url: string
  auth?: string
  tools: McpToolSpec[]
}

export interface McpInvokeResponse<T = Record<string, unknown>> {
  ok: boolean
  mode: 'LIVE' | 'FALLBACK'
  server?: string
  endpoint?: string
  tool: string
  latency: number
  data: T
  timestamp: string
}

export interface RestaurantSummary {
  name: string
  zone: string
  distanceKm: number
  source: 'food' | 'im'
  categories: string[]
  itemCount: number
  startingPrice: number
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${url}`)
  }
  return res.json() as Promise<T>
}

export function fetchMcpStatus(): Promise<McpStatusResponse> {
  return fetchJson<McpStatusResponse>('/api/mcp/status')
}

export function fetchMcpTools(server: 'food' | 'im' | 'dineout' | 'scenes' = 'food'): Promise<McpToolsResponse> {
  return fetchJson<McpToolsResponse>(`/api/mcp/tools?server=${encodeURIComponent(server)}`)
}

export function fetchRestaurants(
  zone = 'All',
  q = ''
): Promise<{ ok: boolean; restaurants: RestaurantSummary[]; dineout: DineoutSpot[] }> {
  return fetchJson(`/api/restaurants?zone=${encodeURIComponent(zone)}&q=${encodeURIComponent(q)}`)
}

export function invokeMcp<T = Record<string, unknown>>(
  tool: string,
  params: Record<string, unknown> = {},
  server?: 'food' | 'im' | 'dineout' | 'scenes'
): Promise<McpInvokeResponse<T>> {
  return fetchJson<McpInvokeResponse<T>>('/api/mcp/invoke', {
    method: 'POST',
    body: JSON.stringify({ tool, params, server }),
  })
}

export function fetchHostels(): Promise<{ ok: boolean; hostels: Hostel[] }> {
  return fetchJson<{ ok: boolean; hostels: Hostel[] }>('/api/hostels')
}

export function joinHostel(
  hostelId: string,
  slotKey: SlotKey
): Promise<{ ok: boolean; hostel: Hostel; hostels: Hostel[] }> {
  return fetchJson(`/api/hostels/${encodeURIComponent(hostelId)}/join`, {
    method: 'POST',
    body: JSON.stringify({ slotKey }),
  })
}

export function submitOrder(payload: {
  hostelId: string
  slotKey: SlotKey
  items: CartEntry[]
  splitCount: number
  subtotal: number
}): Promise<{ ok: boolean; order: CommittedOrder; hostel: Hostel; hostels: Hostel[] }> {
  return fetchJson('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchLatestOrder(): Promise<{ ok: boolean; order: CommittedOrder | null }> {
  return fetchJson('/api/orders/latest')
}

export function patchOrderStage(
  code: string,
  stage?: number
): Promise<{ ok: boolean; order: CommittedOrder }> {
  return fetchJson(`/api/orders/${encodeURIComponent(code)}/stage`, {
    method: 'PATCH',
    body: JSON.stringify(typeof stage === 'number' ? { stage } : {}),
  })
}

export function fetchOpsMetrics(): Promise<{ ok: boolean } & OpsMetrics> {
  return fetchJson('/api/ops/metrics')
}

export function resetDemoBackend(): Promise<{
  ok: boolean
  hostels: Hostel[]
  peakSurge: boolean
  latestOrder: null
}> {
  return fetchJson('/api/demo/reset', { method: 'POST' })
}

export type FetchCampusMenuData = {
  campus?: string
  pincode?: string
  lat?: number
  lng?: number
  hostel_id: string
  batch_slot: string
  eligible_kitchens: number
  fee_waived_inr: number
  items?: MenuItem[]
}
