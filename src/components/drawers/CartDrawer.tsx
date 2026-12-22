import React, { useState } from 'react'
import { Check, Copy, Minus, Plus, Users, X } from 'lucide-react'
import type { BatchSlot, CartEntry, Hostel, MenuItem, TabId } from '@/data/campusData'
import { getStudentFirstName, type StudentUser } from '@/data/studentAuth'

interface CartDrawerProps {
  open: boolean
  currentHostel: Hostel
  currentSlot: BatchSlot
  student?: StudentUser | null
  cartEntries: CartEntry[]
  subtotal: number
  splitCount: number
  perPersonShare: number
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
  student,
  cartEntries,
  subtotal,
  splitCount,
  perPersonShare,
  onClose,
  onUpdateQty,
  onChangeSplit,
  onLockOrder,
  onSwitchTab,
}) => {
  const [copiedSplit, setCopiedSplit] = useState(false)

  if (!open) return null

  const handleCopySplit = async () => {
    const summary = `CampusDrop BIT Mesra ${currentHostel.id} ${currentSlot.time} · ₹${perPersonShare}/person · ₹0 Delivery Fee`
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
      <aside className="relative w-full max-w-md bg-[#060608]/95 backdrop-blur-xl border-l border-white/[0.08] h-full flex flex-col justify-between p-8 sm:p-10 overflow-y-auto">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-editorial text-3xl text-[#F5F5F0]">
                Batch Cart
              </h3>
              <p className="font-mono-data text-xs text-[#C6F432] mt-1">
                {currentHostel.name} · {currentSlot.time}
                {student ? ` · ${getStudentFirstName(student.name)}` : ''}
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
                <div key={item.id} className="py-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-serif-editorial text-xl text-[#F5F5F0]">
                      {item.name}
                    </p>
                    <p className="font-mono-data text-xs text-[#7A7E87] mt-1">
                      ₹{item.price * item.qty}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-3 px-2.5 py-1 rounded-full bg-[#0C0D10] border border-white/[0.08]">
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

          {/* Roommate Split Calculator */}
          {cartEntries.length > 0 && (
            <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-[#F5F5F0]">
                  <Users className="w-4 h-4 text-[#C6F432]" strokeWidth={1.5} />
                  <span>Roommate Split</span>
                </div>
                <span className="font-serif-editorial text-2xl text-[#C6F432]">
                  ₹{perPersonShare}{' '}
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

        {cartEntries.length > 0 && (
          <div className="pt-8 mt-8 border-t border-white/[0.08] space-y-6">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[#7A7E87]">
                <span>Subtotal</span>
                <span className="font-mono-data text-[#F5F5F0]">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#7A7E87]">
                <span>Delivery Fee</span>
                <div className="flex items-center gap-2 font-mono-data">
                  <span className="line-through text-[#7A7E87]">₹45</span>
                  <span className="text-[#C6F432]">₹0</span>
                </div>
              </div>
              <div className="flex justify-between pt-3 border-t border-white/[0.08] text-base">
                <span className="text-[#F5F5F0]">Total</span>
                <span className="font-serif-editorial text-3xl text-[#F5F5F0]">
                  ₹{subtotal}
                </span>
              </div>
            </div>

            <button
              onClick={onLockOrder}
              className="w-full py-4 rounded-full bg-[#C6F432] text-[#060608] text-sm font-medium tracking-wide hover:brightness-105 transition-all"
            >
              Join {currentHostel.name} Batch
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
