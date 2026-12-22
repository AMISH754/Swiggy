import React, { useState } from 'react'
import { Check, Copy, Loader2, ShoppingBag, Users } from 'lucide-react'
import type { BatchSlot, Hostel } from '@/data/campusData'
import type { DeliveryPricingBreakdown } from '@/engine/pricing'

interface StickyOrderBarProps {
  visible: boolean
  totalItems: number
  pricing: DeliveryPricingBreakdown
  splitCount: number
  currentHostel: Hostel
  currentSlot: BatchSlot
  placingOrder: boolean
  onChangeSplit: (count: number) => void
  onReviewCart: () => void
  onPlaceOrder: () => void
}

export const StickyOrderBar: React.FC<StickyOrderBarProps> = ({
  visible,
  totalItems,
  pricing,
  splitCount,
  currentHostel,
  currentSlot,
  placingOrder,
  onChangeSplit,
  onReviewCart,
  onPlaceOrder,
}) => {
  const [copied, setCopied] = useState(false)

  if (!visible || totalItems <= 0) return null

  const handleCopySplit = async () => {
    const feeText =
      pricing.finalDeliveryFee === 0
        ? '₹0 Delivery Fee'
        : `₹${pricing.finalDeliveryFee} Delivery (-${pricing.discountPct}%)`
    const summary = `CampusDrop ${currentHostel.id} ${currentSlot.time} · ₹${pricing.perPersonShare}/person (${splitCount} way split) · ${feeText}`
    try {
      await navigator.clipboard.writeText(summary)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = summary
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 sm:px-6 pb-3 sm:pb-5 pointer-events-none">
      <div className="pointer-events-auto max-w-5xl mx-auto rounded-2xl bg-[#0C0D10]/95 backdrop-blur-xl border border-[#C6F432]/35 shadow-[0_-8px_40px_rgba(0,0,0,0.85),0_0_24px_rgba(198,244,50,0.12)] px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3.5 transition-all duration-300 animate-meteor-land">
        {/* Left: Items, Hostel/Slot & Total */}
        <div className="flex items-center justify-between md:justify-start gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#C6F432]/15 border border-[#C6F432]/35 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4 text-[#C6F432]" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono-data text-xs">
                <span className="text-[#F5F5F0] font-medium">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'}
                </span>
                <span className="text-white/20">·</span>
                <span className="text-[#C6F432] truncate">
                  {currentHostel.id} · {currentSlot.time}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono-data text-[11px] mt-0.5">
                <span className="text-[#F5F5F0]">₹{pricing.grandTotal}</span>
                {pricing.totalDiscount > 0 && (
                  <span className="line-through text-[#7A7E87]">
                    ₹{pricing.soloDeliveryFee}
                  </span>
                )}
                <span className="px-1.5 py-0.5 rounded bg-[#C6F432]/15 text-[#C6F432] text-[10px]">
                  {pricing.finalDeliveryFee === 0
                    ? '₹0 Delivery'
                    : `₹${pricing.finalDeliveryFee} (-${pricing.discountPct}%)`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle: Inline Roommate Split */}
        <div className="flex items-center justify-between md:justify-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#131418] border border-white/[0.08]">
          <div className="flex items-center gap-1.5 font-mono-data text-[10px] text-[#7A7E87]">
            <Users className="w-3.5 h-3.5 text-[#C6F432]" strokeWidth={1.75} />
            <span className="hidden sm:inline">Split</span>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onChangeSplit(num)}
                className={`w-6 h-6 rounded-md font-mono-data text-[11px] transition-all ${
                  splitCount === num
                    ? 'bg-[#C6F432] text-[#060608] font-medium'
                    : 'bg-white/[0.04] text-[#7A7E87] hover:text-[#F5F5F0]'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
          <span className="font-mono-data text-xs text-[#C6F432] whitespace-nowrap">
            ₹{pricing.perPersonShare}/person
          </span>
          <button
            type="button"
            onClick={() => void handleCopySplit()}
            aria-label="Copy roommate split summary"
            title="Copy split link"
            className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-[#C6F432]/15 text-[#7A7E87] hover:text-[#C6F432] transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#C6F432]" strokeWidth={2.5} />
            ) : (
              <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>

        {/* Right: Review Cart + Place Order CTA */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReviewCart}
            className="flex-1 md:flex-none px-4 py-2.5 rounded-full bg-[#131418] border border-white/[0.12] hover:border-[#C6F432]/60 text-xs text-[#F5F5F0] whitespace-nowrap transition-all"
          >
            Review Cart
          </button>

          <button
            type="button"
            onClick={onPlaceOrder}
            disabled={placingOrder}
            className="flex-1 md:flex-none px-5 py-2.5 rounded-full bg-[#C6F432] text-[#060608] text-xs font-medium hover:brightness-105 disabled:opacity-70 whitespace-nowrap inline-flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(198,244,50,0.28)]"
          >
            {placingOrder ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Locking Hostel Batch...</span>
              </>
            ) : (
              <span>Place Order · ₹{pricing.grandTotal}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
