import React, { useState } from 'react'
import { Check, ChevronDown, ChevronUp, Copy, Minus, Plus, Users, X } from 'lucide-react'
import type { BatchSlot, CartEntry, Hostel, MenuItem, TabId } from '@/data/campusData'
import type { DeliveryPricingBreakdown } from '@/engine/pricing'

interface CartDrawerProps {
  open: boolean
  currentHostel: Hostel
  currentSlot: BatchSlot
  addressId?: string | null
  mcpMode?: 'LIVE' | 'SIMULATED_FALLBACK'
  cartEntries: CartEntry[]
  pricing: DeliveryPricingBreakdown
  splitCount: number
  onClose: () => void
  onUpdateQty: (item: MenuItem, delta: number) => void
  onChangeSplit: (count: number) => void
  onLockOrder: () => void
  onSwitchTab: (tab: TabId) => void
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  currentHostel,
  currentSlot,
  addressId,
  mcpMode = 'SIMULATED_FALLBACK',
  cartEntries,
  pricing,
  splitCount,
  onClose,
  onUpdateQty,
  onChangeSplit,
  onLockOrder,
  onSwitchTab,
}) => {
  const [copiedSplit, setCopiedSplit] = useState(false)
  const [showMath, setShowMath] = useState(true)

  if (!open) return null

  const poolProgressPct = Math.min(100, Math.round((pricing.ordersInBatch / 10) * 100))

  const handleCopySplit = async () => {
    const feeText =
      pricing.finalDeliveryFee === 0
        ? '₹0 Delivery Fee'
        : `₹${pricing.finalDeliveryFee} Delivery (-${pricing.discountPct}%)`
    const summary = `CampusDrop ${currentHostel.id} ${currentSlot.time} · ₹${pricing.perPersonShare}/person (${splitCount} split) · ${feeText}`
    try {
      await navigator.clipboard.writeText(summary)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = summary
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopiedSplit(true)
    setTimeout(() => setCopiedSplit(false), 1800)
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="relative w-full max-w-md bg-[#060608]/95 backdrop-blur-xl border-l border-white/[0.08] h-full flex flex-col justify-between p-7 sm:p-9 overflow-y-auto">
        <div className="space-y-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-editorial text-3xl text-[#F5F5F0]">
                Batch Cart
              </h3>
              <p className="font-mono-data text-xs text-[#C6F432] mt-1">
                {currentHostel.name} · {currentSlot.time} · {pricing.distanceKm} km
              </p>
              <p className="font-mono-data text-[10px] text-[#7A7E87] mt-0.5">
                {mcpMode === 'LIVE' ? 'LIVE' : 'SIMULATED'} ·{' '}
                {addressId || `addr-${currentHostel.id.toLowerCase()}`}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2.5 rounded-full bg-[#0C0D10] border border-white/[0.08] text-[#7A7E87] hover:text-[#F5F5F0]"
              aria-label="Close Cart"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {cartEntries.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-serif-editorial text-2xl text-[#7A7E87]">
                Your batch is empty.
              </p>
              <button
                onClick={() => {
                  onClose()
                  onSwitchTab('menu')
                }}
                className="px-6 py-2.5 rounded-full bg-[#0C0D10] border border-white/[0.12] text-xs text-[#F5F5F0]"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {cartEntries.map((item) => (
                <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-serif-editorial text-xl text-[#F5F5F0] truncate">
                      {item.name}
                    </p>
                    <p className="font-mono-data text-xs text-[#7A7E87] mt-0.5">
                      ₹{item.price * item.qty}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-3 px-2.5 py-1 rounded-full bg-[#0C0D10] border border-white/[0.08] shrink-0">
                    <button
                      onClick={() => onUpdateQty(item, -1)}
                      className="text-[#7A7E87] hover:text-[#F5F5F0]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono-data text-xs text-[#F5F5F0] w-4 text-center">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => onUpdateQty(item, 1)}
                      className="text-[#7A7E87] hover:text-[#F5F5F0]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Live Pool Discount Tier Progress */}
          {cartEntries.length > 0 && (
            <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-[10px] uppercase tracking-widest text-[#C6F432]">
                  {pricing.tierLabel} · {pricing.ordersInBatch} orders in pool
                </span>
                <span className="font-mono-data text-[10px] px-2 py-0.5 rounded-full bg-[#C6F432]/15 text-[#C6F432]">
                  -{pricing.discountPct}% Fee
                </span>
              </div>

              <div className="h-1.5 w-full bg-white/[0.07] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C6F432] rounded-full transition-all duration-500"
                  style={{ width: `${poolProgressPct}%` }}
                />
              </div>

              <div className="flex justify-between font-mono-data text-[9px] text-[#7A7E87]">
                <span>1 Solo (₹{pricing.soloDeliveryFee})</span>
                <span>5 Half Pool</span>
                <span className={pricing.ordersInBatch >= 10 ? 'text-[#C6F432]' : ''}>
                  10+ FREE
                </span>
              </div>

              <p className="font-mono-data text-[11px] text-[#F5F5F0]/85">
                {pricing.nextTierHint}
              </p>
            </div>
          )}

          {/* Roommate Split Calculator */}
          {cartEntries.length > 0 && (
            <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-[#F5F5F0]">
                  <Users className="w-4 h-4 text-[#C6F432]" strokeWidth={1.5} />
                  <span>Roommate Split</span>
                </div>
                <span className="font-serif-editorial text-2xl text-[#C6F432]">
                  ₹{pricing.perPersonShare}{' '}
                  <span className="text-xs font-mono-data text-[#7A7E87]">/ each</span>
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    onClick={() => onChangeSplit(num)}
                    className={`py-2 rounded-xl font-mono-data text-xs transition-all border ${
                      splitCount === num
                        ? 'bg-[#C6F432] text-[#060608] border-[#C6F432] font-medium'
                        : 'bg-[#131418] text-[#7A7E87] border-white/[0.06] hover:text-[#F5F5F0]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopySplit}
                className="w-full py-2.5 rounded-xl bg-[#131418] border border-white/[0.08] hover:border-[#C6F432]/50 font-mono-data text-[11px] flex items-center justify-center gap-2 transition-all"
              >
                {copiedSplit ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#C6F432]" strokeWidth={2.2} />
                    <span className="text-[#C6F432]">Split Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#7A7E87]" strokeWidth={1.75} />
                    <span className="text-[#F5F5F0]">Copy Split Link</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Transparent Delivery Cost Calculation & Totals */}
        {cartEntries.length > 0 && (
          <div className="pt-6 mt-7 border-t border-white/[0.08] space-y-5">
            <button
              type="button"
              onClick={() => setShowMath((p) => !p)}
              className="w-full flex items-center justify-between font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87] hover:text-[#C6F432] transition-colors"
            >
              <span>How delivery fee is calculated</span>
              {showMath ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showMath && (
              <div className="rounded-xl bg-[#0C0D10] border border-white/[0.06] p-4 space-y-2 font-mono-data text-[11px]">
                <div className="flex justify-between text-[#7A7E87]">
                  <span>Base Fare</span>
                  <span className="text-[#F5F5F0]">₹{pricing.baseFare}</span>
                </div>
                <div className="flex justify-between text-[#7A7E87]">
                  <span>Distance ({pricing.distanceKm} km × ₹6)</span>
                  <span className="text-[#F5F5F0]">₹{pricing.distanceCharge}</span>
                </div>
                {pricing.surgeFee > 0 && (
                  <div className="flex justify-between text-[#7A7E87]">
                    <span>Late-night Slot Surge</span>
                    <span className="text-[#F5F5F0]">+₹{pricing.surgeFee}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1.5 border-t border-white/[0.06] text-[#7A7E87]">
                  <span>Solo Swiggy Fee</span>
                  <span className="line-through">₹{pricing.soloDeliveryFee}</span>
                </div>
                <div className="flex justify-between text-[#C6F432]">
                  <span>Batch Split (÷ {pricing.ordersInBatch} orders)</span>
                  <span>-₹{pricing.poolDiscount}</span>
                </div>
                {pricing.tierWaiver > 0 && (
                  <div className="flex justify-between text-[#C6F432]">
                    <span>{pricing.tierLabel} Bonus Waiver</span>
                    <span>-₹{pricing.tierWaiver}</span>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#7A7E87]">
                <span>Item Subtotal</span>
                <span className="font-mono-data text-[#F5F5F0]">₹{pricing.subtotal}</span>
              </div>
              <div className="flex justify-between text-[#7A7E87]">
                <span>Delivery Fee</span>
                <div className="flex items-center gap-2 font-mono-data">
                  {pricing.totalDiscount > 0 && (
                    <span className="line-through text-[#7A7E87]">
                      ₹{pricing.soloDeliveryFee}
                    </span>
                  )}
                  <span className="text-[#C6F432]">
                    {pricing.finalDeliveryFee === 0 ? '₹0 FREE' : `₹${pricing.finalDeliveryFee}`}
                  </span>
                </div>
              </div>
              {pricing.totalDiscount > 0 && (
                <div className="flex justify-between text-xs font-mono-data text-[#C6F432]">
                  <span>You Save on Delivery</span>
                  <span>
                    ₹{pricing.totalDiscount} ({pricing.discountPct}% off)
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-white/[0.08] text-base items-baseline">
                <span className="text-[#F5F5F0]">Total Payable</span>
                <span className="font-serif-editorial text-3xl text-[#F5F5F0]">
                  ₹{pricing.grandTotal}
                </span>
              </div>
            </div>

            <button
              onClick={onLockOrder}
              className="w-full py-4 rounded-full bg-[#C6F432] text-[#060608] text-sm font-medium tracking-wide hover:brightness-105 transition-all"
            >
              Join {currentHostel.name} Batch · ₹{pricing.grandTotal}
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
