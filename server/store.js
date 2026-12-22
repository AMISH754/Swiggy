import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const STORE_PATH = path.join(DATA_DIR, 'store.json')

export const CAMPUS_META = {
  name: 'Birla Institute of Technology, Mesra',
  shortName: 'BIT Mesra',
  city: 'Ranchi',
  state: 'Jharkhand',
  pincode: '835215',
  country: 'India',
  lat: 23.41667,
  lng: 85.44028,
  corridor: 'BIT Mesra · Mesra Chowk · Booty More · Neori',
  expansionNote: 'Hostel 14 (Reshma Patel Girls\' Hostel) ready for Phase 2 expansion',
}

const BASE_HOSTELS = [
  { id: 'H1', num: 1, name: 'Hostel 1', type: "Boys'", wing: 'Older Quad · Core Academic', fill: 12, cap: 15, riders: 2, offsetSec: 480, density: 82 },
  { id: 'H2', num: 2, name: 'Hostel 2', type: "Boys'", wing: 'Architecture Rd · Core Zone', fill: 14, cap: 15, riders: 2, offsetSec: 390, density: 94 },
  { id: 'H3', num: 3, name: 'Hostel 3', type: "Boys'", wing: 'Main Academic Cluster', fill: 11, cap: 15, riders: 1, offsetSec: 610, density: 74 },
  { id: 'H4', num: 4, name: 'Hostel 4', type: "Boys'", wing: 'Sports Fields · Canteen Rd', fill: 13, cap: 15, riders: 2, offsetSec: 520, density: 88 },
  { id: 'H5', num: 5, name: 'Hostel 5', type: "Boys' / PG", wing: 'Mid-Campus · Athletic Field', fill: 15, cap: 15, riders: 3, offsetSec: 290, density: 98 },
  { id: 'H6', num: 6, name: 'Hostel 6', type: "Boys'", wing: 'Workshops & Labs Wing', fill: 9, cap: 15, riders: 1, offsetSec: 740, density: 62 },
  { id: 'H7', num: 7, name: 'Hostel 7', type: "Boys' / PG", wing: 'Student Corridor · Dispensary', fill: 13, cap: 15, riders: 2, offsetSec: 440, density: 86 },
  { id: 'H8', num: 8, name: 'Hostel 8', type: "Girls'", wing: 'Girls\' Cluster · Co-op Store', fill: 12, cap: 15, riders: 2, offsetSec: 620, density: 80 },
  { id: 'H9', num: 9, name: 'Hostel 9', type: "Girls'", wing: 'Girls\' Cluster · Library Path', fill: 11, cap: 15, riders: 2, offsetSec: 510, density: 76 },
  { id: 'H10', num: 10, name: 'Hostel 10', type: "Boys'", wing: 'Outer Grid · East Field', fill: 14, cap: 15, riders: 2, offsetSec: 350, density: 92 },
  { id: 'H11', num: 11, name: 'Hostel 11', type: "Boys'", wing: 'Periphery Rd · Sub-Station', fill: 8, cap: 15, riders: 1, offsetSec: 790, density: 56 },
  { id: 'H12', num: 12, name: 'Hostel 12', type: 'Student Block', wing: 'North-East Residential Pocket', fill: 11, cap: 15, riders: 2, offsetSec: 580, density: 76 },
  { id: 'H13', num: 13, name: 'Hostel 13', type: "Boys'", wing: 'Lecture Hall · CSE Wing', fill: 13, cap: 15, riders: 2, offsetSec: 410, density: 89 },
]

export const MENU_CATALOG = [
  // On Campus — BIT Mesra
  { id: 'm1', name: 'Chilli Garlic Maggi & Cutting Chai', restaurant: 'IC ARENA · INNER CANTEEN', category: 'Meals', zone: 'On Campus', distanceKm: 0.2, price: 95, tag: 'Campus Classic', source: 'food' },
  { id: 'm2', name: 'Double Egg Roll & Veg Chowmein', restaurant: 'SHARMA JI CANTEEN', category: 'Quick Bites', zone: 'On Campus', distanceKm: 0.3, price: 120, tag: 'BIT Favourite', source: 'food' },
  { id: 'm3', name: 'Masala Dosa & Filter Coffee', restaurant: 'OUTER CANTEEN', category: 'Quick Bites', zone: 'On Campus', distanceKm: 0.3, price: 110, tag: 'Fresh Crisp', source: 'food' },
  { id: 'm4', name: 'Classic Iced Frappe', restaurant: 'NESCAFÉ BIT MESRA', category: 'Drinks', zone: 'On Campus', distanceKm: 0.2, price: 115, tag: 'Study Fuel', source: 'food' },
  { id: 'm5', name: 'Bread Omelette & Masala Chai', restaurant: 'NIGHT CANTEEN BIT', category: 'Quick Bites', zone: 'On Campus', distanceKm: 0.4, price: 99, tag: '2 AM Open', source: 'food' },
  { id: 'm6', name: 'Kadhai Paneer & Butter Naan', restaurant: 'APNI RASOI CAMPUS', category: 'Meals', zone: 'On Campus', distanceKm: 0.5, price: 199, tag: 'Veg Combo', source: 'food' },

  // Mesra / BIT More (0.8 - 2.5 km)
  { id: 'm7', name: 'Kolkata Chicken Dum Biryani', restaurant: 'AMAL KOLKATA ROYAL BIRYANI', category: 'Meals', zone: 'Mesra / BIT More', distanceKm: 1.8, price: 229, tag: 'Bestseller', source: 'food' },
  { id: 'm8', name: 'Paneer Tikka Roll & Momos Platter', restaurant: 'ATTITUDE CAFE & RESTRO NXT', category: 'Quick Bites', zone: 'Mesra / BIT More', distanceKm: 1.1, price: 169, tag: 'Student Hangout', source: 'food' },
  { id: 'm9', name: 'Schezwan Chicken Fried Rice', restaurant: 'MESRA FOOD CORNER', category: 'Meals', zone: 'Mesra / BIT More', distanceKm: 1.4, price: 159, tag: 'Fast Prep', source: 'food' },
  { id: 'm10', name: 'Galouti Kebab Roll', restaurant: 'KABAB E BIRYANI', category: 'Quick Bites', zone: 'Mesra / BIT More', distanceKm: 1.9, price: 179, tag: 'Chef Pick', source: 'food' },
  { id: 'm11', name: 'Malai Soya Chaap Wrap', restaurant: 'DESI CHAAP DI HATTI', category: 'Quick Bites', zone: 'Mesra / BIT More', distanceKm: 1.7, price: 165, tag: 'High Protein', source: 'food' },
  { id: 'm12', name: 'Chilli Paneer Noodles Bowl', restaurant: 'WOK REPUBLIC MESRA', category: 'Meals', zone: 'Mesra / BIT More', distanceKm: 2.1, price: 189, tag: 'Wok Tossed', source: 'food' },
  { id: 'm13', name: 'Farmhouse Margherita Pizza (8")', restaurant: 'ITALIAN PIZZA HUB', category: 'Meals', zone: 'Mesra / BIT More', distanceKm: 2.0, price: 219, tag: 'Roommate Split', source: 'food' },
  { id: 'm14', name: 'Samosa Chaat & Special Rabri', restaurant: 'DEV MISTHAN MESRA', category: 'Quick Bites', zone: 'Mesra / BIT More', distanceKm: 1.5, price: 109, tag: 'Pure Veg', source: 'food' },
  { id: 'm15', name: 'Jharkhand Special Veg Thali', restaurant: 'JOHAR RESTAURANT', category: 'Meals', zone: 'Mesra / BIT More', distanceKm: 1.3, price: 185, tag: 'Local Hit', source: 'food' },
  { id: 'm16', name: 'Dal Makhani & Tandoori Roti Set', restaurant: 'KHALSA PUNJABI HOTEL', category: 'Meals', zone: 'Mesra / BIT More', distanceKm: 2.2, price: 175, tag: 'Dhaba Classic', source: 'food' },

  // Booty More & Neori Corridor (4.0 - 7.5 km, Swiggy Live)
  { id: 'm17', name: 'Hyderabadi Chicken Dum Handi', restaurant: 'BIRYANI BY KILO · BOOTY MORE', category: 'Meals', zone: 'Booty More', distanceKm: 6.4, price: 289, tag: 'Matka Dum', source: 'food' },
  { id: 'm18', name: 'Murgh Tikka Biryani', restaurant: 'BIRYANI 360 · BOOTY MORE', category: 'Meals', zone: 'Booty More', distanceKm: 5.8, price: 239, tag: 'Hot Drop', source: 'food' },
  { id: 'm19', name: 'Loaded Tandoori Chicken Momos', restaurant: 'WOW! MOMO · BOOTY MORE', category: 'Quick Bites', zone: 'Booty More', distanceKm: 6.0, price: 159, tag: '8 Pcs', source: 'food' },
  { id: 'm20', name: 'Peri-Peri Crispy Burger & Fries', restaurant: 'ONE BITE · BOOTY MORE', category: 'Quick Bites', zone: 'Booty More', distanceKm: 5.9, price: 165, tag: 'Cafe Combo', source: 'food' },
  { id: 'm21', name: 'Choco Hazelnut Thick Shake', restaurant: 'TASTE RIDE CAFE & RESTRO', category: 'Drinks', zone: 'Booty More', distanceKm: 6.1, price: 149, tag: 'Chilled', source: 'food' },
  { id: 'm22', name: 'Smoked Butter Chicken Bowl', restaurant: 'JUNGLI RESTAURANT · BOOTI', category: 'Meals', zone: 'Booty More', distanceKm: 5.6, price: 249, tag: 'Signature', source: 'food' },
  { id: 'm23', name: 'Cold Coffee & Club Sandwich', restaurant: 'ONE BITE · NEORI', category: 'Drinks', zone: 'Neori', distanceKm: 4.3, price: 155, tag: 'Ring Rd Drop', source: 'food' },

  // Swiggy Instamart Essentials (via mcp.swiggy.com/im)
  { id: 'im1', name: 'Maggi 2-Min Masala (4 Pack)', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 60, tag: '10-Min IM', source: 'im' },
  { id: 'im2', name: 'Red Bull Energy Drink (250 ml)', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 125, tag: 'All-Nighter', source: 'im' },
  { id: 'im3', name: 'Nescafé Chilled Latte Can (180 ml)', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 45, tag: 'Instant Fix', source: 'im' },
  { id: 'im4', name: 'Lays Classic + Diet Coke Duo', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 85, tag: 'Exam Pack', source: 'im' },
  { id: 'im5', name: 'Spiral Notebook & Gel Pen Kit', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 90, tag: 'Essentials', source: 'im' },
]

export const DINEOUT_CATALOG = [
  {
    id: 'do1',
    name: 'Attitude Cafe & Restaurant Nxt',
    area: 'BIT Railway Station · Hombai, Mesra',
    distanceKm: 1.1,
    cuisine: 'North Indian · Chinese · Cafe',
    avgCostForTwo: 450,
    rating: 4.3,
    deal: '15% off with Swiggy Dineout',
    slots: ['7:00 PM', '8:30 PM', '9:45 PM'],
  },
  {
    id: 'do2',
    name: 'Jungli Restaurant',
    area: 'Jumar Pul · H.B. Road, Booti',
    distanceKm: 5.6,
    cuisine: 'Mughlai · North Indian · Open-Air',
    avgCostForTwo: 700,
    rating: 4.4,
    deal: 'Flat ₹150 off above ₹799',
    slots: ['7:30 PM', '8:45 PM', '9:30 PM'],
  },
  {
    id: 'do3',
    name: 'Hari Ratan Restaurant',
    area: 'Choudhary Petrol Pump · Booty Rd',
    distanceKm: 5.9,
    cuisine: 'Multi-Cuisine · Family Dining',
    avgCostForTwo: 650,
    rating: 4.2,
    deal: '20% off pre-booked tables',
    slots: ['6:45 PM', '8:00 PM', '9:15 PM'],
  },
  {
    id: 'do4',
    name: 'Wooden Spoon Restaurant',
    area: 'Vidyalaya Marg · Booty Rd',
    distanceKm: 6.2,
    cuisine: 'Continental · Chinese · Sizzlers',
    avgCostForTwo: 800,
    rating: 4.3,
    deal: '10% off + free mocktail',
    slots: ['7:15 PM', '8:30 PM', '9:30 PM'],
  },
  {
    id: 'do5',
    name: 'Hotel Ashoka',
    area: 'Shivaji Chowk · Booty More',
    distanceKm: 6.0,
    cuisine: 'Indian · Tandoor · Thali',
    avgCostForTwo: 600,
    rating: 4.1,
    deal: 'Up to 25% off dinner bill',
    slots: ['7:00 PM', '8:15 PM', '9:30 PM'],
  },
]

export function getRestaurantsSummary(zone = 'All', query = '') {
  const q = String(query || '').trim().toLowerCase()
  const normZone = String(zone || 'All').toLowerCase()
  const byRestaurant = new Map()

  for (const item of MENU_CATALOG) {
    if (normZone !== 'all' && item.zone.toLowerCase() !== normZone) continue
    if (
      q &&
      !item.restaurant.toLowerCase().includes(q) &&
      !item.name.toLowerCase().includes(q) &&
      !item.zone.toLowerCase().includes(q)
    ) {
      continue
    }
    if (!byRestaurant.has(item.restaurant)) {
      byRestaurant.set(item.restaurant, {
        name: item.restaurant,
        zone: item.zone,
        distanceKm: item.distanceKm,
        source: item.source,
        categories: [item.category],
        itemCount: 1,
        startingPrice: item.price,
      })
    } else {
      const entry = byRestaurant.get(item.restaurant)
      entry.itemCount += 1
      entry.startingPrice = Math.min(entry.startingPrice, item.price)
      if (!entry.categories.includes(item.category)) {
        entry.categories.push(item.category)
      }
    }
  }

  return Array.from(byRestaurant.values()).sort((a, b) => a.distanceKm - b.distanceKm)
}

export function buildSlotsForHostel(hostel, baseTimeMs = Date.now()) {
  return [
    {
      id: `${hostel.id}-late`,
      key: 'late',
      title: 'Late Study',
      time: '10:30 PM',
      initialSec: hostel.offsetSec,
      targetTimestamp: baseTimeMs + hostel.offsetSec * 1000,
      joined: hostel.fill,
      capacity: hostel.cap,
      fee: 0,
      saved: 45,
    },
    {
      id: `${hostel.id}-midnight`,
      key: 'midnight',
      title: 'Midnight Drop',
      time: '12:00 AM',
      initialSec: hostel.offsetSec + 2700,
      targetTimestamp: baseTimeMs + (hostel.offsetSec + 2700) * 1000,
      joined: Math.max(4, hostel.fill - 4),
      capacity: hostel.cap,
      fee: 0,
      saved: 45,
    },
    {
      id: `${hostel.id}-dawn`,
      key: 'dawn',
      title: 'Dawn Bite',
      time: '1:30 AM',
      initialSec: hostel.offsetSec + 5400,
      targetTimestamp: baseTimeMs + (hostel.offsetSec + 5400) * 1000,
      joined: Math.max(2, hostel.fill - 8),
      capacity: hostel.cap,
      fee: 0,
      saved: 45,
    },
  ]
}

function createInitialState() {
  const now = Date.now()
  const hostels = BASE_HOSTELS.map((h) => ({
    ...h,
    slots: buildSlotsForHostel(h, now),
  }))

  return {
    version: 2,
    campus: CAMPUS_META.shortName,
    createdAt: new Date(now).toISOString(),
    peakSurge: false,
    orderSeq: 941,
    hostels,
    orders: [],
  }
}

let state = loadState()

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

function loadState() {
  try {
    ensureDir()
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8')
      const parsed = JSON.parse(raw)
      if (
        parsed &&
        parsed.version === 2 &&
        Array.isArray(parsed.hostels) &&
        parsed.hostels.length === 13
      ) {
        return parsed
      }
    }
  } catch (err) {
    console.warn('[store] Could not read store.json, initializing fresh BIT Mesra state:', err.message)
  }
  const fresh = createInitialState()
  persistState(fresh)
  return fresh
}

function persistState(nextState = state) {
  try {
    ensureDir()
    fs.writeFileSync(STORE_PATH, JSON.stringify(nextState, null, 2), 'utf-8')
  } catch (err) {
    console.warn('[store] Failed to persist store.json:', err.message)
  }
}

export function getState() {
  return state
}

export function getHostels() {
  return state.hostels
}

export function getHostelById(id) {
  return state.hostels.find((h) => h.id.toUpperCase() === String(id).toUpperCase()) || null
}

export function joinHostelSlot(hostelId, slotKey = 'late') {
  const hostel = getHostelById(hostelId)
  if (!hostel) return null

  const normalizedSlot = ['late', 'midnight', 'dawn'].includes(slotKey) ? slotKey : 'late'
  const slot = hostel.slots.find((s) => s.key === normalizedSlot) || hostel.slots[0]

  slot.joined += 1
  let overflowRiderSpawned = false

  if (slot.joined > slot.capacity) {
    hostel.riders += 1
    hostel.cap += 5
    hostel.slots.forEach((s) => {
      s.capacity = hostel.cap
    })
    overflowRiderSpawned = true
  }

  if (normalizedSlot === 'late') {
    hostel.fill = slot.joined
  } else {
    hostel.fill = Math.max(hostel.fill, hostel.slots[0].joined)
  }

  const ratio = hostel.fill / hostel.cap
  hostel.density = Math.min(99, Math.max(40, Math.round(ratio * 100)))

  persistState()

  return {
    hostel,
    slot,
    overflowRiderSpawned,
  }
}

export function createOrder({ hostelId, slotKey = 'late', items = [], splitCount = 1, subtotal }) {
  const joinResult = joinHostelSlot(hostelId, slotKey)
  if (!joinResult) return null

  const { hostel, slot, overflowRiderSpawned } = joinResult
  state.orderSeq += 1
  const code = `CD-BIT-${hostel.id}-${state.orderSeq}`
  const itemCount = items.reduce((sum, entry) => sum + (Number(entry.qty) || 1), 0)
  const computedSubtotal =
    typeof subtotal === 'number'
      ? subtotal
      : items.reduce((sum, entry) => sum + (Number(entry.price) || 0) * (Number(entry.qty) || 1), 0)
  const safeSplit = Math.min(4, Math.max(1, Number(splitCount) || 1))

  const order = {
    code,
    campus: CAMPUS_META.shortName,
    hostelId: hostel.id,
    hostelName: hostel.name,
    hostelWing: hostel.wing,
    slotKey: slot.key,
    slotTitle: slot.title,
    slotTime: slot.time,
    items,
    itemCount,
    total: computedSubtotal,
    splitCount: safeSplit,
    perPersonShare: Math.ceil(computedSubtotal / safeSplit),
    deliveryFee: 0,
    stage: 0,
    stageLabel: 'Batch Locked',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    overflowRiderSpawned,
  }

  state.orders.unshift(order)
  if (state.orders.length > 50) {
    state.orders = state.orders.slice(0, 50)
  }

  persistState()
  return { order, hostel, slot }
}

export function getLatestOrder() {
  return state.orders[0] || null
}

export function updateOrderStage(code, nextStage) {
  const stageLabels = ['Batch Locked', 'Kitchen Preparing', 'Rider En Route', 'At Hostel Gate']
  const order = state.orders.find((o) => o.code.toUpperCase() === String(code).toUpperCase())
  if (!order) return null

  const resolvedStage =
    typeof nextStage === 'number' && nextStage >= 0 && nextStage <= 3
      ? nextStage
      : order.stage < 3
        ? order.stage + 1
        : 0

  order.stage = resolvedStage
  order.stageLabel = resolvedStage === 3 ? `At BIT ${order.hostelName} Gate` : stageLabels[resolvedStage]
  order.updatedAt = new Date().toISOString()

  persistState()
  return order
}

export function setPeakSurgeState(enabled) {
  state.peakSurge = Boolean(enabled)
  persistState()
  return state.peakSurge
}

export function computeOpsMetrics() {
  const surge = state.peakSurge
  const activeHostels = state.hostels.map((h) => {
    const surgeDensity = surge ? Math.min(99, h.density + 10 + (h.num % 3) * 3) : h.density
    const surgeOrders = surge ? h.fill + 3 : h.fill
    const surgeRiders = surge ? h.riders + 1 : h.riders
    return {
      ...h,
      effectiveDensity: surgeDensity,
      effectiveOrders: surgeOrders,
      effectiveRiders: surgeRiders,
      avgCostSaved: Math.round(surgeDensity * 0.48),
    }
  })

  const totalOrders = activeHostels.reduce((sum, h) => sum + h.effectiveOrders, 0)
  const totalRiders = activeHostels.reduce((sum, h) => sum + h.effectiveRiders, 0)
  const avgBatchSize = Number((totalOrders / activeHostels.length).toFixed(1))
  const avgDensity = activeHostels.reduce((sum, h) => sum + h.effectiveDensity, 0) / activeHostels.length

  const deliveryCostReductionPct = Math.min(78, Math.max(52, Math.round(40 + avgDensity * 0.31)))
  const riderEarningsLiftPct = Math.min(55, Math.max(20, Math.round((avgBatchSize / 11.4) * 31)))

  return {
    campus: CAMPUS_META.shortName,
    peakSurge: surge,
    deliveryCostReductionPct,
    avgBatchSize,
    hostelsActive: `${activeHostels.filter((h) => h.effectiveOrders > 0).length}/${activeHostels.length}`,
    riderEarningsLiftPct,
    ridersPooled: totalRiders,
    totalCommittedOrders: state.orders.length,
    hostels: activeHostels,
  }
}

export function resetStore() {
  state = createInitialState()
  persistState(state)
  return state
}
