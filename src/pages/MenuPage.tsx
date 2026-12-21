import React, { useMemo, useState } from 'react'
import { Minus, Plus, Search, X } from 'lucide-react'
import {
  CATEGORIES,
  type BatchSlot,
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
}

export const MenuPage: React.FC<MenuPageProps> = ({
  tabDirection,
  currentHostel,
  currentSlot,
  menuItems,
  cart,
  onUpdateCartQty,
  onSwitchTab,
}) => {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesCat = activeCategory === 'All' || item.category === activeCategory
      const matchesQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.restaurant.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q)
      return matchesCat && matchesQ
    })
  }, [activeCategory, menuItems, searchQuery])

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

      <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 py-16 pb-36 space-y-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <div
              className="animate-meteor-land inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0C0D10]/90 border border-white/[0.08]"
              style={{ animationDelay: '40ms' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6F432]" />
              <span className="font-mono-data text-xs text-[#F5F5F0]">
                {currentHostel.name} · {currentSlot.title} ({currentSlot.time})
              </span>
            </div>
            <h2
              className="animate-meteor-land font-serif-editorial text-5xl sm:text-6xl font-normal text-[#F5F5F0]"
              style={{ animationDelay: '150ms' }}
            >
              Curated Kitchens
            </h2>
          </div>

          <button
            onClick={() => onSwitchTab('drop')}
            className="self-start sm:self-auto font-mono-data text-xs text-[#7A7E87] hover:text-[#C6F432] transition-colors"
          >
            Change Hostel ({currentHostel.id}) →
          </button>
        </div>

        {/* Minimal Category Pills + Single-Line Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2.5 rounded-full text-xs tracking-wide whitespace-nowrap transition-all border ${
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

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7A7E87]"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dish or kitchen..."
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredMenu.map((item, idx) => {
            const qty = cart[item.id] || 0
            return (
              <LayerLiftCard
                key={item.id}
                active={qty > 0}
                enableTilt
                staggerIndex={idx}
                plateLabel={item.category}
              >
                <div className="p-8 flex flex-col justify-between gap-8 h-full">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#7A7E87]">
                        {item.restaurant}
                      </span>
                      <span className="font-mono-data text-[10px] px-2.5 py-0.5 rounded-full bg-white/[0.05] text-[#C6F432]">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="font-serif-editorial text-2xl sm:text-3xl font-normal text-[#F5F5F0]">
                      {item.name}
                    </h3>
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
      </main>
    </div>
  )
}
