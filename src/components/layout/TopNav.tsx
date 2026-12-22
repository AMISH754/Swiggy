import React from 'react'
import { Check, LogOut, MapPin, ShoppingBag, User } from 'lucide-react'
import type { BatchSlot, Hostel, StudentProfile, TabId } from '@/data/campusData'

interface TopNavProps {
  activeTab: TabId
  currentHostel: Hostel
  currentSlot: BatchSlot
  locationLabel?: string | null
  hostelStepDone: boolean
  menuStepDone: boolean
  trackStepDone: boolean
  student: StudentProfile | null
  totalItems: number
  deliveryFeeSaved: number
  scrollProgress: number
  navPill: { left: number; width: number; ready: boolean }
  navRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>
  onSwitchTab: (tab: TabId) => void
  onOpenMcp: () => void
  onOpenCart: () => void
  onOpenAuth: () => void
  onLogout: () => void
}

const FLOW_STEPS: Array<{ id: TabId; num: number; label: string }> = [
  { id: 'drop', num: 1, label: 'Campus & Hostel' },
  { id: 'menu', num: 2, label: 'Menu & Cart' },
  { id: 'track', num: 3, label: 'Live Track' },
]

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  currentHostel,
  currentSlot,
  locationLabel,
  hostelStepDone,
  menuStepDone,
  trackStepDone,
  student,
  totalItems,
  deliveryFeeSaved,
  scrollProgress,
  navPill,
  navRefs,
  onSwitchTab,
  onOpenMcp,
  onOpenCart,
  onOpenAuth,
  onLogout,
}) => {
  const shortLoc = locationLabel
    ? locationLabel.split(',')[0].trim().slice(0, 14)
    : null

  const isCompleted = (id: TabId) => {
    if (id === 'drop') return hostelStepDone
    if (id === 'menu') return menuStepDone
    if (id === 'track') return trackStepDone
    return false
  }

  return (
    <header className="sticky top-0 z-40 bg-[#060608]/85 backdrop-blur-xl border-b border-white/[0.07]">
      {/* Primary Bar */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        {/* Brand + Active Selection Pill */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => onSwitchTab('drop')}
            className="flex items-baseline gap-2 text-left focus:outline-none shrink-0"
          >
            <span className="font-serif-editorial text-2xl sm:text-[27px] font-medium tracking-tight text-[#F5F5F0]">
              CampusDrop
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchTab('drop')}
            title="Change hostel or delivery window"
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C0D10] border border-white/[0.08] hover:border-[#C6F432]/50 font-mono-data text-[10px] text-[#F5F5F0] transition-all truncate max-w-[260px]"
          >
            <MapPin className="w-3 h-3 text-[#C6F432] shrink-0" strokeWidth={1.75} />
            <span className="truncate">
              {currentHostel.name} · {currentSlot.time} Drop
              {shortLoc ? ` · ${shortLoc}` : ''}
            </span>
          </button>
        </div>

        {/* Center Flow Stepper: 1. Campus & Hostel → 2. Menu & Cart → 3. Live Track */}
        <nav
          className="hidden md:flex relative items-center gap-1 p-1 rounded-full bg-[#0C0D10]/90 border border-white/[0.07]"
          aria-label="User Flow Steps"
        >
          {navPill.ready && activeTab !== 'ops' && (
            <div
              aria-hidden="true"
              className="absolute top-1 bottom-1 rounded-full bg-white/[0.07] border border-[#C6F432]/35 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
              style={{
                left: `${navPill.left}px`,
                width: `${navPill.width}px`,
              }}
            />
          )}
          {FLOW_STEPS.map((step, idx) => {
            const active = activeTab === step.id
            const done = isCompleted(step.id) && !active
            return (
              <React.Fragment key={step.id}>
                <button
                  ref={(el) => {
                    navRefs.current[step.id] = el
                  }}
                  onClick={() => onSwitchTab(step.id)}
                  className={`relative z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs tracking-wide transition-colors duration-200 whitespace-nowrap ${
                    active
                      ? 'text-[#C6F432] font-medium'
                      : done
                        ? 'text-[#F5F5F0] hover:text-[#C6F432]'
                        : 'text-[#7A7E87] hover:text-[#F5F5F0]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[9px] font-mono-data flex items-center justify-center border ${
                      done
                        ? 'bg-[#C6F432] border-[#C6F432] text-[#060608]'
                        : active
                          ? 'border-[#C6F432] text-[#C6F432]'
                          : 'border-white/[0.18] text-[#7A7E87]'
                    }`}
                  >
                    {done ? <Check className="w-2.5 h-2.5" strokeWidth={3} /> : step.num}
                  </span>
                  <span>{step.label}</span>
                </button>
                {idx < FLOW_STEPS.length - 1 && (
                  <span className="text-white/15 text-[10px] select-none px-0.5">→</span>
                )}
              </React.Fragment>
            )
          })}
        </nav>

        {/* Right Secondary Pills: Ops (Admin) + MCP Live + Student Profile + Cart */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchTab('ops')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono-data text-[10px] uppercase tracking-wider border transition-all ${
              activeTab === 'ops'
                ? 'bg-[#C6F432]/15 border-[#C6F432]/50 text-[#C6F432]'
                : 'bg-[#0C0D10] border-white/[0.08] text-[#7A7E87] hover:text-[#F5F5F0] hover:border-white/[0.2]'
            }`}
          >
            <span>Ops</span>
          </button>

          <button
            type="button"
            onClick={onOpenMcp}
            title="Inspect Swiggy Food MCP Live Stream"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0C0D10] border border-white/[0.08] hover:border-[#C6F432]/50 transition-all"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C6F432] opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#C6F432]" />
            </span>
            <span className="font-mono-data text-[10px] text-[#F5F5F0]">MCP</span>
          </button>

          {student ? (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0C0D10] border border-[#C6F432]/30">
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 font-mono-data text-[10px] text-[#F5F5F0] hover:text-[#C6F432]"
                title={`${student.name} · ${student.hostel} ${student.room}`}
              >
                <span className="w-5 h-5 rounded-full bg-[#C6F432] text-[#060608] font-medium flex items-center justify-center text-[10px]">
                  {student.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden xl:inline max-w-[90px] truncate">
                  {student.name.split(' ')[0]} · {student.room}
                </span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Logout student"
                aria-label="Logout student"
                className="p-1 text-[#7A7E87] hover:text-[#F5F5F0]"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0C0D10] border border-white/[0.1] hover:border-[#C6F432]/60 font-mono-data text-[10px] text-[#F5F5F0] hover:text-[#C6F432] transition-all"
            >
              <User className="w-3 h-3" strokeWidth={1.75} />
              <span>Login</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0C0D10] border border-white/[0.08] hover:border-[#C6F432]/60 transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#F5F5F0]" strokeWidth={1.5} />
            <span className="font-mono-data text-xs text-[#F5F5F0]">{totalItems}</span>
            {deliveryFeeSaved > 0 && (
              <>
                <span className="hidden sm:inline text-white/15">·</span>
                <span className="hidden sm:inline font-mono-data text-[11px] text-[#C6F432]">
                  ₹0
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Flow Stepper + Ops/MCP Row */}
      <div className="md:hidden border-t border-white/[0.05] px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1.5">
          {FLOW_STEPS.map((step) => {
            const active = activeTab === step.id
            const done = isCompleted(step.id) && !active
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSwitchTab(step.id)}
                className={`px-2.5 py-1 rounded-full font-mono-data text-[10px] whitespace-nowrap border inline-flex items-center gap-1 ${
                  active
                    ? 'bg-[#C6F432]/15 border-[#C6F432]/50 text-[#C6F432]'
                    : done
                      ? 'border-[#C6F432]/30 text-[#F5F5F0]'
                      : 'border-white/[0.08] text-[#7A7E87]'
                }`}
              >
                {done ? <Check className="w-2.5 h-2.5 text-[#C6F432]" strokeWidth={3} /> : `${step.num}.`}
                <span>{step.label.split(' ')[0]}</span>
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onSwitchTab('ops')}
            className="px-2.5 py-1 rounded-full border border-white/[0.08] font-mono-data text-[10px] text-[#7A7E87]"
          >
            Ops
          </button>
          <button
            type="button"
            onClick={onOpenMcp}
            className="px-2.5 py-1 rounded-full border border-white/[0.08] font-mono-data text-[10px] text-[#C6F432]"
          >
            MCP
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
}
