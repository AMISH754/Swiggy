import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const STORE_PATH = path.join(DATA_DIR, 'store.json')

const BASE_HOSTELS = [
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

export const MENU_CATALOG = [
  { id: 'm1', name: 'Hyderabadi Dum Biryani', restaurant: 'BEHROUZ BIRYANI', category: 'Meals', price: 249, tag: 'Bestseller' },
  { id: 'm2', name: 'Chargrilled Chicken Shawarma', restaurant: 'AL-BAKE CAMPUS', category: 'Quick Bites', price: 159, tag: 'Hot Drop' },
  { id: 'm3', name: 'Smoked Butter Chicken Bowl', restaurant: 'THE BOWL COMPANY', category: 'Meals', price: 219, tag: 'Chef Pick' },
  { id: 'm4', name: 'Loaded Tandoori Momos', restaurant: 'WOW! MOMO', category: 'Quick Bites', price: 149, tag: '8 Pcs' },
  { id: 'm5', name: 'Double Paneer Tikka Roll', restaurant: 'FAASOS SIGNATURE', category: 'Quick Bites', price: 169, tag: 'High Protein' },
  { id: 'm6', name: 'Chilli Garlic Maggi Bowl', restaurant: 'NIGHT CANTEEN CO.', category: 'Meals', price: 119, tag: '2 AM Classic' },
  { id: 'm7', name: 'Vietnamese Iced Cold Coffee', restaurant: 'BLUE TOKAI', category: 'Drinks', price: 155, tag: 'Strong Brew' },
  { id: 'm8', name: 'Belgian Dark Chocolate Shake', restaurant: 'KEVENTERS', category: 'Drinks', price: 165, tag: 'Chilled' },
]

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

const RIDERS_POOL = [
  { name: 'Rohan Kumar', rating: '4.9', bikeNo: 'JH 01 EQ 4821' },
  { name: 'Amit Verma', rating: '4.8', bikeNo: 'JH 01 DR 1904' },
  { name: 'Vikash Mahto', rating: '4.9', bikeNo: 'JH 01 FV 7732' },
  { name: 'Sandeep Oraon', rating: '4.8', bikeNo: 'JH 01 CX 5160' },
  { name: 'Deepak Singh', rating: '5.0', bikeNo: 'JH 01 GH 3398' },
]

function formatHHMM(date = new Date()) {
  const h = String(date.getHours()).padStart(2, '0')
  const m = String(date.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}

function createInitialState() {
  const now = Date.now()
  const hostels = BASE_HOSTELS.map((h) => ({
    ...h,
    slots: buildSlotsForHostel(h, now),
  }))

  return {
    version: 2,
    createdAt: new Date(now).toISOString(),
    peakSurge: false,
    orderSeq: 941,
    hostels,
    orders: [],
    students: [],
    sessions: {},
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
      if (parsed && Array.isArray(parsed.hostels) && parsed.hostels.length === 13) {
        return {
          ...parsed,
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          students: Array.isArray(parsed.students) ? parsed.students : [],
          sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
        }
      }
    }
  } catch (err) {
    console.warn('[store] Could not read store.json, initializing fresh state:', err.message)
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
    // Auto-spawn overflow rider when batch fills past capacity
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

export function loginStudent({ name, phone, hostel = 'H7', room = 'B-204' }) {
  const cleanName = String(name || '').trim() || 'Campus Student'
  const cleanPhone = String(phone || '').trim() || 'student@campus.edu'
  const cleanHostel = getHostelById(hostel)?.id || 'H7'
  const cleanRoom = String(room || '').trim() || 'B-204'

  if (!Array.isArray(state.students)) state.students = []
  if (!state.sessions || typeof state.sessions !== 'object') state.sessions = {}

  let student = state.students.find(
    (s) => s.phone.toLowerCase() === cleanPhone.toLowerCase()
  )
  const nowIso = new Date().toISOString()

  if (student) {
    student.name = cleanName
    student.hostel = cleanHostel
    student.room = cleanRoom
    student.updatedAt = nowIso
  } else {
    student = {
      id: `stu-${crypto.randomBytes(4).toString('hex')}`,
      name: cleanName,
      phone: cleanPhone,
      hostel: cleanHostel,
      room: cleanRoom,
      createdAt: nowIso,
      updatedAt: nowIso,
    }
    state.students.push(student)
  }

  const token = `cd_${crypto.randomBytes(12).toString('hex')}`
  state.sessions[token] = student.id
  persistState()

  return { token, user: student }
}

export function getStudentByToken(token) {
  if (!token || !state.sessions) return null
  const studentId = state.sessions[token]
  if (!studentId || !Array.isArray(state.students)) return null
  return state.students.find((s) => s.id === studentId) || null
}

export function logoutStudent(token) {
  if (token && state.sessions && state.sessions[token]) {
    delete state.sessions[token]
    persistState()
  }
  return true
}

export function getAllOrders() {
  return state.orders || []
}

const HOSTEL_DISTANCE_KM = {
  H1: 2.8, H2: 2.9, H3: 3.1, H4: 3.2, H5: 3.0, H6: 3.1, H7: 3.3,
  H8: 3.6, H9: 3.7, H10: 4.0, H11: 4.1, H12: 3.5, H13: 3.4,
}

export function calculateDeliveryPricing({ hostelId = 'H7', slotKey = 'late', ordersInBatch = 1, batchCap = 15, subtotal = 0, splitCount = 1 }) {
  const distanceKm = HOSTEL_DISTANCE_KM[String(hostelId).toUpperCase()] ?? 3.3
  const effectiveOrders = Math.max(1, Math.round(ordersInBatch))
  const safeSubtotal = Math.max(0, Math.round(subtotal))
  const safeSplit = Math.min(4, Math.max(1, Math.round(splitCount)))

  const baseFare = 25
  const distanceCharge = Math.round(distanceKm * 6)
  const surgeFee = slotKey === 'midnight' || slotKey === 'dawn' ? 10 : 0
  const soloDeliveryFee = baseFare + distanceCharge + surgeFee
  const rawPooledFee = Math.round(soloDeliveryFee / effectiveOrders)

  let finalDeliveryFee = soloDeliveryFee
  let tierWaiver = 0
  let tierLabel = 'Solo'

  if (effectiveOrders >= 10) {
    if (safeSubtotal >= 199) {
      tierWaiver = rawPooledFee
      finalDeliveryFee = 0
      tierLabel = 'Zero-Fee Drop'
    } else {
      finalDeliveryFee = Math.min(rawPooledFee, 5)
      tierWaiver = Math.max(0, rawPooledFee - finalDeliveryFee)
      tierLabel = 'Super Batch'
    }
  } else if (effectiveOrders >= 5) {
    finalDeliveryFee = Math.max(9, rawPooledFee - 2)
    tierWaiver = Math.max(0, rawPooledFee - finalDeliveryFee)
    tierLabel = 'Half Pool'
  } else if (effectiveOrders >= 2) {
    finalDeliveryFee = Math.max(12, rawPooledFee)
    tierLabel = 'Pooling'
  }

  const poolDiscount = Math.max(0, soloDeliveryFee - rawPooledFee)
  const totalDiscount = Math.max(0, soloDeliveryFee - finalDeliveryFee)
  const discountPct = soloDeliveryFee > 0 ? Math.round((totalDiscount / soloDeliveryFee) * 100) : 0
  const grandTotal = safeSubtotal + finalDeliveryFee

  return {
    distanceKm,
    baseFare,
    distanceCharge,
    surgeFee,
    soloDeliveryFee,
    ordersInBatch: effectiveOrders,
    batchCap,
    rawPooledFee,
    poolDiscount,
    tierWaiver,
    finalDeliveryFee,
    totalDiscount,
    discountPct,
    tierLabel,
    subtotal: safeSubtotal,
    grandTotal,
    splitCount: safeSplit,
    perPersonShare: Math.ceil(grandTotal / safeSplit),
  }
}

export function createOrder({
  hostelId,
  slotKey = 'late',
  items = [],
  splitCount = 1,
  subtotal,
  student = null,
}) {
  const joinResult = joinHostelSlot(hostelId, slotKey)
  if (!joinResult) return null

  const { hostel, slot, overflowRiderSpawned } = joinResult
  state.orderSeq += 1
  const code = `CD-${hostel.id}-${state.orderSeq}`
  const itemCount = items.reduce((sum, entry) => sum + (Number(entry.qty) || 1), 0)
  const computedSubtotal =
    typeof subtotal === 'number'
      ? subtotal
      : items.reduce((sum, entry) => sum + (Number(entry.price) || 0) * (Number(entry.qty) || 1), 0)
  const safeSplit = Math.min(4, Math.max(1, Number(splitCount) || 1))
  const pricing = calculateDeliveryPricing({
    hostelId: hostel.id,
    slotKey: slot.key,
    ordersInBatch: slot.joined,
    batchCap: slot.capacity,
    subtotal: computedSubtotal,
    splitCount: safeSplit,
  })
  const pickedRider = RIDERS_POOL[state.orderSeq % RIDERS_POOL.length]
  const nowDate = new Date()
  const nowIso = nowDate.toISOString()

  const order = {
    code,
    hostelId: hostel.id,
    hostelName: hostel.name,
    hostelWing: hostel.wing,
    slotKey: slot.key,
    slotTitle: slot.title,
    slotTime: slot.time,
    items,
    itemCount,
    subtotal: pricing.subtotal,
    total: pricing.grandTotal,
    splitCount: pricing.splitCount,
    perPersonShare: pricing.perPersonShare,
    deliveryFee: pricing.finalDeliveryFee,
    savedFee: pricing.totalDiscount,
    discountPct: pricing.discountPct,
    pricing,
    stage: 0,
    stageLabel: 'Batch Locked',
    stageTimestamps: { 0: formatHHMM(nowDate) },
    status: 'ACTIVE',
    pickedUpAt: null,
    student: student
      ? {
          name: String(student.name || 'Campus Student'),
          phone: String(student.phone || ''),
          hostel: String(student.hostel || hostel.id),
          room: String(student.room || 'B-204'),
        }
      : null,
    rider: {
      ...pickedRider,
      batchFill: slot.joined,
      batchCap: slot.capacity,
    },
    createdAt: nowIso,
    updatedAt: nowIso,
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

  if (!order.stageTimestamps || typeof order.stageTimestamps !== 'object') {
    order.stageTimestamps = {}
  }

  const nowDate = new Date()
  const nowStr = formatHHMM(nowDate)
  for (let i = 0; i <= resolvedStage; i++) {
    if (!order.stageTimestamps[i]) {
      order.stageTimestamps[i] = nowStr
    }
  }
  order.stageTimestamps[resolvedStage] = nowStr

  order.stage = resolvedStage
  order.stageLabel = resolvedStage === 3 ? `At ${order.hostelName} Gate` : stageLabels[resolvedStage]
  order.updatedAt = nowDate.toISOString()

  persistState()
  return order
}

export function markOrderPickedUp(code) {
  const order = state.orders.find((o) => o.code.toUpperCase() === String(code).toUpperCase())
  if (!order) return null

  const nowDate = new Date()
  order.stage = 3
  order.stageLabel = `At ${order.hostelName} Gate`
  if (!order.stageTimestamps || typeof order.stageTimestamps !== 'object') {
    order.stageTimestamps = {}
  }
  if (!order.stageTimestamps[3]) order.stageTimestamps[3] = formatHHMM(nowDate)
  order.status = 'PICKED_UP'
  order.pickedUpAt = nowDate.toISOString()
  order.updatedAt = nowDate.toISOString()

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
