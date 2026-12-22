import React, { useEffect, useMemo, useState } from 'react'
import { Bike, Zap } from 'lucide-react'
import type { Hostel, OpsMetrics } from '@/data/campusData'
import { calculateDeliveryPricing } from '@/engine/pricing'
import { LayerLiftCard } from '@/components/common/LayerLiftCard'
import { ScrollReveal } from '@/components/common/ScrollReveal'

interface OpsPageProps {
  tabDirection: number
  hostels: Hostel[]
  opsMetrics: OpsMetrics | null
  mcpMode?: 'LIVE' | 'SIMULATED_FALLBACK'
  locationLabel?: string | null
  mcpStats?: { totalToolCalls: number; liveToolCalls: number }
  currentHostel: Hostel
  selectedHostelId: string
  peakSurge: boolean
  onTogglePeakSurge: () => void
  onSelectHostel: (hostel: Hostel) => void
}

export const OpsPage: React.FC<OpsPageProps> = ({
  tabDirection,
  hostels,
  opsMetrics,
  mcpMode = 'SIMULATED_FALLBACK',
  locationLabel,
  mcpStats,
  currentHostel,
  selectedHostelId,
  peakSurge,
  onTogglePeakSurge,
  onSelectHostel,
}) => {
  const [hoveredHostelId, setHoveredHostelId] = useState<string | null>(null)
  const [opsBarsReady, setOpsBarsReady] = useState(false)
  const [simBatchSize, setSimBatchSize] = useState(12)
  const [simDistanceKm, setSimDistanceKm] = useState(3.3)
  const [simSurge, setSimSurge] = useState(false)

  const simPricing = useMemo(
    () =>
      calculateDeliveryPricing({
        distanceKm: simDistanceKm,
        slotKey: simSurge ? 'midnight' : 'late',
        ordersInBatch: simBatchSize,
        subtotal: 299,
      }),
    [simBatchSize, simDistanceKm, simSurge]
  )

  useEffect(() => {
    setOpsBarsReady(false)
    const t = setTimeout(() => setOpsBarsReady(true), 80)
    return () => clearTimeout(t)
  }, [])

  const getHostelIntensity = (h: Hostel) => {
    if (!peakSurge) return h.density
    return Math.min(99, h.density + 10 + (h.num % 3) * 3)
  }

  const telemetryHostel = useMemo(() => {
    const targetId = hoveredHostelId || selectedHostelId
    return hostels.find((h) => h.id === targetId) || currentHostel
  }, [hoveredHostelId, selectedHostelId, hostels, currentHostel])

  const kpiCards = [
    {
      figure: opsMetrics ? `-${opsMetrics.deliveryCostReductionPct}%` : peakSurge ? '-71%' : '-64%',
      label: 'Delivery Cost / Order',
      sub: 'vs ₹45 solo drop',
      pct: opsMetrics ? opsMetrics.deliveryCostReductionPct : peakSurge ? 71 : 64,
      accent: true,
    },
    {
      figure: opsMetrics ? String(opsMetrics.avgBatchSize) : peakSurge ? '13.8' : '11.4',
      label: 'Avg Batch Size',
      sub: 'cap 15 orders / pool',
      pct: Math.min(100, Math.round(((opsMetrics?.avgBatchSize ?? (peakSurge ? 13.8 : 11.4)) / 15) * 100)),
      accent: false,
    },
    {
      figure: opsMetrics ? opsMetrics.hostelsActive : '13/13',
      label: 'Hostels Active',
      sub: 'all campus gates live',
      pct: 100,
      accent: true,
    },
    {
      figure: opsMetrics ? `+${opsMetrics.riderEarningsLiftPct}%` : peakSurge ? '+42%' : '+31%',
      label: 'Rider Earnings / Hr',
      sub: 'higher drop density',
      pct: Math.min(100, (opsMetrics?.riderEarningsLiftPct ?? (peakSurge ? 42 : 31)) * 2),
      accent: false,
    },
  ]
  const pooledRidersLabel = opsMetrics ? String(opsMetrics.ridersPooled) : peakSurge ? '31' : '23'
  const committedOrdersCount = opsMetrics?.totalCommittedOrders ?? 0
  const avgBatchNum = opsMetrics?.avgBatchSize ?? (peakSurge ? 13.8 : 11.4)
  const costReductionNum = opsMetrics?.deliveryCostReductionPct ?? (peakSurge ? 71 : 64)

  return (
    <div
      key="tab-ops"
      className={`relative overflow-hidden ${
        tabDirection >= 0 ? 'tab-enter-right' : 'tab-enter-left'
      }`}
    >
      {/* Ambient Glow Header for Ops Tab */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-arch-grid overflow-hidden">
        <div
          className="absolute -top-36 left-1/2 -translate-x-1/2 w-[660px] h-[360px] rounded-full opacity-[0.1] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #C6F432 0%, transparent 70%)' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060608] to-transparent" />
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 py-16 pb-28 space-y-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <p
              className="animate-meteor-land font-mono-data text-xs text-[#C6F432] uppercase tracking-[0.2em]"
              style={{ animationDelay: '40ms' }}
            >
              Swiggy Unit Economics
            </p>
            <h2
              className="animate-meteor-land font-serif-editorial text-5xl sm:text-6xl font-normal text-[#F5F5F0]"
              style={{ animationDelay: '150ms' }}
            >
              Campus Operations
            </h2>
          </div>

          <div
            className="animate-meteor-land self-start sm:self-auto flex items-center gap-3"
            style={{ animationDelay: '240ms' }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0C0D10]/90 border border-white/[0.08] font-mono-data text-[11px] text-[#7A7E87]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  peakSurge ? 'bg-[#C6F432] animate-pulse' : 'bg-[#C6F432]'
                }`}
              />
              <span className="text-[#F5F5F0]">
                {peakSurge ? 'Peak Surge Mode' : 'Live Sync'}
              </span>
              {committedOrdersCount > 0 && (
                <>
                  <span className="text-white/20">·</span>
                  <span className="text-[#C6F432]">
                    {committedOrdersCount} New {committedOrdersCount === 1 ? 'Order' : 'Orders'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 4-KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {kpiCards.map((kpi, idx) => (
            <LayerLiftCard key={kpi.label} enableTilt staggerIndex={idx} plateLabel="KPI">
              <div className="p-7 sm:p-8 flex flex-col justify-between gap-5 h-full">
                <div className="space-y-2.5">
                  <p
                    className={`font-serif-editorial text-5xl sm:text-6xl font-normal leading-none transition-all duration-300 ${
                      kpi.accent ? 'text-[#C6F432]' : 'text-[#F5F5F0]'
                    }`}
                  >
                    {kpi.figure}
                  </p>
                  <p className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#F5F5F0]/80">
                    {kpi.label}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="h-[2px] w-full bg-white/[0.07] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        kpi.accent ? 'bg-[#C6F432]' : 'bg-white/45'
                      }`}
                      style={{ width: opsBarsReady ? `${kpi.pct}%` : '0%' }}
                    />
                  </div>
                  <p className="font-mono-data text-[10px] text-[#7A7E87]">{kpi.sub}</p>
                </div>
              </div>
            </LayerLiftCard>
          ))}
        </div>

        {/* Fixed & Elevated 13-Column Hostel 1–13 Batch Intensity Visualizer */}
        <ScrollReveal delay={100}>
          <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-6 sm:p-10 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif-editorial text-3xl sm:text-4xl text-[#F5F5F0]">
                  Hostel 1 – 13 Batch Intensity
                </h3>
                <p className="font-mono-data text-xs text-[#7A7E87] mt-1">
                  Hover any bar for live telemetry · Click to switch active hostel
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={onTogglePeakSurge}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-mono-data text-xs transition-all border ${
                    peakSurge
                      ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium shadow-[0_0_20px_rgba(198,244,50,0.3)]'
                      : 'bg-[#131418] text-[#F5F5F0] border-white/[0.12] hover:border-[#C6F432]/60'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{peakSurge ? 'Peak Surge Active' : 'Simulate Peak Surge'}</span>
                </button>

                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#131418] border border-white/[0.08] font-mono-data text-xs text-[#C6F432]">
                  <Bike className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{pooledRidersLabel} Riders Pooled</span>
                </div>
              </div>
            </div>

            {/* Live Hover Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 p-4 sm:p-5 rounded-xl bg-[#060608]/80 border border-white/[0.06]">
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Hostel
                </p>
                <p className="font-serif-editorial text-xl text-[#C6F432] mt-0.5">
                  {telemetryHostel.name}
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Drop Gate
                </p>
                <p className="font-mono-data text-xs text-[#F5F5F0] mt-1.5 truncate">
                  {telemetryHostel.wing}
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Utilization
                </p>
                <p className="font-mono-data text-sm text-[#C6F432] mt-1">
                  {getHostelIntensity(telemetryHostel)}%
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Active Orders
                </p>
                <p className="font-mono-data text-sm text-[#F5F5F0] mt-1">
                  {peakSurge ? telemetryHostel.fill + 3 : telemetryHostel.fill} / {telemetryHostel.cap}
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Riders Pooled
                </p>
                <p className="font-mono-data text-sm text-[#F5F5F0] mt-1">
                  {peakSurge ? telemetryHostel.riders + 1 : telemetryHostel.riders}
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Avg Cost Saved
                </p>
                <p className="font-mono-data text-sm text-[#C6F432] mt-1">
                  ₹{Math.round(getHostelIntensity(telemetryHostel) * 0.48)} / order
                </p>
              </div>
            </div>

            {/* 13-Column Fixed-Height Chart Stage (scroll-safe on mobile) */}
            <div className="overflow-x-auto pb-2 -mx-2 px-2">
              <div className="relative pt-4 min-w-[540px]">
                {/* Subtle Horizontal Gridlines aligned to 200px bar track */}
                <div className="pointer-events-none absolute inset-x-0 top-[34px] bottom-[34px] flex flex-col justify-between">
                  {[100, 75, 50, 25].map((mark) => (
                    <div key={mark} className="flex items-center gap-3">
                      <span className="font-mono-data text-[10px] text-white/25 w-7 text-right">
                        {mark}%
                      </span>
                      <div className="flex-1 border-t border-dashed border-white/[0.07]" />
                    </div>
                  ))}
                </div>

                {/* 13 Side-by-Side Vertical Intensity Bars */}
                <div
                  className="relative z-10 pl-10 h-[260px] grid gap-1.5 sm:gap-3 items-end"
                  style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}
                  onMouseLeave={() => setHoveredHostelId(null)}
                >
                  {hostels.map((h, idx) => {
                    const intensity = getHostelIntensity(h)
                    const isSelected = h.id === selectedHostelId
                    const isHovered = h.id === hoveredHostelId
                    const isDimmed = hoveredHostelId && !isHovered
                    const isPeak = intensity >= 80

                    return (
                      <button
                        key={h.id}
                        onMouseEnter={() => setHoveredHostelId(h.id)}
                        onClick={() => onSelectHostel(h)}
                        className={`group flex flex-col items-center justify-end h-full gap-2.5 focus:outline-none transition-opacity duration-300 ${
                          isDimmed ? 'opacity-40' : 'opacity-100'
                        }`}
                        title={`${h.name}: ${intensity}% intensity`}
                      >
                        {/* Floating % Value Above Bar */}
                        <span
                          className={`font-mono-data text-[10px] transition-all duration-300 ${
                            isHovered || isSelected
                              ? 'text-[#C6F432] -translate-y-0.5 opacity-100'
                              : 'text-[#7A7E87] opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {intensity}%
                        </span>

                        {/* Bar Track */}
                        <div className="w-full max-w-[32px] h-[200px] rounded-full bg-white/[0.04] border border-white/[0.05] p-[3px] flex items-end overflow-hidden">
                          <div
                            className={`w-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isHovered || isSelected ? 'scale-x-105' : ''
                            }`}
                            style={{
                              height: opsBarsReady ? `${intensity}%` : '0%',
                              transitionDelay: `${idx * 35}ms`,
                              background: isPeak
                                ? 'linear-gradient(to top, rgba(198,244,50,0.45), #C6F432)'
                                : 'linear-gradient(to top, rgba(198,244,50,0.22), rgba(198,244,50,0.72))',
                              boxShadow:
                                isPeak || isHovered || isSelected
                                  ? '0 0 18px rgba(198, 244, 50, 0.45), inset 0 2px 4px rgba(255,255,255,0.6)'
                                  : 'none',
                            }}
                          />
                        </div>

                        {/* Hostel Label */}
                        <span
                          className={`font-mono-data text-[10px] sm:text-[11px] px-1.5 py-0.5 rounded-md transition-colors ${
                            isSelected || isHovered
                              ? 'text-[#C6F432] bg-[#C6F432]/10 font-medium'
                              : 'text-[#7A7E87]'
                          }`}
                        >
                          {h.id}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Subtle Chart Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06] font-mono-data text-[10px] text-[#7A7E87]">
              <div className="flex items-center gap-5">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C6F432]/65" />
                  <span>Standard Pool (&lt; 80%)</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C6F432] shadow-[0_0_8px_rgba(198,244,50,0.6)]" />
                  <span>Peak Pool (≥ 80%)</span>
                </span>
              </div>
              <span>Active focus: {telemetryHostel.id} · {telemetryHostel.wing}</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Minimal Solo vs CampusDrop Comparison */}
        <ScrollReveal delay={160}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="rounded-2xl bg-[#0C0D10]/70 border border-white/[0.07] p-7 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#7A7E87]">
                  Legacy Solo Delivery
                </span>
                <span className="font-mono-data text-[10px] px-2.5 py-0.5 rounded-full bg-white/[0.05] text-[#7A7E87]">
                  Baseline
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-1">
                <div>
                  <p className="font-serif-editorial text-3xl text-[#F5F5F0]/70">₹45</p>
                  <p className="font-mono-data text-[10px] text-[#7A7E87] mt-1">Fee / Order</p>
                </div>
                <div>
                  <p className="font-serif-editorial text-3xl text-[#F5F5F0]/70">1.0</p>
                  <p className="font-mono-data text-[10px] text-[#7A7E87] mt-1">Orders / Rider</p>
                </div>
                <div>
                  <p className="font-serif-editorial text-3xl text-[#F5F5F0]/70">13×</p>
                  <p className="font-mono-data text-[10px] text-[#7A7E87] mt-1">Gate Trips</p>
                </div>
              </div>
            </div>

            <LayerLiftCard active enableTilt plateLabel="POOLED">
              <div className="p-7 sm:p-8 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
                    CampusDrop Pooled
                  </span>
                  <span className="font-mono-data text-[10px] px-2.5 py-0.5 rounded-full bg-[#C6F432]/15 text-[#C6F432]">
                    -{costReductionNum}% Cost
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-1">
                  <div>
                    <p className="font-serif-editorial text-3xl text-[#C6F432]">₹0</p>
                    <p className="font-mono-data text-[10px] text-[#7A7E87] mt-1">Fee / Order</p>
                  </div>
                  <div>
                    <p className="font-serif-editorial text-3xl text-[#F5F5F0]">{avgBatchNum}</p>
                    <p className="font-mono-data text-[10px] text-[#7A7E87] mt-1">Orders / Batch</p>
                  </div>
                  <div>
                    <p className="font-serif-editorial text-3xl text-[#C6F432]">1 Pass</p>
                    <p className="font-mono-data text-[10px] text-[#7A7E87] mt-1">QR Gate Drop</p>
                  </div>
                </div>
              </div>
            </LayerLiftCard>
          </div>
        </ScrollReveal>

        {/* Interactive Delivery Cost & Discount Formula Simulator */}
        <ScrollReveal delay={180}>
          <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-6 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
                  Pricing Engine
                </p>
                <h3 className="font-serif-editorial text-3xl sm:text-4xl text-[#F5F5F0] mt-1">
                  Delivery Cost & Discount Calculator
                </h3>
                <p className="font-mono-data text-[11px] text-[#7A7E87] mt-1">
                  Solo = ₹25 base + (km × ₹6) + surge · Batch = Solo ÷ Orders (₹0 at 10+ & ≥ ₹199)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSimSurge((p) => !p)}
                className={`self-start sm:self-auto px-4 py-2 rounded-full font-mono-data text-[11px] border transition-all ${
                  simSurge
                    ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium'
                    : 'bg-[#131418] text-[#7A7E87] border-white/[0.1] hover:text-[#F5F5F0]'
                }`}
              >
                {simSurge ? 'Midnight Surge +₹10 ON' : 'Late Study (No Surge)'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <div className="flex justify-between font-mono-data text-xs">
                  <span className="text-[#7A7E87]">Students in Hostel Batch</span>
                  <span className="text-[#C6F432]">{simBatchSize} orders</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  value={simBatchSize}
                  onChange={(e) => setSimBatchSize(Number(e.target.value))}
                  aria-label="Students in hostel batch"
                  className="w-full accent-[#C6F432]"
                />
                <div className="flex justify-between font-mono-data text-[9px] text-[#7A7E87]">
                  <span>1 (Solo)</span>
                  <span>5 (Half Pool)</span>
                  <span>10+ (Zero-Fee)</span>
                  <span>15 (Full)</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between font-mono-data text-xs">
                  <span className="text-[#7A7E87]">Kitchen → Hostel Distance</span>
                  <span className="text-[#C6F432]">{simDistanceKm.toFixed(1)} km</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={0.1}
                  value={simDistanceKm}
                  onChange={(e) => setSimDistanceKm(Number(e.target.value))}
                  aria-label="Kitchen to hostel distance"
                  className="w-full accent-[#C6F432]"
                />
                <div className="flex justify-between font-mono-data text-[9px] text-[#7A7E87]">
                  <span>1.0 km</span>
                  <span>3.5 km</span>
                  <span>6.0 km</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-xl bg-[#060608]/80 border border-white/[0.06]">
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Solo Swiggy Fee
                </p>
                <p className="font-serif-editorial text-3xl text-[#F5F5F0]/75 line-through mt-1">
                  ₹{simPricing.soloDeliveryFee}
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Student Pays
                </p>
                <p className="font-serif-editorial text-3xl text-[#C6F432] mt-1">
                  {simPricing.finalDeliveryFee === 0 ? '₹0' : `₹${simPricing.finalDeliveryFee}`}
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Discount Unlocked
                </p>
                <p className="font-serif-editorial text-3xl text-[#C6F432] mt-1">
                  -{simPricing.discountPct}%
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                  Batch Total Saved
                </p>
                <p className="font-serif-editorial text-3xl text-[#F5F5F0] mt-1">
                  ₹{simPricing.totalDiscount * simBatchSize}
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Live Swiggy Food MCP Telemetry Strip (real connected server only) */}
        <ScrollReveal delay={200}>
          <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    mcpMode === 'LIVE' ? 'bg-[#C6F432] animate-pulse' : 'bg-[#7A7E87]'
                  }`}
                />
                <p className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
                  {mcpMode === 'LIVE' ? 'Connected Live' : 'Fallback Mode'} · mcp.swiggy.com/food
                </p>
              </div>
              <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#F5F5F0]">
                Swiggy Food MCP Bridge
              </h3>
              <p className="font-mono-data text-[11px] text-[#7A7E87]">
                Active region: {locationLabel || 'Not set yet'}
              </p>
            </div>

            {mcpStats && (
              <div className="flex items-center gap-6 font-mono-data text-xs shrink-0">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#7A7E87]">
                    Total Calls
                  </p>
                  <p className="font-serif-editorial text-3xl text-[#F5F5F0]">
                    {mcpStats.totalToolCalls}
                  </p>
                </div>
                <div className="h-9 w-[1px] bg-white/[0.08]" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#7A7E87]">
                    Live Calls
                  </p>
                  <p className="font-serif-editorial text-3xl text-[#C6F432]">
                    {mcpStats.liveToolCalls}
                  </p>
                </div>
              </div>
            )}
          </div>
        </ScrollReveal>
      </main>
    </div>
  )
}
