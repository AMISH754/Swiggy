import React, { useMemo, useState } from 'react'
import { Loader2, Minus, Plus, Search, Star, X } from 'lucide-react'
import {
  type BatchSlot,
  type Hostel,
  type MenuItem,
  type SwiggyRestaurant,
  type TabId,
} from '@/data/campusData'
import { LayerLiftCard } from '@/components/common/LayerLiftCard'

interface MenuPageProps {
  tabDirection: number
  currentHostel: Hostel
  currentSlot: BatchSlot
  mcpMode: 'LIVE' | 'SIMULATED_FALLBACK'
  menuItems: MenuItem[]
  restaurants: SwiggyRestaurant[]
  loadingMenu?: boolean
  needsLocation?: boolean
  locationLabel?: string | null
  vegOnly: boolean
  cart: Record<string, number>
  onToggleVegOnly: () => void
  onUseMyLocation: (coords: { latitude: number; longitude: number; label: string }) => void
  onSearchLocation: (query: string) => Promise<void>
  onSearchMcp: (query: string, restaurantId?: string) => void
  onUpdateCartQty: (item: MenuItem, delta: number) => void
  onNotify?: (text: string) => void
  onSwitchTab: (tab: TabId) => void
}

const QUICK_CRAVINGS = ['Biryani', 'Pizza', 'Burger', 'Momos', 'Coffee', 'Dosa']

export const MenuPage: React.FC<MenuPageProps> = ({
  tabDirection,
  currentHostel,
  currentSlot,
  mcpMode,
  menuItems,
  restaurants,
  loadingMenu = false,
  needsLocation = false,
  locationLabel,
  vegOnly,
  cart,
  onToggleVegOnly,
  onUseMyLocation,
  onSearchLocation,
  onSearchMcp,
  onUpdateCartQty,
  onNotify,
  onSwitchTab,
}) => {
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeRestaurant, setActiveRestaurant] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [cityInput, setCityInput] = useState('')

  const categories = useMemo(() => {
    const unique = Array.from(new Set(menuItems.map((m) => m.category)))
    return ['All', ...unique]
  }, [menuItems])

  const kitchenNames = useMemo(() => {
    const unique = Array.from(new Set(menuItems.map((m) => m.restaurant)))
    return ['All', ...unique]
  }, [menuItems])

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesCat = activeCategory === 'All' || item.category === activeCategory
      const matchesRest = activeRestaurant === 'All' || item.restaurant === activeRestaurant
      const matchesVeg = !vegOnly || item.isVeg !== false
      const matchesQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.restaurant.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q)
      return matchesCat && matchesRest && matchesVeg && matchesQ
    })
  }, [activeCategory, activeRestaurant, menuItems, searchQuery, vegOnly])

  const handleQuickCraving = (craving: string) => {
    setActiveRestaurant('All')
    setSearchQuery(craving)
    onSearchMcp(craving)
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

      <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 py-14 pb-44 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <div
              className="animate-meteor-land inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0C0D10]/90 border border-white/[0.08]"
              style={{ animationDelay: '40ms' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6F432]" />
              <span className="font-mono-data text-xs text-[#F5F5F0]">
                {currentHostel.name} · {currentSlot.title} ({currentSlot.time})
                {locationLabel ? ` · ${locationLabel}` : ''}
              </span>
            </div>
            <h2
              className="animate-meteor-land font-serif-editorial text-5xl sm:text-6xl font-normal text-[#F5F5F0]"
              style={{ animationDelay: '150ms' }}
            >
              Live Swiggy Kitchens
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0C0D10] border border-white/[0.08] font-mono-data text-[10px] uppercase tracking-widest">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  mcpMode === 'LIVE' ? 'bg-[#C6F432] animate-pulse' : 'bg-[#7A7E87]'
                }`}
              />
              <span className={mcpMode === 'LIVE' ? 'text-[#C6F432]' : 'text-[#7A7E87]'}>
                {mcpMode === 'LIVE' ? 'LIVE · mcp.swiggy.com/food' : 'SIMULATED'}
              </span>
            </span>
            <button
              onClick={() => onSwitchTab('drop')}
              className="self-start sm:self-auto font-mono-data text-xs text-[#7A7E87] hover:text-[#C6F432] transition-colors"
            >
              Change Hostel ({currentHostel.id}) →
            </button>
          </div>
        </div>

        {/* Quick Craving Chips for 1-Click Live Swiggy MCP Search */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87] mr-1 shrink-0">
              Craving:
            </span>
            {QUICK_CRAVINGS.map((craving) => (
              <button
                key={craving}
                type="button"
                onClick={() => handleQuickCraving(craving)}
                className={`px-3.5 py-1.5 rounded-full font-mono-data text-[11px] whitespace-nowrap transition-all border ${
                  searchQuery.toLowerCase() === craving.toLowerCase()
                    ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium'
                    : 'bg-[#0C0D10] text-[#F5F5F0]/80 border-white/[0.08] hover:border-[#C6F432]/50 hover:text-[#C6F432]'
                }`}
              >
                {craving}
              </button>
            ))}

            <button
              type="button"
              onClick={onToggleVegOnly}
              className={`ml-auto px-3.5 py-1.5 rounded-full font-mono-data text-[11px] whitespace-nowrap transition-all border shrink-0 ${
                vegOnly
                  ? 'bg-[#22c55e]/20 text-[#4ade80] border-[#22c55e]/50 font-medium'
                  : 'bg-[#0C0D10] text-[#7A7E87] border-white/[0.08] hover:text-[#F5F5F0]'
              }`}
            >
              ● Veg Only
            </button>
          </div>

        {/* Live Swiggy Restaurants Carousel */}
        {restaurants.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
                Restaurants Near Campus ({restaurants.length})
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveRestaurant('All')
                  onSearchMcp(searchQuery || 'biryani')
                }}
                className="font-mono-data text-[10px] text-[#7A7E87] hover:text-[#C6F432]"
              >
                Show All
              </button>
            </div>
            <div className="flex items-stretch gap-3 overflow-x-auto pb-2">
              {restaurants.map((rest) => {
                const isSelected = activeRestaurant.toLowerCase() === rest.name.toLowerCase()
                return (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => {
                      setActiveRestaurant(rest.name.toUpperCase())
                      onSearchMcp(rest.name, rest.id)
                      onNotify?.(`Showing live menu from ${rest.name}`)
                    }}
                    className={`shrink-0 w-56 text-left rounded-2xl p-3.5 border transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'bg-[#C6F432]/10 border-[#C6F432]/60'
                        : 'bg-[#0C0D10] border-white/[0.08] hover:border-white/[0.2]'
                    }`}
                  >
                    {rest.imageUrl && (
                      <img
                        src={rest.imageUrl}
                        alt={rest.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#131418]"
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-serif-editorial text-lg leading-tight text-[#F5F5F0] truncate">
                        {rest.name}
                      </p>
                      <div className="flex items-center gap-2 font-mono-data text-[10px] text-[#7A7E87]">
                        {rest.rating && (
                          <span className="inline-flex items-center gap-0.5 text-[#C6F432]">
                            <Star className="w-2.5 h-2.5 fill-[#C6F432]" />
                            {rest.rating}
                          </span>
                        )}
                        {rest.deliveryTimeRange && (
                          <span className="truncate">{rest.deliveryTimeRange}</span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Category Pills + Single-Line Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => {
              const active = activeCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2 rounded-full text-xs tracking-wide whitespace-nowrap transition-all border ${
                    active
                      ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium'
                      : 'bg-[#0C0D10] text-[#7A7E87] border-white/[0.08] hover:text-[#F5F5F0]'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          <div className="relative w-full sm:w-72">
            {loadingMenu ? (
              <Loader2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#C6F432] animate-spin" />
            ) : (
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7A7E87]"
                strokeWidth={1.75}
              />
            )}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setActiveRestaurant('All')
                  onSearchMcp(searchQuery.trim() || 'biryani')
                }
              }}
              placeholder="Search dish or kitchen + Enter..."
              aria-label="Search live Swiggy dishes"
              className="w-full pl-9 pr-8 py-2.5 rounded-full bg-[#0C0D10] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs text-[#F5F5F0] placeholder:text-[#7A7E87] font-mono-data transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setActiveRestaurant('All')
                  onSearchMcp('biryani')
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A7E87] hover:text-[#F5F5F0]"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>

        {/* Kitchen Filter Pills */}
        {kitchenNames.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mt-4">
            <span className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87] mr-1 shrink-0">
              Kitchen:
            </span>
            {kitchenNames.map((rest) => {
              const active = activeRestaurant === rest
              return (
                <button
                  key={rest}
                  type="button"
                  onClick={() => setActiveRestaurant(rest)}
                  className={`px-3.5 py-1.5 rounded-full font-mono-data text-[10px] uppercase tracking-wider whitespace-nowrap transition-all border ${
                    active
                      ? 'bg-[#C6F432]/15 text-[#C6F432] border-[#C6F432]/50 font-medium'
                      : 'bg-[#0C0D10]/70 text-[#7A7E87] border-white/[0.06] hover:text-[#F5F5F0] hover:border-white/[0.14]'
                  }`}
                >
                  {rest === 'All' ? 'All Kitchens' : rest}
                </button>
              )
            })}
          </div>
        )}

        {/* Needs User Location Banner (no hardcoded default city) */}
        {needsLocation && (
          <div className="rounded-2xl bg-[#0C0D10] border border-[#C6F432]/30 p-8 sm:p-10 text-center space-y-5">
            <p className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
              Location Required
            </p>
            <h3 className="font-serif-editorial text-3xl sm:text-4xl text-[#F5F5F0]">
              Show Swiggy Restaurants Near You
            </h3>
            <p className="text-xs sm:text-sm text-[#7A7E87] max-w-md mx-auto">
              Allow GPS or enter your city / campus name to fetch live Swiggy menus from your actual area.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (!navigator.geolocation) return
                  navigator.geolocation.getCurrentPosition(
                    (pos) =>
                      onUseMyLocation({
                        latitude: pos.coords.latitude,
                        longitude: pos.coords.longitude,
                        label: `GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
                      }),
                    () => {},
                    { enableHighAccuracy: true, timeout: 8000 }
                  )
                }}
                className="px-6 py-2.5 rounded-full bg-[#C6F432] text-[#060608] text-xs font-medium hover:brightness-105 transition-all"
              >
                Use My GPS Location
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (cityInput.trim()) void onSearchLocation(cityInput.trim())
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  placeholder="Enter city / campus..."
                  className="w-48 px-4 py-2.5 rounded-full bg-[#131418] border border-white/[0.12] focus:border-[#C6F432]/60 focus:outline-none font-mono-data text-xs text-[#F5F5F0] placeholder:text-[#7A7E87]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#131418] border border-white/[0.12] hover:border-[#C6F432]/60 text-xs text-[#F5F5F0]"
                >
                  Set
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Spacious 2-Column Dish Grid with Real Swiggy Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filteredMenu.map((item, idx) => {
            const qty = cart[item.id] || 0
            return (
              <LayerLiftCard
                key={item.id}
                active={qty > 0}
                enableTilt
                staggerIndex={idx}
                plateLabel={item.source === 'LIVE' ? 'LIVE SWIGGY' : item.category}
              >
                <div
                  className={`p-6 sm:p-7 flex flex-col justify-between gap-6 h-full rounded-[inherit] transition-all ${
                    qty > 0
                      ? 'ring-1 ring-[#C6F432]/60 shadow-[0_0_24px_rgba(198,244,50,0.14)]'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87] truncate">
                          {item.restaurant}
                        </span>
                        <span className="font-mono-data text-[10px] px-2 py-0.5 rounded-full bg-white/[0.05] text-[#C6F432]">
                          {item.tag}
                        </span>
                        {qty > 0 && (
                          <span className="font-mono-data text-[10px] px-2 py-0.5 rounded-full bg-[#C6F432] text-[#060608] font-medium">
                            {qty} in batch
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif-editorial text-2xl sm:text-3xl font-normal text-[#F5F5F0] leading-tight">
                        {item.name}
                      </h3>
                      {(item.rating || item.deliveryTime || typeof item.isVeg === 'boolean') && (
                        <div className="flex items-center gap-3 font-mono-data text-[10px] text-[#7A7E87]">
                          {typeof item.isVeg === 'boolean' && (
                            <span className={item.isVeg ? 'text-[#4ade80]' : 'text-[#fb7185]'}>
                              ● {item.isVeg ? 'Veg' : 'Non-Veg'}
                            </span>
                          )}
                          {item.rating && (
                            <span className="inline-flex items-center gap-1 text-[#C6F432]">
                              <Star className="w-2.5 h-2.5 fill-[#C6F432]" />
                              {item.rating}
                            </span>
                          )}
                          {item.deliveryTime && <span>{item.deliveryTime}</span>}
                        </div>
                      )}
                    </div>

                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-white/[0.08] bg-[#131418]"
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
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

        {filteredMenu.length === 0 && !loadingMenu && !needsLocation && (
          <div className="py-16 text-center rounded-2xl bg-[#0C0D10]/70 border border-white/[0.06] space-y-3">
            <p className="font-serif-editorial text-2xl text-[#7A7E87]">
              No matching dishes found.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All')
                setActiveRestaurant('All')
                setSearchQuery('')
                onSearchMcp('biryani')
              }}
              className="px-5 py-2 rounded-full bg-[#C6F432] text-[#060608] text-xs font-medium"
            >
              Load Live Biryani Menu
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
