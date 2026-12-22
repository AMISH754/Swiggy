export type TabId = 'drop' | 'menu' | 'track' | 'ops'
export type SlotKey = 'late' | 'midnight' | 'dawn'
export type SwiggyServiceId = 'food' | 'im' | 'dineout' | 'scenes'

export interface SwiggyServiceInfo {
  id: SwiggyServiceId
  label: string
  shortLabel: string
  url: string
  description: string
  primaryTools: string[]
  active: boolean
  mode: 'LIVE' | 'SIMULATED_FALLBACK'
  discoveredTools: string[]
}

export interface SwiggyAddress {
  id: string
  label: string
  tag?: string
  city?: string
}

export interface Hostel {
  id: string
  num: number
  name: string
  wing: string
  fill: number
  cap: number
  riders: number
  offsetSec: number
  density: number
  slots?: BatchSlot[]
}

export interface BatchSlot {
  id: string
  key?: SlotKey
  title: string
  time: string
  initialSec: number
  targetTimestamp?: number
  joined: number
  capacity: number
  fee: number
  saved: number
}

export interface StudentProfile {
  id?: string
  name: string
  phone: string
  hostel: string
  room: string
}

export interface AssignedRider {
  name: string
  rating: string
  bikeNo: string
  batchFill: number
  batchCap: number
}

export interface CommittedOrder {
  code: string
  hostelId: string
  hostelName: string
  hostelWing: string
  slotKey: SlotKey
  slotTitle: string
  slotTime: string
  items: CartEntry[]
  itemCount: number
  subtotal?: number
  total: number
  splitCount: number
  perPersonShare: number
  deliveryFee: number
  savedFee?: number
  discountPct?: number
  pricing?: {
    distanceKm: number
    baseFare: number
    distanceCharge: number
    surgeFee: number
    soloDeliveryFee: number
    ordersInBatch: number
    batchCap: number
    rawPooledFee: number
    poolDiscount: number
    tierWaiver: number
    finalDeliveryFee: number
    totalDiscount: number
    discountPct: number
    tierLabel: string
    subtotal: number
    grandTotal: number
    splitCount: number
    perPersonShare: number
  }
  stage: number
  stageLabel: string
  stageTimestamps?: Record<number, string>
  status?: 'ACTIVE' | 'PICKED_UP'
  pickedUpAt?: string | null
  student?: StudentProfile | null
  rider?: AssignedRider | null
  createdAt: string
  updatedAt: string
  overflowRiderSpawned?: boolean
}

export interface OpsMetrics {
  peakSurge: boolean
  deliveryCostReductionPct: number
  avgBatchSize: number
  hostelsActive: string
  riderEarningsLiftPct: number
  ridersPooled: number
  totalCommittedOrders: number
  hostels: Array<
    Hostel & {
      effectiveDensity: number
      effectiveOrders: number
      effectiveRiders: number
      avgCostSaved: number
    }
  >
}

export interface MenuItem {
  id: string
  name: string
  restaurant: string
  restaurantId?: string
  category: string
  price: number
  tag: string
  service?: SwiggyServiceId
  rating?: string
  deliveryTime?: string
  isVeg?: boolean
  imageUrl?: string
  area?: string
  source?: 'LIVE' | 'SIMULATED'
}

export interface SwiggyRestaurant {
  id: string
  name: string
  cuisines: string[]
  rating?: string
  totalRatings?: string
  costForTwo?: string
  areaName?: string
  deliveryTimeRange?: string
  imageUrl?: string
  availabilityStatus?: string
}

export interface CartEntry extends MenuItem {
  qty: number
}

export interface McpLogEntry {
  id: string
  time: string
  tool: string
  latency: number
  mode?: 'LIVE' | 'FALLBACK'
  payload: Record<string, unknown>
}

export const TAB_ITEMS: { id: TabId; label: string }[] = [
  { id: 'drop', label: 'Drop' },
  { id: 'menu', label: 'Menu' },
  { id: 'track', label: 'Track' },
  { id: 'ops', label: 'Ops' },
]

export const HERO_PHRASES = [
  'Zero-Fee Drops.',
  'Hostel 1 to 13.',
  'Midnight Cravings.',
  'Batched by Swiggy.',
]

export const HOSTELS: Hostel[] = [
  { id: 'H1', num: 1, name: 'Hostel 1', wing: 'North Gate · Main Lawn', fill: 12, cap: 15, riders: 2, offsetSec: 480, density: 82 },
  { id: 'H2', num: 2, name: 'Hostel 2', wing: 'North Gate · Archway', fill: 14, cap: 15, riders: 2, offsetSec: 390, density: 94 },
  { id: 'H3', num: 3, name: 'Hostel 3', wing: 'Central Quad · East', fill: 11, cap: 15, riders: 1, offsetSec: 610, density: 74 },
  { id: 'H4', num: 4, name: 'Hostel 4', wing: 'Central Quad · West', fill: 13, cap: 15, riders: 2, offsetSec: 520, density: 88 },
  { id: 'H5', num: 5, name: 'Hostel 5', wing: 'Library Plaza · Drop A', fill: 15, cap: 15, riders: 3, offsetSec: 290, density: 98 },
  { id: 'H6', num: 6, name: 'Hostel 6', wing: 'Library Plaza · Drop B', fill: 9, cap: 15, riders: 1, offsetSec: 740, density: 62 },
  { id: 'H7', num: 7, name: 'Hostel 7', wing: 'Sports Complex · Gate', fill: 13, cap: 15, riders: 2, offsetSec: 440, density: 86 },
  { id: 'H8', num: 8, name: 'Hostel 8', wing: 'South Wing · Block A', fill: 10, cap: 15, riders: 1, offsetSec: 660, density: 69 },
  { id: 'H9', num: 9, name: 'Hostel 9', wing: 'South Wing · Block B', fill: 12, cap: 15, riders: 2, offsetSec: 510, density: 79 },
  { id: 'H10', num: 10, name: 'Hostel 10', wing: 'Lakeview · East Gate', fill: 14, cap: 15, riders: 2, offsetSec: 350, density: 92 },
  { id: 'H11', num: 11, name: 'Hostel 11', wing: 'Lakeview · West Gate', fill: 8, cap: 15, riders: 1, offsetSec: 790, density: 56 },
  { id: 'H12', num: 12, name: 'Hostel 12', wing: 'PG Annexe · Courtyard', fill: 11, cap: 15, riders: 2, offsetSec: 580, density: 76 },
  { id: 'H13', num: 13, name: 'Hostel 13', wing: 'New Tower · Main Porch', fill: 13, cap: 15, riders: 2, offsetSec: 410, density: 89 },
]

export const getSlotsForHostel = (hostel: Hostel): BatchSlot[] => [
  {
    id: `${hostel.id}-late`,
    title: 'Late Study',
    time: '10:30 PM',
    initialSec: hostel.offsetSec,
    joined: hostel.fill,
    capacity: hostel.cap,
    fee: 0,
    saved: 45,
  },
  {
    id: `${hostel.id}-midnight`,
    title: 'Midnight Drop',
    time: '12:00 AM',
    initialSec: hostel.offsetSec + 2700,
    joined: Math.max(4, hostel.fill - 4),
    capacity: hostel.cap,
    fee: 0,
    saved: 45,
  },
  {
    id: `${hostel.id}-dawn`,
    title: 'Dawn Bite',
    time: '1:30 AM',
    initialSec: hostel.offsetSec + 5400,
    joined: Math.max(2, hostel.fill - 8),
    capacity: hostel.cap,
    fee: 0,
    saved: 45,
  },
]

export const CATEGORIES = ['All', 'Meals', 'Quick Bites', 'Drinks']

export const MENU_ITEMS: MenuItem[] = [
  { id: 'm1', name: 'Hyderabadi Dum Biryani', restaurant: 'BEHROUZ BIRYANI', category: 'Meals', price: 249, tag: 'Bestseller' },
  { id: 'm2', name: 'Chargrilled Chicken Shawarma', restaurant: 'AL-BAKE CAMPUS', category: 'Quick Bites', price: 159, tag: 'Hot Drop' },
  { id: 'm3', name: 'Smoked Butter Chicken Bowl', restaurant: 'THE BOWL COMPANY', category: 'Meals', price: 219, tag: 'Chef Pick' },
  { id: 'm4', name: 'Loaded Tandoori Momos', restaurant: 'WOW! MOMO', category: 'Quick Bites', price: 149, tag: '8 Pcs' },
  { id: 'm5', name: 'Double Paneer Tikka Roll', restaurant: 'FAASOS SIGNATURE', category: 'Quick Bites', price: 169, tag: 'High Protein' },
  { id: 'm6', name: 'Chilli Garlic Maggi Bowl', restaurant: 'NIGHT CANTEEN CO.', category: 'Meals', price: 119, tag: '2 AM Classic' },
  { id: 'm7', name: 'Vietnamese Iced Cold Coffee', restaurant: 'BLUE TOKAI', category: 'Drinks', price: 155, tag: 'Strong Brew' },
  { id: 'm8', name: 'Belgian Dark Chocolate Shake', restaurant: 'KEVENTERS', category: 'Drinks', price: 165, tag: 'Chilled' },
]

export const MARQUEE_ITEMS = [
  'HOSTELS 1 – 13 LIVE',
  '₹0 DELIVERY FEE',
  'SWIGGY MCP POWERED',
  '15-MIN BATCH WINDOWS',
  'ZERO GATE CHAOS',
  'ROOMMATE SPLIT',
]

export const formatCountdown = (totalSeconds: number): string => {
  const safe = Math.max(0, totalSeconds)
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export const formatTimestamp = (): string => {
  const now = new Date()
  return now.toTimeString().split(' ')[0]
}
