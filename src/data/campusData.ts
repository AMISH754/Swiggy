export type TabId = 'drop' | 'menu' | 'track' | 'ops'
export type SlotKey = 'late' | 'midnight' | 'dawn'
export type CampusZone = 'All' | 'On Campus' | 'Mesra / BIT More' | 'Booty More' | 'Neori'

export const BIT_MESRA = {
  name: 'Birla Institute of Technology, Mesra',
  shortName: 'BIT Mesra',
  city: 'Ranchi',
  state: 'Jharkhand',
  pincode: '835215',
  lat: 23.41667,
  lng: 85.44028,
  corridor: 'BIT Mesra · Mesra Chowk · Booty More · Neori',
  expansionNote: "Hostel 14 (Reshma Patel Girls' Hostel) queued for Phase 2",
}

export interface Hostel {
  id: string
  num: number
  name: string
  type?: string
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

export interface CommittedOrder {
  code: string
  campus?: string
  hostelId: string
  hostelName: string
  hostelWing: string
  slotKey: SlotKey
  slotTitle: string
  slotTime: string
  items: CartEntry[]
  itemCount: number
  total: number
  splitCount: number
  perPersonShare: number
  deliveryFee: number
  stage: number
  stageLabel: string
  createdAt: string
  updatedAt: string
  overflowRiderSpawned?: boolean
}

export interface OpsMetrics {
  campus?: string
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
  category: string
  zone?: Exclude<CampusZone, 'All'>
  distanceKm?: number
  price: number
  tag: string
  source?: 'food' | 'im'
}

export interface DineoutSpot {
  id: string
  name: string
  area: string
  distanceKm: number
  cuisine: string
  avgCostForTwo: number
  rating: number
  deal: string
  slots: string[]
}

export interface CartEntry extends MenuItem {
  qty: number
}

export interface McpLogEntry {
  id: string
  time: string
  tool: string
  server?: string
  endpoint?: string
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
  'BIT Mesra Pooled.',
  'Zero-Fee Drops.',
  'Hostel 1 to 13.',
  'Swiggy MCP Live.',
]

export const HOSTELS: Hostel[] = [
  { id: 'H1', num: 1, name: 'Hostel 1', type: "Boys'", wing: 'Older Quad · Core Academic', fill: 12, cap: 15, riders: 2, offsetSec: 480, density: 82 },
  { id: 'H2', num: 2, name: 'Hostel 2', type: "Boys'", wing: 'Architecture Rd · Core Zone', fill: 14, cap: 15, riders: 2, offsetSec: 390, density: 94 },
  { id: 'H3', num: 3, name: 'Hostel 3', type: "Boys'", wing: 'Main Academic Cluster', fill: 11, cap: 15, riders: 1, offsetSec: 610, density: 74 },
  { id: 'H4', num: 4, name: 'Hostel 4', type: "Boys'", wing: 'Sports Fields · Canteen Rd', fill: 13, cap: 15, riders: 2, offsetSec: 520, density: 88 },
  { id: 'H5', num: 5, name: 'Hostel 5', type: "Boys' / PG", wing: 'Mid-Campus · Athletic Field', fill: 15, cap: 15, riders: 3, offsetSec: 290, density: 98 },
  { id: 'H6', num: 6, name: 'Hostel 6', type: "Boys'", wing: 'Workshops & Labs Wing', fill: 9, cap: 15, riders: 1, offsetSec: 740, density: 62 },
  { id: 'H7', num: 7, name: 'Hostel 7', type: "Boys' / PG", wing: 'Student Corridor · Dispensary', fill: 13, cap: 15, riders: 2, offsetSec: 440, density: 86 },
  { id: 'H8', num: 8, name: 'Hostel 8', type: "Girls'", wing: "Girls' Cluster · Co-op Store", fill: 12, cap: 15, riders: 2, offsetSec: 620, density: 80 },
  { id: 'H9', num: 9, name: 'Hostel 9', type: "Girls'", wing: "Girls' Cluster · Library Path", fill: 11, cap: 15, riders: 2, offsetSec: 510, density: 76 },
  { id: 'H10', num: 10, name: 'Hostel 10', type: "Boys'", wing: 'Outer Grid · East Field', fill: 14, cap: 15, riders: 2, offsetSec: 350, density: 92 },
  { id: 'H11', num: 11, name: 'Hostel 11', type: "Boys'", wing: 'Periphery Rd · Sub-Station', fill: 8, cap: 15, riders: 1, offsetSec: 790, density: 56 },
  { id: 'H12', num: 12, name: 'Hostel 12', type: 'Student Block', wing: 'North-East Residential Pocket', fill: 11, cap: 15, riders: 2, offsetSec: 580, density: 76 },
  { id: 'H13', num: 13, name: 'Hostel 13', type: "Boys'", wing: 'Lecture Hall · CSE Wing', fill: 13, cap: 15, riders: 2, offsetSec: 410, density: 89 },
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

export const CATEGORIES = ['All', 'Meals', 'Quick Bites', 'Drinks', 'Instamart']
export const CAMPUS_ZONES: CampusZone[] = ['All', 'On Campus', 'Mesra / BIT More', 'Booty More', 'Neori']

export const MENU_ITEMS: MenuItem[] = [
  // On Campus — BIT Mesra
  { id: 'm1', name: 'Chilli Garlic Maggi & Cutting Chai', restaurant: 'IC ARENA · INNER CANTEEN', category: 'Meals', zone: 'On Campus', distanceKm: 0.2, price: 95, tag: 'Campus Classic', source: 'food' },
  { id: 'm2', name: 'Double Egg Roll & Veg Chowmein', restaurant: 'SHARMA JI CANTEEN', category: 'Quick Bites', zone: 'On Campus', distanceKm: 0.3, price: 120, tag: 'BIT Favourite', source: 'food' },
  { id: 'm3', name: 'Masala Dosa & Filter Coffee', restaurant: 'OUTER CANTEEN', category: 'Quick Bites', zone: 'On Campus', distanceKm: 0.3, price: 110, tag: 'Fresh Crisp', source: 'food' },
  { id: 'm4', name: 'Classic Iced Frappe', restaurant: 'NESCAFÉ BIT MESRA', category: 'Drinks', zone: 'On Campus', distanceKm: 0.2, price: 115, tag: 'Study Fuel', source: 'food' },
  { id: 'm5', name: 'Bread Omelette & Masala Chai', restaurant: 'NIGHT CANTEEN BIT', category: 'Quick Bites', zone: 'On Campus', distanceKm: 0.4, price: 99, tag: '2 AM Open', source: 'food' },
  { id: 'm6', name: 'Kadhai Paneer & Butter Naan', restaurant: 'APNI RASOI CAMPUS', category: 'Meals', zone: 'On Campus', distanceKm: 0.5, price: 199, tag: 'Veg Combo', source: 'food' },
  // Mesra / BIT More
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
  // Booty More & Neori
  { id: 'm17', name: 'Hyderabadi Chicken Dum Handi', restaurant: 'BIRYANI BY KILO · BOOTY MORE', category: 'Meals', zone: 'Booty More', distanceKm: 6.4, price: 289, tag: 'Matka Dum', source: 'food' },
  { id: 'm18', name: 'Murgh Tikka Biryani', restaurant: 'BIRYANI 360 · BOOTY MORE', category: 'Meals', zone: 'Booty More', distanceKm: 5.8, price: 239, tag: 'Hot Drop', source: 'food' },
  { id: 'm19', name: 'Loaded Tandoori Chicken Momos', restaurant: 'WOW! MOMO · BOOTY MORE', category: 'Quick Bites', zone: 'Booty More', distanceKm: 6.0, price: 159, tag: '8 Pcs', source: 'food' },
  { id: 'm20', name: 'Peri-Peri Crispy Burger & Fries', restaurant: 'ONE BITE · BOOTY MORE', category: 'Quick Bites', zone: 'Booty More', distanceKm: 5.9, price: 165, tag: 'Cafe Combo', source: 'food' },
  { id: 'm21', name: 'Choco Hazelnut Thick Shake', restaurant: 'TASTE RIDE CAFE & RESTRO', category: 'Drinks', zone: 'Booty More', distanceKm: 6.1, price: 149, tag: 'Chilled', source: 'food' },
  { id: 'm22', name: 'Smoked Butter Chicken Bowl', restaurant: 'JUNGLI RESTAURANT · BOOTI', category: 'Meals', zone: 'Booty More', distanceKm: 5.6, price: 249, tag: 'Signature', source: 'food' },
  { id: 'm23', name: 'Cold Coffee & Club Sandwich', restaurant: 'ONE BITE · NEORI', category: 'Drinks', zone: 'Neori', distanceKm: 4.3, price: 155, tag: 'Ring Rd Drop', source: 'food' },
  // Swiggy Instamart Essentials
  { id: 'im1', name: 'Maggi 2-Min Masala (4 Pack)', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 60, tag: '10-Min IM', source: 'im' },
  { id: 'im2', name: 'Red Bull Energy Drink (250 ml)', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 125, tag: 'All-Nighter', source: 'im' },
  { id: 'im3', name: 'Nescafé Chilled Latte Can (180 ml)', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 45, tag: 'Instant Fix', source: 'im' },
  { id: 'im4', name: 'Lays Classic + Diet Coke Duo', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 85, tag: 'Exam Pack', source: 'im' },
  { id: 'im5', name: 'Spiral Notebook & Gel Pen Kit', restaurant: 'SWIGGY INSTAMART · MESRA POD', category: 'Instamart', zone: 'Mesra / BIT More', distanceKm: 2.4, price: 90, tag: 'Essentials', source: 'im' },
]

export const DINEOUT_SPOTS: DineoutSpot[] = [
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

export const MARQUEE_ITEMS = [
  'BIT MESRA · RANCHI 835215',
  'HOSTELS 1 – 13 LIVE',
  'IC ARENA · SHARMA JI · NESCAFÉ',
  'BOOTY MORE & NEORI CORRIDOR',
  'SWIGGY FOOD + INSTAMART + DINEOUT MCP',
  '₹0 POOLED DELIVERY FEE',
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
