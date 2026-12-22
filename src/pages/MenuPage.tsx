import React, { useMemo, useState } from 'react'
import { CalendarClock, MapPin, Minus, Plus, Search, ShoppingBag, Star, UtensilsCrossed, X } from 'lucide-react'
import {
  CAMPUS_ZONES,
  CATEGORIES,
  DINEOUT_SPOTS,
  type BatchSlot,
  type CampusZone,
  type DineoutSpot,
  type Hostel,
  type MenuItem,
  type TabId,
} from '@/data/campusData'
import { LayerLiftCard } from '@/components/common/LayerLiftCard'

interface MenuPageProps {
  tabDirection: number
  currentHostel: Hostel
  currentSlot: BatchSlot
  menuItems: MenuItem[]
  cart: Record<string, number>
  onUpdateCartQty: (item: MenuItem, delta: number) => void
  onSwitchTab: (tab: TabId) => void
  onInvokeDineout?: (spot?: DineoutSpot, slot?: string) => void
  onSelectInstamart?: () => void
}

export const MenuPage: React.FC<MenuPageProps> = ({
  tabDirection,
  currentHostel,
  currentSlot,
  menuItems,
  cart,
  onUpdateCartQty,
  onSwitchTab,
  onInvokeDineout,
  onSelectInstamart,
}) => {
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeZone, setActiveZone] = useState<CampusZone>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [showDineout, setShowDineout] = useState(false)
  const [bookedSpot, setBookedSpot] = useState<string | null>(null)

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesCat = activeCategory === 'All' || item.category === activeCategory
      const matchesZone = activeZone === 'All' || item.zone === activeZone
      const matchesQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.restaurant.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        (item.zone || '').toLowerCase().includes(q)
      return matchesCat && matchesZone && matchesQ
    })
  }, [activeCategory, activeZone, menuItems, searchQuery])

  const uniqueKitchens = useMemo(
    () => new Set(filteredMenu.map((m) => m.restaurant)).size,
    [filteredMenu]
  )

  const handleCategoryClick = (cat: string) => {
    setActiveCategory(cat)
    if (cat === 'Instamart') {
      onSelectInstamart?.()
    }
  }

  const handleToggleDineout = () => {
    const next = !showDineout
    setShowDineout(next)
    if (next) {
      onInvokeDineout?.()
    }
  }

  const handleSlotCheck = (spot: DineoutSpot, slot: string) => {
    setBookedSpot(`${spot.id}-${slot}`)
    onInvokeDineout?.(spot, slot)
  }

  return (
    <div
      key="tab-menu"
      className={`relative overflow-hidden ${
        tabDirection >= 0 ? 'tab-enter-right' : 'tab-enter-left'
      }`}
    >
      {/* Ambient Glow Header for Menu Tab */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-arch-grid overflow-hidden">
        <div
          className="absolute -top-36 left-1/2 -translate-x-1/2 w-[620px] h-[340px] rounded-full opacity-[0.1] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #C6F432 0%, transparent 70%)' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060608] to-transparent" />
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 py-16 pb-36 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <div
              className="animate-meteor-land inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0C0D10]/90 border border-white/[0.08]"
              style={{ animationDelay: '40ms' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6F432]" />
              <span className="font-mono-data text-xs text-[#F5F5F0]">
                BIT Mesra · {currentHostel.name} · {currentSlot.title} ({currentSlot.time})
              </span>
            </div>
            <h2
              className="animate-meteor-land font-serif-editorial text-5xl sm:text-6xl font-normal text-[#F5F5F0]"
              style={{ animationDelay: '150ms' }}
            >
              Campus &amp; Nearby Kitchens
            </h2>
            <p className="font-mono-data text-[11px] text-[#7A7E87]">
              {uniqueKitchens} kitchens · {filteredMenu.length} dishes across BIT Mesra, Mesra Chowk, Booty More &amp; Neori
            </p>
          </div>

          <div className="self-start sm:self-auto flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleDineout}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-mono-data text-[11px] border transition-all ${
                showDineout
                  ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium'
                  : 'bg-[#0C0D10] text-[#F5F5F0] border-white/[0.1] hover:border-[#C6F432]/60'
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{showDineout ? 'Hide Dineout' : 'Dineout Nearby'}</span>
            </button>

            <button
              onClick={() => onSwitchTab('drop')}
              className="font-mono-data text-xs text-[#7A7E87] hover:text-[#C6F432] transition-colors"
            >
              Change Hostel ({currentHostel.id}) →
            </button>
          </div>
        </div>

        {/* Swiggy Dineout Nearby Panel (mcp.swiggy.com/dineout) */}
        {showDineout && (
          <section className="rounded-2xl bg-[#0C0D10]/95 border border-[#C6F432]/25 p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <p className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
                  Swiggy Dineout MCP · mcp.swiggy.com/dineout
                </p>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#F5F5F0]">
                  Nearby Cafes &amp; Restaurants around BIT Mesra
                </h3>
              </div>
              <span className="font-mono-data text-[11px] text-[#7A7E87]">
                Click any slot to invoke get_available_slots
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {DINEOUT_SPOTS.map((spot) => (
                <div
                  key={spot.id}
                  className="rounded-xl bg-[#060608]/90 border border-white/[0.08] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-serif-editorial text-xl text-[#F5F5F0] truncate">
                        {spot.name}
                      </p>
                      <p className="font-mono-data text-[10px] text-[#7A7E87] flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 text-[#C6F432] shrink-0" />
                        <span>{spot.area} · {spot.distanceKm} km</span>
                      </p>
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C6F432]/12 text-[#C6F432] font-mono-data text-[10px]">
                      <Star className="w-2.5 h-2.5 fill-[#C6F432]" />
                      {spot.rating}
                    </span>
                  </div>
                  <p className="font-mono-data text-[10px] text-[#7A7E87]">
                    {spot.cuisine} · ₹{spot.avgCostForTwo} for two
                  </p>
                  <p className="font-mono-data text-[10px] text-[#C6F432]">{spot.deal}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {spot.slots.map((slot) => {
                      const active = bookedSpot === `${spot.id}-${slot}`
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => handleSlotCheck(spot, slot)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono-data text-[10px] border transition-colors ${
                            active
                              ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium'
                              : 'bg-[#131418] text-[#F5F5F0] border-white/[0.1] hover:border-[#C6F432]/60'
                          }`}
                        >
                          <CalendarClock className="w-3 h-3" />
                          <span>{active ? `Checked ${slot}` : slot}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Zone Filter Chips (On Campus / Mesra / Booty More / Neori) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87] mr-1 shrink-0">
            Area:
          </span>
          {CAMPUS_ZONES.map((zone) => {
            const active = activeZone === zone
            return (
              <button
                key={zone}
                type="button"
                onClick={() => setActiveZone(zone)}
                className={`px-3.5 py-1.5 rounded-full font-mono-data text-[11px] whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-white/[0.1] text-[#C6F432] border-[#C6F432]/50'
                    : 'bg-[#0C0D10]/70 text-[#7A7E87] border-white/[0.06] hover:text-[#F5F5F0]'
                }`}
              >
                {zone}
              </button>
            )
          })}
        </div>

        {/* Category Pills + Single-Line Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryClick(cat)}
                  className={`px-5 py-2.5 rounded-full text-xs tracking-wide whitespace-nowrap transition-all border inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium'
                      : 'bg-[#0C0D10] text-[#7A7E87] border-white/[0.08] hover:text-[#F5F5F0]'
                  }`}
                >
                  {cat === 'Instamart' && <ShoppingBag className="w-3 h-3" strokeWidth={2} />}
                  <span>{cat}</span>
                </button>
              )
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7A7E87]"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dish, cafe, Booty More..."
              aria-label="Search dishes or kitchens"
              className="w-full pl-9 pr-8 py-2.5 rounded-full bg-[#0C0D10] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs text-[#F5F5F0] placeholder:text-[#7A7E87] font-mono-data transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A7E87] hover:text-[#F5F5F0]"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>

        {/* Spacious 2-Column Dish Grid with Layer-Emerge Hover */}
        {filteredMenu.length === 0 ? (
          <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-12 text-center space-y-3">
            <p className="font-serif-editorial text-3xl text-[#7A7E87]">
              No matching dishes in this zone.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All')
                setActiveZone('All')
                setSearchQuery('')
              }}
              className="px-5 py-2 rounded-full bg-[#131418] border border-white/[0.12] font-mono-data text-xs text-[#C6F432]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredMenu.map((item, idx) => {
              const qty = cart[item.id] || 0
              return (
                <LayerLiftCard
                  key={item.id}
                  active={qty > 0}
                  enableTilt
                  staggerIndex={idx}
                  plateLabel={item.source === 'im' ? 'INSTAMART' : item.zone || item.category}
                >
                  <div className="p-8 flex flex-col justify-between gap-8 h-full">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[#7A7E87] truncate">
                          {item.restaurant}
                        </span>
                        <span
                          className={`shrink-0 font-mono-data text-[10px] px-2.5 py-0.5 rounded-full ${
                            item.source === 'im'
                              ? 'bg-[#C6F432]/15 text-[#C6F432]'
                              : 'bg-white/[0.05] text-[#C6F432]'
                          }`}
                        >
                          {item.tag}
                        </span>
                      </div>
                      <h3 className="font-serif-editorial text-2xl sm:text-3xl font-normal text-[#F5F5F0]">
                        {item.name}
                      </h3>
                      {(item.zone || typeof item.distanceKm === 'number') && (
                        <p className="font-mono-data text-[10px] text-[#7A7E87] flex items-center gap-1.5">
                          <MapPin className="w-3 h-3 text-[#C6F432]/80" />
                          <span>
                            {item.zone || 'BIT Mesra'}
                            {typeof item.distanceKm === 'number' ? ` · ${item.distanceKm} km from campus` : ''}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="font-mono-data text-lg text-[#F5F5F0]">
                        ₹{item.price}
                      </span>

                      {qty === 0 ? (
                        <button
                          onClick={() => onUpdateCartQty(item, 1)}
                          className="px-5 py-2 rounded-full bg-[#131418] border border-white/[0.12] hover:border-[#C6F432] text-xs font-medium text-[#F5F5F0] hover:text-[#C6F432] transition-all"
                        >
                          + Add
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-3 px-2.5 py-1.5 rounded-full bg-[#C6F432] text-[#060608]">
                          <button
                            onClick={() => onUpdateCartQty(item, -1)}
                            className="p-1 rounded-full hover:bg-black/10 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                          <span className="font-mono-data text-xs font-medium w-4 text-center">
                            {qty}
                          </span>
                          <button
                            onClick={() => onUpdateCartQty(item, 1)}
                            className="p-1 rounded-full hover:bg-black/10 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </LayerLiftCard>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
