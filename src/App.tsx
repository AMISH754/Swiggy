import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import {
  BIT_MESRA,
  HERO_PHRASES,
  HOSTELS,
  MENU_ITEMS,
  TAB_ITEMS,
  formatTimestamp,
  getSlotsForHostel,
  type BatchSlot,
  type CartEntry,
  type CommittedOrder,
  type DineoutSpot,
  type Hostel,
  type McpLogEntry,
  type MenuItem,
  type OpsMetrics,
  type SlotKey,
  type TabId,
} from '@/data/campusData'
import {
  clearStudentSession,
  getStudentFirstName,
  loadStudentSession,
  type StudentUser,
} from '@/data/studentAuth'
import {
  fetchHostels,
  fetchLatestOrder,
  fetchMcpStatus,
  fetchOpsMetrics,
  invokeMcp,
  patchOrderStage,
  resetDemoBackend,
  submitOrder,
  type FetchCampusMenuData,
  type McpServerInfo,
} from '@/services/api'
import { SnowfallCanvas } from '@/components/common/SnowfallCanvas'
import { TopNav } from '@/components/layout/TopNav'
import { CartDrawer } from '@/components/drawers/CartDrawer'
import { McpInspectorDrawer } from '@/components/drawers/McpInspectorDrawer'
import { DemoControlPanel } from '@/components/demo/DemoControlPanel'
import { AuthPage } from '@/pages/AuthPage'
import { DropPage } from '@/pages/DropPage'
import { MenuPage } from '@/pages/MenuPage'
import { TrackPage } from '@/pages/TrackPage'
import { OpsPage } from '@/pages/OpsPage'

const HOSTELS_STORAGE_KEY = 'campusdrop_hostels_v1'

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('drop')
  const [tabDirection, setTabDirection] = useState(1)
  const [student, setStudent] = useState<StudentUser | null>(() => loadStudentSession())
  const [authDismissed, setAuthDismissed] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [welcomeToast, setWelcomeToast] = useState<string | null>(null)
  const showFullAuthScreen = !student && !authDismissed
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
  const [selectedHostelId, setSelectedHostelId] = useState('H7')
  const [selectedSlotKey, setSelectedSlotKey] = useState<SlotKey>('late')
  const [peakSurge, setPeakSurge] = useState(false)
  const [opsMetrics, setOpsMetrics] = useState<OpsMetrics | null>(null)
  const [mcpMode, setMcpMode] = useState<'LIVE' | 'SIMULATED_FALLBACK'>('SIMULATED_FALLBACK')
  const [mcpServers, setMcpServers] = useState<McpServerInfo[]>([])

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
  const [trackStage, setTrackStage] = useState(1)
  const [orderLocked, setOrderLocked] = useState(false)
  const [latestOrder, setLatestOrder] = useState<CommittedOrder | null>(null)

  const [mcpLogs, setMcpLogs] = useState<McpLogEntry[]>([
    {
      id: 'init-1',
      time: formatTimestamp(),
      tool: 'swiggy_food.get_hostel_batch',
      server: 'food',
      latency: 38,
      mode: 'FALLBACK',
      payload: {
        campus: BIT_MESRA.shortName,
        pincode: BIT_MESRA.pincode,
        lat: BIT_MESRA.lat,
        lng: BIT_MESRA.lng,
        hostel_id: 'H7',
        wing: 'Student Corridor · Dispensary',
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

  const callMcpAndLog = useCallback(
    async <T extends Record<string, unknown> = Record<string, unknown>>(
      tool: string,
      params: Record<string, unknown>,
      server?: 'food' | 'im' | 'dineout' | 'scenes'
    ): Promise<T | null> => {
      try {
        const res = await invokeMcp<T>(tool, params, server)
        pushMcpLog(res.tool, res.data as Record<string, unknown>, res.latency, res.mode)
        return res.data
      } catch {
        pushMcpLog(`swiggy_${server || 'food'}.${tool.replace(/^swiggy_(?:mcp|food|im|dineout)\./, '')}`, params, 28, 'FALLBACK')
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
        const [status, hostelRes, latestRes, opsRes] = await Promise.all([
          fetchMcpStatus(),
          fetchHostels(),
          fetchLatestOrder(),
          fetchOpsMetrics(),
        ])
        if (!active) return
        setMcpMode(status.mode)
        if (Array.isArray(status.servers)) {
          setMcpServers(status.servers)
        }
        if (hostelRes.hostels?.length === 13) {
          setHostels(hostelRes.hostels)
        }
        if (latestRes.order) {
          setLatestOrder(latestRes.order)
          setOrderLocked(true)
          setTrackStage(latestRes.order.stage)
          setSelectedHostelId(latestRes.order.hostelId)
          setSelectedSlotKey(latestRes.order.slotKey)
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
          setOrderLocked(false)
          setTrackStage(1)
          setCart({ m1: 1, m7: 1 })
          setSplitCount(2)
          setSelectedHostelId('H7')
          setSelectedSlotKey('late')
          setMenuItems(MENU_ITEMS)
          await refreshOpsMetrics()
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
          setOrderLocked(false)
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
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (showFullAuthScreen) return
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
    const rafId = window.requestAnimationFrame(updatePill)
    window.addEventListener('resize', updatePill)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', updatePill)
    }
  }, [activeTab, showFullAuthScreen])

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

  // Fetch campus menu via Swiggy MCP whenever Menu tab is active for selected hostel/slot
  useEffect(() => {
    if (activeTab !== 'menu') return
    let active = true
    ;(async () => {
      const data = await callMcpAndLog<FetchCampusMenuData>(
        'search_menu',
        {
          hostel_id: currentHostel.id,
          batch_slot: `${currentSlot.title} (${currentSlot.time})`,
        },
        'food'
      )
      if (!active) return
      if (data?.items && Array.isArray(data.items) && data.items.length > 0) {
        setMenuItems(data.items)
      } else {
        setMenuItems(MENU_ITEMS)
      }
    })()
    return () => {
      active = false
    }
  }, [activeTab, currentHostel.id, currentSlot.title, currentSlot.time, callMcpAndLog])

  const cartEntries: CartEntry[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item =
          menuItems.find((m) => m.id === id) || MENU_ITEMS.find((m) => m.id === id)
        return item ? { ...item, qty } : null
      })
      .filter((entry): entry is CartEntry => entry !== null)
  }, [cart, menuItems])

  const totalItems = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.qty, 0),
    [cartEntries]
  )

  const subtotal = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cartEntries]
  )

  const deliveryFeeSaved = totalItems > 0 ? 45 : 0
  const perPersonShare = splitCount > 0 ? Math.ceil(subtotal / splitCount) : subtotal

  const handleSelectHostel = (hostel: Hostel) => {
    setSelectedHostelId(hostel.id)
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
    switchTab('menu')
    void callMcpAndLog('get_hostel_batch', {
      hostel_id: currentHostel.id,
      batch_slot: `${slot.title} (${slot.time})`,
      eligible_kitchens: 8,
      fee_waived_inr: 45,
    })
  }

  const updateCartQty = (item: MenuItem, delta: number) => {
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
      void callMcpAndLog(
        'update_cart',
        {
          hostel_id: currentHostel.id,
          item: item.name,
          restaurant: item.restaurant,
          price_inr: item.price,
          action: 'ADD',
        },
        item.source === 'im' ? 'im' : 'food'
      )
    }
  }

  const handleInvokeDineout = (spot?: DineoutSpot, slot?: string) => {
    if (spot && slot) {
      void callMcpAndLog(
        'get_available_slots',
        {
          restaurant_id: spot.id,
          restaurant_name: spot.name,
          preferred_slot: slot,
          area: spot.area,
        },
        'dineout'
      )
    } else {
      void callMcpAndLog(
        'search_restaurants_dineout',
        {
          corridor: 'BIT Mesra · H.B. Road · Booty More',
        },
        'dineout'
      )
    }
  }

  const handleSelectInstamart = () => {
    void callMcpAndLog(
      'search_products',
      {
        hostel_id: currentHostel.id,
        store: 'Swiggy Instamart · Mesra Dark Store',
      },
      'im'
    )
  }

  const handleLockOrder = async () => {
    try {
      const res = await submitOrder({
        hostelId: currentHostel.id,
        slotKey: selectedSlotKey,
        items: cartEntries,
        splitCount,
        subtotal,
      })
      setHostels(res.hostels)
      setLatestOrder(res.order)
      setOrderLocked(true)
      setTrackStage(res.order.stage)
      setCart({})
      setIsCartOpen(false)
      await callMcpAndLog('confirm_order', {
        batch_code: res.order.code,
        hostel: res.order.hostelName,
        slot: res.order.slotTime,
        items: res.order.itemCount,
        total_inr: res.order.total,
        split_between: res.order.splitCount,
        delivery_fee_inr: 0,
      })
      void refreshOpsMetrics()
      switchTab('track')
    } catch {
      // Fallback local lock if backend is temporarily unreachable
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
        stage: 0,
        stageLabel: 'Batch Locked',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setLatestOrder(fallbackOrder)
      setOrderLocked(true)
      setTrackStage(0)
      setCart({})
      setIsCartOpen(false)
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
    }
  }

  const handleSetTrackStage = (nextStage: number) => {
    setTrackStage(nextStage)
    const activeCode = latestOrder?.code
    if (activeCode) {
      void patchOrderStage(activeCode, nextStage)
        .then((res) => {
          setLatestOrder(res.order)
          void callMcpAndLog('track_order', {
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

  useEffect(() => {
    if (!welcomeToast) return
    const timeout = window.setTimeout(() => setWelcomeToast(null), 3400)
    return () => window.clearTimeout(timeout)
  }, [welcomeToast])

  const handleAuthenticated = (verifiedStudent: StudentUser, isNewSignup: boolean) => {
    setStudent(verifiedStudent)
    setAuthDismissed(true)
    setIsAuthModalOpen(false)
    setSelectedHostelId(verifiedStudent.hostelId)
    setActiveTab('drop')
    setWelcomeToast(
      isNewSignup
        ? `Welcome, ${getStudentFirstName(verifiedStudent.name)} · Verified for ${verifiedStudent.hostelName}`
        : `Signed in as ${verifiedStudent.name} · ${verifiedStudent.hostelId}`
    )
    pushMcpLog(
      'swiggy_mcp.verify_student_session',
      {
        action: isNewSignup ? 'STUDENT_SIGNUP' : 'STUDENT_LOGIN',
        student: verifiedStudent.name,
        roll_no: verifiedStudent.rollNo,
        hostel_id: verifiedStudent.hostelId,
        room_no: verifiedStudent.roomNo,
        auth_mode: 'DEMO_LOCAL_STORAGE',
      },
      19,
      'FALLBACK'
    )
  }

  const handleLogout = () => {
    const prevName = student?.name || 'Student'
    clearStudentSession()
    setStudent(null)
    setAuthDismissed(false)
    setIsCartOpen(false)
    setIsMcpOpen(false)
    pushMcpLog(
      'swiggy_mcp.student_sign_out',
      {
        previous_student: prevName,
        session_cleared: true,
      },
      8,
      'FALLBACK'
    )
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

  if (showFullAuthScreen) {
    return (
      <div className="min-h-screen bg-[#060608] text-[#F5F5F0] selection:bg-[#C6F432] selection:text-[#060608] antialiased overflow-x-hidden">
        <SnowfallCanvas />
        <AuthPage
          variant="fullscreen"
          onAuthenticated={handleAuthenticated}
          onDismiss={() => setAuthDismissed(true)}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#060608] text-[#F5F5F0] selection:bg-[#C6F432] selection:text-[#060608] antialiased overflow-x-hidden">
      <SnowfallCanvas />

      <TopNav
        activeTab={activeTab}
        currentHostel={currentHostel}
        student={student}
        totalItems={totalItems}
        deliveryFeeSaved={deliveryFeeSaved}
        scrollProgress={scrollProgress}
        navPill={navPill}
        navRefs={navRefs}
        onSwitchTab={switchTab}
        onOpenMcp={() => setIsMcpOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {welcomeToast && (
        <div
          role="status"
          className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#0C0D10]/95 backdrop-blur-xl border border-[#C6F432]/40 shadow-2xl inline-flex items-center gap-2 font-mono-data text-xs text-[#F5F5F0] whitespace-nowrap"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#C6F432]" strokeWidth={2.2} />
          <span>{welcomeToast}</span>
        </div>
      )}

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
          onSelectHostel={handleSelectHostel}
          onSelectSlot={handleSelectSlot}
          onSwitchTab={switchTab}
        />
      )}

      {activeTab === 'menu' && (
        <MenuPage
          tabDirection={tabDirection}
          currentHostel={currentHostel}
          currentSlot={currentSlot}
          menuItems={menuItems}
          cart={cart}
          onUpdateCartQty={updateCartQty}
          onSwitchTab={switchTab}
          onInvokeDineout={handleInvokeDineout}
          onSelectInstamart={handleSelectInstamart}
        />
      )}

      {activeTab === 'track' && (
        <TrackPage
          tabDirection={tabDirection}
          currentHostel={currentHostel}
          currentSlot={currentSlot}
          student={student}
          latestOrder={latestOrder}
          orderLocked={orderLocked}
          trackStage={trackStage}
          onAdvanceStage={handleAdvanceStage}
          onSetTrackStage={handleSetTrackStage}
        />
      )}

      {activeTab === 'ops' && (
        <OpsPage
          tabDirection={tabDirection}
          hostels={hostels}
          opsMetrics={opsMetrics}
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
        student={student}
        cartEntries={cartEntries}
        subtotal={subtotal}
        splitCount={splitCount}
        perPersonShare={perPersonShare}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={updateCartQty}
        onChangeSplit={setSplitCount}
        onLockOrder={() => void handleLockOrder()}
        onSwitchTab={switchTab}
      />

      {isAuthModalOpen && (
        <AuthPage
          variant="modal"
          onAuthenticated={handleAuthenticated}
          onDismiss={() => setIsAuthModalOpen(false)}
        />
      )}

      <McpInspectorDrawer
        open={isMcpOpen}
        logs={mcpLogs}
        mcpMode={mcpMode}
        servers={mcpServers}
        onClose={() => setIsMcpOpen(false)}
      />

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
