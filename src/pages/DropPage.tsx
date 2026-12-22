import React, { useRef, useState } from 'react'
import { ArrowRight, Clock, Layers, Zap } from 'lucide-react'
import {
  HERO_PHRASES,
  MARQUEE_ITEMS,
  formatCountdown,
  type BatchSlot,
  type Hostel,
  type SlotKey,
  type TabId,
} from '@/data/campusData'
import { LayerLiftCard } from '@/components/common/LayerLiftCard'
import { ScrollReveal } from '@/components/common/ScrollReveal'
import { SwiggyAddressBar } from '@/components/mcp/SwiggyAddressBar'
import { calculateDeliveryPricing } from '@/engine/pricing'

interface DropPageProps {
  tabDirection: number
  heroPhraseIdx: number
  hostels: Hostel[]
  currentHostel: Hostel
  currentSlot: BatchSlot
  selectedHostelId: string
  selectedSlotKey: SlotKey
  hostelSlots: BatchSlot[]
  nowMs: number
  elapsedSec: number
  mcpMode: 'LIVE' | 'SIMULATED_FALLBACK'
  addressId: string | null
  locationLabel?: string | null
  onSelectHostel: (hostel: Hostel) => void
  onSelectSlot: (slot: BatchSlot, key: SlotKey) => void
  onConnectSwiggy: () => void
  onSyncAddresses: () => void
  onUseMyLocation: (coords: { latitude: number; longitude: number; label: string }) => void
  onSearchLocation: (query: string) => Promise<void>
  onOpenMcp: () => void
  onSwitchTab: (tab: TabId) => void
}

export const DropPage: React.FC<DropPageProps> = ({
  tabDirection,
  heroPhraseIdx,
  hostels,
  currentHostel,
  currentSlot,
  selectedHostelId,
  selectedSlotKey,
  hostelSlots,
  nowMs,
  elapsedSec,
  mcpMode,
  addressId,
  locationLabel,
  onSelectHostel,
  onSelectSlot,
  onConnectSwiggy,
  onSyncAddresses,
  onUseMyLocation,
  onSearchLocation,
  onOpenMcp,
  onSwitchTab,
}) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const hostelSectionRef = useRef<HTMLElement>(null)

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 16
    setParallax({ x, y })
  }

  return (
    <div
      key="tab-drop"
      className={tabDirection >= 0 ? 'tab-enter-right' : 'tab-enter-left'}
    >
      {/* FULL-BLEED EDITORIAL HERO SECTION */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative bg-arch-grid border-b border-white/[0.07] overflow-hidden"
      >
        {/* Ambient Radial Lime Glow */}
        <div
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[480px] rounded-full opacity-[0.14] blur-[130px]"
          style={{
            background: 'radial-gradient(circle, #C6F432 0%, transparent 70%)',
          }}
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          {/* Left: Meteor-Landing Kinetic Typography */}
          <div className="lg:col-span-7 space-y-8 relative z-10">
            <div
              className="animate-meteor-land inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0C0D10]/90 border border-white/[0.08]"
              style={{ animationDelay: '40ms' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6F432]" />
              <span className="font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#7A7E87]">
                Swiggy Campus · Hostels 1 – 13
              </span>
            </div>

            <div className="space-y-2">
              <h1
                className="animate-meteor-land font-serif-editorial text-5xl sm:text-7xl font-normal tracking-tight leading-[1.03] text-[#F5F5F0]"
                style={{ animationDelay: '140ms' }}
              >
                Campus Dining,
              </h1>
              <div
                className="animate-meteor-land h-[64px] sm:h-[88px] overflow-hidden flex items-center"
                style={{ animationDelay: '260ms' }}
              >
                <span
                  key={heroPhraseIdx}
                  className="animate-kinetic-phrase font-serif-editorial italic text-5xl sm:text-7xl font-normal tracking-tight text-[#C6F432]"
                >
                  {HERO_PHRASES[heroPhraseIdx]}
                </span>
              </div>
            </div>

            <p
              className="animate-meteor-land max-w-md text-sm sm:text-base font-light text-[#7A7E87] leading-relaxed"
              style={{ animationDelay: '380ms' }}
            >
              Pooled hostel gate deliveries powered by Swiggy MCP. Zero delivery fee, zero gate chaos.
            </p>

            <div
              className="animate-meteor-land flex flex-wrap items-center gap-4 pt-2"
              style={{ animationDelay: '500ms' }}
            >
              <button
                onClick={() =>
                  hostelSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-7 py-3.5 rounded-full bg-[#C6F432] text-[#060608] text-xs sm:text-sm font-medium tracking-wide hover:brightness-105 transition-all inline-flex items-center gap-2.5"
              >
                <span>Select Hostel (1–13)</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </button>

              <button
                onClick={() => onSwitchTab('menu')}
                className="px-7 py-3.5 rounded-full bg-[#0C0D10] border border-white/[0.12] text-[#F5F5F0] text-xs sm:text-sm tracking-wide hover:border-[#C6F432]/60 transition-all"
              >
                Explore Menu
              </button>
            </div>
          </div>

          {/* Right: Continuously Moving Orbital 3D Mouse-Parallax Cards */}
          <div className="lg:col-span-5 relative h-[360px] sm:h-[400px] flex items-center justify-center">
            {/* Floating Orbiting Card 1: Active Hostel Batch */}
            <div
              className="animate-orbit-a w-72 sm:w-80 transition-transform duration-200 ease-out relative z-10"
              style={{
                transform: `perspective(900px) rotateY(${parallax.x * 0.45}deg) rotateX(${-parallax.y * 0.45}deg) translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              }}
            >
              <LayerLiftCard active enableTilt plateLabel="LIVE BATCH">
                <div className="p-7 space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-data text-[11px] uppercase tracking-widest text-[#C6F432]">
                      {currentHostel.name}
                    </span>
                    <span className="font-mono-data text-xs px-2.5 py-0.5 rounded-full bg-[#C6F432]/15 text-[#C6F432]">
                      ₹0 Fee
                    </span>
                  </div>

                  <div>
                    <p className="font-serif-editorial text-4xl text-[#F5F5F0]">
                      {currentSlot.time}
                    </p>
                    <p className="font-mono-data text-xs text-[#7A7E87] mt-1">
                      {currentHostel.wing}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between font-mono-data text-[11px]">
                      <span className="text-[#7A7E87]">Pool Fill</span>
                      <span className="text-[#F5F5F0]">
                        {currentHostel.fill}/{currentHostel.cap}
                      </span>
                    </div>
                    <div className="h-[3px] w-full bg-white/[0.08] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#C6F432] rounded-full transition-all duration-500"
                        style={{ width: `${(currentHostel.fill / currentHostel.cap) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </LayerLiftCard>
            </div>

            {/* Floating Orbiting Card 2: Top-Left Savings Pill */}
            <div
              className="animate-orbit-b hidden sm:flex items-center gap-3 absolute top-2 -left-2 z-20 px-4 py-3 rounded-2xl bg-[#0C0D10]/95 border border-[#C6F432]/30 shadow-2xl backdrop-blur-md transition-transform duration-200"
              style={{
                transform: `translate3d(${-parallax.x * 0.6}px, ${parallax.y * 0.6}px, 0)`,
              }}
            >
              <Zap className="w-4 h-4 text-[#C6F432]" strokeWidth={1.75} />
              <div>
                <p className="font-mono-data text-xs text-[#F5F5F0]">-64% Cost</p>
                <p className="font-mono-data text-[10px] text-[#7A7E87]">Pooled Drop</p>
              </div>
            </div>

            {/* Floating Orbiting Card 3: Bottom-Right MCP Sync Pill */}
            <div
              className="animate-float-delayed hidden sm:flex items-center gap-3 absolute bottom-1 right-0 z-20 px-5 py-3.5 rounded-2xl bg-[#131418]/95 border border-white/[0.1] shadow-2xl backdrop-blur-md transition-transform duration-200"
              style={{
                transform: `translate3d(${-parallax.x * 0.8}px, ${parallax.y * 0.8}px, 0)`,
              }}
            >
              <Layers className="w-4 h-4 text-[#C6F432]" strokeWidth={1.5} />
              <div>
                <p className="font-mono-data text-xs text-[#F5F5F0]">13 Hostels Active</p>
                <p className="font-mono-data text-[10px] text-[#7A7E87]">MCP Synced · 38ms</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dual Opposing Infinite Kinetic Marquee Strips */}
        <div className="border-t border-white/[0.07] bg-[#0C0D10]/70 py-3.5 overflow-hidden select-none">
          <div className="animate-marquee-left">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
              (text, idx) => (
                <div key={`m1-${idx}`} className="flex items-center gap-8 px-4">
                  <span className="font-mono-data text-[11px] tracking-[0.22em] text-[#7A7E87] whitespace-nowrap">
                    {text}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6F432]" />
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* MAIN CONTENT: SWIGGY MCP ADDRESS BAR + HOSTEL 1 TO 13 SELECTOR + LIVE BATCH SLOTS */}
      <main className="max-w-6xl mx-auto px-6 sm:px-10 py-16 sm:py-20 space-y-20">
        <SwiggyAddressBar
          currentHostel={currentHostel}
          mcpMode={mcpMode}
          addressId={addressId}
          locationLabel={locationLabel}
          onConnectSwiggy={onConnectSwiggy}
          onSyncAddresses={onSyncAddresses}
          onUseMyLocation={onUseMyLocation}
          onSearchLocation={onSearchLocation}
          onOpenMcp={onOpenMcp}
        />

        {/* HOSTEL 1–13 ARCHITECTURAL GRID */}
        <ScrollReveal>
          <section ref={hostelSectionRef} className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-mono-data text-[11px] uppercase tracking-[0.2em] text-[#C6F432]">
                  01 · Drop Zone
                </p>
                <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal text-[#F5F5F0]">
                  Select Hostel <span className="italic text-[#7A7E87]">1 – 13</span>
                </h2>
              </div>
              <p className="font-mono-data text-xs text-[#7A7E87]">
                Active: <span className="text-[#F5F5F0]">{currentHostel.name}</span> · {currentHostel.wing}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {hostels.map((hostel, idx) => {
                const isSelected = hostel.id === selectedHostelId
                const pct = Math.round((hostel.fill / hostel.cap) * 100)
                return (
                  <LayerLiftCard
                    key={hostel.id}
                    active={isSelected}
                    staggerIndex={idx}
                    onClick={() => onSelectHostel(hostel)}
                    plateLabel={hostel.id}
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-serif-editorial text-2xl ${
                            isSelected ? 'text-[#C6F432]' : 'text-[#F5F5F0]'
                          }`}
                        >
                          {hostel.name}
                        </span>
                        <span className="font-mono-data text-[10px] text-[#7A7E87]">
                          {hostel.fill}/{hostel.cap}
                        </span>
                      </div>

                      <p className="text-[11px] text-[#7A7E87] truncate">{hostel.wing}</p>

                      <div className="h-[2px] w-full bg-white/[0.08] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isSelected ? 'bg-[#C6F432]' : 'bg-white/40'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </LayerLiftCard>
                )
              })}
            </div>
          </section>
        </ScrollReveal>

        {/* 3 LIVE BATCH SLOTS FOR SELECTED HOSTEL */}
        <ScrollReveal delay={80}>
          <section className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-mono-data text-[11px] uppercase tracking-[0.2em] text-[#C6F432]">
                  02 · Active Pools for {currentHostel.name}
                </p>
                <h2 className="font-serif-editorial text-4xl sm:text-5xl font-normal text-[#F5F5F0]">
                  Live Batch Windows
                </h2>
              </div>
              <span className="font-mono-data text-xs text-[#7A7E87]">
                Hover any card to inspect
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {hostelSlots.map((slot, index) => {
                const key: SlotKey = index === 0 ? 'late' : index === 1 ? 'midnight' : 'dawn'
                const remaining = slot.targetTimestamp
                  ? Math.max(0, Math.floor((slot.targetTimestamp - nowMs) / 1000))
                  : Math.max(0, slot.initialSec - elapsedSec)
                const fillPct = Math.min(100, Math.round((slot.joined / slot.capacity) * 100))
                const isSelected = selectedSlotKey === key
                const slotPricing = calculateDeliveryPricing({
                  hostelId: currentHostel.id,
                  slotKey: key,
                  ordersInBatch: slot.joined,
                  batchCap: slot.capacity,
                  subtotal: 0,
                  includeCurrentOrder: true,
                })

                return (
                  <LayerLiftCard
                    key={slot.id}
                    active={isSelected}
                    enableTilt
                    staggerIndex={index}
                    onClick={() => onSelectSlot(slot, key)}
                    plateLabel={slot.time}
                  >
                    <div className="p-8 flex flex-col justify-between gap-10 h-full">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#7A7E87]">
                            {slot.title}
                          </p>
                          <p className="font-serif-editorial text-4xl sm:text-5xl text-[#F5F5F0] mt-2">
                            {slot.time}
                          </p>
                          <div className="flex items-center gap-1.5 mt-3 text-[#7A7E87]">
                            <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span className="font-mono-data text-xs">
                              {formatCountdown(remaining)} left
                            </span>
                          </div>
                        </div>

                        <div className="text-right space-y-1">
                          <span className="inline-block font-mono-data text-xs text-[#C6F432] bg-[#C6F432]/10 border border-[#C6F432]/25 px-3 py-1 rounded-full">
                            {slotPricing.finalDeliveryFee === 0
                              ? '₹0 Fee'
                              : `₹${slotPricing.finalDeliveryFee} Fee`}
                          </span>
                          <p className="font-mono-data text-[10px] text-[#7A7E87]">
                            <span className="line-through mr-1">
                              ₹{slotPricing.soloDeliveryFee}
                            </span>
                            <span className="text-[#C6F432]">-{slotPricing.discountPct}%</span>
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#7A7E87]">Batch fill</span>
                          <span className="font-mono-data text-[#F5F5F0]">
                            {slot.joined} / {slot.capacity} students
                          </span>
                        </div>
                        <div className="h-[3px] w-full bg-white/[0.08] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#C6F432] rounded-full transition-all duration-500"
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between text-xs font-medium text-[#F5F5F0]">
                        <span>Join {currentHostel.id} Batch</span>
                        <ArrowRight className="w-4 h-4 text-[#C6F432]" strokeWidth={1.75} />
                      </div>
                    </div>
                  </LayerLiftCard>
                )
              })}
            </div>
            {/* Clear Primary Step Progression CTA */}
            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0C0D10] border border-[#C6F432]/25">
              <div className="space-y-1">
                <p className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
                  Step 1 Ready
                </p>
                <p className="font-serif-editorial text-2xl text-[#F5F5F0]">
                  {currentHostel.name} · {currentSlot.title} ({currentSlot.time})
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab('menu')}
                className="px-7 py-3.5 rounded-full bg-[#C6F432] text-[#060608] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 hover:brightness-105 transition-all shadow-[0_0_24px_rgba(198,244,50,0.25)] shrink-0"
              >
                <span>Continue to Live Menu</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </section>
        </ScrollReveal>
      </main>
    </div>
  )
}
