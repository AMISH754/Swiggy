import React from 'react'
import { ShoppingBag } from 'lucide-react'
import { TAB_ITEMS, type Hostel, type TabId } from '@/data/campusData'

interface TopNavProps {
  activeTab: TabId
  currentHostel: Hostel
  totalItems: number
  deliveryFeeSaved: number
  scrollProgress: number
  navPill: { left: number; width: number; ready: boolean }
  navRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>
  onSwitchTab: (tab: TabId) => void
  onOpenMcp: () => void
  onOpenCart: () => void
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  currentHostel,
  totalItems,
  deliveryFeeSaved,
  scrollProgress,
  navPill,
  navRefs,
  onSwitchTab,
  onOpenMcp,
  onOpenCart,
}) => (
  <header className="sticky top-0 z-40 bg-[#060608]/80 backdrop-blur-xl border-b border-white/[0.07]">
    <div className="max-w-6xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-4">
      {/* Brand Wordmark */}
      <button
        onClick={() => onSwitchTab('drop')}
        className="flex items-baseline gap-2.5 text-left group focus:outline-none"
      >
        <span className="font-serif-editorial text-2xl sm:text-[28px] font-medium tracking-tight text-[#F5F5F0]">
          CampusDrop
        </span>
        <span className="hidden md:inline-block font-mono-data text-[10px] uppercase tracking-widest text-[#C6F432]">
          {currentHostel.id}
        </span>
      </button>

      {/* Center Nav with Smooth Sliding Pill Indicator */}
      <nav
        className="relative flex items-center gap-1 sm:gap-2 p-1 rounded-full bg-[#0C0D10]/80 border border-white/[0.06]"
        aria-label="Primary"
      >
        {navPill.ready && (
          <div
            aria-hidden="true"
            className="absolute top-1 bottom-1 rounded-full bg-white/[0.07] border border-[#C6F432]/30 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
            style={{
              left: `${navPill.left}px`,
              width: `${navPill.width}px`,
            }}
          />
        )}
        {TAB_ITEMS.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              ref={(el) => {
                navRefs.current[tab.id] = el
              }}
              onClick={() => onSwitchTab(tab.id)}
              className={`relative z-10 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm tracking-wide transition-colors duration-200 ${
                active ? 'text-[#C6F432]' : 'text-[#7A7E87] hover:text-[#F5F5F0]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </nav>

      {/* Right Controls: MCP Live + Cart */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onOpenMcp}
          className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0C0D10] border border-white/[0.08] hover:border-[#C6F432]/50 transition-all"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C6F432] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C6F432]" />
          </span>
          <span className="font-mono-data text-[11px] text-[#F5F5F0]">MCP Live</span>
        </button>

        <button
          onClick={onOpenCart}
          className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#0C0D10] border border-white/[0.08] hover:border-[#C6F432]/60 transition-all"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-[#F5F5F0]" strokeWidth={1.5} />
          <span className="font-mono-data text-xs text-[#F5F5F0]">{totalItems}</span>
          {deliveryFeeSaved > 0 && (
            <>
              <span className="text-white/15">·</span>
              <span className="font-mono-data text-xs text-[#C6F432]">₹0 Fee</span>
            </>
          )}
        </button>
      </div>
    </div>

    {/* Sleek Lime Scroll Progress Beam */}
    <div className="h-[2px] w-full bg-white/[0.03] overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-[#C6F432]/40 via-[#C6F432] to-white transition-[width] duration-150 ease-out shadow-[0_0_12px_#C6F432]"
        style={{ width: `${scrollProgress}%` }}
      />
    </div>
  </header>
)
