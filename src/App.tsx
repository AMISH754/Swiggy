import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  HERO_PHRASES,
  HOSTELS,
  MENU_ITEMS,
  TAB_ITEMS,
  formatTimestamp,
  getSlotsForHostel,
  type BatchSlot,
  type CartEntry,
  type CommittedOrder,
  type Hostel,
  type McpLogEntry,
  type MenuItem,
  type OpsMetrics,
  type SlotKey,
  type StudentProfile,
  type SwiggyRestaurant,
  type TabId,
} from '@/data/campusData'
import {
  confirmOrderPickup,
  disconnectSwiggyMcpApi,
  fetchAuthMe,
  fetchHostels,
  fetchLatestOrder,
  fetchMcpStatus,
  fetchOpsMetrics,
  fetchOrdersHistory,
  invokeMcp,
  loginStudentApi,
  logoutStudentApi,
  patchOrderStage,
  resetDemoBackend,
  searchMcpLocation,
  startSwiggyMcpOAuth,
  submitOrder,
  updateMcpLocation,
  type FetchCampusMenuData,
} from '@/services/api'
import { useCampusStore } from '@/store/useCampusStore'
import { calculateDeliveryPricing } from '@/engine/pricing'
import { SnowfallCanvas } from '@/components/common/SnowfallCanvas'
import { ToastBanner, type ToastMessage } from '@/components/common/ToastBanner'
import { TopNav } from '@/components/layout/TopNav'
import { CartDrawer } from '@/components/drawers/CartDrawer'
import { McpInspectorDrawer } from '@/components/drawers/McpInspectorDrawer'
import { AuthModal } from '@/components/AuthModal'
import { StickyOrderBar } from '@/components/StickyOrderBar'
import { DemoControlPanel } from '@/components/demo/DemoControlPanel'
import { DropPage } from '@/pages/DropPage'
import { MenuPage } from '@/pages/MenuPage'
import { TrackPage } from '@/pages/TrackPage'
import { OpsPage } from '@/pages/OpsPage'

const HOSTELS_STORAGE_KEY = 'campusdrop_hostels_v1'
const LOCATION_STORAGE_KEY = 'campusdrop_location_v1'

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('drop')
  const [tabDirection, setTabDirection] = useState(1)
  const [hostels, setHostels] = useState<Hostel[]>(() => {
    try {
      const saved = localStorage.getItem(HOSTELS_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length === 13) return parsed
      }
    } catch {
      // ignore storage errors
    }
    return HOSTELS
  })
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS)
  const [liveRestaurants, setLiveRestaurants] = useState<SwiggyRestaurant[]>([])
  const [loadingMenu, setLoadingMenu] = useState(false)
  const [needsLocation, setNeedsLocation] = useState(false)
  const [vegOnly, setVegOnly] = useState(false)
  const [locationLabel, setLocationLabel] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY)
      if (saved) return JSON.parse(saved).label || null
    } catch {
      // ignore storage errors
    }
    return null
  })
  const [knownItems, setKnownItems] = useState<Record<string, MenuItem>>(() =>
    Object.fromEntries(MENU_ITEMS.map((m) => [m.id, m]))
  )
  const [mcpStats, setMcpStats] = useState<{ totalToolCalls: number; liveToolCalls: number }>({
    totalToolCalls: 0,
    liveToolCalls: 0,
  })
  const [addressId, setAddressId] = useState<string | null>(null)
  const [selectedHostelId, setSelectedHostelId] = useState('H7')
  const [selectedSlotKey, setSelectedSlotKey] = useState<SlotKey>('late')
  const [peakSurge, setPeakSurge] = useState(false)
  const [opsMetrics, setOpsMetrics] = useState<OpsMetrics | null>(null)
  const [mcpMode, setMcpMode] = useState<'LIVE' | 'SIMULATED_FALLBACK'>('SIMULATED_FALLBACK')

  const navRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [navPill, setNavPill] = useState({ left: 0, width: 0, ready: false })
  const [scrollProgress, setScrollProgress] = useState(0)

  const [nowMs, setNowMs] = useState(() => Date.now())
  const [elapsedSec, setElapsedSec] = useState(0)
  const [heroPhraseIdx, setHeroPhraseIdx] = useState(0)
  const [cart, setCart] = useState<Record<string, number>>({ m1: 1, m7: 1 })
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isMcpOpen, setIsMcpOpen] = useState(false)
  const [splitCount, setSplitCount] = useState(2)
  const { student, authToken, setStudentSession } = useCampusStore()
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [pendingOrderCheckout, setPendingOrderCheckout] = useState(false)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [ordersHistory, setOrdersHistory] = useState<CommittedOrder[]>([])
  const [hostelConfirmed, setHostelConfirmed] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = useCallback((text: string, tone: 'lime' | 'neutral' = 'lime') => {
    setToast({ id: `${Date.now()}`, text, tone })
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const [trackStage, setTrackStage] = useState(1)
  const [latestOrder, setLatestOrder] = useState<CommittedOrder | null>(null)

  const [mcpLogs, setMcpLogs] = useState<McpLogEntry[]>([
    {
      id: 'init-1',
      time: formatTimestamp(),
      tool: 'swiggy_mcp.get_hostel_batch',
      latency: 38,
      mode: 'FALLBACK',
      payload: {
        hostel_id: 'H7',
        wing: 'Sports Complex · Gate',
        active_pool: '13/15 students',
        delivery_fee_inr: 0,
      },
    },
  ])

  const pushMcpLog = useCallback(
    (
      tool: string,
      payload: Record<string, unknown>,
      latency = 32,
      mode: 'LIVE' | 'FALLBACK' = 'FALLBACK'
    ) => {
      setMcpLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: formatTimestamp(),
          tool,
          latency,
          mode,
          payload,
        },
        ...prev.slice(0, 14),
      ])
    },
    []
  )

  const refreshMcpStatus = useCallback(async () => {
    try {
      const status = await fetchMcpStatus()
      setMcpMode(status.mode)
      if (status.stats) setMcpStats(status.stats)
      if (status.defaultAddressId) setAddressId(status.defaultAddressId)
      if (status.coords?.label) setLocationLabel(status.coords.label)
    } catch {
      // offline fallback
    }
  }, [])

  const callMcpAndLog = useCallback(
    async <T extends Record<string, unknown> = Record<string, unknown>>(
      tool: string,
      params: Record<string, unknown>
    ): Promise<T | null> => {
      try {
        const res = await invokeMcp<T>(tool, params)
        pushMcpLog(res.tool, res.data as Record<string, unknown>, res.latency, res.mode)
        setMcpStats((prev) => ({
          totalToolCalls: prev.totalToolCalls + 1,
          liveToolCalls: prev.liveToolCalls + (res.mode === 'LIVE' ? 1 : 0),
        }))
        return res.data
      } catch {
        pushMcpLog(`swiggy_mcp.${tool.replace(/^swiggy_mcp\./, '')}`, params, 28, 'FALLBACK')
        return null
      }
    },
    [pushMcpLog]
  )

  const refreshOpsMetrics = useCallback(async () => {
    try {
      const data = await fetchOpsMetrics()
      setOpsMetrics(data)
      setPeakSurge(data.peakSurge)
    } catch {
      // keep existing UI state if backend offline
    }
  }, [])

  // Persist hostels to localStorage whenever they update
  useEffect(() => {
    try {
      localStorage.setItem(HOSTELS_STORAGE_KEY, JSON.stringify(hostels))
    } catch {
      // ignore storage errors
    }
  }, [hostels])

  // Hydrate initial state from backend APIs
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const [status, hostelRes, latestRes, ordersRes, opsRes] = await Promise.all([
          fetchMcpStatus(),
          fetchHostels(),
          fetchLatestOrder(),
          fetchOrdersHistory(),
          fetchOpsMetrics(),
        ])
        if (!active) return
        setMcpMode(status.mode)
        if (status.stats) setMcpStats(status.stats)
        if (status.defaultAddressId) setAddressId(status.defaultAddressId)
        if (status.coords?.label) setLocationLabel(status.coords.label)
        if (hostelRes.hostels?.length === 13) {
          setHostels(hostelRes.hostels)
        }
        if (Array.isArray(ordersRes.orders)) {
          setOrdersHistory(ordersRes.orders)
        }
        if (latestRes.order) {
          setLatestOrder(latestRes.order)
          setTrackStage(latestRes.order.stage)
          setSelectedHostelId(latestRes.order.hostelId)
          setSelectedSlotKey(latestRes.order.slotKey)
          setHostelConfirmed(true)
        }
        if (authToken) {
          void fetchAuthMe(authToken)
            .then((me) => {
              if (me.user) setStudentSession(me.user, authToken)
            })
            .catch(() => {
              // keep local cached session if offline
            })
        }
        setOpsMetrics(opsRes)
        setPeakSurge(opsRes.peakSurge)
      } catch {
        // Offline graceful fallback — keep seeded local state
      }
    })()
    return () => {
      active = false
    }
  }, [])

  // Hidden demo reset shortcut: Shift + Alt + R
  useEffect(() => {
    const onKeyDown = async (e: KeyboardEvent) => {
      if (e.shiftKey && e.altKey && (e.key === 'R' || e.key === 'r')) {
        e.preventDefault()
        try {
          const fresh = await resetDemoBackend()
          setHostels(fresh.hostels)
          setPeakSurge(fresh.peakSurge)
          setLatestOrder(null)
          setOrdersHistory([])
          setHostelConfirmed(false)
          setTrackStage(1)
          setCart({ m1: 1, m7: 1 })
          setSplitCount(2)
          setSelectedHostelId('H7')
          setSelectedSlotKey('late')
          setMenuItems(MENU_ITEMS)
          await refreshOpsMetrics()
          showToast('Demo state reset cleanly')
          pushMcpLog(
            'swiggy_mcp.demo_reset',
            { status: 'RESET_COMPLETE', hostels: 13 },
            14,
            'FALLBACK'
          )
        } catch {
          setHostels(HOSTELS)
          setPeakSurge(false)
          setLatestOrder(null)
          setOrdersHistory([])
          setHostelConfirmed(false)
          setTrackStage(1)
          setCart({ m1: 1, m7: 1 })
          setSplitCount(2)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pushMcpLog, refreshOpsMetrics])

  const switchTab = (nextTab: TabId) => {
    if (nextTab === activeTab) return
    const prevIdx = TAB_ITEMS.findIndex((t) => t.id === activeTab)
    const nextIdx = TAB_ITEMS.findIndex((t) => t.id === nextTab)
    setTabDirection(nextIdx >= prevIdx ? 1 : -1)
    setActiveTab(nextTab)
    if (nextTab === 'ops') {
      void refreshOpsMetrics()
      void refreshMcpStatus()
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const updatePill = () => {
      const el = navRefs.current[activeTab]
      if (el) {
        setNavPill({
          left: el.offsetLeft,
          width: el.offsetWidth,
          ready: true,
        })
      }
    }
    updatePill()
    window.addEventListener('resize', updatePill)
    return () => window.removeEventListener('resize', updatePill)
  }, [activeTab])

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement
      const maxScroll = doc.scrollHeight - window.innerHeight
      if (maxScroll <= 0) {
        setScrollProgress(0)
        return
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)))
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [activeTab])

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSec((p) => p + 1)
      setNowMs(Date.now())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const phraseTimer = setInterval(() => {
      setHeroPhraseIdx((p) => (p + 1) % HERO_PHRASES.length)
    }, 2800)
    return () => clearInterval(phraseTimer)
  }, [])

  const currentHostel = useMemo(
    () => hostels.find((h) => h.id === selectedHostelId) || hostels[6] || HOSTELS[6],
    [hostels, selectedHostelId]
  )

  const hostelSlots = useMemo(
    () =>
      currentHostel.slots && currentHostel.slots.length === 3
        ? currentHostel.slots
        : getSlotsForHostel(currentHostel),
    [currentHostel]
  )

  const currentSlot = useMemo(() => {
    const idx = selectedSlotKey === 'late' ? 0 : selectedSlotKey === 'midnight' ? 1 : 2
    return hostelSlots[idx] || hostelSlots[0]
  }, [hostelSlots, selectedSlotKey])

  // Auto-detect user's real GPS location on mount (or restore saved location from localStorage)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
          void updateMcpLocation(parsed)
          setLocationLabel(parsed.label || null)
          return
        }
      }
    } catch {
      // ignore storage errors
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            label: `GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
          }
          try {
            localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(coords))
          } catch {
            // ignore
          }
          setLocationLabel(coords.label)
          void updateMcpLocation(coords)
        },
        () => {
          // User denied or unavailable — Menu tab shows clean location prompt
        },
        { enableHighAccuracy: true, timeout: 8000 }
      )
    }
  }, [])

  // Fetch live Swiggy Food menu whenever Menu tab, location, or veg filter changes
  useEffect(() => {
    if (activeTab !== 'menu') return
    let active = true

    setLoadingMenu(true)
    ;(async () => {
      try {
        const data = await callMcpAndLog<FetchCampusMenuData>('fetch_campus_menu', {
          service: 'food',
          query: 'biryani',
          vegFilter: vegOnly ? 1 : 0,
          hostel_id: currentHostel.id,
          addressId: addressId || undefined,
          batch_slot: `${currentSlot.title} (${currentSlot.time})`,
        })
        if (!active) return
        setNeedsLocation(Boolean(data?.needsLocation))
        if (data?.location) setLocationLabel(data.location)
        if (Array.isArray(data?.restaurants)) {
          setLiveRestaurants(data.restaurants)
        }
        if (data?.items && Array.isArray(data.items) && data.items.length > 0) {
          setMenuItems(data.items)
          setKnownItems((prev) => {
            const next = { ...prev }
            for (const it of data.items || []) next[it.id] = it
            return next
          })
        } else if (data?.needsLocation) {
          setMenuItems([])
          setLiveRestaurants([])
        } else {
          setMenuItems(MENU_ITEMS)
        }
      } finally {
        if (active) setLoadingMenu(false)
      }
    })()
    return () => {
      active = false
    }
  }, [activeTab, addressId, locationLabel, vegOnly, currentHostel.id, currentSlot.title, currentSlot.time, callMcpAndLog])

  const handleSearchMcp = async (query: string, restaurantId?: string) => {
    setLoadingMenu(true)
    try {
      const data = await callMcpAndLog<FetchCampusMenuData>('search_menu', {
        service: 'food',
        query: query || 'biryani',
        vegFilter: vegOnly ? 1 : 0,
        ...(restaurantId ? { restaurantIdOfAddedItem: restaurantId } : {}),
        hostel_id: currentHostel.id,
        addressId: addressId || undefined,
      })
      if (Array.isArray(data?.restaurants) && !restaurantId) {
        setLiveRestaurants(data.restaurants)
      }
      if (data?.items && Array.isArray(data.items) && data.items.length > 0) {
        setMenuItems(data.items)
        setKnownItems((prev) => {
          const next = { ...prev }
          for (const it of data.items || []) next[it.id] = it
          return next
        })
      }
    } finally {
      setLoadingMenu(false)
    }
  }

  const handleUseMyLocation = async (coords: {
    latitude: number
    longitude: number
    label: string
  }) => {
    try {
      const res = await updateMcpLocation(coords)
      try {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(res.coords))
      } catch {
        // ignore
      }
      setNeedsLocation(false)
      setLocationLabel(res.coords.label)
      setAddressId(null)
      pushMcpLog('swiggy_mcp.set_location', res.coords, 8, mcpMode === 'LIVE' ? 'LIVE' : 'FALLBACK')
      if (activeTab === 'menu') {
        void handleSearchMcp('biryani')
      }
    } catch {
      // ignore location update errors
    }
  }

  const handleSearchLocation = async (query: string) => {
    try {
      const res = await searchMcpLocation(query)
      try {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(res.coords))
      } catch {
        // ignore
      }
      setNeedsLocation(false)
      setLocationLabel(res.coords.label)
      setAddressId(null)
      pushMcpLog('swiggy_mcp.set_location', res.coords, 12, mcpMode === 'LIVE' ? 'LIVE' : 'FALLBACK')
      if (activeTab === 'menu') {
        void handleSearchMcp('biryani')
      }
    } catch (err) {
      pushMcpLog(
        'swiggy_mcp.location_not_found',
        { query, error: err instanceof Error ? err.message : 'Not found' },
        0,
        'FALLBACK'
      )
    }
  }

  const handleSyncAddresses = async () => {
    const data = await callMcpAndLog<{
      default_address_id?: string
      addresses?: Array<{ id?: string; addressId?: string }>
    }>('get_addresses', { hostel_id: currentHostel.id })
    const resolved =
      data?.default_address_id ||
      data?.addresses?.[0]?.id ||
      data?.addresses?.[0]?.addressId ||
      null
    if (resolved) setAddressId(resolved)
  }

  const cartEntries: CartEntry[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item =
          knownItems[id] ||
          menuItems.find((m) => m.id === id) ||
          MENU_ITEMS.find((m) => m.id === id)
        return item ? { ...item, qty } : null
      })
      .filter((entry): entry is CartEntry => entry !== null)
  }, [cart, knownItems, menuItems])

  const totalItems = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.qty, 0),
    [cartEntries]
  )

  const subtotal = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cartEntries]
  )

  const pricing = useMemo(
    () =>
      calculateDeliveryPricing({
        hostelId: currentHostel.id,
        slotKey: selectedSlotKey,
        ordersInBatch: currentSlot.joined,
        batchCap: currentSlot.capacity,
        subtotal,
        splitCount,
        includeCurrentOrder: true,
      }),
    [currentHostel.id, selectedSlotKey, currentSlot.joined, currentSlot.capacity, subtotal, splitCount]
  )

  const deliveryFeeSaved = totalItems > 0 ? pricing.totalDiscount : 0
  const perPersonShare = pricing.perPersonShare

  const handleSelectHostel = (hostel: Hostel) => {
    setSelectedHostelId(hostel.id)
    setHostelConfirmed(true)
    void callMcpAndLog('get_hostel_batch', {
      hostel_id: hostel.id,
      drop_point: hostel.wing,
      pool_fill: `${hostel.fill}/${hostel.cap}`,
      active_riders: hostel.riders,
      delivery_fee_inr: 0,
    })
  }

  const handleSelectSlot = (slot: BatchSlot, key: SlotKey) => {
    setSelectedSlotKey(key)
    setHostelConfirmed(true)
    showToast(`${currentHostel.name} · ${slot.time} selected`)
    switchTab('menu')
    void callMcpAndLog('get_hostel_batch', {
      hostel_id: currentHostel.id,
      batch_slot: `${slot.title} (${slot.time})`,
      eligible_kitchens: 8,
      fee_waived_inr: 45,
    })
  }

  const updateCartQty = (item: MenuItem, delta: number) => {
    const wasEmpty = totalItems === 0
    setCart((prev) => {
      const next = (prev[item.id] || 0) + delta
      if (next <= 0) {
        const copy = { ...prev }
        delete copy[item.id]
        return copy
      }
      return { ...prev, [item.id]: next }
    })
    if (delta > 0) {
      if (wasEmpty) {
        showToast(`Added ${item.name} — ready in bottom bar!`)
      }
      void callMcpAndLog('update_batch_cart', {
        hostel_id: currentHostel.id,
        item: item.name,
        price_inr: item.price,
        action: 'ADD',
      })
    }
  }

  const executeLockOrder = async (activeStudent: StudentProfile) => {
    setPlacingOrder(true)
    try {
      const res = await submitOrder({
        hostelId: currentHostel.id,
        slotKey: selectedSlotKey,
        items: cartEntries,
        splitCount,
        subtotal,
        student: activeStudent,
      })
      setHostels(res.hostels)
      setLatestOrder(res.order)
      if (Array.isArray(res.orders)) {
        setOrdersHistory(res.orders)
      } else {
        setOrdersHistory((prev) => [res.order, ...prev])
      }
      setHostelConfirmed(true)
      setTrackStage(res.order.stage)
      setCart({})
      setIsCartOpen(false)
      showToast(`Batch ${res.order.code} locked · ₹0 Delivery Fee!`)
      await callMcpAndLog('commit_batch_order', {
        batch_code: res.order.code,
        hostel: res.order.hostelName,
        slot: res.order.slotTime,
        student: activeStudent.name,
        room: activeStudent.room,
        items: res.order.itemCount,
        total_inr: res.order.total,
        split_between: res.order.splitCount,
        delivery_fee_inr: 0,
      })
      void refreshOpsMetrics()
      switchTab('track')
    } catch {
      const fallbackOrder: CommittedOrder = {
        code: `CD-${currentHostel.id}-942`,
        hostelId: currentHostel.id,
        hostelName: currentHostel.name,
        hostelWing: currentHostel.wing,
        slotKey: selectedSlotKey,
        slotTitle: currentSlot.title,
        slotTime: currentSlot.time,
        items: cartEntries,
        itemCount: totalItems,
        total: subtotal,
        splitCount,
        perPersonShare,
        deliveryFee: 0,
        savedFee: 45,
        stage: 0,
        stageLabel: 'Batch Locked',
        stageTimestamps: { 0: formatTimestamp().slice(0, 5) },
        status: 'ACTIVE',
        student: activeStudent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setLatestOrder(fallbackOrder)
      setOrdersHistory((prev) => [fallbackOrder, ...prev])
      setTrackStage(0)
      setCart({})
      setIsCartOpen(false)
      showToast(`Batch ${fallbackOrder.code} locked (offline mode)`)
      pushMcpLog('swiggy_mcp.commit_batch_order', {
        batch_code: fallbackOrder.code,
        hostel: fallbackOrder.hostelName,
        slot: fallbackOrder.slotTime,
        items: fallbackOrder.itemCount,
        total_inr: fallbackOrder.total,
        split_between: fallbackOrder.splitCount,
        delivery_fee_inr: 0,
      })
      switchTab('track')
    } finally {
      setPlacingOrder(false)
    }
  }

  const handleLockOrder = async () => {
    if (!student) {
      setIsCartOpen(false)
      setPendingOrderCheckout(true)
      setIsAuthOpen(true)
      return
    }
    await executeLockOrder(student)
  }

  const handleStudentLogin = async (profile: StudentProfile) => {
    try {
      const res = await loginStudentApi(profile)
      setStudentSession(res.user, res.token)
      setSelectedHostelId(res.user.hostel)
      setHostelConfirmed(true)
      setIsAuthOpen(false)
      showToast(`Welcome, ${res.user.name.split(' ')[0]} · ${res.user.hostel} ${res.user.room}`)
      if (pendingOrderCheckout) {
        setPendingOrderCheckout(false)
        await executeLockOrder(res.user)
      }
    } catch {
      const localToken = `local_${Date.now()}`
      setStudentSession(profile, localToken)
      setSelectedHostelId(profile.hostel)
      setHostelConfirmed(true)
      setIsAuthOpen(false)
      showToast(`Signed in locally as ${profile.name.split(' ')[0]}`)
      if (pendingOrderCheckout) {
        setPendingOrderCheckout(false)
        await executeLockOrder(profile)
      }
    }
  }

  const handleStudentLogout = async () => {
    if (authToken) {
      void logoutStudentApi(authToken).catch(() => {})
    }
    setStudentSession(null, null)
    showToast('Signed out', 'neutral')
  }

  const handleSetTrackStage = (nextStage: number) => {
    setTrackStage(nextStage)
    const activeCode = latestOrder?.code
    if (activeCode) {
      void patchOrderStage(activeCode, nextStage)
        .then((res) => {
          setLatestOrder(res.order)
          if (Array.isArray(res.orders)) setOrdersHistory(res.orders)
          void callMcpAndLog('track_batch_stage', {
            batch_code: res.order.code,
            hostel_id: res.order.hostelId,
            stage: res.order.stage,
            stage_label: res.order.stageLabel,
          })
        })
        .catch(() => {
          // ignore offline error
        })
    }
  }

  const handleAdvanceStage = () => {
    const nextStage = trackStage < 3 ? trackStage + 1 : 0
    handleSetTrackStage(nextStage)
  }

  const handleConfirmPickup = async (code: string) => {
    try {
      const res = await confirmOrderPickup(code)
      setLatestOrder(res.order)
      if (Array.isArray(res.orders)) setOrdersHistory(res.orders)
      showToast(`Order delivered · You saved ₹${res.order.savedFee ?? 45}!`)
      void callMcpAndLog('track_batch_stage', {
        batch_code: res.order.code,
        hostel_id: res.order.hostelId,
        status: 'PICKED_UP',
      })
    } catch {
      if (latestOrder) {
        setLatestOrder({ ...latestOrder, status: 'PICKED_UP' })
        showToast('Order marked as picked up!')
      }
    }
  }

  const handleTogglePeakSurge = async () => {
    const next = !peakSurge
    setPeakSurge(next)
    await callMcpAndLog('optimize_rider_pool', {
      peakSurge: next,
      mode: next ? 'MIDNIGHT_PEAK_SURGE' : 'STANDARD_EVENING',
      hostels_covered: 13,
    })
    await refreshOpsMetrics()
  }

  // Listen for OAuth popup completion to refresh MCP status immediately
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SWIGGY_MCP_CONNECTED') {
        void fetchMcpStatus().then((status) => {
          setMcpMode(status.mode)
          void callMcpAndLog('get_addresses', {})
        })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [callMcpAndLog])

  const handleConnectSwiggy = async () => {
    try {
      const res = await startSwiggyMcpOAuth()
      if (res.status === 'AUTHORIZED') {
        const status = await fetchMcpStatus()
        setMcpMode(status.mode)
        await callMcpAndLog('get_addresses', {})
      } else if (res.authorizationUrl) {
        window.open(res.authorizationUrl, 'swiggy_mcp_oauth', 'width=520,height=720')
      }
    } catch (err) {
      pushMcpLog(
        'swiggy_mcp.oauth_error',
        { error: err instanceof Error ? err.message : 'Failed to start OAuth' },
        0,
        'FALLBACK'
      )
    }
  }

  const handleDisconnectSwiggy = async () => {
    await disconnectSwiggyMcpApi()
    setMcpMode('SIMULATED_FALLBACK')
    pushMcpLog('swiggy_mcp.disconnected', { mode: 'SIMULATED_FALLBACK' }, 5, 'FALLBACK')
  }

  return (
    <div className="min-h-screen bg-[#060608] text-[#F5F5F0] selection:bg-[#C6F432] selection:text-[#060608] antialiased overflow-x-hidden">
      <SnowfallCanvas />

      <TopNav
        activeTab={activeTab}
        currentHostel={currentHostel}
        currentSlot={currentSlot}
        locationLabel={locationLabel}
        hostelStepDone={hostelConfirmed || Boolean(locationLabel)}
        menuStepDone={totalItems > 0 || Boolean(latestOrder)}
        trackStepDone={latestOrder?.status === 'PICKED_UP'}
        student={student}
        totalItems={totalItems}
        deliveryFeeSaved={deliveryFeeSaved}
        scrollProgress={scrollProgress}
        navPill={navPill}
        navRefs={navRefs}
        onSwitchTab={switchTab}
        onOpenMcp={() => setIsMcpOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => {
          setPendingOrderCheckout(false)
          setIsAuthOpen(true)
        }}
        onLogout={() => void handleStudentLogout()}
      />

      {activeTab === 'drop' && (
        <DropPage
          tabDirection={tabDirection}
          heroPhraseIdx={heroPhraseIdx}
          hostels={hostels}
          currentHostel={currentHostel}
          currentSlot={currentSlot}
          selectedHostelId={selectedHostelId}
          selectedSlotKey={selectedSlotKey}
          hostelSlots={hostelSlots}
          nowMs={nowMs}
          elapsedSec={elapsedSec}
          mcpMode={mcpMode}
          addressId={addressId}
          locationLabel={locationLabel}
          onSelectHostel={handleSelectHostel}
          onSelectSlot={handleSelectSlot}
          onConnectSwiggy={() => void handleConnectSwiggy()}
          onSyncAddresses={() => void handleSyncAddresses()}
          onUseMyLocation={(coords) => void handleUseMyLocation(coords)}
          onSearchLocation={(q) => handleSearchLocation(q)}
          onOpenMcp={() => setIsMcpOpen(true)}
          onSwitchTab={switchTab}
        />
      )}

      {activeTab === 'menu' && (
        <MenuPage
          tabDirection={tabDirection}
          currentHostel={currentHostel}
          currentSlot={currentSlot}
          mcpMode={mcpMode}
          menuItems={menuItems}
          restaurants={liveRestaurants}
          loadingMenu={loadingMenu}
          needsLocation={needsLocation}
          locationLabel={locationLabel}
          vegOnly={vegOnly}
          cart={cart}
          onToggleVegOnly={() => setVegOnly((p) => !p)}
          onUseMyLocation={(coords) => void handleUseMyLocation(coords)}
          onSearchLocation={(q) => handleSearchLocation(q)}
          onSearchMcp={(q, rId) => void handleSearchMcp(q, rId)}
          onUpdateCartQty={updateCartQty}
          onNotify={(text) => showToast(text)}
          onSwitchTab={switchTab}
        />
      )}

      {activeTab === 'track' && (
        <TrackPage
          tabDirection={tabDirection}
          currentHostel={currentHostel}
          latestOrder={latestOrder}
          ordersHistory={ordersHistory}
          trackStage={trackStage}
          onAdvanceStage={handleAdvanceStage}
          onSetTrackStage={handleSetTrackStage}
          onConfirmPickup={(code) => void handleConfirmPickup(code)}
          onSelectOrder={(ord) => {
            setLatestOrder(ord)
            setTrackStage(ord.stage)
          }}
          onNotify={(text) => showToast(text)}
          onSwitchTab={switchTab}
        />
      )}

      {activeTab === 'ops' && (
        <OpsPage
          tabDirection={tabDirection}
          hostels={hostels}
          opsMetrics={opsMetrics}
          mcpMode={mcpMode}
          locationLabel={locationLabel}
          mcpStats={mcpStats}
          currentHostel={currentHostel}
          selectedHostelId={selectedHostelId}
          peakSurge={peakSurge}
          onTogglePeakSurge={() => void handleTogglePeakSurge()}
          onSelectHostel={handleSelectHostel}
        />
      )}

      <CartDrawer
        open={isCartOpen}
        currentHostel={currentHostel}
        currentSlot={currentSlot}
        addressId={addressId}
        mcpMode={mcpMode}
        cartEntries={cartEntries}
        pricing={pricing}
        splitCount={splitCount}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={updateCartQty}
        onChangeSplit={setSplitCount}
        onLockOrder={() => void handleLockOrder()}
        onSwitchTab={switchTab}
      />

      <McpInspectorDrawer
        open={isMcpOpen}
        logs={mcpLogs}
        mcpMode={mcpMode}
        onConnectSwiggy={handleConnectSwiggy}
        onDisconnectSwiggy={handleDisconnectSwiggy}
        onTestAddresses={async () => {
          await callMcpAndLog('get_addresses', {})
        }}
        onClose={() => setIsMcpOpen(false)}
      />

      <StickyOrderBar
        visible={activeTab === 'menu' || activeTab === 'drop'}
        totalItems={totalItems}
        pricing={pricing}
        splitCount={splitCount}
        currentHostel={currentHostel}
        currentSlot={currentSlot}
        placingOrder={placingOrder}
        onChangeSplit={setSplitCount}
        onReviewCart={() => setIsCartOpen(true)}
        onPlaceOrder={() => void handleLockOrder()}
      />

      <AuthModal
        open={isAuthOpen}
        defaultHostelId={selectedHostelId}
        pendingOrderCheckout={pendingOrderCheckout}
        onClose={() => {
          setIsAuthOpen(false)
          setPendingOrderCheckout(false)
        }}
        onSubmit={handleStudentLogin}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <DemoControlPanel
        activeTab={activeTab}
        selectedHostelId={selectedHostelId}
        selectedSlotKey={selectedSlotKey}
        onSwitchTab={switchTab}
        onSyncTrackStage={setTrackStage}
      />
    </div>
  )
}
