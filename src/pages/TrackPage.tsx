import React, { useEffect, useState } from 'react'
import {
  ArrowRight,
  Bell,
  Bike,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Pause,
  Play,
  Share2,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import type { CommittedOrder, Hostel, TabId } from '@/data/campusData'
import { LayerLiftCard } from '@/components/common/LayerLiftCard'
import { GeometricQR } from '@/components/common/GeometricQR'

interface TrackPageProps {
  tabDirection: number
  currentHostel: Hostel
  latestOrder: CommittedOrder | null
  ordersHistory: CommittedOrder[]
  trackStage: number
  onAdvanceStage: () => void
  onSetTrackStage: (stage: number) => void
  onConfirmPickup: (code: string) => void
  onSelectOrder?: (order: CommittedOrder) => void
  onNotify?: (text: string) => void
  onSwitchTab: (tab: TabId) => void
}

function formatEtaClock(seconds: number): string {
  const safe = Math.max(0, seconds)
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export const TrackPage: React.FC<TrackPageProps> = ({
  tabDirection,
  currentHostel,
  latestOrder,
  ordersHistory,
  trackStage,
  onAdvanceStage,
  onSetTrackStage,
  onConfirmPickup,
  onSelectOrder,
  onNotify,
  onSwitchTab,
}) => {
  const [autoPlay, setAutoPlay] = useState(false)
  const [etaSec, setEtaSec] = useState(18 * 60)
  const [copiedSplit, setCopiedSplit] = useState(false)

  const isPickedUp = latestOrder?.status === 'PICKED_UP'

  // Reset countdown baseline when stage or order changes
  useEffect(() => {
    if (!latestOrder || isPickedUp || trackStage >= 3) {
      setEtaSec(0)
      return
    }
    const baseMins = trackStage === 0 ? 18 : trackStage === 1 ? 12 : 6
    setEtaSec(baseMins * 60)
  }, [latestOrder?.code, trackStage, isPickedUp])

  // Live 1-second ETA countdown
  useEffect(() => {
    if (!latestOrder || isPickedUp || trackStage >= 3) return
    const timer = setInterval(() => {
      setEtaSec((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [latestOrder?.code, trackStage, isPickedUp])

  // Hands-free Auto-Simulate Live Delivery toggle (every 5 seconds)
  useEffect(() => {
    if (!autoPlay || !latestOrder || isPickedUp) return
    if (trackStage >= 3) {
      setAutoPlay(false)
      return
    }
    const timer = setInterval(() => {
      onAdvanceStage()
    }, 5000)
    return () => clearInterval(timer)
  }, [autoPlay, latestOrder, isPickedUp, trackStage, onAdvanceStage])

  const renderOrderHistory = () => {
    if (ordersHistory.length === 0) return null
    return (
      <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#F5F5F0]">
            Recent Campus Batches
          </h3>
          <span className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
            {ordersHistory.length} total
          </span>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {ordersHistory.slice(0, 6).map((ord) => {
            const active = latestOrder?.code === ord.code
            return (
              <button
                key={ord.code}
                type="button"
                onClick={() => onSelectOrder?.(ord)}
                className={`w-full py-3.5 px-3 -mx-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-left transition-colors ${
                  active ? 'bg-[#C6F432]/[0.06]' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 font-mono-data text-xs">
                    <span className="text-[#C6F432]">{ord.code}</span>
                    <span className="text-white/20">·</span>
                    <span className="text-[#F5F5F0]">
                      {ord.hostelName} ({ord.slotTime})
                    </span>
                    {ord.status === 'PICKED_UP' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#C6F432]/15 text-[#C6F432] text-[9px] uppercase">
                        Picked Up
                      </span>
                    )}
                  </div>
                  <p className="font-mono-data text-[10px] text-[#7A7E87]">
                    {ord.itemCount} {ord.itemCount === 1 ? 'item' : 'items'} · Split {ord.splitCount}x (₹{ord.perPersonShare}/each)
                    {ord.student ? ` · ${ord.student.name} (${ord.student.room})` : ''}
                  </p>
                </div>
                <span className="font-mono-data text-xs text-[#F5F5F0] shrink-0">
                  ₹{ord.total}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  if (!latestOrder) {
    return (
      <div
        key="tab-track-empty"
        className={`relative overflow-hidden ${
          tabDirection >= 0 ? 'tab-enter-right' : 'tab-enter-left'
        }`}
      >
        <main className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 py-24 space-y-14">
          <div className="text-center space-y-6">
            <p className="font-mono-data text-xs uppercase tracking-[0.2em] text-[#C6F432]">
              No Active Batch Yet
            </p>
            <h2 className="font-serif-editorial text-4xl sm:text-6xl font-normal text-[#F5F5F0]">
              Lock a Hostel Order to Track It Live
            </h2>
            <p className="text-sm text-[#7A7E87] max-w-md mx-auto">
              Add real Swiggy dishes from the Menu tab and join {currentHostel.name}’s batch to generate your live route tracker and scannable QR Gate Pickup Pass.
            </p>
            <button
              type="button"
              onClick={() => onSwitchTab('menu')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C6F432] text-[#060608] text-xs sm:text-sm font-medium hover:brightness-105 transition-all"
            >
              <span>Browse Live Menu</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
          {renderOrderHistory()}
        </main>
      </div>
    )
  }

  const rider = latestOrder.rider || {
    name: 'Rohan Kumar',
    rating: '4.9',
    bikeNo: 'JH 01 EQ 4821',
    batchFill: currentHostel.fill,
    batchCap: currentHostel.cap,
  }

  const routePct = isPickedUp ? 100 : trackStage === 0 ? 4 : trackStage === 1 ? 33 : trackStage === 2 ? 66 : 100
  const etaMinsHeadline = Math.max(1, Math.ceil(etaSec / 60))

  const statusHeadline = isPickedUp
    ? `Order Delivered · You saved ₹${latestOrder.savedFee ?? 45}!`
    : trackStage === 0
      ? `Batch locked with ${rider.batchFill} ${latestOrder.hostelName} orders`
      : trackStage === 1
        ? `Kitchen preparing batch · ETA ${etaMinsHeadline} mins`
        : trackStage === 2
          ? `Rider is ${etaMinsHeadline} mins away with ${rider.batchFill} ${latestOrder.hostelName} orders`
          : `Rider has arrived at ${latestOrder.hostelName} Gate`

  const qrPayload = JSON.stringify({
    batch: latestOrder.code,
    student: latestOrder.student?.name || 'Guest',
    room: latestOrder.student?.room || 'Gate',
    hostel: latestOrder.hostelId,
    slot: latestOrder.slotTime,
    items: latestOrder.itemCount,
    total: latestOrder.total,
  })

  const trackSteps = [
    'Batch Locked',
    'Kitchen Preparing',
    'Rider En Route',
    `At ${latestOrder.hostelName} Gate`,
  ]

  const handleCopySplit = async () => {
    const text = `CampusDrop ${latestOrder.code} · ${latestOrder.hostelId} ${latestOrder.slotTime} · ₹${latestOrder.perPersonShare}/person (${latestOrder.splitCount} split) · ₹0 Delivery Fee`
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopiedSplit(true)
    onNotify?.('Roommate split summary copied!')
    setTimeout(() => setCopiedSplit(false), 1800)
  }

  const handleShareStatus = async () => {
    const text = `${latestOrder.code} · ${statusHeadline} · ${latestOrder.hostelWing}`
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // ignore
    }
    onNotify?.('Live tracking status copied to share!')
  }

  return (
    <div
      key="tab-track"
      className={`relative overflow-hidden ${
        tabDirection >= 0 ? 'tab-enter-right' : 'tab-enter-left'
      }`}
    >
      {/* Ambient Glow Header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-arch-grid overflow-hidden">
        <div
          className="absolute -top-36 left-1/2 -translate-x-1/2 w-[620px] h-[340px] rounded-full opacity-[0.12] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #C6F432 0%, transparent 70%)' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060608] to-transparent" />
      </div>

      <main className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 py-14 pb-28 space-y-10">
        {/* Header + Demo Playback Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="animate-meteor-land font-mono-data text-xs text-[#C6F432] uppercase tracking-[0.2em]">
              {isPickedUp ? 'Delivery Completed' : 'Live Batch Tracking'} · {latestOrder.code}
            </p>
            <h2 className="animate-meteor-land font-serif-editorial text-4xl sm:text-5xl font-normal text-[#F5F5F0]">
              {isPickedUp ? 'Picked Up at Gate' : trackSteps[trackStage]}
            </h2>
            <p className="font-mono-data text-xs text-[#7A7E87]">{statusHeadline}</p>
          </div>

          {!isPickedUp && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-mono-data border transition-all ${
                  autoPlay
                    ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium'
                    : 'bg-[#0C0D10] text-[#F5F5F0] border-white/[0.12] hover:border-[#C6F432]/60'
                }`}
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoPlay ? 'Auto-Playing (5s)' : 'Auto-Simulate Live Delivery'}</span>
              </button>

              <button
                type="button"
                onClick={onAdvanceStage}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0C0D10] border border-white/[0.12] hover:border-[#C6F432] text-xs text-[#F5F5F0] hover:text-[#C6F432] transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Next Stage</span>
              </button>
            </div>
          )}
        </div>

        {/* Celebration Banner when Picked Up */}
        {isPickedUp && (
          <div className="rounded-2xl bg-[#C6F432]/10 border border-[#C6F432]/40 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-8 h-8 text-[#C6F432] shrink-0" strokeWidth={2} />
              <div>
                <h3 className="font-serif-editorial text-3xl text-[#F5F5F0]">
                  Order Delivered · You saved ₹{latestOrder.savedFee ?? 45}!
                </h3>
                <p className="font-mono-data text-xs text-[#7A7E87] mt-1">
                  Zero delivery fee batch completed at {latestOrder.hostelName} Gate.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab('menu')}
              className="px-6 py-3 rounded-full bg-[#C6F432] text-[#060608] text-xs font-medium hover:brightness-105 shrink-0"
            >
              Start New Order →
            </button>
          </div>
        )}

        {/* Live Visual Campus Route Map + Countdown ETA */}
        <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
              Live Campus Route
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#131418] border border-white/[0.08] font-mono-data text-xs">
              <Clock className="w-3.5 h-3.5 text-[#C6F432]" />
              <span className="text-[#F5F5F0]">
                {isPickedUp
                  ? 'Delivered'
                  : trackStage === 3
                    ? 'At Gate'
                    : `ETA ${formatEtaClock(etaSec)}`}
              </span>
            </div>
          </div>

          <div className="relative pt-6 pb-2">
            {/* Base Route Line */}
            <div className="absolute left-5 right-5 top-8 h-[3px] rounded-full bg-white/[0.08]" />
            {/* Active Lime Progress Line */}
            <div
              className="absolute left-5 top-8 h-[3px] rounded-full bg-gradient-to-r from-[#C6F432]/60 to-[#C6F432] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_0_12px_rgba(198,244,50,0.5)]"
              style={{ width: `calc(${routePct}% - ${routePct === 100 ? 40 : 12}px)` }}
            />

            {/* Moving Scooter Indicator */}
            <div
              className="absolute top-3.5 -translate-x-1/2 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] z-20"
              style={{ left: `calc(20px + (100% - 40px) * ${routePct / 100})` }}
            >
              <div className="relative w-9 h-9 rounded-full bg-[#C6F432] text-[#060608] flex items-center justify-center shadow-[0_0_22px_rgba(198,244,50,0.65)]">
                {!isPickedUp && (
                  <span className="animate-ping absolute inset-0 rounded-full bg-[#C6F432] opacity-40" />
                )}
                <Bike className="w-4 h-4 relative z-10" strokeWidth={2.2} />
              </div>
            </div>

            {/* Route Waypoints */}
            <div className="relative z-10 flex items-start justify-between pt-8 font-mono-data text-[10px] sm:text-[11px]">
              <div className="text-left max-w-[110px]">
                <p className="text-[#F5F5F0]">Kitchen</p>
                <p className="text-[#7A7E87] text-[9px] truncate">
                  {latestOrder.items[0]?.restaurant || 'Swiggy Partner'}
                </p>
              </div>
              <div className="text-center max-w-[110px]">
                <p className={trackStage >= 2 ? 'text-[#C6F432]' : 'text-[#7A7E87]'}>
                  Campus Gate
                </p>
                <p className="text-[#7A7E87] text-[9px]">Security Entry</p>
              </div>
              <div className="text-right max-w-[120px]">
                <p className={trackStage >= 3 ? 'text-[#C6F432]' : 'text-[#F5F5F0]'}>
                  {latestOrder.hostelId} Gate
                </p>
                <p className="text-[#7A7E87] text-[9px] truncate">{latestOrder.hostelWing}</p>
              </div>
            </div>
          </div>

          {/* 4-Stage Interactive Timeline with HH:MM Timestamps */}
          <div className="pt-6 border-t border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-4">
            {trackSteps.map((label, idx) => {
              const completed = idx <= trackStage
              const current = idx === trackStage
              const ts = latestOrder.stageTimestamps?.[idx]
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onSetTrackStage(idx)}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    current
                      ? 'bg-[#C6F432]/[0.08] border-[#C6F432]/50'
                      : completed
                        ? 'bg-[#131418] border-white/[0.12]'
                        : 'bg-[#060608]/60 border-white/[0.06] opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        completed
                          ? 'bg-[#C6F432] text-[#060608]'
                          : 'bg-[#131418] border border-white/[0.2] text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                    <span className="font-mono-data text-[10px] text-[#7A7E87]">
                      {ts || (completed ? 'Done' : 'Pending')}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#F5F5F0]">{label}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Assigned Pooled Rider & Batch Telemetry Card */}
        <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#C6F432]/15 border border-[#C6F432]/35 flex items-center justify-center shrink-0">
              <Bike className="w-6 h-6 text-[#C6F432]" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-serif-editorial text-2xl text-[#F5F5F0]">{rider.name}</p>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C6F432]/15 font-mono-data text-[10px] text-[#C6F432]">
                  <Star className="w-2.5 h-2.5 fill-[#C6F432]" />
                  {rider.rating}
                </span>
              </div>
              <p className="font-mono-data text-[11px] text-[#7A7E87]">
                {rider.bikeNo} · Batch {rider.batchFill}/{rider.batchCap} pooled · Saved ₹
                {latestOrder.savedFee ?? 45}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNotify?.(`Pinged ${rider.name} — arrival alert sent!`)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#131418] border border-white/[0.12] hover:border-[#C6F432]/60 font-mono-data text-[11px] text-[#F5F5F0] hover:text-[#C6F432] transition-all"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Ping Rider</span>
            </button>
            <button
              type="button"
              onClick={() => void handleShareStatus()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#131418] border border-white/[0.12] hover:border-[#C6F432]/60 font-mono-data text-[11px] text-[#F5F5F0] hover:text-[#C6F432] transition-all"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Live Status</span>
            </button>
          </div>
        </div>

        {/* Upgraded Gate Pickup Pass (High-Contrast White QR Card) */}
        <LayerLiftCard active enableTilt plateLabel={latestOrder.code}>
          <div className="p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-5 flex-1 min-w-0">
              <div className="space-y-1">
                <p className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
                  Swiggy Gate Pickup Pass
                </p>
                <h3 className="font-serif-editorial text-4xl sm:text-5xl font-normal text-[#F5F5F0]">
                  {latestOrder.hostelName}
                </h3>
                <p className="font-mono-data text-xs text-[#7A7E87]">
                  {latestOrder.hostelWing} · {latestOrder.slotTime}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-1">
                <div>
                  <p className="font-mono-data text-[9px] uppercase tracking-widest text-[#7A7E87]">
                    Batch Code
                  </p>
                  <p className="font-mono-data text-lg text-[#C6F432] mt-0.5">
                    {latestOrder.code}
                  </p>
                </div>
                <div>
                  <p className="font-mono-data text-[9px] uppercase tracking-widest text-[#7A7E87]">
                    Student
                  </p>
                  <p className="font-mono-data text-sm text-[#F5F5F0] mt-1 truncate">
                    {latestOrder.student?.name || 'Guest'}
                  </p>
                </div>
                <div>
                  <p className="font-mono-data text-[9px] uppercase tracking-widest text-[#7A7E87]">
                    Room
                  </p>
                  <p className="font-mono-data text-sm text-[#F5F5F0] mt-1">
                    {latestOrder.student?.room || 'Main Gate'}
                  </p>
                </div>
                <div>
                  <p className="font-mono-data text-[9px] uppercase tracking-widest text-[#7A7E87]">
                    Split ({latestOrder.splitCount}x)
                  </p>
                  <p className="font-mono-data text-lg text-[#C6F432] mt-0.5 inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />₹{latestOrder.perPersonShare}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void handleCopySplit()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#131418] border border-white/[0.12] hover:border-[#C6F432]/60 font-mono-data text-xs text-[#F5F5F0] transition-all"
                >
                  {copiedSplit ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#C6F432]" />
                      <span className="text-[#C6F432]">Split Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Roommate Split</span>
                    </>
                  )}
                </button>

                {trackStage === 3 && !isPickedUp && (
                  <button
                    type="button"
                    onClick={() => onConfirmPickup(latestOrder.code)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#C6F432] text-[#060608] text-xs font-medium hover:brightness-105 shadow-[0_0_24px_rgba(198,244,50,0.35)] transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={2.2} />
                    <span>Confirm Pickup Received</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 shrink-0">
              <GeometricQR value={qrPayload} variant="light" size={136} />
              <span className="font-mono-data text-[9px] uppercase tracking-widest text-[#7A7E87]">
                Scan at {latestOrder.hostelId} Gate
              </span>
            </div>
          </div>
        </LayerLiftCard>

        {/* Committed Order Items Breakdown */}
        <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-serif-editorial text-2xl text-[#F5F5F0]">
              Batch Items ({latestOrder.itemCount})
            </h3>
            <span className="font-mono-data text-xs text-[#C6F432]">
              Total ₹{latestOrder.total} ·{' '}
              {latestOrder.deliveryFee === 0
                ? '₹0 Delivery Fee'
                : `₹${latestOrder.deliveryFee} Delivery (-${latestOrder.discountPct ?? 0}%)`}
              {latestOrder.savedFee ? ` · Saved ₹${latestOrder.savedFee}` : ''}
            </span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {latestOrder.items.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <p className="text-[#F5F5F0] truncate">
                    {item.qty}× {item.name}
                  </p>
                  <p className="font-mono-data text-[10px] uppercase tracking-wider text-[#7A7E87]">
                    {item.restaurant}
                  </p>
                </div>
                <span className="font-mono-data text-xs text-[#F5F5F0] shrink-0">
                  ₹{item.price * item.qty}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order History Section */}
        {renderOrderHistory()}
      </main>
    </div>
  )
}
