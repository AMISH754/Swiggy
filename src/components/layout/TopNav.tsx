import React, { useEffect, useRef, useState } from 'react'
import { LogIn, LogOut, ShieldCheck, ShoppingBag } from 'lucide-react'
import { TAB_ITEMS, type Hostel, type TabId } from '@/data/campusData'
import {
  getStudentFirstName,
  getStudentInitials,
  type StudentUser,
} from '@/data/studentAuth'

interface TopNavProps {
  activeTab: TabId
  currentHostel: Hostel
  student: StudentUser | null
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

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  currentHostel,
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
  const [profileOpen, setProfileOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!profileOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [profileOpen])

  return (
    <header className="sticky top-0 z-40 bg-[#060608]/80 backdrop-blur-xl border-b border-white/[0.07]">
      <div className="max-w-6xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <button
          onClick={() => onSwitchTab('drop')}
          className="flex items-baseline gap-2.5 text-left group focus:outline-none shrink-0"
        >
          <span className="font-serif-editorial text-2xl sm:text-[28px] font-medium tracking-tight text-[#F5F5F0]">
            CampusDrop
          </span>
          <span className="hidden md:inline-block font-mono-data text-[10px] uppercase tracking-widest text-[#C6F432]">
            BIT · {currentHostel.id}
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
                className={`relative z-10 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm tracking-wide transition-colors duration-200 ${
                  active ? 'text-[#C6F432]' : 'text-[#7A7E87] hover:text-[#F5F5F0]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </nav>

        {/* Right Controls: MCP Live + Cart + Student Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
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
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#0C0D10] border border-white/[0.08] hover:border-[#C6F432]/60 transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#F5F5F0]" strokeWidth={1.5} />
            <span className="font-mono-data text-xs text-[#F5F5F0]">{totalItems}</span>
            {deliveryFeeSaved > 0 && (
              <>
                <span className="hidden sm:inline text-white/15">·</span>
                <span className="hidden sm:inline font-mono-data text-xs text-[#C6F432]">
                  ₹0 Fee
                </span>
              </>
            )}
          </button>

          {student ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Student account menu"
                className="flex items-center gap-2 p-1 lg:pr-3 rounded-full bg-[#0C0D10] border border-white/[0.08] hover:border-[#C6F432]/60 transition-all"
              >
                <span className="w-7 h-7 rounded-full bg-[#C6F432] text-[#060608] font-mono-data text-[10px] font-medium flex items-center justify-center">
                  {getStudentInitials(student.name)}
                </span>
                <span className="hidden lg:inline font-mono-data text-[11px] text-[#F5F5F0]">
                  {getStudentFirstName(student.name)}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-3 w-72 rounded-2xl bg-[#0C0D10]/95 backdrop-blur-xl border border-white/[0.12] shadow-2xl p-5 space-y-4 z-50">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono-data text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 rounded-full bg-[#C6F432]/12 border border-[#C6F432]/35 text-[#C6F432]">
                        <ShieldCheck className="w-3 h-3" strokeWidth={2} />
                        <span>Demo Verified</span>
                      </span>
                      <span className="font-mono-data text-[10px] text-[#7A7E87]">
                        {student.hostelId}
                      </span>
                    </div>
                    <div>
                      <p className="font-serif-editorial text-2xl text-[#F5F5F0] leading-tight">
                        {student.name}
                      </p>
                      <p className="font-mono-data text-[11px] text-[#7A7E87] truncate mt-0.5">
                        {student.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#060608] border border-white/[0.06] font-mono-data">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-[#7A7E87]">
                        Roll No.
                      </p>
                      <p className="text-[11px] text-[#F5F5F0] mt-0.5 truncate">
                        {student.rollNo}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-[#7A7E87]">
                        Room
                      </p>
                      <p className="text-[11px] text-[#C6F432] mt-0.5">
                        {student.hostelId} · {student.roomNo}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onLogout()
                    }}
                    className="w-full py-2.5 rounded-full bg-[#131418] border border-white/[0.1] hover:border-[#C6F432]/50 text-xs font-mono-data text-[#F5F5F0] hover:text-[#C6F432] transition-all inline-flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Switch Account / Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#C6F432] text-[#060608] font-mono-data text-[11px] font-medium hover:brightness-105 transition-all"
            >
              <LogIn className="w-3.5 h-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}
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
