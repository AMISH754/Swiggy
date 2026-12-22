import type {
  CartEntry,
  CommittedOrder,
  Hostel,
  MenuItem,
  OpsMetrics,
  SlotKey,
  StudentProfile,
  SwiggyServiceId,
  SwiggyServiceInfo,
} from '@/data/campusData'

export interface McpStatusResponse {
  connected: boolean
  authenticated?: boolean
  activeService?: SwiggyServiceId
  mode: 'LIVE' | 'SIMULATED_FALLBACK'
  serverUrl?: string
  endpointConfigured: boolean
  redirectUri?: string
  fallbackEnabled: boolean
  defaultAddressId?: string | null
  coords?: {
    latitude: number
    longitude: number
    label: string
  }
  stats?: {
    totalToolCalls: number
    liveToolCalls: number
  }
  services?: SwiggyServiceInfo[]
  tools: string[]
  timestamp: string
}

export interface McpInvokeResponse<T = Record<string, unknown>> {
  ok: boolean
  mode: 'LIVE' | 'FALLBACK'
  tool: string
  latency: number
  data: T
  timestamp: string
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

export function startSwiggyMcpOAuth(service: SwiggyServiceId = 'food'): Promise<{
  ok: boolean
  status: 'AUTHORIZED' | 'REDIRECT'
  service?: SwiggyServiceId
  authorizationUrl: string | null
  error?: string
}> {
  return fetchJson(`/api/mcp/oauth/start?service=${encodeURIComponent(service)}`)
}

export function disconnectSwiggyMcpApi(): Promise<{ ok: boolean; mode: 'SIMULATED_FALLBACK' }> {
  return fetchJson('/api/mcp/oauth/disconnect', { method: 'POST' })
}

export function invokeMcp<T = Record<string, unknown>>(
  tool: string,
  params: Record<string, unknown> = {}
): Promise<McpInvokeResponse<T>> {
  return fetchJson<McpInvokeResponse<T>>('/api/mcp/invoke', {
    method: 'POST',
    body: JSON.stringify({ tool, params }),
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

export function loginStudentApi(payload: {
  name: string
  phone: string
  hostel: string
  room: string
}): Promise<{ ok: boolean; token: string; user: StudentProfile }> {
  return fetchJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchAuthMe(token: string): Promise<{ ok: boolean; user: StudentProfile | null }> {
  return fetchJson(`/api/auth/me?token=${encodeURIComponent(token)}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function logoutStudentApi(token: string): Promise<{ ok: boolean }> {
  return fetchJson('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ token }),
  })
}

export function fetchOrdersHistory(): Promise<{ ok: boolean; orders: CommittedOrder[] }> {
  return fetchJson('/api/orders')
}

export function submitOrder(payload: {
  hostelId: string
  slotKey: SlotKey
  items: CartEntry[]
  splitCount: number
  subtotal: number
  student?: StudentProfile | null
}): Promise<{
  ok: boolean
  order: CommittedOrder
  hostel: Hostel
  hostels: Hostel[]
  orders?: CommittedOrder[]
}> {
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
): Promise<{ ok: boolean; order: CommittedOrder; orders?: CommittedOrder[] }> {
  return fetchJson(`/api/orders/${encodeURIComponent(code)}/stage`, {
    method: 'PATCH',
    body: JSON.stringify(typeof stage === 'number' ? { stage } : {}),
  })
}

export function confirmOrderPickup(
  code: string
): Promise<{ ok: boolean; order: CommittedOrder; orders?: CommittedOrder[] }> {
  return fetchJson(`/api/orders/${encodeURIComponent(code)}/pickup`, {
    method: 'POST',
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

export function updateMcpLocation(payload: {
  latitude: number
  longitude: number
  label?: string
}): Promise<{ ok: boolean; coords: { latitude: number; longitude: number; label: string } }> {
  return fetchJson('/api/mcp/location', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function searchMcpLocation(
  query: string
): Promise<{ ok: boolean; coords: { latitude: number; longitude: number; label: string } }> {
  return fetchJson('/api/mcp/location/search', {
    method: 'POST',
    body: JSON.stringify({ query }),
  })
}

export type FetchCampusMenuData = {
  service?: string
  source?: 'LIVE' | 'SIMULATED'
  needsLocation?: boolean
  query?: string
  location?: string | null
  hostel_id?: string
  batch_slot?: string
  eligible_kitchens?: number
  fee_waived_inr?: number
  totalItems?: number
  restaurants?: import('@/data/campusData').SwiggyRestaurant[]
  items?: MenuItem[]
}
